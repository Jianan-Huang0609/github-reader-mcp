import { RepoIndex, RepoFile } from './types.js';

export interface ReportSection {
  title: string;
  content: string;
  sourceFiles: string[];
}

export interface RepositoryReport {
  projectSummary: string;
  sections: ReportSection[];
  metadata: {
    totalFiles: number;
    analyzedFiles: number;
    missingInfo: string[];
  };
}

export class ReportGenerator {
  private priorityPatterns = [
    // 1. 文档和示例
    /^README/i,
    /^docs\//i,
    /^examples\//i,
    /^tutorials\//i,
    /^guide/i,
    
    // 2. Docker 和部署
    /^docker-compose/i,
    /^Dockerfile/i,
    /^docker\//i,
    
    // 3. 包管理和脚本
    /^package\.json$/i,
    /^pyproject\.toml$/i,
    /^setup\.cfg$/i,
    /^requirements.*\.txt$/i,
    /^Cargo\.toml$/i,
    /^go\.mod$/i,
    
    // 4. 配置和启动
    /^config.*\.(yml|yaml|json|py|ts|js)$/i,
    /^\.env/i,
    /^src\/main/i,
    /^app\.(py|js|ts)$/i,
    /^server\.(py|js|ts)$/i,
    /^index\.(py|js|ts)$/i,
    
    // 5. API 文档
    /^api\/.*\.yaml$/i,
    /^routes\//i,
    /^endpoints\//i,
    
    // 6. 源码入口
    /^src\//i,
    /^lib\//i,
    /^core\//i
  ];

  generateReport(repo: RepoIndex): RepositoryReport {
    const sections: ReportSection[] = [];
    
    // 1. 项目一句话总结
    const projectSummary = this.generateProjectSummary(repo);
    
    // 2. 功能清单
    sections.push(this.generateFeatureList(repo));
    
    // 3. 典型使用场景
    sections.push(this.generateUseCases(repo));
    
    // 4. 快速开始
    sections.push(this.generateQuickStart(repo));
    
    // 5. 运行方式
    sections.push(this.generateRunningGuide(repo));
    
    // 6. 代码结构
    sections.push(this.generateCodeStructure(repo));
    
    // 7. API/CLI 入口
    sections.push(this.generateAPIReference(repo));
    
    // 8. 数据与流程
    sections.push(this.generateDataFlow(repo));
    
    // 9. 模型与检索 (RAG 相关)
    sections.push(this.generateRAGInfo(repo));
    
    // 10. 测试/评测
    sections.push(this.generateTestingInfo(repo));
    
    // 11. 依赖与兼容
    sections.push(this.generateDependencies(repo));
    
    // 12. 已知限制/风险
    sections.push(this.generateLimitations(repo));
    
    // 13. Roadmap/TODO
    sections.push(this.generateRoadmap(repo));
    
    // 14. 参考与链接
    sections.push(this.generateReferences(repo));

    return {
      projectSummary,
      sections,
      metadata: {
        totalFiles: repo.files.length,
        analyzedFiles: repo.files.filter(f => f.content).length,
        missingInfo: this.identifyMissingInfo(repo)
      }
    };
  }

  private generateProjectSummary(repo: RepoIndex): string {
    const readmeFiles = repo.files.filter(f => 
      f.path.toLowerCase().includes('readme') && f.content
    );
    
    if (readmeFiles.length > 0 && readmeFiles[0].content) {
      const readme = readmeFiles[0].content;
      // 提取第一段或项目描述
      const lines = readme.split('\n');
      for (let i = 0; i < Math.min(10, lines.length); i++) {
        const line = lines[i].trim();
        if (line && !line.startsWith('#') && !line.startsWith('!')) {
          return line;
        }
      }
    }
    
    return `${repo.metadata.owner}/${repo.metadata.repo} - A software project`;
  }

