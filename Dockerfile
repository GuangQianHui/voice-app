# 使用官方Node.js运行时作为基础镜像
FROM node:18-alpine

# 设置工作目录
WORKDIR /app

# 复制package.json和package-lock.json
COPY package*.json ./

# 安装依赖
RUN npm ci --only=production

# 复制资源服务器的package.json
COPY resources-server/package*.json ./resources-server/

# 安装资源服务器依赖
RUN cd resources-server && npm ci --only=production

# 复制源代码
COPY . .

# 创建必要的目录
RUN mkdir -p uploads resources-server/resources

# 设置环境变量
ENV NODE_ENV=production
ENV PORT=3000
ENV RESOURCE_SERVER_PORT=3001

# 暴露端口
EXPOSE 3000 3001

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/api/status || exit 1

# 启动命令
CMD ["npm", "start"]
