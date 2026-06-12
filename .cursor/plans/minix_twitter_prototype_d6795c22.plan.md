---
name: miniX twitter prototype
overview: 用 Next.js 全栈(App Router + Route Handlers REST API) + React + SQLite(Prisma) 实现一个精简版推特：用户可注册/登录、发/编辑/删推文、关注他人，并查看由所关注用户推文按时间倒序聚合的时间线。认证用存库的随机 token + TTL，支持 logout 主动失效。
todos:
  - id: scaffold
    content: 初始化 Next.js(App Router, TypeScript) 项目，安装 prisma/@prisma/client、bcrypt 等依赖，配置 SQLite
    status: in_progress
  - id: schema
    content: 编写 prisma/schema.prisma(User/Tweet/Follow/Session)并生成 migration 与 client，添加 lib/db.ts 单例
    status: pending
  - id: services
    content: 实现 lib/services 下 UserService/TweetService/AuthService/FeedService 业务逻辑
    status: pending
  - id: auth-util
    content: 实现 lib/auth.ts:Bearer token 解析、Session 过期校验、requireAuth 包装
    status: pending
  - id: api-auth
    content: 实现 /api/auth 的 register/login/logout Route Handlers
    status: pending
  - id: api-users
    content: 实现 /api/users 相关路由:搜索/资料/更新/删除/follow/unfollow/following/tweets
    status: pending
  - id: api-tweets-feed
    content: 实现 /api/tweets(post/edit/delete, owner 校验)与 /api/feed 聚合路由
    status: pending
  - id: frontend
    content: 实现 React 页面:register/login、首页 Feed+发推、用户主页(关注/编辑/删除)、search,含 apiClient 与 token 处理
    status: pending
  - id: seed-verify
    content: 添加少量 seed 数据并手动验证完整闭环:注册->登录->发推->关注->Feed 正确倒序聚合
    status: pending
isProject: false
---

# miniX —— 精简版推特原型

## 目标与定位
作品展示用途，强调**清晰的分层结构**与**合理的服务划分**。核心闭环：注册/登录 -> 发推 -> 关注他人 -> 看到关注对象的推文按时间倒序聚合的 Feed。

## 技术栈
- 全栈框架：Next.js (App Router)，用 Route Handlers (`app/api/**/route.ts`) 提供 REST API，React 页面同一仓库。
- 数据库：SQLite，通过 Prisma 访问(类型安全，showcase 友好)。
- 认证：DB 存储的随机 token + `expires_at`(TTL)，可被 logout 主动删除失效。
- 密码：`bcrypt` 哈希存储。

## 数据模型

```mermaid
erDiagram
    User ||--o{ Tweet : authors
    User ||--o{ Session : has
    User ||--o{ Follow : "follower"
    User ||--o{ Follow : "followee"

    User {
      string id PK
      string username UK
      string passwordHash
      datetime createdAt
    }
    Tweet {
      string id PK
      string authorId FK
      string content
      datetime createdAt
      datetime updatedAt
    }
    Follow {
      string followerId FK
      string followeeId FK
      datetime createdAt
    }
    Session {
      string token PK
      string userId FK
      datetime expiresAt
    }
```

- `Follow` 复合主键 `(followerId, followeeId)`，不允许关注自己。
- 仅需 following 方向(`get_follow_list` = 我关注的人)，不做粉丝列表。

## 分层架构
- DB 层：`prisma/schema.prisma` + 单例 `lib/db.ts`。
- Service 层(`lib/services/`)：纯业务逻辑，便于 showcase 展示服务边界。
  - `UserService`：register / getById / searchByUsername(发现可关注的人) / update / delete / follow / unfollow / getFollowing
  - `TweetService`：post / edit(owner) / delete(owner) / getTweetsByUser(userId) ← 你定义的"Search"服务
  - `AuthService`：login(username/password) -> {token, expiresAt} / logout(token) / verify(token)
  - `FeedService`：getFeed(userId, limit) —— 取 following 集合，按 `authorId IN (...) ORDER BY createdAt DESC LIMIT N` 聚合(语义等价于"遍历每个关注者调用 getTweetsByUser 再归并排序"，但单条查询更高效)。
- API 层(Route Handlers)：解析请求、鉴权、调 Service、返回 JSON + HTTP 状态码。
- 鉴权工具 `lib/auth.ts`：从 `Authorization: Bearer <token>` 解析并校验 Session 未过期，提供 `requireAuth()` 包装。

## REST API 设计
- Auth
  - `POST /api/auth/register` -> 创建用户
  - `POST /api/auth/login` -> `{ token, expiresAt }`
  - `POST /api/auth/logout` (auth) -> 删除当前 token
- Users
  - `GET /api/users?q=<name>` -> 按 username 模糊搜索(用于找人关注)
  - `GET /api/users/:id` -> 用户资料
  - `PATCH /api/users/:id` (auth, 本人) -> 更新(改用户名/密码)
  - `DELETE /api/users/:id` (auth, 本人) -> 删除账号
  - `POST /api/users/:id/follow` (auth) / `DELETE /api/users/:id/follow` (auth)
  - `GET /api/users/:id/following` -> 关注列表
  - `GET /api/users/:id/tweets` -> 该用户所有推文(= TweetService.getTweetsByUser)
- Tweets
  - `POST /api/tweets` (auth) -> `{ id, ... }`
  - `PATCH /api/tweets/:id` (auth, owner)
  - `DELETE /api/tweets/:id` (auth, owner)
- Feed
  - `GET /api/feed` (auth) -> 关注对象推文倒序聚合，返回最近 N 条(原型不做分页)

错误约定：401 未认证 / 403 越权(非 owner、非本人) / 404 不存在 / 409 用户名冲突 / 400 校验失败。

## 前端页面(React, App Router)
- `/register`、`/login`：表单，登录成功把 token 存 `localStorage`。
- `/`(首页 Feed)：调用 `GET /api/feed`，列表展示；顶部内联发推框。
- `/users/[id]`：用户资料 + 其推文列表 + 关注/取关按钮；本人页可编辑/删除自己的推文。
- `/search`：按用户名搜人并关注。
- 一个轻量 `apiClient` 统一带上 token、处理 401 跳登录。

## 关键设计决策(已与你确认)
- Feed 只含关注对象、不含自己；不分页，返回最近 N 条。
- 认证用 DB token + TTL，logout 删 Session。
- User 字段极简：id / username / passwordHash / createdAt。
- 保留 Tweet 的 edit + delete(体现 CRUD 完整性)。
- 新增的小补充：为了让"关注"流程可用，加入 `GET /api/users?q=` 用户名搜索做用户发现(原规划缺失)。

## 范围之外(本版不做)
likes / reply / retweet、头像与个人简介、粉丝列表与计数、Feed 分页、推文全文搜索、刷新 token。