#!/bin/bash

# Setup Git repository for GitHub Reader MCP

echo "🚀 Setting up Git repository for GitHub Reader MCP..."

# Initialize Git repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: GitHub Reader MCP Server

- Remote GitHub repository reading without local cloning
- Smart file filtering and search capabilities
- MCP protocol integration with 6 core tools
- TypeScript implementation with full type safety
- Performance optimized with concurrent requests
- Security focused with read-only operations"

echo "✅ Git repository initialized successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Create a new repository on GitHub"
echo "2. Add remote origin: git remote add origin https://github.com/your-username/github-reader-mcp.git"
echo "3. Push to GitHub: git push -u origin main"
echo "4. Update package.json with your GitHub username and email"
echo "5. Update README.md badges and links"
echo ""
echo "🎉 Your project is ready for GitHub!"