/**
 * SnakeArena — 共享类型定义
 *
 * 所有前后端共用的数据类型都在这里。
 * v0.1 仅客户端运行，但类型提前放 shared 便于后续服务端复用。
 */

/** 二维坐标 */
export interface Vec2 {
  x: number
  y: number
}

/** 蛇的单个身体节点 */
export interface SnakeNode {
  x: number
  y: number
}

/** 蛇的方向角度（弧度），向右为 0，顺时针增加 */
export type Direction = number

/** 蛇的数据 */
export interface Snake {
  id: string
  name: string
  isPlayer: boolean
  isAlive: boolean

  /** 蛇头位置 */
  head: Vec2
  /** 方向弧度 */
  direction: Direction
  /** 目标方向（平滑转向用） */
  targetDirection: Direction
  /** 速度（像素/秒） */
  speed: number
  /** 当前长度 */
  length: number
  /** 身体节点数组 */
  nodes: SnakeNode[]
  /** 是否正在加速 */
  isBoosting: boolean
  /** 出生保护剩余时间（秒） */
  spawnProtection: number
  /** 击杀数 */
  kills: number
  /** 存活时间（秒） */
  survivalTime: number
}

/** 资源类型 */
export enum FoodType {
  Normal = 'normal',   // 普通 +1
  Medium = 'medium',   // 中 +3
  Large = 'large',     // 大 +8
}

/** 资源数据 */
export interface Food {
  id: string
  type: FoodType
  position: Vec2
  /** 是否已被拾取 */
  isEaten: boolean
}

/** 游戏状态 */
export enum GameState {
  Menu = 'menu',
  Playing = 'playing',
  GameOver = 'gameover',
  Observing = 'observing',
}

/** 游戏结算中的玩家排名 */
export interface PlayerRank {
  id: string
  name: string
  finalLength: number
  kills: number
  survivalTime: number
  isPlayer: boolean
}

/** 碰撞结果 */
export interface CollisionResult {
  /** 碰撞的蛇 ID */
  snakeId: string
  /** 是否死亡 */
  isDead: boolean
  /** 如果是蛇头相撞，扣除的长度（百分比 0~1） */
  lengthPenalty?: number
}

export interface GameConfig {
  mapWidth: number
  mapHeight: number
  playerCount: number
  aiCount: number
  initialSnakeLength: number
  spawnProtectionTime: number
  boostSpeedMultiplier: number
  foodCount: number
}
