# 点点开黑 · 新用户学习中心

面向新用户的学习与入职申请站点，包含公开课程、两堂课程解锁、入职申请、联系留言，以及基于 Supabase 的运营后台。

线上地址：`https://www.ddkh.club/`

## 功能概览

- 首页：单个学习入口、轻量品牌形象与清晰的首屏引导。
- 顶部导航：手机和桌面都直接展示“首页 / 学习中心 / 入职申请 / 联系我们”，不再使用三横线菜单。
- 学习中心：按第一课到第三课顺序展示课程，无搜索和分类筛选；显示前两堂课程完成进度。
- 课程详情：默认从第一节课时开始，保留视频、课时列表、课程要点与相关课程；第一课不展示入职申请引导，第二、第三课展示；看完当前课程后按顺序进入下一门课程。
- 入职申请：完成前两堂课程后解锁；紧凑顶部、UID 四步指引、带三步说明的微信二维码上传、分步表单、资格题与提交回执。
- 联系我们：夹心微信二维码、微信/手机与留言的简洁表单。
- 管理后台：数据工作台、课程内容维护、入职申请回执、联系留言、成员与角色管理。

## 技术栈

- React 18 + TypeScript
- Vite 5
- React Router 6（BrowserRouter）
- Tailwind CSS 3
- Supabase（数据库、认证、素材存储）
- Video.js
- Site Admin / RBAC 组件包
- pnpm

## 快速开始

要求 Node.js 20+、pnpm 10+。

```bash
pnpm install
cp .env.example .env
```

在 `.env` 中补充 Supabase 与平台项目配置后启动：

```bash
pnpm run dev
```

终端会输出本地访问地址。平台环境已提供预览端口，开发时直接使用平台预览即可。

## 环境变量

环境变量只写入 `.env`，不要提交密钥。当前构建和运行只需要以下两个变量：

| 变量 | 用途 |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase 项目或平台代理地址 |
| `VITE_SUPABASE_ANON_KEY` | Supabase 匿名访问密钥 |

这两个变量会被 Vite 编译进前端产物，不会作为容器运行时环境变量读取；修改后需要重新构建镜像。不要在浏览器代码或构建参数中使用 service role 密钥。平台开发环境如自动注入其他 `VITE_*` 变量，不需要额外加入 Docker 构建参数。

## 常用脚本

```bash
pnpm run dev        # 本地开发
pnpm run type-check # TypeScript 类型检查
pnpm run build      # 生产构建，输出到 dist
pnpm run preview    # 预览生产构建
pnpm run lint       # Biome 静态检查
```

提交前至少执行 `pnpm run type-check`；涉及页面或资源改动时再执行 `pnpm run build`。

## 路由

公开页面：

- `/` 首页
- `/courses` 学习中心
- `/courses/:slug` 课程详情
- `/survey` 入职申请
- `/contact` 联系我们
- `/account` 用户账号页

管理后台：

- `/admin/login` 后台登录
- `/admin` 后台首页
- `/admin/forbidden` 无权限提示页
- `/admin/rbac/roles` 角色管理
- `/admin/rbac/permission` 权限管理
- `/admin/rbac/members` 成员管理
- `/admin/website-assistant/:tab` 网站助手
- `/admin/managed/course_category` 课程分类
- `/admin/managed/course` 课程
- `/admin/managed/lesson` 课时
- `/admin/managed/survey_question` 入职申请题库
- `/admin/managed/survey_response` 入职申请记录
- `/admin/managed/contact_message` 联系留言

旧地址 `/matches`、`/players`、`/players/:slug`、`/news`、`/policy` 会重定向到学习中心；`/booking`、`/recruit` 会重定向到入职申请。

## 数据与后台

数据库使用 Supabase，迁移文件位于 `supabase/migrations/`：

- `course_categories` 课程分类
- `courses` 课程
- `lessons` 课时
- `survey_questions` 入职申请题库
- `survey_responses` 入职申请记录
- `contact_messages` 联系留言

前台数据访问统一放在 `src/data/*.ts`，每个模块包含类型定义与异步读取函数。页面不直接创建 Supabase 客户端，统一使用 `src/lib/supabase.ts`。

后台能力：

