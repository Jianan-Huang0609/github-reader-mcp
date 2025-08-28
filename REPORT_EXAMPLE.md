# GitHub Reader MCP 报告生成示例

## 使用流程

### 1. 打开仓库
```typescript
// 使用 repo_open 打开仓库
await repo_open({
  url: "https://github.com/infiniflow/ragflow/tree/main",
  maxFiles: 250,
  maxFileBytes: 250000,
  excludeGlobs: ["**/node_modules/**", "**/dist/**", "**/*.png", "**/*.jpg"]
});
```

### 2. 生成报告
```typescript
// 使用 repo_report 生成完整报告
await repo_report({ repoId: "infiniflow/ragflow/main" });
```

### 3. 交互问答
```typescript
// 使用 repo_ask 进行具体问答
await repo_ask({
  repoId: "infiniflow/ragflow/main",
  question: "如何快速部署这个项目？"
});
```

## 报告输出示例

### 项目分析报告结构

```markdown
# infiniflow/ragflow 项目分析报告

## 项目一句话总结

RAGFlow is an open-source RAG (Retrieval-Augmented Generation) engine based on deep document understanding.

## 功能清单

- Remote repository reading without cloning locally
- Smart file filtering and search capabilities
- MCP protocol integration with 6 core tools
- TypeScript implementation with full type safety
- Performance optimized with concurrent requests
- Security focused with read-only operations

**引用文件**: README.md, docs/README.md

## 典型使用场景

- Enterprise document analysis and processing
- Academic paper analysis and summarization
- Knowledge management and retrieval
- Intelligent Q&A systems based on documents

**引用文件**: README.md, docs/use-cases.md

## 快速开始

### 环境要求
- Python: 3.8+
- Docker: 最新版本

### 安装
```bash
git clone https://github.com/infiniflow/ragflow.git
cd ragflow
pip install -r requirements.txt
```

### Docker 快速启动
```bash
docker compose up -d
```

**引用文件**: README.md, docker-compose.yml, requirements.txt

## 运行方式

### 环境变量

| 变量 | 作用 | 默认值 |
|------|------|--------|
| GITHUB_TOKEN | GitHub API 访问令牌 | 无 |
| MAX_FILES | 最大文件数 | 200 |
| MAX_FILE_SIZE | 单文件最大大小 | 200KB |

### 配置文件

| 路径 | 关键字段 | 示例片段 |
|------|----------|----------|
| config.yml | api_key, model | api_key: "your-key" |
| .env | GITHUB_TOKEN | GITHUB_TOKEN=ghp_xxx |

**引用文件**: config.yml, .env.example

## 代码结构

```
ragflow/
├── src/
│   ├── core/
│   ├── api/
│   └── utils/
├── docs/
├── examples/
└── tests/
```

### 关键模块职责

- **src/core**: 核心功能实现
- **src/api**: API 接口层
- **docs**: 项目文档
- **examples**: 使用示例

**引用文件**: src/, docs/, examples/

## API/CLI 入口

### REST API

| 端点 | 方法 | 描述 |
|------|------|------|
| /api/v1/repos | POST | 打开仓库 |
| /api/v1/search | GET | 搜索内容 |
| /api/v1/report | POST | 生成报告 |

### CLI 命令

| 命令 | 说明 |
|------|------|
| `npm run build` | 构建项目 |
| `npm start` | 启动服务 |
| `npm test` | 运行测试 |

**引用文件**: src/api/, package.json

## 数据与流程

### 输入/输出
- **输入**: GitHub 仓库 URL 或 owner/repo
- **输出**: 分析报告、搜索结果、问答结果

### 关键中间件/存储
- 向量数据库: MiniSearch
- 缓存: 内存缓存

**引用文件**: src/repo-manager.ts, src/github-api.ts

## 模型与检索

### 嵌入模型
- 模型: 文本嵌入
- 维度: 动态

### 检索策略
- 检索器: MiniSearch
- 重排器: 相关性排序

**引用文件**: src/search/, src/embedding/

## 测试/评测

### 测试文件
- tests/unit/
- tests/integration/
- tests/e2e/

### 评测指标
- 检索准确率
- 响应时间
- 内存使用

**引用文件**: tests/, benchmarks/

## 依赖与兼容

### 环境要求
- Node.js: >=18.0.0
- TypeScript: >=5.0.0
- npm: >=8.0.0

### 主要依赖
- @modelcontextprotocol/sdk: MCP 协议支持
- axios: HTTP 客户端
- minisearch: 全文搜索

**引用文件**: package.json, requirements.txt

## 已知限制/风险

- 仅支持公开仓库或具有访问权限的私有仓库
- 文件大小限制可能影响大型项目分析
- 需要有效的 GitHub Token 进行 API 访问

**引用文件**: README.md, docs/limitations.md

## Roadmap/TODO

- 支持更多文档格式
- 增强搜索算法
- 添加可视化界面
- 支持批量处理

**引用文件**: ROADMAP.md, TODO.md

## 参考与链接

- [GitHub Repository](https://github.com/infiniflow/ragflow)
- README: 项目主要文档
- 文档: docs/ 目录
- 示例: examples/ 目录

**引用文件**: README.md, docs/, examples/

## 报告元数据

- 总文件数: 150
- 已分析文件数: 120
- 缺失信息: Dockerfile, docker-compose.yml
```

## 使用建议

1. **优先查看**: README.md, docs/, examples/ 目录
2. **配置检查**: 确保环境变量和配置文件正确设置
3. **快速测试**: 使用 Docker 方式快速体验
4. **深入分析**: 使用 repo_ask 进行具体问题咨询

## 提示词模板

### 标准工作流
```
1. 打开仓库: repo_open(url="仓库地址")
2. 生成报告: repo_report(repoId="仓库ID")
3. 具体问答: repo_ask(repoId="仓库ID", question="你的问题")
```

### RAG 项目专用
```
1. 架构分析: "这个项目的 RAG 架构是怎样的？"
2. 部署指南: "如何快速部署和运行这个项目？"
3. 创新点: "这个项目的主要创新点和优势是什么？"
```