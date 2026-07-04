/**
 * SnakeArena — 游戏场景
 *
 * 游戏进行中的主场景。
 * 职责：每帧把 Input → GameWorld → Renderer 串起来。
 *
 * 数据流：
 *   InputManager → InputSnapshot
 *        ↓
 *   玩家蛇.setDirection(角度)
 *   玩家蛇.isBoosting = snapshot.isBoosting
 *        ↓
 *   GameWorld.update(dt)
 *        ↓
 *   GameRenderer.render(snakes, food)
 *        ↓
 *   canvas 上出现画面！
 */

import { GameState } from '@snakearena/shared'
import { GameWorld } from '../game/GameWorld'
import { InputManager, InputSnapshot } from '../game/InputManager'
import { Camera } from '../game/Camera'
import { GameRenderer } from '../renderer/GameRenderer'
import { HUD } from './HUD'

/** 场景切换回调 */
export interface SceneCallbacks {
  onStateChange: (newState: GameState, results?: any) => void
}

export class GameScene {
  private world: GameWorld
  private input: InputManager
  private camera: Camera
  private renderer: GameRenderer
  private hud: HUD
  private callbacks: SceneCallbacks

  private screenW: number = 0
  private screenH: number = 0

  constructor(
    ctx: CanvasRenderingContext2D,
    callbacks: SceneCallbacks,
  ) {
    this.callbacks = callbacks
    this.input = new InputManager()
    this.camera = new Camera()
    this.renderer = new GameRenderer(ctx, this.camera)
    this.hud = new HUD(ctx)
    this.world = new GameWorld()
  }

  /** 开始新游戏 */
  start() {
    this.world.init()
    this.updateScreenSize(window.innerWidth, window.innerHeight)
  }

  /** 更新屏幕尺寸 */
  updateScreenSize(w: number, h: number) {
    this.screenW = w
    this.screenH = h
    this.renderer.setDimensions(w, h, this.world.config.mapWidth, this.world.config.mapHeight)
  }

  /** 每帧更新 */
  update(dt: number) {
    const player = this.world.getPlayer()
    if (!player) return

    // ① 获取输入
    const input = this.input.getSnapshot(this.screenW / 2, this.screenH / 2)
    this.processInput(player, input)

    // ② 更新相机（跟随玩家蛇头）
    this.camera.update(
      player.head.x,
      player.head.y,
      this.screenW,
      this.screenH,
    )

    // ③ 更新游戏世界
    this.world.update(dt)

    // ④ 检查游戏结束
    if (this.world.isGameOver) {
      this.callbacks.onStateChange(GameState.GameOver, this.world.getRanks())
    }

    // ⑤ 玩家死亡 → 观战模式
    if (!player.isAlive && !this.world.isGameOver) {
      // 观战时相机跟随最后一条存活的蛇
      const aliveSnakes = this.world.getAliveSnakes()
      if (aliveSnakes.length > 0) {
        const target = aliveSnakes[0]
        this.camera.update(target.head.x, target.head.y, this.screenW, this.screenH)
      }
    }
  }

  /** 处理输入 → 控制玩家蛇 */
  private processInput(player: any, input: InputSnapshot) {
    if (player.isAlive) {
      player.setDirection(input.targetAngle)
      player.isBoosting = input.isBoosting
    }
  }

  /** 每帧渲染 */
  render() {
    // 主渲染器画背景、网格、资源、蛇
    this.renderer.render(this.world.snakes, this.world.foodManager)

    // HUD 叠加显示长度等信息
    this.hud.render(this.world)
  }

  /** 获取当前排名（供结算界面使用） */
  getRanks() {
    return this.world.getRanks()
  }
}
