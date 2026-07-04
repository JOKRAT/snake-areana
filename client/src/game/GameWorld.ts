/**
 * SnakeArena — 游戏世界
 *
 * 这是整个游戏的核心协调器。
 * 它管理：所有蛇、所有资源、碰撞检测、游戏状态。
 *
 * 职责链条：
 *   main.ts（入口）
 *     └→ GameWorld（统筹全局）
 *           ├→ Snake[]（所有蛇）
 *           ├→ FoodManager（资源管理器）
 *           ├→ CollisionSystem（碰撞检测） ← 内嵌在 update() 里
 *           └→ AI Controller（v0.1 内嵌） ← 后续抽成独立模块
 */

import { Vec2, PlayerRank, GameConfig } from '@snakearena/shared'
import { DEFAULT_CONFIG, BODY_RADIUS, DEATH_DROP_RATE } from '@snakearena/shared'
import { Snake } from './Snake'
import { FoodManager } from './Food'

export class GameWorld {
  /** 所有蛇（玩家 + AI） */
  snakes: Snake[] = []
  /** 资源管理器 */
  foodManager: FoodManager
  /** 游戏配置 */
  config: GameConfig

  /** 是否已结束 */
  isGameOver: boolean = false
  /** 游戏经过时间 */
  elapsedTime: number = 0

  constructor(config?: Partial<GameConfig>) {
    // 合并配置：传入的参数覆盖默认值
    this.config = { ...DEFAULT_CONFIG, ...config }
    this.foodManager = new FoodManager(this.config.mapWidth, this.config.mapHeight)
  }

  // ──────────────────────────────────────
  //  初始化和重置
  // ──────────────────────────────────────

  /**
   * 开始一局新游戏
   * 做的事：
   *   1. 清空旧状态
   *   2. 创建玩家蛇
   *   3. 创建 AI 蛇
   *   4. 生成所有资源
   */
  init() {
    this.snakes = []
    this.isGameOver = false
    this.elapsedTime = 0

    // ① 创建玩家蛇（出生在地图中央附近）
    const playerSpawn = this.randomSpawnPosition()
    const player = new Snake('player', '你', true, playerSpawn)
    this.snakes.push(player)

    // ② 创建 AI 蛇（随机位置，与玩家和其他 AI 保持距离）
    const aiNames = ['AI-α', 'AI-β', 'AI-γ', 'AI-δ', 'AI-ε', 'AI-ζ', 'AI-η', 'AI-θ', 'AI-ι']
    for (let i = 0; i < this.config.aiCount && i < aiNames.length; i++) {
      const aiSpawn = this.randomSpawnPosition(100) // AI 之间至少隔 100px
      const ai = new Snake(`ai_${i}`, aiNames[i], false, aiSpawn)
      this.snakes.push(ai)
    }

    // ③ 生成资源
    this.foodManager.init()
  }

  /** 重新开始 */
  restart() {
    this.init()
  }

  // ──────────────────────────────────────
  //  主更新（每帧调用）
  // ──────────────────────────────────────

  /**
   * 每帧更新逻辑（按顺序！）
   *   1. 更新所有蛇（移动、转向、加速）
   *   2. 更新 AI 决策
   *   3. 碰撞检测（撞墙 → 撞食物 → 蛇间碰撞）
   *   4. 补充资源
   *   5. 检查游戏结束
   */
  update(dt: number) {
    if (this.isGameOver) return
    this.elapsedTime += dt

    // ① 更新所有蛇
    for (const snake of this.snakes) {
      snake.update(dt)
    }

    // ② AI 决策（每帧让 AI 做一次决策）
    this.updateAI()

    // ③ 碰撞检测
    this.checkCollisions()

    // ④ 补充被吃掉的食物
    this.foodManager.update()

    // ⑤ 检查游戏结束
    this.checkGameOver()
  }

  // ──────────────────────────────────────
  //  AI 决策（v0.1 简单版）
  // ──────────────────────────────────────

  private updateAI() {
    const aiSnakes = this.snakes.filter((s) => !s.isPlayer && s.isAlive)

    for (const ai of aiSnakes) {
      // 找到最近的资源
      const nearest = this.foodManager.findNearest(ai.head, 400)
      if (nearest) {
        // 朝向资源方向移动
        const dx = nearest.position.x - ai.head.x
        const dy = nearest.position.y - ai.head.y
        const targetAngle = Math.atan2(dy, dx)
        ai.setDirection(targetAngle)
      }

      // TODO v0.2+: 更复杂的行为（躲避、追击、逃跑）
    }
  }

  // ──────────────────────────────────────
  //  碰撞检测
  // ──────────────────────────────────────

  private checkCollisions() {
    for (const snake of this.snakes) {
      if (!snake.isAlive) continue

      this.checkWallCollision(snake)
      this.checkFoodCollision(snake)
    }

    this.checkSnakeToSnakeCollisions()
  }

  /** 撞墙检测：蛇头超出地图边界 → 死亡 */
  private checkWallCollision(snake: Snake) {
    const { mapWidth, mapHeight } = this.config
    const { x, y } = snake.head
    const margin = snake.headRadius

    if (
      x < margin ||
      x > mapWidth - margin ||
      y < margin ||
      y > mapHeight - margin
    ) {
      snake.die()
    }
  }

  /** 吃食物检测：蛇头与食物圆心距离 < 两者半径之和 → 吃掉 */
  private checkFoodCollision(snake: Snake) {
    if (snake.isProtected) return // 出生保护期内不能吃

    for (const food of this.foodManager.getAllFoods()) {
      if (food.isEaten) continue

      const dx = food.position.x - snake.head.x
      const dy = food.position.y - snake.head.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      const eatDist = Math.max(snake.headRadius, food.radius * 2)

      if (dist < eatDist) {
        food.eat()
        snake.grow(food.value)
      }
    }
  }

