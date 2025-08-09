# 非遗文化传承智能体助手 - 语音转文字

一个包含前端与 Node.js 后端的本地应用，用于语音转文字与多媒体资源展示/管理。

## 功能

- 语音识别与文本转语音（模拟接口，可对接真实服务）
- 本地多媒体资源管理（图片/视频/音频/文档）
- 知识库分类与检索
- Socket.IO 实时事件广播

## 目录结构（节选）

- `index.html`：前端入口
- `server.js`：Node.js 服务（静态资源 + API）
- `resources/`：媒体与知识库
- `uploads/`：运行期上传目录（已在 `.gitignore` 中忽略）
- `js/`：前端脚本

## 环境要求

- Node.js 18+
- Git
- Git LFS（用于大文件，如视频/音频）

## 快速开始

```bash
# 安装依赖
npm install

# 启动服务（默认 http://localhost:3000）
npm run start
# 开发模式（自动重启）
npm run dev
```

启动后访问：`http://localhost:3000/index.html`

## 前端与后端地址（baseUrl）

`js/managers/apiClient.js` 中已改为“动态基址解析”：

- 优先使用 `window.API_BASE_URL`
- 其次使用当前页面同源地址 `window.location.origin`
- 最后回退 `http://localhost:3000`

如需在部署时显式指定后端地址，可在 `index.html` 中添加：

```html
<script>
  window.API_BASE_URL = "https://your-api.example.com";
</script>
```

## GitHub 上传指引（必须步骤）

1. 在 GitHub 新建空仓库（不要勾选初始化 README）
2. 本地执行：

```bat
cd /d "C:\Users\徐啟光\Desktop\语音转文字 - 副本"

:: 安装 Git LFS（一次即可）
git lfs install

:: 初始化仓库并提交
git init
git add .
git commit -m "chore: initial commit"

git branch -M main

git remote add origin https://github.com/GuangQianhui/voice-app.git
git push -u origin main
```

> 若推送提示 100MB 限制，请确认已安装并启用 Git LFS。`.gitattributes` 已默认跟踪常见音视频格式。

## 常见问题

- 端口占用：修改 `server.js` 中 `PORT` 或设置环境变量 `PORT=xxxx`
- 跨域：默认已启用 `cors`，前后端同源时无需额外配置
- 上传目录：`uploads/` 为运行期目录，默认不入库（见 `.gitignore`）
- Windows 行尾：通过 `.gitattributes` 进行规范化

## 许可证

MIT，见 `LICENSE`。
