/**
 * SnakeArena — 入口文件
 *
 * 负责初始化游戏、启动主循环、管理场景切换。
 */

import { GameState } from '@snakearena/shared'
import { DISPLAY } from './config'

class Game {
  private canvas!: HTMLCanvasElement
  private ctx!: CanvasRenderingContext2D
  private state: GameState = GameState.Menu
  private lastTime = 0

  constructor() {
    this.init()
  }

  /** 初始化画布与事件绑定 */
  private init() {
    this.canvas = document.getElementById('gameCanvas') as HTMLCanvasElement
    this.ctx = this.canvas.getContext('2d')!

    // 设置画布大小
    this.resizeCanvas()
    window.addEventListener('resize', () => this.resizeCanvas())

    // 启动游戏循环
    this.lastTime = performance.now()
    this.loop(this.lastTime)
  }

  /** 响应窗口大小变化 */
  private resizeCanvas() {
    this.canvas.width = window.innerWidth
    this.canvas.height = window.innerHeight
    DISPLAY.canvasWidth = window.innerWidth
    DISPLAY.canvasHeight = window.innerHeight
  }

  /** 游戏主循环 */
  private loop = (time: number) => {
    const dt = Math.min((time - this.lastTime) / 1000, 0.05) // 限制最大 dt 防止跳帧
    this.lastTime = time

    this.update(dt)
    this.render()

    requestAnimationFrame(this.loop)
  }

  /** 更新逻辑（每帧） */
  private update(dt: number) {
    switch (this.state) {
      case GameState.Menu:
        // TODO: 菜单场景更新
        break
      case GameState.Playing:
        // TODO: 游戏场景更新
        break
      case GameState.GameOver:
        // TODO: 结算场景更新
        break
      case GameState.Observing:
        // TODO: 观战场景更新
        break
    }
  }

  /** 渲染（每帧） */
  private render() {
    const ctx = this.ctx
    const { canvasWidth, canvasHeight, bgColor } = DISPLAY

    // 清屏
    ctx.fillStyle = bgColor
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)

    switch (this.state) {
      case GameState.Menu:
        this.renderMenu()
        break
      case GameState.Playing:
        // TODO: 渲染游戏世界
        break
      case GameState.GameOver:
        // TODO: 渲染结算
        break
      case GameState.Observing:
        // TODO: 渲染观战
        break
    }
  }

  /** 渲染菜单（占位） */
  private renderMenu() {
    const ctx = this.ctx
    const { canvasWidth, canvasHeight } = DISPLAY

    ctx.fillStyle = '#ffffff'
    ctx.font = '48px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('SnakeArena', canvasWidth / 2, canvasHeight / 2 - 40)

    ctx.font = '20px sans-serif'
    ctx.fillStyle = '#888888'
    ctx.fillText('按 空格键 开始游戏', canvasWidth / 2, canvasHeight / 2 + 20)
  }

  /** 切换场景 */
  public setState(newState: GameState) {
    this.state = newState
  }
}

// 启动！
const game = new Game()

// 挂载到 window 方便调试
;(window as any).__game = game
