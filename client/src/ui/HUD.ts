/**
 * SnakeArena — HUD（抬头显示）
 *
 * 游戏进行时叠在画面上方的信息显示。
 * 显示：长度、加速状态、存活蛇数。
 */

import { GameWorld } from '../game/GameWorld'

export class HUD {
  private ctx: CanvasRenderingContext2D

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx
  }

  /** 每帧绘制 HUD */
  render(world: GameWorld) {
    const ctx = this.ctx
    const player = world.getPlayer()
    if (!player) return

    const aliveCount = world.getAliveSnakes().length
    const totalCount = world.snakes.length
    const w = window.innerWidth
    const h = window.innerHeight

    // ── 左上角信息背景（半透明黑底，防止文字锯齿和背景混叠） ──
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)'
    ctx.fillRect(8, 8, 200, 56)

    // ── 长度 ──
    ctx.font = 'bold 22px sans-serif'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'top'
    ctx.fillStyle = '#ffffff'
    ctx.fillText(`长度: ${player.length}`, 16, 14)

    // ── 存活数 ──
    ctx.font = '14px sans-serif'
    ctx.fillStyle = '#aaaaaa'
    ctx.fillText(`存活: ${aliveCount}/${totalCount}`, 16, 44)

    // ── 右上角：游戏时间 ──
    ctx.textAlign = 'right'
    ctx.fillStyle = '#aaaaaa'
    ctx.font = '14px sans-serif'
    const time = Math.floor(world.elapsedTime)
    const minutes = Math.floor(time / 60)
    const seconds = time % 60
    ctx.fillText(`${minutes}:${seconds.toString().padStart(2, '0')}`, w - 16, 16)

    // ── 加速指示器（按住空格时显示） ──
    if (player.isBoosting) {
      ctx.textAlign = 'center'
      ctx.font = 'bold 16px sans-serif'
      ctx.fillStyle = '#ff6644'

      // 加速文字也带背景
      const boostText = '⚡ 加速中'
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)'
      ctx.fillRect(w / 2 - 60, 8, 120, 28)
      ctx.fillStyle = '#ff6644'
      ctx.fillText(boostText, w / 2, 12)
    }

    // ── 底部提示（观战时显示） ──
    if (!player.isAlive && !world.isGameOver) {
      ctx.textAlign = 'center'
      ctx.font = '18px sans-serif'
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
      ctx.fillRect(w / 2 - 120, h - 50, 240, 36)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'
      ctx.fillText('你已阵亡 — 按 Enter 查看结算', w / 2, h - 44)
    }
  }
}
