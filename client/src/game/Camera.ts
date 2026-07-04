/**
 * SnakeArena — 相机
 *
 * 相机决定了玩家在屏幕上能看到什么。
 * 它"跟随"玩家蛇，让蛇始终保持在画面中央附近。
 *
 * 原理：
 *   游戏世界是 2000×2000，而屏幕可能只有 1920×1080。
 *   相机就像一个"移动的窗口"，跟着玩家在地图上移动。
 *
 *   世界坐标 → 经过相机变换 → 屏幕坐标
 *   (200, 300)     偏移+缩放      (400, 150)
 */

export class Camera {
  /** 相机在世界中的 X 位置（左上角） */
  x: number = 0
  /** 相机在世界中的 Y 位置（左上角） */
  y: number = 0
  /** 缩放倍数（1 = 原始大小） */
  zoom: number = 1

  /** 平滑跟随的速度系数（0~1，越大跟得越紧） */
  private followSpeed: number = 0.08

  /**
   * 每帧调用：让相机平滑跟随目标位置
   * @param targetX 目标 X（通常是玩家蛇头位置）
   * @param targetY 目标 Y
   * @param screenW 屏幕宽度
   * @param screenH 屏幕高度
   */
  update(targetX: number, targetY: number, screenW: number, screenH: number) {
    // 目标位置：让玩家位于屏幕中央
    const targetCamX = targetX - screenW / 2 / this.zoom
    const targetCamY = targetY - screenH / 2 / this.zoom

    // 平滑插值（lerp）：每帧向目标位置移动一定比例
    // 效果：相机不会"瞬移"，而是平滑地滑过去
    this.x += (targetCamX - this.x) * this.followSpeed
    this.y += (targetCamY - this.y) * this.followSpeed
  }

  /**
   * 将世界坐标转换为屏幕坐标
   * 渲染时调用：每个物体都要经过这个变换才能画到 canvas 上
   */
  worldToScreen(worldX: number, worldY: number): { x: number; y: number } {
    return {
      x: (worldX - this.x) * this.zoom,
      y: (worldY - this.y) * this.zoom,
    }
  }

  /**
   * 将屏幕坐标转换为世界坐标
   * 输入处理时调用：鼠标点击在屏幕上的位置 → 对应到世界中的位置
   */
  screenToWorld(screenX: number, screenY: number): { x: number; y: number } {
    return {
      x: screenX / this.zoom + this.x,
      y: screenY / this.zoom + this.y,
    }
  }

  /**
   * 判断一个世界坐标是否在视野内
   * 渲染优化：不在视野内的物体就不画了
   */
  isVisible(
    worldX: number,
    worldY: number,
    margin: number = 50,
    screenW: number,
    screenH: number,
  ): boolean {
    const screen = this.worldToScreen(worldX, worldY)
    return (
      screen.x > -margin &&
      screen.x < screenW + margin &&
      screen.y > -margin &&
      screen.y < screenH + margin
    )
  }
}