  /**
   * 蛇间碰撞检测
   *
   * 规则（v0.1 修正版）：
   *   - 蛇头撞到任何蛇的身体 → 死亡
   *   - 蛇头 vs 蛇头 → 较短的一方死亡；等长则双方死亡（Slither.io 规则）
   *   - 出生保护期内不受碰撞伤害
   *   - 蛇死亡后身体变成资源
   */
  private checkSnakeToSnakeCollisions() {
    const alive = this.snakes.filter((s) => s.isAlive)

    for (let i = 0; i < alive.length; i++) {
      const a = alive[i]
      if (!a.isAlive || a.isProtected) continue

      for (let j = i + 1; j < alive.length; j++) {
        const b = alive[j]
        if (!b.isAlive || b.isProtected) continue

        // ── 蛇头 vs 蛇头：较短的一方死亡 ──
        const headDist = distance(a.head, b.head)
        if (headDist < a.headRadius + b.headRadius) {
          if (a.length <= b.length) {
            this.dropDeathFood(a)
            a.die()
            b.kills++
          }
          if (b.length <= a.length) {
            this.dropDeathFood(b)
            b.die()
            a.kills++
          }
          continue
        }

        // ── A 的蛇头 vs B 的身体（跳过 B 的前 3 个节点避免误判） ──
        this.checkHeadToBody(a, b)
        // ── B 的蛇头 vs A 的身体 ──
        this.checkHeadToBody(b, a)
      }
    }
  }

  /** 检测 headSnake 的蛇头是否撞到 bodySnake 的身体 */
  private checkHeadToBody(headSnake: Snake, bodySnake: Snake) {
    // 跳过 bodySnake 的前 3 个节点（太靠近头部，容易误判）
    const startIdx = Math.min(3, bodySnake.nodes.length - 1)

    for (let k = startIdx; k < bodySnake.nodes.length; k++) {
      const bodyNode = bodySnake.nodes[k]
      const dist = distance(headSnake.head, bodyNode)
      const collisionDist = headSnake.headRadius + BODY_RADIUS

      if (dist < collisionDist) {
        this.dropDeathFood(headSnake)
        headSnake.die()
        bodySnake.kills++
        break // 一次只死一条蛇头就够了
      }
    }
  }

  /**
   * 蛇死亡后：身体变成资源散落在地图上
   * 每隔几个节点掉落一个普通资源
   */
  private dropDeathFood(snake: Snake) {
    for (let i = 0; i < snake.nodes.length; i += DEATH_DROP_RATE) {
      const node = snake.nodes[i]
      this.foodManager.spawnAt(node.x, node.y)
    }
  }

  // ──────────────────────────────────────
  //  游戏结束检测
  // ──────────────────────────────────────

  private checkGameOver() {
    const alive = this.snakes.filter((s) => s.isAlive)

    // 只剩 0 或 1 条蛇存活 → 游戏结束
    if (alive.length <= 1) {
      this.isGameOver = true
    }
  }

  // ──────────────────────────────────────
  //  工具方法
  // ──────────────────────────────────────

  /**
   * 获取存活蛇的排名列表
   * 按：存活 → 长度降序 → 击杀降序
   */
  getRanks(): PlayerRank[] {
    return this.snakes
      .map((s) => ({
        id: s.id,
        name: s.name,
        finalLength: s.length,
        kills: s.kills,
        survivalTime: s.survivalTime,
        isPlayer: s.isPlayer,
      }))
      .sort((a, b) => {
        // 存活的排前面
        const aAlive = this.snakes.find((s) => s.id === a.id)?.isAlive ?? false
        const bAlive = this.snakes.find((s) => s.id === b.id)?.isAlive ?? false
        if (aAlive !== bAlive) return aAlive ? -1 : 1
        // 按长度降序
        if (a.finalLength !== b.finalLength)
          return b.finalLength - a.finalLength
        // 按击杀降序
        return b.kills - a.kills
      })
  }

  /** 获取存活的蛇 */
  getAliveSnakes(): Snake[] {
    return this.snakes.filter((s) => s.isAlive)
  }

  /** 获取玩家蛇 */
  getPlayer(): Snake | undefined {
    return this.snakes.find((s) => s.isPlayer)
  }

  /** 在地图内生成随机出生位置 */
  private randomSpawnPosition(minDistance: number = 0): Vec2 {
    const { mapWidth, mapHeight } = this.config
    const margin = 100

    for (let attempt = 0; attempt < 50; attempt++) {
      const pos: Vec2 = {
        x: margin + Math.random() * (mapWidth - margin * 2),
        y: margin + Math.random() * (mapHeight - margin * 2),
      }

      // 与其他蛇保持最小距离
      const tooClose = this.snakes.some(
        (s) => distance(s.head, pos) < minDistance,
      )
      if (!tooClose) return pos
    }

    // 实在找不到位置就随便返回一个
    return {
      x: mapWidth / 2 + (Math.random() - 0.5) * 200,
      y: mapHeight / 2 + (Math.random() - 0.5) * 200,
    }
  }
}

// ── 工具函数（文件内私有） ──

/** 计算两点之间的距离 */
function distance(a: Vec2, b: Vec2): number {
  const dx = a.x - b.x
  const dy = a.y - b.y
  return Math.sqrt(dx * dx + dy * dy)
}
