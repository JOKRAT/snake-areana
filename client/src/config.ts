/**
 * SnakeArena — 客户端配置
 *
 * 继承 shared 中的默认配置，可在此覆盖或添加客户端专用配置。
 */

import { DEFAULT_CONFIG } from '@snakearena/shared'

/** 客户端显示配置 */
export const DISPLAY = {
  /** 画布尺寸（填满窗口） */
  canvasWidth: window.innerWidth,
  canvasHeight: window.innerHeight,
  /** 背景颜色 */
  bgColor: '#0a0a1a',
  /** 网格颜色 */
  gridColor: 'rgba(255, 255, 255, 0.03)',
  /** 网格大小 */
  gridSize: 50,
}

/** 游戏配置（合并默认配置，可按需覆盖） */
export const GAME_CONFIG = {
  ...DEFAULT_CONFIG,
}
