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
# 构建镜像
docker build -t kindle-notes .

# 运行容器（挂载 Clippings.txt）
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