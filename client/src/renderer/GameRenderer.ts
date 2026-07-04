/**
 * SnakeArena — 游戏主渲染器
 *
 * 统筹所有画面元素的绘制，每帧调用一次。
 * 渲染顺序（从底层到顶层）：
 *   1. 背景色
 *   2. 网格
 *   3. 地图边界
 *   4. 资源
 *   5. 蛇
 *   6. UI 层（由 GameScene 负责，这是纯游戏渲染）
 */

import { Camera } from '../game/Camera'
import { Snake } from '../game/Snake'
import { FoodManager } from '../game/Food'
import { SnakeRenderer } from './SnakeRenderer'
import { FoodRenderer } from './FoodRenderer'

export class GameRenderer {
  private ctx: CanvasRenderingContext2D
  private camera: Camera
  private snakeRenderer: SnakeRenderer
  private foodRenderer: FoodRenderer

  private screenW: number = 0
  private screenH: number = 0
  private mapW: number = 0
  private mapH: number = 0

  constructor(ctx: CanvasRenderingContext2D, camera: Camera) {
    this.ctx = ctx
    this.camera = camera
    this.snakeRenderer = new SnakeRenderer(ctx, camera)
    this.foodRenderer = new FoodRenderer(ctx, camera)
  }

  /** 更新屏幕和地图尺寸 */
  setDimensions(screenW: number, screenH: number, mapW: number, mapH: number) {
    this.screenW = screenW
    this.screenH = screenH
    this.mapW = mapW
    this.mapH = mapH
    this.snakeRenderer.setScreenSize(screenW, screenH)
    this.foodRenderer.setScreenSize(screenW, screenH)
  }

  /** 每帧渲染 */
  render(snakes: Snake[], foodManager: FoodManager) {
    const ctx = this.ctx

    // ── ① 背景 ──
    ctx.fillStyle = '#0a0a1a'
    ctx.fillRect(0, 0, this.screenW, this.screenH)

    // ── ② 网格（显示在视野内的部分） ──
    this.renderGrid()

    // ── ③ 地图边界 ──
    this.renderBorder()

    // ── ④ 资源 ──
    this.foodRenderer.renderAll(foodManager)

    // ── ⑤ 蛇 ──
    this.snakeRenderer.renderAll(snakes)
  }

  /** 绘制背景网格 */
  private renderGrid() {
    const ctx = this.ctx
    const gridSize = 50

    // 计算视野范围内的网格范围
    const startX = Math.floor(this.camera.x / gridSize) * gridSize
    const startY = Math.floor(this.camera.y / gridSize) * gridSize
    const endX = this.camera.x + this.screenW / this.camera.zoom
    const endY = this.camera.y + this.screenH / this.camera.zoom

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)'
    ctx.lineWidth = 1

    for (let x = startX; x < endX; x += gridSize) {
      const screen = this.camera.worldToScreen(x, 0)
      ctx.beginPath()
      ctx.moveTo(screen.x, 0)
      ctx.lineTo(screen.x, this.screenH)
      ctx.stroke()
    }

    for (let y = startY; y < endY; y += gridSize) {
      const screen = this.camera.worldToScreen(0, y)
      ctx.beginPath()
      ctx.moveTo(0, screen.y)
      ctx.lineTo(this.screenW, screen.y)
      ctx.stroke()
    }
  }

  /** 绘制地图边界红线 */
  private renderBorder() {
    const ctx = this.ctx

    // 把地图四个角转到屏幕坐标
    const corners = [
      this.camera.worldToScreen(0, 0),
      this.camera.worldToScreen(this.mapW, 0),
      this.camera.worldToScreen(this.mapW, this.mapH),
      this.camera.worldToScreen(0, this.mapH),
    ]

    // 判断是否在视野内（粗略判断）
    const onScreen = corners.some(
      (c) =>
        c.x > -50 && c.x < this.screenW + 50 && c.y > -50 && c.y < this.screenH + 50,
    )
    if (!onScreen) return

    ctx.strokeStyle = 'rgba(255, 50, 50, 0.6)'
    ctx.lineWidth = 3

    ctx.beginPath()
    ctx.moveTo(corners[0].x, corners[0].y)
    ctx.lineTo(corners[1].x, corners[1].y)
    ctx.lineTo(corners[2].x, corners[2].y)
    ctx.lineTo(corners[3].x, corners[3].y)
    ctx.closePath()
    ctx.stroke()
  }

  /** 绘制死亡爆炸效果（v0.1 简易版：散落的光点） */
  renderDeathEffect(worldX: number, worldY: number) {
    const ctx = this.ctx
    const screen = this.camera.worldToScreen(worldX, worldY)

    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 * i) / 12
      const dist = 20 + Math.random() * 30
      ctx.beginPath()
      ctx.arc(
        screen.x + Math.cos(angle) * dist,
        screen.y + Math.sin(angle) * dist,
        3,
        0,
        Math.PI * 2,
      )
      ctx.fillStyle = `rgba(255, 100, 100, ${Math.random() * 0.5})`
      ctx.fill()
    }
  }
}
