# 独立资源服务器

这是一个专门用于管理非遗文化资源的独立Node.js服务器，提供完整的RESTful API接口。

## 功能特性

- 🎯 **独立运行**: 完全独立的服务器，不依赖主项目
- 📁 **资源管理**: 支持图片、视频、音频、文档等多种文件类型
- 🔍 **搜索功能**: 支持按标题、描述、标签搜索资源
- 📊 **统计信息**: 提供详细的资源统计信息
- 🔄 **实时同步**: 使用Socket.IO实现实时数据同步
- 🛡️ **安全防护**: 包含速率限制、CORS配置等安全措施

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 启动服务器

```bash
# 开发模式（自动重启）
npm run dev

# 生产模式
npm start
```

服务器将在 `http://localhost:3001` 启动

## API接口

### 基础信息

- **服务器状态**: `GET /api/status`
- **API基础URL**: `http://localhost:3001/api`

### 资源管理

#### 获取所有资源
```
GET /api/resources/load-all?limit=100
```

#### 获取特定分类资源
```
GET /api/resources/:category
```

#### 添加资源
```
POST /api/resources/:category
Content-Type: multipart/form-data

参数:
- file: 文件（可选）
- title: 标题
- description: 描述
- tags: 标签（逗号分隔）
```

#### 更新资源
```
PUT /api/resources/:category/:id
Content-Type: multipart/form-data

参数:
- file: 文件（可选）
- title: 标题
- description: 描述
- tags: 标签
```

#### 删除资源
```
DELETE /api/resources/:category/:id
```

#### 搜索资源
```
GET /api/resources/search?q=关键词&category=分类名
```

#### 获取统计信息
```
GET /api/resources/stats
```

## 支持的文件类型

### 图片
- JPEG, PNG, GIF, WebP, BMP, SVG

### 视频
- MP4, AVI, MOV, WMV, FLV, MKV, WebM

### 音频
- MP3, WAV, OGG, AAC, FLAC, M4A

### 文档
- PDF, DOC, DOCX, TXT, RTF, ODT

## 目录结构

```
resources-server/
├── resources/           # 资源文件目录
│   ├── images/         # 图片文件
│   ├── videos/         # 视频文件
│   ├── audio/          # 音频文件
│   ├── documents/      # 文档文件
│   └── knowledge/      # 知识库数据
│       ├── traditionalFoods/
│       ├── traditionalCrafts/
│       ├── traditionalOpera/
│       ├── traditionalFestivals/
│       ├── traditionalMedicine/
│       └── traditionalArchitecture/
├── server.js           # 服务器主文件
├── package.json        # 项目配置
└── README.md          # 说明文档
```

## 配置选项

### 环境变量

- `PORT`: 服务器端口（默认: 3001）

### 安全配置

- 速率限制: 15分钟内最多100个请求
- CORS: 支持跨域请求
- 文件大小限制: 100MB
- 文件类型验证

## 与主项目集成

在主项目中，需要更新API端点地址：

```javascript
// 原来的地址
const API_BASE = '/api';

// 更新为独立服务器地址
const API_BASE = 'http://localhost:3001/api';
```

## 开发说明

### 添加新的资源分类

1. 在 `resources/knowledge/` 下创建新的分类目录
2. 在分类目录中创建 `data.json` 文件
3. 服务器会自动加载新的分类

### 自定义文件存储路径

修改 `server.js` 中的 `storage` 配置：

```javascript
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // 自定义存储路径逻辑
    }
});
```

## 故障排除

### 常见问题

1. **端口被占用**: 修改 `PORT` 环境变量或 `server.js` 中的端口号
2. **文件上传失败**: 检查文件大小和类型是否符合要求
3. **CORS错误**: 确认客户端地址在CORS配置中

### 日志查看

服务器会输出详细的日志信息，包括：
- 资源加载状态
- API请求记录
- 错误信息

## 许可证

MIT License
