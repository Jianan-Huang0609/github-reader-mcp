# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-12-19

### Added
- Initial release of GitHub Reader MCP Server
- Remote GitHub repository reading without local cloning
- Smart file filtering (exclude node_modules, dist, images, etc.)
- Full-text search using MiniSearch
- Repository summary generation
- Interactive Q&A functionality
- 6 core MCP tools:
  - `repo_open` - Open and index repository
  - `repo_tree` - View filtered file tree
  - `file_read` - Read specific file content
  - `repo_summary` - Get summary materials
  - `repo_search` - Search repository content
  - `repo_ask` - Ask questions about repository
- Concurrent file reading with rate limiting
- Configurable file size and count limits
- Support for public and private repositories
- TypeScript implementation with full type safety

### Features
- **Performance**: Concurrent requests with configurable limits
- **Security**: Read-only operations, no repository modifications
- **Flexibility**: Configurable file filters and size limits
- **Search**: Full-text search with relevance scoring
- **Integration**: Seamless MCP protocol integration