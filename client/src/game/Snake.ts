/**
 * SnakeArena — 蛇
 *
 * 贪吃蛇的核心数据结构和逻辑。
 * 负责：移动、转向、长大、缩短、加速、碰撞检测辅助。
 *
 * 丝滑移动的原理：
 *   蛇头持续前进 → 记录蛇头走过的路径点 →
 *   身体节点依次跟随前一个节点，保持固定间距。
 *   这就形成了 Slither.io 那种平滑的蛇身曲线。
 */

import { Vec2 } from '@snakearena/shared'
import {
  NODE_SPACING,
  HEAD_RADIUS,
  BODY_RADIUS,
  BASE_SPEED,
} from '@snakearena/shared'

export class Snake {
  /** 唯一标识 */
  id: string
  /** 显示名称 */
  name: string
  /** 是否是玩家自己 */
  isPlayer: boolean

  /** 蛇头位置 */
  head: Vec2
  /** 当前朝向（弧度） */
  direction: number
  /** 目标朝向（每帧平滑插值过去） */
  targetDirection: number
  /** 当前速度（像素/秒） */
  speed: number

  /**
   * 身体节点数组。
   * nodes[0] = 蛇头
   * nodes[1] = 第一节身体
   * nodes[n] = 尾巴
   * 每帧刷新，每个节点跟随前一个节点。
   */
  nodes: Vec2[]

  /** 目标长度（蛇实际长度会逐渐向这个值靠拢） */
  targetLength: number

  /** 是否存活 */
  isAlive: boolean
  /** 是否正在加速 */
  isBoosting: boolean
  /** 出生保护剩余秒数 */
  spawnProtection: number

  /** 击杀数 */
  kills: number
  /** 存活时间（秒） */
  survivalTime: number

  constructor(id: string, name: string, isPlayer: boolean, spawnPosition: Vec2) {
    this.id = id
    this.name = name
    this.isPlayer = isPlayer
    this.isAlive = true
    this.isBoosting = false
    this.spawnProtection = 3
    this.kills = 0
    this.survivalTime = 0

    this.head = { ...spawnPosition }
    this.direction = Math.random() * Math.PI * 2 // 随机初始方向
    this.targetDirection = this.direction
    this.speed = BASE_SPEED

    // 初始化身体：蛇头后面跟一串节点，排列成一条直线
    const initialLength = 5
    this.nodes = [spawnPosition]
    for (let i = 1; i < initialLength; i++) {
      this.nodes.push({
        x: spawnPosition.x - Math.cos(this.direction) * NODE_SPACING * i,
        y: spawnPosition.y - Math.sin(this.direction) * NODE_SPACING * i,
      })
    }
    this.targetLength = initialLength
  }

  // ──────────────────────────────────────
  //  转向控制
  // ──────────────────────────────────────

  /** 设置目标方向（由输入模块调用） */
  setDirection(angle: number) {
    this.targetDirection = angle
  }

  // ──────────────────────────────────────
  //  每帧更新
  // ──────────────────────────────────────

  /**
   * 每帧调用，更新时间步 dt（单位：秒）
   * 1. 平滑转向
   * 2. 蛇头前进
   * 3. 身体跟随
   * 4. 处理长度变化（成长/加速消耗）
   */
  update(dt: number) {
    if (!this.isAlive) return

    // 出生保护倒计时
    if (this.spawnProtection > 0) {
      this.spawnProtection -= dt
    }

    // 存活时间累计
    this.survivalTime += dt

    // ── ① 平滑转向 ──
    // 每一帧把 direction 向 targetDirection 转一点
    // 转的速率是 6 rad/s，大约 0.3 秒转 180 度
    const turnSpeed = 6
    let diff = this.targetDirection - this.direction

    // 把角度差限制在 [-PI, PI] 范围内（转近路，不绕远）
    while (diff > Math.PI) diff -= Math.PI * 2
    while (diff < -Math.PI) diff += Math.PI * 2

    // 如果角度差很小，直接赋值避免抖动
    if (Math.abs(diff) < turnSpeed * dt) {
      this.direction = this.targetDirection
    } else {
      this.direction += Math.sign(diff) * turnSpeed * dt
    }

    // ── ② 蛇头前进 ──
    const currentSpeed = this.isBoosting ? this.speed * 1.5 : this.speed
    this.head.x += Math.cos(this.direction) * currentSpeed * dt
    this.head.y += Math.sin(this.direction) * currentSpeed * dt

    // 更新 nodes[0] = 蛇头
    this.nodes[0].x = this.head.x
    this.nodes[0].y = this.head.y

    // ── ③ 身体跟随（关键！实现丝滑效果） ──
    // 每个节点向前一个节点靠拢，保持 NODE_SPACING 距离
    for (let i = 1; i < this.nodes.length; i++) {
      const ahead = this.nodes[i - 1]
      const current = this.nodes[i]

      const dx = ahead.x - current.x
      const dy = ahead.y - current.y
      const dist = Math.sqrt(dx * dx + dy * dy)

      if (dist > NODE_SPACING) {
        // 超出间距 → 向前拉
        const ratio = (dist - NODE_SPACING) / dist
        current.x += dx * ratio
        current.y += dy * ratio
      }
    }

    // ── ④ 处理长度变化 ──
    // 加速 → 缩短（身体变资源）
    if (this.isBoosting && this.nodes.length > 3) {
      const shrinkRate = 3 // 每秒缩短 3 个节点
      this.targetLength -= shrinkRate * dt
      if (this.targetLength < 3) this.targetLength = 3
    }

    // 向目标长度靠近
    if (this.nodes.length < this.targetLength) {
      // 变长：在尾巴后面加节点
      const tail = this.nodes[this.nodes.length - 1]
      const prev = this.nodes[this.nodes.length - 2] || tail
      const dx = tail.x - prev.x
      const dy = tail.y - prev.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (dist > 0) {
        this.nodes.push({
          x: tail.x + (dx / dist) * NODE_SPACING,
          y: tail.y + (dy / dist) * NODE_SPACING,
        })
      }
    } else if (this.nodes.length > this.targetLength) {
      // 缩短：移除尾巴节点
      this.nodes.pop()
    }

    // 安全保护：活着的蛇至少保留 1 个节点
    if (this.isAlive && this.nodes.length === 0) {
      this.nodes.push({ ...this.head })
    }
  }

  // ──────────────────────────────────────
  //  长度变化
  // ──────────────────────────────────────

  /** 增加长度（吃到资源时调用） */
  grow(amount: number) {
    this.targetLength += amount
  }

  /** 扣除长度（蛇头碰撞或加速消耗） */
  shrink(amount: number) {
    this.targetLength = Math.max(0, this.targetLength - amount)
  }

  // ──────────────────────────────────────
  //  死亡
  // ──────────────────────────────────────

  die() {
    this.isAlive = false
  }

  // ──────────────────────────────────────
  //  碰撞检测辅助
  // ──────────────────────────────────────

  /** 蛇头碰撞圆半径 */
  get headRadius(): number {
    return HEAD_RADIUS
  }

  /** 蛇身碰撞圆半径 */
  get bodyRadius(): number {
    return BODY_RADIUS
  }

  /** 是否在出生保护期内 */
  get isProtected(): boolean {
    return this.spawnProtection > 0
  }

  /** 当前长度（节点数） */
  get length(): number {
    return this.nodes.length
  }
}
