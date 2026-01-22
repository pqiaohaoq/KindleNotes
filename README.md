# Kindle 笔记展示

从 Kindle 导出的 My Clippings.txt 文件展示工具。

## 快速开始

### 本地运行
```bash
npm install
npm start
```
然后打开 http://localhost:3000

### Docker 运行
```bash
# 使用构建的镜像
docker run -d -p 3000:3000 -v /path/to/Clippings.txt:/app/Clippings.txt --name kindle-notes <your-dockerhub-username>/kindle-notes:latest

# 或者本地构建
docker build -t kindle-notes .
docker run -d -p 3000:3000 -v /path/to/Clippings.txt:/app/Clippings.txt --name kindle-notes kindle-notes
```

访问 http://localhost:3000

## 使用方式

1. 将 Kindle 的 `Clippings.txt` 文件放到项目根目录（本地）或通过 `-v` 挂载（Docker）
2. 启动服务
3. 浏览器打开 http://localhost:3000

## Clippings.txt 获取方式

1. 连接 Kindle 到电脑
2. 在文件系统中找到 `documents/My Clippings.txt`
3. 重命名为 `Clippings.txt` 并复制到电脑上

## GitHub Actions 自动构建

代码推送到 main/master 分支或打 tag 时，会自动构建并推送镜像到 Docker Hub。

### 配置 Secrets

在 GitHub 仓库 Settings > Secrets and variables > Actions 中添加：
- `DOCKER_USERNAME`: Docker Hub 用户名
- `DOCKER_PASSWORD`: Docker Hub 密码或 Access Token