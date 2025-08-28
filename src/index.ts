import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { RepoManager } from './repo-manager.js';
import { RepoOpenParams, RepoTreeResult, RepoSearchResult, RepoAskResult } from './types.js';

class GitHubReaderMCPServer {
  private server: Server;
  private repoManager: RepoManager;

  constructor() {
    this.repoManager = new RepoManager(process.env.GITHUB_TOKEN);
    this.server = new Server({
      name: 'github-reader-mcp',
      version: '1.0.0',
    });

    this.setupToolHandlers();
  }

  private setupToolHandlers() {
    // List tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'repo_open',
            description: 'Open and index a GitHub repository for analysis',
            inputSchema: {
              type: 'object',
              properties: {
                url: {
                  type: 'string',
                  description: 'GitHub repository URL (e.g., https://github.com/owner/repo/tree/main)'
                },
                owner: {
                  type: 'string',
                  description: 'Repository owner'
                },
                repo: {
                  type: 'string',
                  description: 'Repository name'
                },
                ref: {
                  type: 'string',
                  description: 'Branch, tag, or commit SHA (default: main)'
                },
                includeGlobs: {
                  type: 'array',
                  items: { type: 'string' },
                  description: 'File patterns to include'
                },
                excludeGlobs: {
                  type: 'array',
                  items: { type: 'string' },
                  description: 'File patterns to exclude (default: node_modules, dist, images, etc.)'
                },
                maxFiles: {
                  type: 'number',
                  description: 'Maximum number of files to read (default: 200)'
                },
                maxFileBytes: {
                  type: 'number',
                  description: 'Maximum file size in bytes (default: 200KB)'
                }
              }
            }
          },
          {
            name: 'repo_tree',
            description: 'View the filtered file tree of an opened repository',
            inputSchema: {
              type: 'object',
              properties: {
                repoId: {
                  type: 'string',
                  description: 'Repository ID returned by repo_open'
                }
              },
              required: ['repoId']
            }
          },
          {
            name: 'file_read',
            description: 'Read the content of a specific file from an opened repository',
            inputSchema: {
              type: 'object',
              properties: {
                repoId: {
                  type: 'string',
                  description: 'Repository ID returned by repo_open'
                },
                path: {
                  type: 'string',
                  description: 'File path relative to repository root'
                }
              },
              required: ['repoId', 'path']
            }
          },
          {
            name: 'repo_summary',
            description: 'Get summary materials for repository analysis',
            inputSchema: {
              type: 'object',
              properties: {
                repoId: {
                  type: 'string',
                  description: 'Repository ID returned by repo_open'
                }
              },
              required: ['repoId']
            }
          },
          {
            name: 'repo_search',
            description: 'Search for keywords in repository files',
            inputSchema: {
              type: 'object',
              properties: {
                repoId: {
                  type: 'string',
                  description: 'Repository ID returned by repo_open'
                },
                query: {
                  type: 'string',
                  description: 'Search query'
                },
                limit: {
                  type: 'number',
                  description: 'Maximum number of results (default: 10)'
                }
              },
              required: ['repoId', 'query']
            }
          },
          {
            name: 'repo_ask',
            description: 'Ask a question about the repository and get contextual answers',
            inputSchema: {
              type: 'object',
              properties: {
                repoId: {
                  type: 'string',
                  description: 'Repository ID returned by repo_open'
                },
                question: {
                  type: 'string',
                  description: 'Question about the repository'
                }
              },
              required: ['repoId', 'question']
            }
          }
        ]
      };
    });

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'repo_open':
            return await this.handleRepoOpen(args as RepoOpenParams);

          case 'repo_tree':
            return await this.handleRepoTree(args as { repoId: string });

          case 'file_read':
            return await this.handleFileRead(args as { repoId: string; path: string });

          case 'repo_summary':
            return await this.handleRepoSummary(args as { repoId: string });

          case 'repo_search':
            return await this.handleRepoSearch(args as { repoId: string; query: string; limit?: number });

          case 'repo_ask':
            return await this.handleRepoAsk(args as { repoId: string; question: string });

          default:
            throw new Error(`Unknown tool: ${name}`);
        }
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error: ${error instanceof Error ? error.message : String(error)}`
            }
          ]
        };
      }
    });
  }

  private async handleRepoOpen(args: RepoOpenParams) {
    const result = await this.repoManager.openRepo(args);
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result, null, 2)
        }
      ]
    };
  }

  private async handleRepoTree(args: { repoId: string }) {
    const repo = this.repoManager.getRepo(args.repoId);
    if (!repo) {
      throw new Error(`Repository ${args.repoId} not found. Use repo_open first.`);
    }

    const result: RepoTreeResult = {
      files: repo.files.map(f => ({
        path: f.path,
        size: f.size,
        type: f.type
      }))
    };

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result, null, 2)
        }
      ]
    };
  }

  private async handleFileRead(args: { repoId: string; path: string }) {
    const repo = this.repoManager.getRepo(args.repoId);
    if (!repo) {
      throw new Error(`Repository ${args.repoId} not found. Use repo_open first.`);
    }

    const file = repo.files.find(f => f.path === args.path);
    if (!file) {
      throw new Error(`File ${args.path} not found in repository.`);
    }

    if (!file.content) {
      return {
        content: [
          {
            type: 'text',
            text: `File ${args.path} was excluded during indexing (size: ${file.size} bytes). Use repo_open with higher maxFileBytes to include it.`
          }
        ]
      };
    }

    return {
      content: [
        {
          type: 'text',
          text: `=== ${args.path} ===\n${file.content}`
        }
      ]
    };
  }

  private async handleRepoSummary(args: { repoId: string }) {
    const repo = this.repoManager.getRepo(args.repoId);
    if (!repo) {
      throw new Error(`Repository ${args.repoId} not found. Use repo_open first.`);
    }

    return {
      content: [
        {
          type: 'text',
          text: `=== Repository Summary Materials ===\n${repo.summary}`
        }
      ]
    };
  }

  private async handleRepoSearch(args: { repoId: string; query: string; limit?: number }) {
    const repo = this.repoManager.getRepo(args.repoId);
    if (!repo) {
      throw new Error(`Repository ${args.repoId} not found. Use repo_open first.`);
    }

    const searchResults = repo.searchIndex.search(args.query, {
      limit: args.limit || 10
    });

    const result: RepoSearchResult = {
      results: searchResults.map((result: any) => ({
        path: result.id,
        score: result.score,
        snippets: [result.content?.substring(0, 200) + '...' || '']
      }))
    };

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result, null, 2)
        }
      ]
    };
  }

  private async handleRepoAsk(args: { repoId: string; question: string }) {
    const repo = this.repoManager.getRepo(args.repoId);
    if (!repo) {
      throw new Error(`Repository ${args.repoId} not found. Use repo_open first.`);
    }

    // Search for relevant files
    const searchResults = repo.searchIndex.search(args.question, {
      limit: 5
    });

    const context = searchResults.map((result: any) => {
      const file = repo.files.find(f => f.path === result.id);
      return {
        path: result.id,
        content: file?.content?.substring(0, 500) + '...' || '',
        relevance: result.score
      };
    });

    // Simple answer generation (in a real implementation, this would use an LLM)
    const answer = `Based on the repository content, here are the most relevant files for your question "${args.question}":\n\n` +
      context.map((c: any) => `- ${c.path} (relevance: ${c.relevance.toFixed(2)})`).join('\n') +
      '\n\nPlease review these files for detailed information.';

    const result: RepoAskResult = {
      context,
      answer
    };

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result, null, 2)
        }
      ]
    };
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('GitHub Reader MCP Server started');
  }
}

// Start the server
const server = new GitHubReaderMCPServer();
server.run().catch(console.error);