- 邮箱 OTP 登录，首个完成验证的账号自动成为超级管理员。
- 新用户默认获得普通成员角色，不自动拥有后台权限。
- 成员管理支持搜索成员、分配业务角色、把普通成员设为超级管理员；系统角色受保护，不在成员页撤销或降级。
- 课程封面、课程视频与课时视频支持本地上传，也支持手动填写已有地址。
- 入职申请详情使用回执单式布局，支持复制完整回执与更新跟进状态。
- 删除采用软删除，前台不再展示但保留历史数据。

## 项目结构

```text
src/
  components/
    ui/                 基础组件，不直接修改
    common/             页面 Meta 等公共组件
    generated/          业务组件与后台组件
  data/                 数据类型与读取函数
  lib/                  Supabase 客户端等基础设施
  pages/                公开页面
  pages/site-admin/     后台页面与路由适配
  site-admin/           后台 Provider、配置与展示覆盖
supabase/migrations/    数据库迁移
index.html              站点元信息与分享卡片
public/                 字体、图标与静态资源
Dockerfile              多阶段构建：Node 构建 + Nginx 运行
docker-compose.yml      自托管 Docker Compose 配置
nginx.conf              SPA 路由回退、静态资源缓存与基础安全响应头
DEPLOYMENT.md           自托管部署、环境变量与域名接入说明
```

## 设计规范

- 主色：树莓红 `#D0335A`，深莓文字 `#3D2733`，暖白底 `#FFF7F0`，成功态深青绿 `#1F7A60`。
- 主操作按钮使用树莓红底白字，次按钮使用灰度底黑字，手机端保持完整可见。
- 字体与排版使用 `design.md`、`design.fonts.json` 和 `src/wxz-fonts.css` 的既有方案。
- 样式统一使用 Tailwind CSS，不使用 Sass/SCSS。
- 图标使用 `react-icons`，不使用 emoji 代替图标。
- 移动端优先，主要验收宽度为 390px；手机顶部直接展示四项导航；桌面内容区最大宽度 1200px。
- 文案避免极限词、虚假承诺、医疗违禁词与虚假紧迫表述。

## 分享预览

首页分享信息写在 `index.html` 的 Open Graph 与 Twitter 标签中，canonical 与 `og:url` 统一为 `https://www.ddkh.club/`。

当前分享封面使用 1200×630 的 JPG 地址，便于微信和企业微信抓取；如需换成品牌 Logo，请使用可公开访问的 1200×630 JPG/PNG 图片，并同步更新 `og:image`、`og:image:secure_url` 与 `twitter:image`。

微信与企业微信会缓存链接预览。修改封面或标题后需要重新发布，并在新的聊天窗口测试；必要时在分享地址或封面地址中加入版本参数刷新缓存。

## 部署

完整步骤、环境变量、域名接入与排障见 [DEPLOYMENT.md](./DEPLOYMENT.md)。

本地构建校验：

```bash
pnpm run type-check
pnpm run build
```

构建产物输出到 `dist/`。自托管使用多阶段 Docker 镜像（Node 构建，Nginx 运行）：

```bash
cp .env.example .env
# 填写 VITE_SUPABASE_URL、VITE_SUPABASE_ANON_KEY
docker compose up -d --build
```

默认映射到主机 `8080` 端口。容器内部由 Nginx 托管静态文件，并将 SPA 路由回退到 `index.html`；`VITE_SUPABASE_URL` 与 `VITE_SUPABASE_ANON_KEY` 仅作为构建参数传入，修改后需要重新构建镜像。

## 维护约定

- 不修改 `src/components/ui` 与 `src/components/common` 中的基础组件；业务组件放在 `src/components/generated`。
- 新增数据读取逻辑放在 `src/data`，保持 interface 与 async 函数的结构。
- 素材使用用户上传或平台素材地址，不把图片转成 base64 嵌入代码。
- 字体文件与 `src/wxz-fonts.css` 由字体交付脚本维护，不手工改写。
- 后台数据库结构变更通过迁移完成，不直接改线上表结构。
- 发布前检查首页、课程、入职申请、联系留言和后台登录是否可用。

<!-- snapshot-publish: 2026-11-24 hero-typography -->
<!-- snapshot-publish: 2026-12-04 -->"# Newcomer-learning" 
