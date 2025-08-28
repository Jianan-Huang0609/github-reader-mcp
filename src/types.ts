export interface RepoFile {
  path: string;
  size: number;
  content?: string;
  type: 'file' | 'dir';
  sha: string;
}

export interface RepoIndex {
  id: string;
  files: RepoFile[];
  searchIndex: any; // MiniSearch index
  summary: string;
  metadata: {
    owner: string;
    repo: string;
    ref: string;
    totalFiles: number;
    readFiles: number;
    excludedFiles: number;
    createdAt: Date;
  };
}

export interface RepoOpenParams {
  url?: string;
  owner?: string;
  repo?: string;
  ref?: string;
  includeGlobs?: string[];
  excludeGlobs?: string[];
  maxFiles?: number;
  maxFileBytes?: number;
}

export interface RepoOpenResult {
  repoId: string;
  readFiles: number;
  samplePaths: string[];
  metadata: {
    owner: string;
    repo: string;
    ref: string;
    totalFiles: number;
    excludedFiles: number;
  };
}

export interface RepoTreeResult {
  files: Array<{
    path: string;
    size: number;
    type: 'file' | 'dir';
  }>;
}

export interface RepoSearchResult {
  results: Array<{
    path: string;
    score: number;
    snippets: string[];
  }>;
}

export interface RepoAskResult {
  context: Array<{
    path: string;
    content: string;
    relevance: number;
  }>;
  answer: string;
}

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