# GitHub Reader MCP Server

[![CI](https://github.com/Jianan-Huang0609/github-reader-mcp/workflows/CI/badge.svg)](https://github.com/Jianan-Huang0609/github-reader-mcp/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![npm version](https://badge.fury.io/js/github-reader-mcp.svg)](https://badge.fury.io/js/github-reader-mcp)

A powerful Model Context Protocol (MCP) server for reading and analyzing GitHub repositories remotely. This tool enables AI assistants to understand, search, and interact with GitHub repositories without requiring local cloning.

## ✨ Features

- **🔍 Remote Repository Reading**: Read GitHub repositories without cloning locally
- **🧠 Smart File Filtering**: Automatically exclude generated files, binaries, and large files
- **🔎 Full-Text Search**: Search across repository files using MiniSearch
- **📊 Repository Analysis**: Generate summary materials for project analysis
- **💬 Interactive Q&A**: Ask questions about repository content
- **⚡ Performance Optimized**: Concurrent requests with rate limiting
- **🔒 Security First**: Read-only operations, no repository modifications

## 🚀 Quick Start

### Installation

```bash
npm install -g github-reader-mcp
```

### Configuration

Add to your Cursor `mcp.json`:

```json
{
  "github-reader": {
    "command": "node",
    "args": ["./dist/index.js"],
    "env": {
      "GITHUB_TOKEN": "your_github_token_here"
    }
  }
}
```

### Usage

```typescript
// 1. Open repository
await repo_open({
  url: "https://github.com/owner/repo/tree/main",
  excludeGlobs: ["node_modules/**", "dist/**", "*.png"],
  maxFiles: 200,
  maxFileBytes: 200 * 1024
});

// 2. Get summary
await repo_summary({ repoId: "owner/repo/main" });

// 3. Search content
await repo_search({ 
  repoId: "owner/repo/main", 
  query: "authentication" 
});

// 4. Ask questions
await repo_ask({ 
  repoId: "owner/repo/main", 
  question: "How is authentication implemented?" 
});
```

## 🛠️ MCP Tools

### Core Tools

| Tool | Description | Parameters |
|------|-------------|------------|
| `repo_open` | Open and index repository | `url`, `owner`, `repo`, `ref`, `excludeGlobs`, `maxFiles`, `maxFileBytes` |
| `repo_tree` | View filtered file tree | `repoId` |
| `file_read` | Read specific file | `repoId`, `path` |
| `repo_summary` | Get summary materials | `repoId` |
| `repo_search` | Search repository content | `repoId`, `query`, `limit` |
| `repo_ask` | Ask questions about repository | `repoId`, `question` |

### Example Workflows

#### Project Analysis
```typescript
// Complete project analysis workflow
const repoId = await repo_open({
  url: "https://github.com/owner/project/tree/main"
});

const summary = await repo_summary({ repoId });
// Generate structured report based on summary
```

#### Code Review
```typescript
// Code review workflow
const results = await repo_search({
  repoId: "owner/repo/main",
  query: "security vulnerability",
  limit: 10
});

for (const result of results) {
  const content = await file_read({
    repoId: "owner/repo/main",
    path: result.path
  });
  // Analyze specific files
}
```

## 🔧 Configuration

### File Filtering

Default exclusions:
```typescript
excludeGlobs: [
  "node_modules/**",    // Dependencies
  "dist/**",           // Build outputs
  ".next/**",          // Next.js builds
  "build/**",          // Build directories
  "*.png", "*.jpg",    // Images
  "*.zip", "*.tar.gz", // Archives
  ".git/**",           // Git files
  "*.log"              // Logs
]
```

### Performance Settings

```typescript
maxFiles: 200,           // Maximum files to read
maxFileBytes: 200 * 1024 // Maximum file size (200KB)
```

## 🔐 Security

- **Read-only Operations**: Never modifies repositories
- **Token Permissions**: Only requires `repo:read` for private repos
- **Public Repos**: No token required
- **Content Filtering**: Automatically excludes sensitive files
- **Rate Limiting**: Respects GitHub API limits

## 📦 Installation

### From Source

```bash
git clone https://github.com/Jianan-Huang0609/github-reader-mcp.git
cd github-reader-mcp
npm install
npm run build
```

### Global Installation

```bash
npm install -g github-reader-mcp
```

## 🧪 Development

```bash
# Clone repository
git clone https://github.com/Jianan-Huang0609/github-reader-mcp.git
cd github-reader-mcp

# Install dependencies
npm install

# Build project
npm run build

# Run in development mode
npm run dev

# Run tests
npm test
```

## 📚 Documentation

- [Usage Examples](USAGE_EXAMPLES.md) - Detailed usage examples
- [API Reference](docs/API.md) - Complete API documentation
- [Contributing](CONTRIBUTING.md) - How to contribute
- [Changelog](CHANGELOG.md) - Version history

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Model Context Protocol](https://modelcontextprotocol.io/) - For the MCP specification
- [MiniSearch](https://lucaong.github.io/minisearch/) - For full-text search capabilities
- [GitHub API](https://docs.github.com/en/rest) - For repository access

## 📞 Support

- 📧 Email: jianan.huang@example.com
- 🐛 Issues: [GitHub Issues](https://github.com/Jianan-Huang0609/github-reader-mcp/issues)
- 📖 Documentation: [GitHub Wiki](https://github.com/Jianan-Huang0609/github-reader-mcp/wiki)

---

**Made with ❤️ for the AI development community**