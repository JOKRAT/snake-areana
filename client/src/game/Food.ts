/**
 * SnakeArena — 资源（食物）
 *
 * 地图上的发光小球，蛇吃了可以增长长度。
 * v0.1 有三种等级：普通(+1)、中(+3)、大(+8)
 *
 * 刷新策略：
 *   地图上始终保持一定数量的资源，
 *   被吃掉后立即在随机位置补充。
 */

import { Vec2, FoodType } from '@snakearena/shared'
import {
  FOOD_NORMAL_RADIUS,
  FOOD_NORMAL_VALUE,
  FOOD_MEDIUM_RADIUS,
  FOOD_MEDIUM_VALUE,
  FOOD_LARGE_RADIUS,
  FOOD_LARGE_VALUE,
} from '@snakearena/shared'

/**
 * 单个资源
 * 纯粹的"数据"类，只存自己的状态。
 */
export class Food {
  id: string
  type: FoodType
  position: Vec2
  isEaten: boolean

  constructor(id: string, type: FoodType, position: Vec2) {
    this.id = id
    this.type = type
    this.position = position
    this.isEaten = false
  }

  /** 根据类型返回对应的长度加成值 */
  get value(): number {
    switch (this.type) {
      case FoodType.Normal:
        return FOOD_NORMAL_VALUE
      case FoodType.Medium:
        return FOOD_MEDIUM_VALUE
      case FoodType.Large:
        return FOOD_LARGE_VALUE
    }
  }

  /** 根据类型返回对应的绘制半径 */
  get radius(): number {
    switch (this.type) {
      case FoodType.Normal:
        return FOOD_NORMAL_RADIUS
      case FoodType.Medium:
        return FOOD_MEDIUM_RADIUS
      case FoodType.Large:
        return FOOD_LARGE_RADIUS
    }
  }

  eat() {
    this.isEaten = true
  }
}

/**
 * 资源管理器
 * 负责：初始化资源池、补充被吃掉的食物、随机生成位置。
 */
export class FoodManager {
  private foods: Food[] = []
  private nextId = 0

  /** 地图边界 */
  private mapWidth: number
  private mapHeight: number

  /** 各类资源的目标数量 */
  private targetCounts = {
    [FoodType.Normal]: 150,
    [FoodType.Medium]: 40,
    [FoodType.Large]: 10,
  }

  constructor(mapWidth: number, mapHeight: number) {
    this.mapWidth = mapWidth
    this.mapHeight = mapHeight
  }

  /** 初始化所有资源 */
  init() {
    this.foods = []
    this.nextId = 0

    for (const type of [FoodType.Normal, FoodType.Medium, FoodType.Large]) {
      const count = this.targetCounts[type]
      for (let i = 0; i < count; i++) {
        this.foods.push(this.createFood(type))
      }
    }
  }

  /** 创建一个资源（可指定位置，不指定则随机） */
  private createFood(type: FoodType, position?: Vec2): Food {
    return new Food(
      `food_${this.nextId++}`,
      type,
      position ?? this.randomPosition(),
    )
  }

  /** 在指定位置生成一个普通资源（蛇死亡后掉落用） */
  spawnAt(x: number, y: number) {
    this.foods.push(this.createFood(FoodType.Normal, { x, y }))
  }

  /** 在地图范围内生成一个随机位置（带边界留白） */
  private randomPosition(): Vec2 {
    const margin = 30
    return {
      x: margin + Math.random() * (this.mapWidth - margin * 2),
      y: margin + Math.random() * (this.mapHeight - margin * 2),
    }
  }

  /** 每帧调用：补充被吃掉的食物 */
  update() {
    for (let i = this.foods.length - 1; i >= 0; i--) {
      const food = this.foods[i]
      if (food.isEaten) {
        // 被吃掉的替换成新的（类型不变）
        this.foods[i] = this.createFood(food.type)
      }
    }
  }

  /** 拾取检测：找到与指定位置最近的未食用资源 */
  findNearest(pos: Vec2, maxDist: number): Food | null {
    let nearest: Food | null = null
    let minDist = maxDist

    for (const food of this.foods) {
      if (food.isEaten) continue

      const dx = food.position.x - pos.x
      const dy = food.position.y - pos.y
      const dist = Math.sqrt(dx * dx + dy * dy)

      if (dist < minDist) {
        minDist = dist
        nearest = food
      }
    }

    return nearest
  }

  /** 获取所有存活的资源 */
  getAliveFoods(): Food[] {
    return this.foods.filter((f) => !f.isEaten)
  }

  /** 获取所有资源（包括已食用的，渲染可能用到） */
  getAllFoods(): Food[] {
    return this.foods
  }
}