  private generateFeatureList(repo: RepoIndex): ReportSection {
    const readmeFiles = this.getPriorityFiles(repo, /readme/i);
    const features: string[] = [];
    const sourceFiles: string[] = [];

    for (const file of readmeFiles) {
      if (file.content) {
        sourceFiles.push(file.path);
        const lines = file.content.split('\n');
        for (const line of lines) {
          if (line.match(/^[-*+]\s+.+/) || line.match(/^\d+\.\s+.+/)) {
            const feature = line.replace(/^[-*+\d\.\s]+/, '').trim();
            if (feature.length > 10 && feature.length < 200) {
              features.push(feature);
            }
          }
        }
      }
    }

    return {
      title: '功能清单',
      content: features.length > 0 
        ? features.slice(0, 7).map(f => `- ${f}`).join('\n')
        : '未发现明确的功能清单，建议查看 README.md 或文档',
      sourceFiles
    };
  }

  private generateUseCases(repo: RepoIndex): ReportSection {
    const readmeFiles = this.getPriorityFiles(repo, /readme|docs/i);
    const useCases: string[] = [];
    const sourceFiles: string[] = [];

    for (const file of readmeFiles) {
      if (file.content) {
        sourceFiles.push(file.path);
        const content = file.content.toLowerCase();
        if (content.includes('use case') || content.includes('scenario') || 
            content.includes('example') || content.includes('usage')) {
          // 提取使用场景相关内容
          const lines = file.content.split('\n');
          for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            if (line.toLowerCase().includes('use case') || 
                line.toLowerCase().includes('scenario')) {
              useCases.push(line.trim());
            }
          }
        }
      }
    }

