/**
 * SnakeArena — 资源的渲染器
 *
 * 把彩色发光小球画到 canvas 上。
 * 三种资源用三种颜色区分。
 */

import { FoodType } from '@snakearena/shared'
import { Camera } from '../game/Camera'
import { Food, FoodManager } from '../game/Food'

/** 每种资源的颜色 */
const FOOD_COLORS: Record<FoodType, { color: string; glow: string }> = {
  [FoodType.Normal]: {
    color: '#44ff88',
    glow: 'rgba(68, 255, 136, 0.3)',
  },
  [FoodType.Medium]: {
    color: '#4488ff',
    glow: 'rgba(68, 136, 255, 0.3)',
  },
  [FoodType.Large]: {
    color: '#cc66ff',
    glow: 'rgba(204, 102, 255, 0.3)',
  },
}

export class FoodRenderer {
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

  setScreenSize(w: number, h: number) {
    this.screenW = w
    this.screenH = h
  }

  /** 绘制所有资源 */
  renderAll(foodManager: FoodManager) {
    for (const food of foodManager.getAllFoods()) {
      if (food.isEaten) continue
      this.renderFood(food)
    }
  }

  /** 绘制单个资源 */
  private renderFood(food: Food) {
    const ctx = this.ctx
    const colors = FOOD_COLORS[food.type]

    // 不在视野内就不画
    if (!this.camera.isVisible(food.position.x, food.position.y, food.radius * 2, this.screenW, this.screenH)) {
      return
    }

    const screen = this.camera.worldToScreen(food.position.x, food.position.y)

    // 外发光（大一圈的半透明圆）
    ctx.beginPath()
    ctx.arc(screen.x, screen.y, food.radius * 3, 0, Math.PI * 2)
    ctx.fillStyle = colors.glow
    ctx.fill()

    // 主体（径向渐变 → 立体发光效果）
    const gradient = ctx.createRadialGradient(
      screen.x - food.radius * 0.3,
      screen.y - food.radius * 0.3,
      0,
      screen.x,
      screen.y,
      food.radius,
    )
    gradient.addColorStop(0, '#ffffff')
    gradient.addColorStop(0.4, colors.color)
    gradient.addColorStop(1, colors.color)

    ctx.beginPath()
    ctx.arc(screen.x, screen.y, food.radius, 0, Math.PI * 2)
    ctx.fillStyle = gradient
    ctx.fill()
  }
}
