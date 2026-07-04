/**
 * SnakeArena — 蛇的渲染器
 *
 * 负责把蛇的身体节点绘制到 canvas 上。
 *
 * 视觉风格：
 *   - 身体节点：彩色发光圆球，从头到尾渐变颜色
 *   - 蛇头：稍微大一点，带眼睛（指示朝向）
 *   - 加速时：身体变亮，带拖尾效果
 *   - 死亡：暂不实现爆炸动画（后续版本加）
 */

import { Camera } from '../game/Camera'
import { Snake } from '../game/Snake'

/** 玩家蛇的颜色组合 */
const PLAYER_COLORS = {
  body: '#00ff88',
  eye: '#ffffff',
  pupil: '#111111',
}

/** AI 蛇的颜色池 */
const AI_COLORS = [
  '#ff4466', '#44aaff', '#ffaa22', '#aa66ff', '#22dd88',
  '#ff66aa', '#66ddff', '#ff8844', '#88ff44',
]

export class SnakeRenderer {
  private ctx: CanvasRenderingContext2D
  private camera: Camera
  private screenW: number
  private screenH: number

  constructor(ctx: CanvasRenderingContext2D, camera: Camera) {
    this.ctx = ctx
    this.camera = camera
    this.screenW = 0
    this.screenH = 0
  }

  /** 每帧渲染前更新屏幕尺寸 */
  setScreenSize(w: number, h: number) {
    this.screenW = w
    this.screenH = h
  }

  /** 渲染所有蛇 */
  renderAll(snakes: Snake[]) {
    for (const snake of snakes) {
      if (!snake.isAlive) continue
      this.renderSnake(snake)
    }
  }

  /** 渲染单条蛇 */
  private renderSnake(snake: Snake) {
    const ctx = this.ctx

    // 选颜色：玩家用固定颜色，AI 按 id 哈希取色
    const bodyColor = snake.isPlayer
      ? PLAYER_COLORS.body
      : AI_COLORS[snake.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % AI_COLORS.length]

    // 将蛇头的世界坐标转为屏幕坐标
    const headScreen = this.camera.worldToScreen(snake.head.x, snake.head.y)

    // ── ① 绘制身体（从尾巴画到头，让蛇头在最上面） ──
    for (let i = snake.nodes.length - 1; i >= 0; i--) {
      const node = snake.nodes[i]
      const screen = this.camera.worldToScreen(node.x, node.y)

      // 不在视野内的节点不画（节约性能）
      if (
        screen.x < -50 ||
        screen.x > this.screenW + 50 ||
        screen.y < -50 ||
        screen.y > this.screenH + 50
      ) {
        continue
      }

      // 越靠近蛇头节点越大，越亮
      const progress = i / snake.nodes.length // 0=蛇头, 1=尾巴
      const radius = i === 0 ? snake.headRadius : snake.bodyRadius
      const brightness = 1 - progress * 0.5 // 蛇头最亮，尾巴稍暗

      // 发光光晕（大一圈的半透明圆）
      ctx.beginPath()
      ctx.arc(screen.x, screen.y, radius * 2.5, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(${hexToRgb(bodyColor)}, ${0.3 * brightness})`
      ctx.fill()

      // 身体节点（渐变圆）
      const gradient = ctx.createRadialGradient(
        screen.x - radius * 0.3,
        screen.y - radius * 0.3,
        0,
        screen.x,
        screen.y,
        radius,
      )
      gradient.addColorStop(0, '#ffffff')
      gradient.addColorStop(0.3, bodyColor)
      gradient.addColorStop(1, bodyColor)

      ctx.beginPath()
      ctx.arc(screen.x, screen.y, radius, 0, Math.PI * 2)
      ctx.fillStyle = gradient
      ctx.fill()
    }

    // ── ② 蛇头特殊处理 ──
    // 眼睛（两个小白点）
    const eyeOffset = snake.headRadius * 0.4
    const eyeRadius = snake.headRadius * 0.25

    for (const side of [-1, 1]) {
      // 眼睛位置：沿蛇头方向偏移
      const perpAngle = snake.direction + (Math.PI / 2) * side
      const eyeX = headScreen.x + Math.cos(perpAngle) * eyeOffset
      const eyeY = headScreen.y + Math.sin(perpAngle) * eyeOffset

      // 眼白
      ctx.beginPath()
      ctx.arc(eyeX, eyeY, eyeRadius, 0, Math.PI * 2)
      ctx.fillStyle = PLAYER_COLORS.eye
      ctx.fill()

      // 瞳孔（稍微朝前进方向偏）
      const pupilOffset = eyeRadius * 0.3
      ctx.beginPath()
      ctx.arc(
        eyeX + Math.cos(snake.direction) * pupilOffset,
        eyeY + Math.sin(snake.direction) * pupilOffset,
        eyeRadius * 0.5,
        0,
        Math.PI * 2,
      )
      ctx.fillStyle = PLAYER_COLORS.pupil
      ctx.fill()
    }

    // ── ③ 出生保护光环 ──
    if (snake.isProtected) {
      ctx.beginPath()
      ctx.arc(headScreen.x, headScreen.y, snake.headRadius * 3, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.3 + Math.sin(Date.now() * 0.01) * 0.2})`
      ctx.lineWidth = 2
      ctx.setLineDash([4, 4])
      ctx.stroke()
      ctx.setLineDash([])
    }

    // ── ④ 显示名字 ──
    ctx.font = '14px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#ffffff'
    ctx.fillText(snake.name, headScreen.x, headScreen.y - snake.headRadius - 12)
  }
}

/**
 * 将 hex 颜色 (#ff4466) 转换成 RGB 字符串 (255,68,102)
 * 用于动态调整透明度
 */
function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result) return '255,255,255'
  return `${parseInt(result[1], 16)},${parseInt(result[2], 16)},${parseInt(result[3], 16)}`
}