    return {
      title: '典型使用场景',
      content: useCases.length > 0 
        ? useCases.slice(0, 5).join('\n\n')
        : '未发现明确的使用场景描述，建议查看 README.md 或 examples/ 目录',
      sourceFiles
    };
  }

  private generateQuickStart(repo: RepoIndex): ReportSection {
    const quickStartFiles = this.getPriorityFiles(repo, /readme|docs|examples/i);
    const dockerFiles = this.getPriorityFiles(repo, /docker/i);
    const packageFiles = this.getPriorityFiles(repo, /package\.json|requirements|pyproject/i);
    
    const sourceFiles: string[] = [];
    let content = '';

    // 环境要求
    const envRequirements = this.extractEnvironmentRequirements(packageFiles);
    if (envRequirements) {
      content += `## 环境要求\n${envRequirements}\n\n`;
    }

    // 安装方式
    const installGuide = this.extractInstallGuide(quickStartFiles);
    if (installGuide) {
      content += `## 安装\n${installGuide}\n\n`;
    }

    // Docker 方式
    if (dockerFiles.length > 0) {
      content += `## Docker 快速启动\n\`\`\`bash\ndocker compose up -d\n\`\`\`\n\n`;
    }

    // 最小示例
    const examples = this.extractCodeExamples(quickStartFiles);
    if (examples) {
      content += `## 最小可运行示例\n${examples}\n\n`;
    }

    sourceFiles.push(...quickStartFiles.map(f => f.path));
    sourceFiles.push(...dockerFiles.map(f => f.path));
    sourceFiles.push(...packageFiles.map(f => f.path));

    return {
      title: '快速开始',
      content: content || '未发现快速开始指南，建议查看 README.md',
      sourceFiles
    };
  }

  private generateRunningGuide(repo: RepoIndex): ReportSection {
    const configFiles = this.getPriorityFiles(repo, /config|\.env/i);
    const dockerFiles = this.getPriorityFiles(repo, /docker/i);
    const sourceFiles: string[] = [];

    let content = '';

    // 环境变量
    const envVars = this.extractEnvironmentVariables(configFiles);
    if (envVars.length > 0) {
      content += `## 环境变量\n\n| 变量 | 作用 | 默认值 |\n|------|------|--------|\n`;
      envVars.forEach(v => {
        content += `| ${v.name} | ${v.description} | ${v.default} |\n`;
      });
      content += '\n';
    }

    // 配置文件
    const configs = this.extractConfigFiles(configFiles);
    if (configs.length > 0) {
      content += `## 配置文件\n\n| 路径 | 关键字段 | 示例片段 |\n|------|----------|----------|\n`;
      configs.forEach(c => {
        content += `| ${c.path} | ${c.keyFields} | ${c.example} |\n`;
      });
      content += '\n';
    }

    sourceFiles.push(...configFiles.map(f => f.path));

    return {
      title: '运行方式',
      content: content || '未发现详细的运行配置信息',
      sourceFiles
    };
  }

  private generateCodeStructure(repo: RepoIndex): ReportSection {
    const structure = this.buildCodeStructure(repo.files);
    const keyModules = this.identifyKeyModules(repo.files);

    let content = `## 代码结构\n\`\`\`\n${structure}\n\`\`\`\n\n`;
    content += `## 关键模块职责\n\n`;
    keyModules.forEach(module => {
      content += `- **${module.name}**: ${module.description}\n`;
    });

    return {
      title: '代码结构',
      content,
      sourceFiles: repo.files.map(f => f.path)
    };
  }

  private generateAPIReference(repo: RepoIndex): ReportSection {
    const apiFiles = this.getPriorityFiles(repo, /api|routes|endpoints/i);
    const cliFiles = this.getPriorityFiles(repo, /cli|command/i);
    const sourceFiles: string[] = [];

    let content = '';

    // API 端点
    if (apiFiles.length > 0) {
      content += `## REST API\n\n| 端点 | 方法 | 描述 |\n|------|------|------|\n`;
      // 这里可以解析 OpenAPI 规范或路由文件
      content += `| /api/v1/... | GET | API 端点 |\n`;
      content += '\n';
    }

    // CLI 命令
    const scripts = this.extractScripts(repo);
    if (scripts.length > 0) {
      content += `## CLI 命令\n\n| 命令 | 说明 |\n|------|------|\n`;
      scripts.forEach(script => {
        content += `| \`${script.command}\` | ${script.description} |\n`;
      });
      content += '\n';
    }

    sourceFiles.push(...apiFiles.map(f => f.path));
    sourceFiles.push(...cliFiles.map(f => f.path));

    return {
      title: 'API/CLI 入口',
      content: content || '未发现 API 或 CLI 文档',
      sourceFiles
    };
  }

  private generateDataFlow(repo: RepoIndex): ReportSection {
    const flowFiles = this.getPriorityFiles(repo, /flow|pipeline|workflow/i);
    const sourceFiles: string[] = [];

    let content = '## 数据流程\n\n';
    content += '### 输入/输出\n';
    content += '- **输入**: 待分析\n';
    content += '- **输出**: 待分析\n\n';
    content += '### 关键中间件/存储\n';
    content += '- 向量数据库: 待分析\n';
    content += '- 缓存: 待分析\n';

    sourceFiles.push(...flowFiles.map(f => f.path));

    return {
      title: '数据与流程',
      content,
      sourceFiles
    };
  }

  private generateRAGInfo(repo: RepoIndex): ReportSection {
    const ragFiles = this.getPriorityFiles(repo, /rag|embedding|retrieval/i);
    const sourceFiles: string[] = [];

    let content = '## RAG 组件\n\n';
    content += '### 嵌入模型\n';
    content += '- 模型: 待分析\n';
    content += '- 维度: 待分析\n\n';
    content += '### 检索策略\n';
    content += '- 检索器: 待分析\n';
    content += '- 重排器: 待分析\n';

    sourceFiles.push(...ragFiles.map(f => f.path));

    return {
      title: '模型与检索',
      content,
      sourceFiles
    };
  }

  private generateTestingInfo(repo: RepoIndex): ReportSection {
    const testFiles = this.getPriorityFiles(repo, /test|spec|benchmark/i);
    const sourceFiles: string[] = [];

    let content = '## 测试/评测\n\n';
    if (testFiles.length > 0) {
      content += '### 测试文件\n';
      testFiles.forEach(file => {
        content += `- ${file.path}\n`;
      });
      content += '\n';
    }

    content += '### 评测指标\n';
    content += '- 待分析\n';

    sourceFiles.push(...testFiles.map(f => f.path));

    return {
      title: '测试/评测',
      content,
      sourceFiles
    };
  }

  private generateDependencies(repo: RepoIndex): ReportSection {
    const packageFiles = this.getPriorityFiles(repo, /package\.json|requirements|pyproject/i);
    const sourceFiles: string[] = [];

    let content = '## 依赖与兼容\n\n';
    content += '### 环境要求\n';
    content += '- Node.js: 待分析\n';
    content += '- Python: 待分析\n';
    content += '- GPU: 待分析\n\n';
    content += '### 主要依赖\n';
    content += '- 待分析\n';

    sourceFiles.push(...packageFiles.map(f => f.path));

    return {
      title: '依赖与兼容',
      content,
      sourceFiles
    };
  }

  private generateLimitations(repo: RepoIndex): ReportSection {
    const readmeFiles = this.getPriorityFiles(repo, /readme|docs/i);
    const sourceFiles: string[] = [];

    let content = '## 已知限制/风险\n\n';
    content += '- 待分析\n';

    sourceFiles.push(...readmeFiles.map(f => f.path));

    return {
      title: '已知限制/风险',
      content,
      sourceFiles
    };
  }

  private generateRoadmap(repo: RepoIndex): ReportSection {
    const roadmapFiles = this.getPriorityFiles(repo, /roadmap|todo|changelog/i);
    const sourceFiles: string[] = [];

    let content = '## Roadmap/TODO\n\n';
    content += '- 待分析\n';

    sourceFiles.push(...roadmapFiles.map(f => f.path));

    return {
      title: 'Roadmap/TODO',
      content,
      sourceFiles
    };
  }

  private generateReferences(repo: RepoIndex): ReportSection {
    const readmeFiles = this.getPriorityFiles(repo, /readme|docs/i);
    const sourceFiles: string[] = [];

    let content = '## 参考与链接\n\n';
    content += `- [GitHub Repository](https://github.com/${repo.metadata.owner}/${repo.metadata.repo})\n`;
    content += '- README: 待分析\n';
    content += '- 文档: 待分析\n';
    content += '- 示例: 待分析\n';

    sourceFiles.push(...readmeFiles.map(f => f.path));

    return {
      title: '参考与链接',
      content,
      sourceFiles
    };
  }

  private getPriorityFiles(repo: RepoIndex, pattern: RegExp): RepoFile[] {
    return repo.files.filter(file => 
      pattern.test(file.path) && file.content
    ).sort((a, b) => {
      // 按优先级排序
      const aPriority = this.getFilePriority(a.path);
      const bPriority = this.getFilePriority(b.path);
      return aPriority - bPriority;
    });
  }

  private getFilePriority(path: string): number {
    for (let i = 0; i < this.priorityPatterns.length; i++) {
      if (this.priorityPatterns[i].test(path)) {
        return i;
      }
    }
    return 999; // 最低优先级
  }

  private extractEnvironmentRequirements(files: RepoFile[]): string {
    for (const file of files) {
      if (file.path.includes('package.json') && file.content) {
        try {
          const pkg = JSON.parse(file.content);
          if (pkg.engines) {
            return `- Node.js: ${pkg.engines.node || '>=18.0.0'}\n- npm: ${pkg.engines.npm || '>=8.0.0'}`;
          }
        } catch (e) {
          // 忽略 JSON 解析错误
        }
      }
      if (file.path.includes('requirements') && file.content) {
        return `- Python: 3.8+\n- pip: 最新版本`;
      }
    }
    return '待分析';
  }

  private extractInstallGuide(files: RepoFile[]): string {
    for (const file of files) {
      if (file.content) {
        const lines = file.content.split('\n');
        let inInstallSection = false;
        let installContent = '';
        
        for (const line of lines) {
          if (line.toLowerCase().includes('install') || line.toLowerCase().includes('setup')) {
            inInstallSection = true;
          }
          if (inInstallSection && line.trim()) {
            installContent += line + '\n';
          }
          if (inInstallSection && line.startsWith('#')) {
            break;
          }
        }
        
        if (installContent) {
          return installContent;
        }
      }
    }
    return '待分析';
  }

  private extractCodeExamples(files: RepoFile[]): string {
    for (const file of files) {
      if (file.content) {
        const codeBlocks = file.content.match(/```[\s\S]*?```/g);
        if (codeBlocks && codeBlocks.length > 0) {
          return codeBlocks.slice(0, 3).join('\n\n');
        }
      }
    }
    return '待分析';
  }

  private extractEnvironmentVariables(files: RepoFile[]): Array<{name: string, description: string, default: string}> {
    const envVars: Array<{name: string, description: string, default: string}> = [];
    
    for (const file of files) {
      if (file.content) {
        const lines = file.content.split('\n');
        for (const line of lines) {
          const match = line.match(/^([A-Z_]+)=(.+)$/);
          if (match) {
            envVars.push({
              name: match[1],
              description: '环境变量',
              default: match[2]
            });
          }
        }
      }
    }
    
    return envVars;
  }

  private extractConfigFiles(files: RepoFile[]): Array<{path: string, keyFields: string, example: string}> {
    const configs: Array<{path: string, keyFields: string, example: string}> = [];
    
    for (const file of files) {
      if (file.content) {
        configs.push({
          path: file.path,
          keyFields: '待分析',
          example: file.content.substring(0, 100) + '...'
        });
      }
    }
    
    return configs;
  }

  private buildCodeStructure(files: RepoFile[]): string {
    const structure: {[key: string]: string[]} = {};
    
    for (const file of files) {
      const parts = file.path.split('/');
      if (parts.length > 0) {
        const dir = parts[0];
        if (!structure[dir]) {
          structure[dir] = [];
        }
        if (parts.length > 1) {
          structure[dir].push(parts.slice(1).join('/'));
        }
      }
    }
    
    let result = '';
    for (const [dir, files] of Object.entries(structure)) {
      result += `${dir}/\n`;
      files.slice(0, 5).forEach(file => {
        result += `  ${file}\n`;
      });
      if (files.length > 5) {
        result += `  ... (${files.length - 5} more files)\n`;
      }
      result += '\n';
    }
    
    return result;
  }

  private identifyKeyModules(files: RepoFile[]): Array<{name: string, description: string}> {
    const modules: Array<{name: string, description: string}> = [];
    
    // 基于目录结构识别关键模块
    const dirs = new Set(files.map(f => f.path.split('/')[0]));
    
    for (const dir of dirs) {
      if (dir && dir !== '.' && !dir.includes('.')) {
        modules.push({
          name: dir,
          description: '待分析'
        });
      }
    }
    
    return modules.slice(0, 8);
  }

  private extractScripts(repo: RepoIndex): Array<{command: string, description: string}> {
    const scripts: Array<{command: string, description: string}> = [];
    
    for (const file of repo.files) {
      if (file.path.includes('package.json') && file.content) {
        try {
          const pkg = JSON.parse(file.content);
          if (pkg.scripts) {
            for (const [name, script] of Object.entries(pkg.scripts)) {
              scripts.push({
                command: `npm run ${name}`,
                description: typeof script === 'string' ? script : '脚本'
              });
            }
          }
        } catch (e) {
          // 忽略 JSON 解析错误
        }
      }
    }
    
    return scripts;
  }

  private identifyMissingInfo(repo: RepoIndex): string[] {
    const missing: string[] = [];
    
    // 检查关键文件是否存在
    const hasReadme = repo.files.some(f => f.path.toLowerCase().includes('readme'));
    const hasDocker = repo.files.some(f => f.path.toLowerCase().includes('docker'));
    const hasPackage = repo.files.some(f => f.path.includes('package.json') || f.path.includes('requirements'));
    
    if (!hasReadme) missing.push('README.md');
    if (!hasDocker) missing.push('Dockerfile 或 docker-compose.yml');
    if (!hasPackage) missing.push('package.json 或 requirements.txt');
    
    return missing;
  }
}