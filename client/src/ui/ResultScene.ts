/**
 * SnakeArena — 结算界面
 *
 * 游戏结束后显示排名和统计数据。
 * 按 Enter 重新开始。
 */

import { PlayerRank } from '@snakearena/shared'

export class ResultScene {
  private ctx: CanvasRenderingContext2D
  /** 排名数据 */
  private ranks: PlayerRank[] = []

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx
  }

  /** 设置排名数据（从 GameScene 传入） */
  setRanks(ranks: PlayerRank[]) {
    this.ranks = ranks
  }

  /** 渲染结算界面 */
  render() {
    const ctx = this.ctx
    const { innerWidth: w, innerHeight: h } = window

    // ── 半透明黑色遮罩 ──
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)'
    ctx.fillRect(0, 0, w, h)

    // ── 标题 ──
    ctx.textAlign = 'center'
    ctx.font = 'bold 48px sans-serif'
    ctx.fillStyle = '#ffffff'
    ctx.fillText('游戏结束', w / 2, 80)

    // ── 排名列表 ──
    const startY = 150
    const rowHeight = 36

    // 表头
    ctx.font = 'bold 18px sans-serif'
    ctx.fillStyle = '#888888'
    ctx.textAlign = 'left'
    ctx.fillText('排名', 40, startY)
    ctx.fillText('玩家', 120, startY)
    ctx.fillText('长度', w / 2, startY)
    ctx.fillText('击杀', w / 2 + 80, startY)
    ctx.fillText('存活时间', w / 2 + 160, startY)

    // 分割线
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)'
    ctx.beginPath()
    ctx.moveTo(40, startY + 8)
    ctx.lineTo(w - 40, startY + 8)
    ctx.stroke()

    // 每一行
    for (let i = 0; i < this.ranks.length; i++) {
      const rank = this.ranks[i]
      const y = startY + 36 + i * rowHeight

      // 是玩家自己的行高亮
      if (rank.isPlayer) {
        ctx.fillStyle = 'rgba(0, 255, 136, 0.1)'
        ctx.fillRect(40, y - 24, w - 80, rowHeight)
      }

      ctx.font = rank.isPlayer ? 'bold 18px sans-serif' : '16px sans-serif'

      // 排名数字
      ctx.textAlign = 'center'
      ctx.fillStyle = i === 0 ? '#ffcc00' : rank.isPlayer ? '#00ff88' : '#ffffff'
      ctx.fillText(`${i + 1}`, 70, y)

      // 名字
      ctx.textAlign = 'left'
      ctx.fillStyle = rank.isPlayer ? '#00ff88' : '#ffffff'
      ctx.fillText(rank.name, 120, y)

      // 长度
      ctx.textAlign = 'center'
      ctx.fillStyle = '#ffffff'
      ctx.fillText(`${rank.finalLength}`, w / 2, y)

      // 击杀
      ctx.fillText(`${rank.kills}`, w / 2 + 80, y)

      // 存活时间
      const minutes = Math.floor(rank.survivalTime / 60)
      const seconds = Math.floor(rank.survivalTime % 60)
      ctx.fillText(`${minutes}:${seconds.toString().padStart(2, '0')}`, w / 2 + 160, y)
    }

    // ── 底部提示 ──
    ctx.textAlign = 'center'
    ctx.font = '20px sans-serif'
    ctx.fillStyle = '#888888'
    ctx.fillText('按 Enter 重新开始', w / 2, h - 60)
  }
}
