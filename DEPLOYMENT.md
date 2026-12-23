# 部署说明

本文档说明如何把「点点开黑 · 新用户学习中心」作为纯前端 SPA 部署到自托管服务器或容器平台。

站点使用 React、Vite 和 Supabase。数据库、邮箱 OTP 登录、课程视频与微信二维码存储均在 Supabase 侧，运行容器不包含数据库，也不保存数据库密钥。容器只负责提供构建后的静态文件。

## 1. 部署前提

- 服务器已安装 Docker 24+ 和 Docker Compose v2；本机只做构建校验时需要 Node.js 20+、pnpm 10+。
- 已准备好 Supabase 项目，并完成 `supabase/migrations/` 中的数据库迁移、RBAC、邮箱 OTP 与 Storage bucket 配置。
- 已取得前端可用的 `VITE_SUPABASE_URL` 和 `VITE_SUPABASE_ANON_KEY`。
- 对外域名、DNS 解析和 HTTPS 证书由域名侧或前置反向代理负责。

## 2. 环境变量

只需配置两个构建时变量：

| 变量 | 说明 |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase 项目地址或平台代理地址 |
| `VITE_SUPABASE_ANON_KEY` | Supabase 匿名访问密钥 |

```bash
cp .env.example .env
```

在 `.env` 中填写上述两个值。仓库已通过 `.gitignore` 和 `.dockerignore` 排除 `.env` 与 `.env.*`，不要把真实配置提交到代码仓库。

注意：

- `VITE_*` 变量会在 `pnpm run build` 时编译进前端静态资源，不是容器运行时环境变量。
- 修改 `.env` 后必须重新构建镜像，仅重启容器不会生效。
- `VITE_SUPABASE_ANON_KEY` 会出现在浏览器代码中，必须继续依赖 Supabase RLS 和 Storage 策略保护数据。
- 不要在前端、构建参数或镜像中放入 service role 密钥或其他服务端密钥。
- 平台开发环境如自动注入其他 `VITE_*` 变量，不需要额外传入 Docker 构建参数。

## 3. Docker Compose 部署

### 3.1 构建并启动

```bash
docker compose config
docker compose up -d --build
```

`docker compose config` 会校验 `.env` 是否已填写必填变量，并展开最终构建参数。

默认映射：

- 主机端口：`8080`
- 容器端口：`80`
- 容器名：`diandian-kaihei-learning`

如需修改主机端口：

```bash
WEB_PORT=8090 docker compose up -d --build
```

### 3.2 查看状态和日志

```bash
docker compose ps
docker compose logs -f web
```

镜像内置健康检查，通过访问容器内 Nginx 的 `/` 判断服务是否可用。启动后等待约 10 秒，再确认状态为 `healthy`：

```bash
docker inspect --format '{{.State.Health.Status}}' diandian-kaihei-learning
```

也可以从主机直接检查：

```bash
curl -I http://127.0.0.1:8080/
```

## 4. 直接使用 Docker 构建

不使用 Compose 时，先读取 `.env`，再显式传入两个构建参数：

```bash
set -a
. ./.env
set +a

docker build \
  --build-arg VITE_SUPABASE_URL="$VITE_SUPABASE_URL" \
  --build-arg VITE_SUPABASE_ANON_KEY="$VITE_SUPABASE_ANON_KEY" \
  -t diandian-kaihei-learning:latest .

docker run -d \
  --name diandian-kaihei-learning \
  -p 8080:80 \
  --restart unless-stopped \
  diandian-kaihei-learning:latest
```

缺少任一构建参数时，Dockerfile 会在构建阶段直接失败，避免生成无法连接 Supabase 的镜像。

## 5. 镜像与文件说明

- `Dockerfile`：多阶段构建。`node:20-alpine` 安装依赖并执行 Vite 构建，`nginx:1.27-alpine` 托管 `dist/`。
- `docker-compose.yml`：读取 `.env` 中的构建参数，支持 `WEB_PORT` 和 `WEB_IMAGE` 覆盖。
- `nginx.conf`：写入容器 `/etc/nginx/conf.d/default.conf`，负责 SPA 路由回退、gzip、静态资源缓存和基础安全响应头。
- `.dockerignore`：排除 `node_modules`、`dist`、`.git`、`.env` 等不需要进入构建上下文的内容。

## 6. Nginx 与路由

容器内 Nginx 的关键行为：

