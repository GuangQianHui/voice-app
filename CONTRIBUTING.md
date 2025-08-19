# 贡献指南

感谢您对非遗文化传承智能体助手项目的关注！我们欢迎所有形式的贡献。

## 如何贡献

### 报告问题

如果您发现了 bug 或有功能建议，请：

1. 在 GitHub Issues 中搜索是否已有相关问题
2. 如果没有，请创建新的 Issue
3. 使用清晰的标题描述问题
4. 提供详细的复现步骤
5. 包含错误信息和截图（如果适用）

### 提交代码

1. **Fork 项目**

   - 点击 GitHub 页面右上角的"Fork"按钮
   - 将项目复制到您的 GitHub 账户

2. **创建分支**

   ```bash
   git clone https://github.com/GuangQianhui/voice-to-text-app.git
   cd voice-to-text-app
   git checkout -b feature/新功能名称
   ```

3. **开发功能**

   - 编写代码
   - 添加测试（如果适用）
   - 确保代码符合项目规范

4. **提交更改**

   ```bash
   git add .
   git commit -m "feat: 添加新功能描述"
   git push origin feature/新功能名称
   ```

5. **创建 Pull Request**
   - 在 GitHub 上创建 Pull Request
   - 填写详细的描述
   - 等待代码审查

## 代码规范

### JavaScript/Node.js

- 使用 ES6+语法
- 遵循 Airbnb JavaScript Style Guide
- 使用有意义的变量和函数名
- 添加适当的注释

### 提交信息格式

```
type(scope): description

[optional body]

[optional footer]
```

类型包括：

- `feat`: 新功能
- `fix`: 修复 bug
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 代码重构
- `test`: 测试相关
- `chore`: 构建过程或辅助工具的变动

### 文件命名

- 使用 kebab-case 命名文件
- 组件使用 PascalCase
- 常量使用 UPPER_SNAKE_CASE

## 开发环境设置

1. **安装依赖**

   ```bash
   npm install
   ```

2. **启动开发服务器**

   ```bash
   # 主应用
   npm run dev

   # 资源服务器
   npm run dev:resources
   ```

3. **运行测试**（如果有）
   ```bash
   npm test
   ```

## 项目结构

请遵循现有的项目结构：

```
voice-to-text-app/
├── server.js                 # 主服务器
├── index.html               # 前端界面
├── css/                     # 样式文件
├── resources-server/        # 资源服务器
│   ├── server.js           # 资源服务器
│   ├── resources/          # 资源文件
│   └── package.json        # 资源服务器配置
└── uploads/                # 上传目录
```

## 功能开发指南

### 添加新功能

1. 在相应目录创建新文件
2. 更新相关配置文件
3. 添加必要的文档
4. 更新 README.md（如果适用）

### 修复 bug

1. 确认问题存在
2. 创建最小复现示例
3. 修复问题
4. 添加测试（如果适用）

## 文档贡献

我们欢迎文档改进：

- 修复拼写错误
- 改进说明清晰度
- 添加示例代码
- 翻译文档

## 社区准则

- 尊重所有贡献者
- 使用友好和包容的语言
- 接受建设性批评
- 专注于项目改进

## 许可证

通过贡献代码，您同意您的贡献将在 MIT 许可证下发布。

## 联系方式

如有问题，请通过以下方式联系：

- GitHub Issues
- 邮箱：xuqiguang9@gmail.com

感谢您的贡献！
