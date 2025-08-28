# GitHub Reader MCP 标准工作流提示词

## 1. 打开与索引仓库

```
用 github-reader.repo_open 打开：
url=<仓库URL或 owner/repo/tree/branch>
max_files=250
max_file_bytes=250000
exclude_globs=["**/node_modules/**","**/dist/**","**/.next/**","**/*.png","**/*.jpg","**/*.pdf","**/*.zip"]
include_globs=["**/*"]

目标：只读文本文件，优先 README、docs、examples、docker、配置与脚本。
完成后回我 {repo id, file_count, readable_examples}。
```

## 2. 生成"交付报告"

```
对上一步的 repo，调用 github-reader.repo_report。
要求输出遵循《交付报告模板》，并在每一节末尾列出引用文件路径。
如果某节信息缺失，请明确写"未发现"，并建议应查找的文件名。
```

## 3. 交互问答

```
对 repo 调用 github-reader.repo_ask：
question="<你的具体问题>"
请用 contexts 中的片段回答，并在答案末尾给出引用路径清单。
若信息不足，优先建议我去看哪些文件或运行哪些命令。
```

## 4. 针对 RAG 类项目的特殊提示

```
对 repo 调用 github-reader.repo_ask，重点关注以下方面：
question="这个项目的 RAG 架构是怎样的？包括嵌入模型、检索策略、重排机制、数据流程等"

然后继续问：
question="如何快速部署和运行这个项目？包括环境要求、安装步骤、配置选项等"

最后问：
question="这个项目的主要创新点和优势是什么？"
```

## 5. 快速评估提示

```
对 repo 调用 github-reader.repo_ask：
question="这个项目的主要功能是什么？适合什么场景使用？"

然后问：
question="如何快速上手这个项目？需要什么环境？"

最后问：
question="这个项目的技术栈和架构是怎样的？"
```

## 6. 代码分析提示

```
对 repo 调用 github-reader.repo_ask：
question="这个项目的核心代码结构是怎样的？主要模块有哪些？"

然后问：
question="这个项目的 API 接口有哪些？如何使用？"

最后问：
question="这个项目的配置选项有哪些？如何自定义？"
```

## 7. 部署指南提示

```
对 repo 调用 github-reader.repo_ask：
question="这个项目支持哪些部署方式？Docker、本地、云端？"

然后问：
question="部署这个项目需要什么环境变量和配置文件？"

最后问：
question="如何验证部署是否成功？有什么测试方法？"
```

## 8. 集成指南提示

```
对 repo 调用 github-reader.repo_ask：
question="这个项目如何与其他系统集成？支持什么协议？"

然后问：
question="这个项目提供什么 SDK 或 API？如何使用？"

最后问：
question="这个项目支持什么插件或扩展机制？"
```

## 使用说明

1. **复制粘贴**: 直接复制上述提示词到 Cursor 中使用
2. **替换参数**: 将 `<仓库URL>` 替换为实际的 GitHub 仓库地址
3. **按顺序执行**: 先执行步骤 1，再执行步骤 2，最后根据需要执行步骤 3
4. **自定义问题**: 在步骤 3 中替换 `<你的具体问题>` 为实际的问题

## 输出格式

- **步骤 1**: 返回仓库 ID 和文件统计信息
- **步骤 2**: 返回完整的 Markdown 格式项目分析报告
- **步骤 3**: 返回基于上下文的问答结果，包含引用路径