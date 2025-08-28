# Contributing to GitHub Reader MCP

Thank you for your interest in contributing to GitHub Reader MCP! This document provides guidelines and information for contributors.

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- TypeScript knowledge
- Understanding of MCP (Model Context Protocol)

### Development Setup

1. **Fork and Clone**
   ```bash
   git clone https://github.com/your-username/github-reader-mcp.git
   cd github-reader-mcp
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Build the Project**
   ```bash
   npm run build
   ```

4. **Test Locally**
   ```bash
   npm start
   ```

## Development Workflow

### Code Style

- Use TypeScript for all new code
- Follow existing code style and patterns
- Use meaningful variable and function names
- Add JSDoc comments for public APIs

### Testing

- Write tests for new features
- Ensure all tests pass before submitting PR
- Test with both public and private repositories

### Git Workflow

1. Create a feature branch from `main`
2. Make your changes
3. Add tests if applicable
4. Update documentation
5. Submit a pull request

## Project Structure

```
src/
├── index.ts          # MCP server entry point
├── types.ts          # TypeScript type definitions
├── github-api.ts     # GitHub API wrapper
└── repo-manager.ts   # Repository management logic
```

## Adding New Features

### New MCP Tools

1. Add tool definition in `src/index.ts`
2. Implement handler method
3. Update types in `src/types.ts` if needed
4. Add tests
5. Update documentation

### Example Tool Addition

```typescript
// In setupToolHandlers()
{
  name: 'new_tool',
  description: 'Description of the new tool',
  inputSchema: {
    type: 'object',
    properties: {
      // Define input parameters
    },
    required: ['required_param']
  }
}

// Add handler
case 'new_tool':
  return await this.handleNewTool(args as NewToolParams);
```

## Reporting Issues

When reporting issues, please include:

- GitHub repository URL (if applicable)
- Error messages
- Steps to reproduce
- Expected vs actual behavior
- Environment information (OS, Node.js version)

## Pull Request Guidelines

- Provide a clear description of changes
- Include tests for new functionality
- Update documentation as needed
- Ensure code builds successfully
- Follow the existing code style

## Code of Conduct

- Be respectful and inclusive
- Focus on constructive feedback
- Help others learn and grow
- Follow the project's coding standards

## License

By contributing to this project, you agree that your contributions will be licensed under the MIT License.