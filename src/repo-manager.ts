import { GitHubAPI } from './github-api.js';
import { RepoIndex, RepoFile, RepoOpenParams, RepoOpenResult } from './types.js';
import MiniSearch from 'minisearch';

export class RepoManager {
  private repos: Map<string, RepoIndex> = new Map();
  private github: GitHubAPI;

  constructor(token?: string) {
    this.github = new GitHubAPI(token);
  }

  async openRepo(params: RepoOpenParams): Promise<RepoOpenResult> {
    let owner: string, repo: string, ref: string;

    if (params.url) {
      const parsed = this.github.parseUrl(params.url);
      owner = parsed.owner;
      repo = parsed.repo;
      ref = parsed.ref;
    } else if (params.owner && params.repo) {
      owner = params.owner;
      repo = params.repo;
      ref = params.ref || 'main';
    } else {
      throw new Error('Either url or owner+repo must be provided');
    }

    const repoId = `${owner}/${repo}/${ref}`;
    
    // Check if already loaded
    if (this.repos.has(repoId)) {
      const existing = this.repos.get(repoId)!;
      return {
        repoId,
        readFiles: existing.metadata.readFiles,
        samplePaths: existing.files.slice(0, 5).map(f => f.path),
        metadata: {
          owner: existing.metadata.owner,
          repo: existing.metadata.repo,
          ref: existing.metadata.ref,
          totalFiles: existing.metadata.totalFiles,
          excludedFiles: existing.metadata.excludedFiles
        }
      };
    }

    // Default filters
    const excludeGlobs = params.excludeGlobs || [
      'node_modules/**',
      'dist/**',
      '.next/**',
      'build/**',
      '*.png', '*.jpg', '*.jpeg', '*.gif', '*.svg',
      '*.zip', '*.tar.gz', '*.rar',
      '.git/**',
      '*.log'
    ];

    const maxFiles = params.maxFiles || 200;
    const maxFileBytes = params.maxFileBytes || 200 * 1024; // 200KB

    // Get repository tree
    const tree = await this.github.getTree(owner, repo, ref);
    
    // Filter files
    const filteredFiles = this.filterFiles(tree, excludeGlobs, maxFiles, maxFileBytes);
    
    // Read file contents (concurrent with limit)
    const filesWithContent = await this.readFileContents(owner, repo, ref, filteredFiles);
    
    // Build search index
    const searchIndex = this.buildSearchIndex(filesWithContent);
    
    // Generate summary
    const summary = this.generateSummary(filesWithContent);
    
    // Store repo index
    const repoIndex: RepoIndex = {
      id: repoId,
      files: filesWithContent,
      searchIndex,
      summary,
      metadata: {
        owner,
        repo,
        ref,
        totalFiles: tree.length,
        readFiles: filesWithContent.length,
        excludedFiles: tree.length - filesWithContent.length,
        createdAt: new Date()
      }
    };

    this.repos.set(repoId, repoIndex);

    return {
      repoId,
      readFiles: filesWithContent.length,
      samplePaths: filesWithContent.slice(0, 5).map(f => f.path),
      metadata: {
        owner,
        repo,
        ref,
        totalFiles: tree.length,
        excludedFiles: tree.length - filesWithContent.length
      }
    };
  }

  private filterFiles(files: RepoFile[], excludeGlobs: string[], maxFiles: number, maxFileBytes: number): RepoFile[] {
    const filtered = files.filter(file => {
      // Skip directories
      if (file.type === 'dir') return false;
      
      // Skip files that are too large
      if (file.size > maxFileBytes) return false;
      
      // Skip files matching exclude patterns
      for (const pattern of excludeGlobs) {
        if (this.matchesGlob(file.path, pattern)) {
          return false;
        }
      }
      
      return true;
    });

    // Limit number of files
    return filtered.slice(0, maxFiles);
  }

  private matchesGlob(path: string, pattern: string): boolean {
    // Simple glob matching - can be enhanced
    const regex = pattern
      .replace(/\./g, '\\.')
      .replace(/\*/g, '.*')
      .replace(/\?/g, '.');
    return new RegExp(`^${regex}$`).test(path);
  }

  private async readFileContents(owner: string, repo: string, ref: string, files: RepoFile[]): Promise<RepoFile[]> {
    const results: RepoFile[] = [];
    const concurrency = 8;
    
    for (let i = 0; i < files.length; i += concurrency) {
      const batch = files.slice(i, i + concurrency);
      const promises = batch.map(async (file) => {
        try {
          const content = await this.github.getFileContent(owner, repo, file.path, ref);
          return { ...file, content };
        } catch (error) {
          console.warn(`Failed to read ${file.path}: ${error}`);
          return { ...file, content: `[Error reading file: ${error}]` };
        }
      });
      
      const batchResults = await Promise.all(promises);
      results.push(...batchResults);
    }
    
    return results;
  }

  private buildSearchIndex(files: RepoFile[]): any {
    const searchIndex = new MiniSearch({
      fields: ['path', 'content'],
      searchOptions: {
        boost: { path: 2, content: 1 },
        fuzzy: 0.2
      }
    });

    const documents = files.map(file => ({
      id: file.path,
      path: file.path,
      content: file.content || ''
    }));

    searchIndex.addAll(documents);
    return searchIndex;
  }

  private generateSummary(files: RepoFile[]): string {
    const importantFiles = files.filter(file => 
      file.path.includes('README') ||
      file.path.includes('package.json') ||
      file.path.includes('requirements.txt') ||
      file.path.includes('setup.py') ||
      file.path.includes('Makefile') ||
      file.path.includes('Dockerfile') ||
      file.path.includes('docker-compose') ||
      file.path.includes('.gitignore') ||
      file.path.includes('LICENSE')
    );

    let summary = '';
    
    for (const file of importantFiles.slice(0, 10)) {
      if (file.content) {
        summary += `\n=== ${file.path} ===\n`;
        summary += file.content.substring(0, 1000) + '\n';
      }
    }

    return summary;
  }

  getRepo(repoId: string): RepoIndex | undefined {
    return this.repos.get(repoId);
  }

  listRepos(): string[] {
    return Array.from(this.repos.keys());
  }
}