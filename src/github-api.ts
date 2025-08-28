import axios, { AxiosInstance } from 'axios';
import { RepoFile } from './types.js';

export class GitHubAPI {
  private client: AxiosInstance;
  private token?: string;

  constructor(token?: string) {
    this.token = token;
    this.client = axios.create({
      baseURL: 'https://api.github.com',
      headers: token ? {
        'Authorization': `token ${token}`,
        'Accept': 'application/vnd.github.v3+json'
      } : {
        'Accept': 'application/vnd.github.v3+json'
      }
    });
  }

  async getTree(owner: string, repo: string, ref: string): Promise<RepoFile[]> {
    try {
      const response = await this.client.get(`/repos/${owner}/${repo}/git/trees/${ref}?recursive=1`);
      return response.data.tree.map((item: any) => ({
        path: item.path,
        size: item.size || 0,
        type: item.type as 'file' | 'dir',
        sha: item.sha
      }));
    } catch (error) {
      console.error('Error fetching tree:', error);
      throw new Error(`Failed to fetch repository tree: ${error}`);
    }
  }

  async getFileContent(owner: string, repo: string, path: string, ref: string): Promise<string> {
    try {
      const response = await this.client.get(`/repos/${owner}/${repo}/contents/${path}`, {
        params: { ref }
      });
      
      if (response.data.type === 'file') {
        // Handle base64 encoded content
        if (response.data.encoding === 'base64') {
          return Buffer.from(response.data.content, 'base64').toString('utf-8');
        }
        return response.data.content;
      }
      
      throw new Error(`Path ${path} is not a file`);
    } catch (error) {
      console.error(`Error fetching file content for ${path}:`, error);
      throw new Error(`Failed to fetch file content: ${error}`);
    }
  }

  async getRepoInfo(owner: string, repo: string): Promise<any> {
    try {
      const response = await this.client.get(`/repos/${owner}/${repo}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching repo info:', error);
      throw new Error(`Failed to fetch repository info: ${error}`);
    }
  }

  parseUrl(url: string): { owner: string; repo: string; ref: string } {
    // Support formats:
    // https://github.com/owner/repo
    // https://github.com/owner/repo/tree/branch
    // https://github.com/owner/repo/blob/branch/path
    const match = url.match(/github\.com\/([^\/]+)\/([^\/]+)(?:\/tree\/([^\/]+))?(?:\/blob\/[^\/]+\/(.+))?/);
    if (!match) {
      throw new Error('Invalid GitHub URL format');
    }
    
    return {
      owner: match[1],
      repo: match[2],
      ref: match[3] || 'main'
    };
  }
}