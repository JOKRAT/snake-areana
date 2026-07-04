# SnakeArena 🐍

经典贪吃蛇竞技游戏 — 单人模式 + AI 对战。

**v0.1** 实现了核心玩法闭环，可在浏览器中直接游玩。

---

## 🎮 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器
npm run dev

# 3. 浏览器打开 http://localhost:3000
```

## 🕹️ 操作方式

| 操作 | 按键 |
|------|------|
| **控制方向** | 🖱️ 移动鼠标 |
| **加速** | ␣ 空格键（消耗身体掉资源） |
| **确认/开始** | ↵ Enter |
| **放弃观战** | ↵ Enter |

## ✨ v0.1 功能

- ✅ 单人模式：1 玩家 + 1~9 AI
- ✅ 丝滑移动（平滑转向，Slither.io 风格）
- ✅ 三級资源系统（普通+1 / 中+3 / 大+8），自动补充
- ✅ 加速机制（提升速度，身体变短掉资源）
- ✅ 碰撞规则（撞墙死 / 撞蛇身死 / 蛇头相撞短者死）
- ✅ 死亡后身体爆成资源
- ✅ 出生保护（3 秒无敌）
- ✅ 基础 AI（寻路吃资源）
- ✅ 相机跟随 + 平滑镜头
- ✅ 观战模式
- ✅ HUD + 结算排名

## 📁 项目结构

```
snakearena/
├── client/                  # 客户端（游戏主程序）
│   ├── src/
│   │   ├── game/            # 游戏核心逻辑
│   │   │   ├── Snake.ts     # 蛇（移动/转向/身体跟随/成长）
│   │   │   ├── Food.ts      # 资源 + 资源管理器
│   │   │   ├── GameWorld.ts # 游戏世界（碰撞检测/AI/规则）
│   │   │   ├── Camera.ts    # 相机（平滑跟随）
│   │   │   └── InputManager.ts # 输入管理
│   │   ├── renderer/        # 渲染层
│   │   │   ├── GameRenderer.ts   # 主渲染器
│   │   │   ├── SnakeRenderer.ts  # 蛇的绘制
│   │   │   └── FoodRenderer.ts   # 资源的绘制
│   │   ├── ui/              # 界面
│   │   │   ├── GameScene.ts # 游戏场景
│   │   │   ├── HUD.ts       # 抬头显示
│   │   │   └── ResultScene.ts # 结算界面
│   │   ├── config.ts        # 客户端配置
│   │   └── main.ts          # 入口（场景状态机）
│   ├── index.html
│   └── vite.config.ts
├── server/                  # 服务器（v0.2+ 开始）
├── shared/                  # 共享代码
│   ├── types.ts             # 数据结构定义
│   └── constants.ts         # 游戏常数
├── docs/                    # 设计文档
└── README.md
```

## 🛠️ 技术栈

| 层 | 技术 |
|----|------|
| 语言 | TypeScript |
| 构建 | Vite |
| 渲染 | Canvas 2D |
| 服务端（规划） | Node.js + WebSocket |
| 桌面端（规划） | Electron |
| 代码规范 | ESLint + Prettier |

## 🗺️ 版本路线

| 版本 | 内容 |
|------|------|
| **v0.1** 🎉 | 单人模式 + AI 核心玩法 ← **当前** |
| v0.2 | 联机对战（WebSocket + 房间系统） |
| v0.3 | 道具系统 + 排行 + 多地图 |
| v1.0 | Windows 桌面版（Electron） |
| v2.0 | 微信小程序适配 |

## 📝 License

MIT
