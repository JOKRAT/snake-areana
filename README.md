# SnakeArena 🐍

经典贪吃蛇竞技游戏 — 支持单人模式与多人在线对战。

## 项目状态

当前开发阶段：**v0.1 — 核心玩法**（单人模式 + AI）

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## 项目结构

```
snakearena/
├── client/     # 客户端（Vite + TypeScript + Canvas）
├── server/     # 游戏服务器（Node.js + WebSocket）
├── shared/     # 共享代码（类型、常量、协议）
├── docs/       # 设计文档
└── assets/     # 静态资源
```

## 版本路线

| 版本 | 内容 |
|------|------|
| v0.1 | 单人模式 + AI 核心玩法 |
| v0.2 | 联机对战（WebSocket + 房间系统） |
| v0.3 | 道具系统 + 排行 + 多地图 |
| v1.0 | Windows 桌面版（Electron） |
| v2.0 | 微信小程序适配 |

## 技术栈

- **语言**: TypeScript
- **客户端**: Canvas 2D + Vite
- **服务端**: Node.js + WebSocket
- **桌面端**: Electron
- **数据库**: MySQL + Redis

## License

MIT