- `/assets/`：长期缓存，文件名带内容哈希。
- `/fonts/`：缓存 30 天。
- `/index.html`：不缓存，保证发布后能获取新的入口文件。
- 其他路径：`try_files $uri $uri/ /index.html`，支持 `/courses/first-day-at-diandian` 等前端路由直接访问和刷新。
- 根路径 `/` 可直接作为健康检查地址。
- 站点没有本地 API 代理；浏览器直接访问 `VITE_SUPABASE_URL` 对应的 Supabase 服务。

如果前置反向代理还配置了额外缓存，不要缓存 `/index.html` 和未知前端路由的 HTML 响应；`/assets/` 带哈希文件可以长期缓存。

## 7. 域名与 HTTPS

仓库中的 Nginx 只监听 HTTP 80，不包含证书。生产环境建议由云负载均衡、Caddy、Traefik 或主机 Nginx 终止 TLS，再把请求转发到 `127.0.0.1:8080` 或容器 `80` 端口。

前置 Nginx 示例：

```nginx
server {
    listen 443 ssl http2;
    server_name www.ddkh.club;

    ssl_certificate /path/to/fullchain.pem;
    ssl_certificate_key /path/to/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

需要确认：

- `www.ddkh.club` 与站点 `index.html` 中的 canonical、分享地址保持一致。
- 所有前端路径都转发到本容器，不要只代理 `/`，否则刷新课程详情等路径会 404。
- HTTPS 证书续期由前置代理或证书管理服务负责。
- 如使用平台托管发布，则按平台发布流程操作，不需要维护自建容器。

## 8. 发布更新与回滚

### 8.1 发布新版本

```bash
git pull
pnpm run type-check
pnpm run build
docker compose up -d --build
```

构建完成后，Compose 会替换容器；健康检查通过后再确认线上页面。

### 8.2 使用镜像标签回滚

发布前可构建带版本号的镜像：

```bash
WEB_IMAGE=diandian-kaihei-learning:20261223 docker compose build
WEB_IMAGE=diandian-kaihei-learning:20261223 docker compose up -d --no-build
```

需要回滚时，将 `WEB_IMAGE` 改为上一版镜像标签，再执行：

```bash
WEB_IMAGE=diandian-kaihei-learning:<上一版标签> docker compose up -d --no-build
```

### 8.3 数据库变更

本仓库的 Supabase 表结构、RLS 和业务函数通过 `supabase/migrations/` 管理。数据库迁移不由应用容器启动时自动执行；发布前应按平台或 Supabase 流程单独完成迁移，再发布前端。

## 9. 上线检查

- `pnpm run type-check` 和 `pnpm run build` 通过。
- `docker compose ps` 显示容器为 `healthy`。
- `/`、`/courses`、`/courses/first-day-at-diandian`、`/survey`、`/contact` 可正常打开。
- 直接刷新课程详情地址不会返回 404。
- 页面可以读取课程数据，课程视频和微信二维码上传可以访问 Supabase Storage。
- `/admin/login` 可以发起邮箱 OTP 登录，后台接口与 RBAC 权限正常。
- 首页分享卡片和 canonical 地址为 `https://www.ddkh.club/`。

## 10. 常见问题

### 构建失败：缺少构建参数

确认 `.env` 已包含 `VITE_SUPABASE_URL` 和 `VITE_SUPABASE_ANON_KEY`，或直接使用 `docker build --build-arg` 传入。修改后重新执行 `docker compose up -d --build`。

### 页面可以打开，但课程或后台数据为空

先检查浏览器网络请求中的 Supabase 地址是否可访问，再核对 `.env` 的值与当前环境是否一致。修改配置后需要重新构建镜像；同时确认对应 Supabase 表、RLS 与 Storage 策略已配置。

### 刷新前端路由返回 404

确认请求经过的容器 Nginx 未被前置代理改写，并保留 `try_files $uri $uri/ /index.html`。前置代理应把所有前端路径转发到应用容器，而不是只代理根路径。

### 发布后仍看到旧内容

确认已重新构建镜像，并检查浏览器或前置 CDN 是否缓存了 `/index.html`。带哈希的 `/assets/` 可以长期缓存，入口 HTML 不应长期缓存。

### 容器状态不是 healthy

查看 `docker compose logs -f web`，确认 Nginx 配置无语法错误、80 端口正常监听，并检查容器内 `wget -qO- http://127.0.0.1/` 是否返回入口页。
