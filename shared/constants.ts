/**
 * SnakeArena — 共享常量
 *
 * 所有可配置的游戏参数都集中在这里，
 * 方便后续改成从配置文件读取。
 */

import type { GameConfig } from './types'

/** 默认游戏配置 */
export const DEFAULT_CONFIG: GameConfig = {
  mapWidth: 2000,
  mapHeight: 2000,
  playerCount: 1,
  aiCount: 5,
  initialSnakeLength: 5,
  spawnProtectionTime: 3,       // 秒
  boostSpeedMultiplier: 1.5,
  foodCount: 200,
}

/** 蛇的身体节点间距（像素） */
export const NODE_SPACING = 8

/** 蛇头半径 */
export const HEAD_RADIUS = 10

/** 蛇身节点半径 */
export const BODY_RADIUS = 8

/** 普通资源半径 */
export const FOOD_NORMAL_RADIUS = 5
export const FOOD_NORMAL_VALUE = 1

/** 中资源半径 */
export const FOOD_MEDIUM_RADIUS = 8
export const FOOD_MEDIUM_VALUE = 3

/** 大资源半径 */
export const FOOD_LARGE_RADIUS = 12
export const FOOD_LARGE_VALUE = 8

/** 基础移动速度（像素/秒） */
export const BASE_SPEED = 120

/** 蛇头相撞时扣除的长度比例（0~1） */
export const HEAD_ON_COLLISION_PENALTY = 0.4

/** 蛇死后身体转化为资源的比例（每多少个节点变成一个资源） */
export const DEATH_DROP_RATE = 2

/** 帧率（每秒更新次数） */
export const TICK_RATE = 60
