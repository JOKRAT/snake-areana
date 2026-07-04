/**
 * SnakeArena — 入口文件
 *
 * 游戏的主控制器。
 * 负责：初始化画布、管理场景切换（菜单→游戏→结算→观战）、主循环。
 *
 * 场景状态机：
 *   Menu ──Enter──→ Playing ──游戏结束──→ GameOver ──Enter──→ Menu
 *                     │                            ↑
 *                     └──玩家死亡──→ Observing ─────┘
 *                                       （等待本局结束）
 */

import { GameState } from '@snakearena/shared'
import { DISPLAY } from './config'
import { InputManager } from './game/InputManager'
import { GameScene } from './ui/GameScene'
import { ResultScene } from './ui/ResultScene'

class Game {
  private canvas!: HTMLCanvasElement
  private ctx!: CanvasRenderingContext2D
  private input!: InputManager
  private gameScene!: GameScene
  private resultScene!: ResultScene

  private state: GameState = GameState.Menu
  private lastTime = 0

  constructor() {
    this.init()
  }

  private init() {
    // 初始化画布
    this.canvas = document.getElementById('gameCanvas') as HTMLCanvasElement
    this.ctx = this.canvas.getContext('2d')!
    this.resizeCanvas()
    window.addEventListener('resize', () => this.resizeCanvas())

    // 初始化输入（菜单/结算界面也需要检测 Enter 键）
    this.input = new InputManager()

    // 初始化场景
    this.gameScene = new GameScene(this.ctx, {
      onStateChange: (newState, results) => this.setState(newState, results),
    })
    this.resultScene = new ResultScene(this.ctx)

    // 启动循环
    this.lastTime = performance.now()
    this.loop(this.lastTime)
  }

  /** 响应窗口大小变化 */
  private resizeCanvas() {
    const w = window.innerWidth
    const h = window.innerHeight
    this.canvas.width = w
    this.canvas.height = h
    DISPLAY.canvasWidth = w
    DISPLAY.canvasHeight = h

    // 通知子场景更新尺寸
    if (this.gameScene) {
      this.gameScene.updateScreenSize(w, h)
    }
  }

  /** 游戏主循环 */
  private loop = (time: number) => {
    const dt = Math.min((time - this.lastTime) / 1000, 0.05)
    this.lastTime = time

    this.update(dt)
    this.render()

    requestAnimationFrame(this.loop)
  }

  /** 每帧更新 */
  private update(_dt: number) {
    const snapshot = this.input.getSnapshot(
      DISPLAY.canvasWidth / 2,
      DISPLAY.canvasHeight / 2,
    )

    switch (this.state) {
      case GameState.Menu:
        if (snapshot.isConfirmPressed) {
          this.startGame()
        }
        break

      case GameState.Playing:
        this.gameScene.update(_dt)
        break

      case GameState.Observing:
        // 观战中：按 Enter 跳过剩余时间，直接看结算
        if (snapshot.isConfirmPressed) {
          this.setState(GameState.GameOver, this.gameScene.getRanks())
          break
        }
        this.gameScene.update(_dt)
        break

      case GameState.GameOver:
        if (snapshot.isConfirmPressed) {
          this.setState(GameState.Menu)
        }
        break
    }
  }

  /** 每帧渲染 */
  private render() {
    // 清屏
    this.ctx.fillStyle = DISPLAY.bgColor
    this.ctx.fillRect(0, 0, DISPLAY.canvasWidth, DISPLAY.canvasHeight)

    switch (this.state) {
      case GameState.Menu:
        this.renderMenu()
        break

      case GameState.Playing:
      case GameState.Observing:
        this.gameScene.render()
        break

      case GameState.GameOver:
        this.gameScene.render() // 背景画面冻结
        this.resultScene.render() // 叠加结算界面
        break
    }
  }

  /** 开始游戏 */
  private startGame() {
    this.gameScene.start()
    this.setState(GameState.Playing)
  }

  /** 切换场景 */
  private setState(newState: GameState, results?: any) {
    this.state = newState

    if (newState === GameState.GameOver && results) {
      this.resultScene.setRanks(results)
    }

    if (newState === GameState.Playing) {
      this.gameScene.start()
    }
  }

  /** 渲染菜单画面 */
  private renderMenu() {
    const ctx = this.ctx
    const { canvasWidth: w, canvasHeight: h } = DISPLAY

    // 标题
    ctx.fillStyle = '#00ff88'
    ctx.font = 'bold 64px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('SnakeArena', w / 2, h / 2 - 60)

    // 副标题
    ctx.fillStyle = '#ffffff'
    ctx.font = '20px sans-serif'
    ctx.fillText('经典贪吃蛇竞技游戏', w / 2, h / 2)

    // 操作说明
    ctx.fillStyle = '#888888'
    ctx.font = '16px sans-serif'
    ctx.fillText('鼠标控制方向 · 空格加速 · Enter 确认', w / 2, h / 2 + 50)

    // 开始提示（闪烁效果）
    const alpha = 0.4 + Math.sin(Date.now() * 0.005) * 0.4
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`
    ctx.font = 'bold 24px sans-serif'
    ctx.fillText('按 Enter 开始游戏', w / 2, h / 2 + 120)

    // 版本号
    ctx.fillStyle = '#555555'
    ctx.font = '14px sans-serif'
    ctx.fillText('v0.1 开发中', w / 2, h - 30)
  }
}

// 启动！
const game = new Game()
;(window as any).__game = game
