# GitHub Reader MCP 使用示例

## 基本工作流程

### 1. 打开仓库进行分析

```typescript
// 打开一个 GitHub 仓库
await repo_open({
  url: "https://github.com/owner/repo/tree/main",
  excludeGlobs: ["node_modules/**", "dist/**", "*.png", "*.jpg"],
  maxFiles: 200,
  maxFileBytes: 200 * 1024  // 200KB
});
```

### 2. 查看文件树

```typescript
// 获取过滤后的文件列表
await repo_tree({ 
  repoId: "owner/repo/main" 
});
```

### 3. 读取特定文件

```typescript
// 读取 package.json
await file_read({ 
  repoId: "owner/repo/main", 
  path: "package.json" 
});

// 读取 README.md
await file_read({ 
  repoId: "owner/repo/main", 
  path: "README.md" 
});
```

### 4. 获取仓库总结

```typescript
// 获取用于分析的总结材料
await repo_summary({ 
  repoId: "owner/repo/main" 
});
```

### 5. 搜索仓库内容

```typescript
// 搜索包含 "authentication" 的文件
await repo_search({ 
  repoId: "owner/repo/main", 
  query: "authentication", 
  limit: 10 
});
```

### 6. 询问仓库问题

```typescript
// 询问关于仓库的问题
await repo_ask({ 
  repoId: "owner/repo/main", 
  question: "How is authentication implemented in this project?" 
});
```

## 实际使用场景

### 场景 1：快速项目分析

```
1. 使用 repo_open 打开项目
2. 使用 repo_summary 获取项目概览
3. 基于总结材料生成结构化报告：
   - 项目简介
   - 技术栈分析
   - 目录结构
   - 关键模块
   - 运行和构建说明
   - 潜在风险
   - 改进建议
```

### 场景 2：代码审查

```
1. 使用 repo_open 打开项目
2. 使用 repo_search 搜索特定功能
3. 使用 file_read 深入查看相关文件
4. 使用 repo_ask 询问具体实现细节
```

### 场景 3：技术调研

```
1. 使用 repo_open 打开多个相关项目
2. 使用 repo_summary 对比项目特点
3. 使用 repo_search 查找特定技术实现
4. 使用 repo_ask 询问架构设计问题
```

## 配置选项

### 文件过滤

```typescript
// 排除特定文件类型
excludeGlobs: [
  "node_modules/**",    // 依赖目录
  "dist/**",           // 构建输出
  ".next/**",          // Next.js 构建
  "build/**",          // 构建目录
  "*.png", "*.jpg",    // 图片文件
  "*.zip", "*.tar.gz", // 压缩文件
  ".git/**",           // Git 文件
  "*.log"              // 日志文件
]
```

### 性能控制

```typescript
maxFiles: 200,           // 最大文件数
maxFileBytes: 200 * 1024 // 单文件最大大小 (200KB)
```

## 错误处理

### 常见错误及解决方案

1. **Repository not found**
   - 检查 URL 格式是否正确
   - 确认仓库是公开的或你有访问权限

2. **File not found**
   - 文件可能在过滤时被排除
   - 增加 maxFileBytes 或调整 excludeGlobs

3. **Rate limit exceeded**
   - GitHub API 限制，等待一段时间后重试
   - 考虑减少并发请求数量

## 最佳实践

1. **合理设置过滤规则**：避免读取不必要的文件
2. **控制文件大小限制**：平衡信息完整性和性能
3. **使用搜索功能**：快速定位相关代码
4. **结合多个工具**：先用总结了解全局，再用搜索深入细节
5. **保存重要信息**：将分析结果保存到本地