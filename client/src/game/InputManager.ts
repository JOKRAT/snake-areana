/**
 * SnakeArena — 输入管理
 *
 * 统一处理键盘和鼠标输入，将原始按键/鼠标事件
 * 转换成游戏可以理解的控制指令。
 *
 * 当前支持的操控方式：
 *   鼠标移动 → 控制蛇的朝向（蛇头指向鼠标位置）
 *   空格键   → 加速
 *   Enter    → 开始游戏 / 重新开始
 *
 * 设计原则：
 *   不直接操作蛇，而是输出"目标方向"和"是否加速"两个信号，
 *   由 GameScene 或 GameWorld 去消费。
 */

/** 每帧的输入快照 */
export interface InputSnapshot {
  /** 目标方向（弧度），鼠标指向的方向 */
  targetAngle: number
  /** 是否按住加速 */
  isBoosting: boolean
  /** 是否按了"确认"键（开始/重新开始） */
  isConfirmPressed: boolean
}

export class InputManager {
  /** 鼠标在屏幕上的位置 */
  private mouseX: number = 0
  private mouseY: number = 0

  /** 按键状态 */
  private keys: Set<string> = new Set()

  /** "确认"键按下标志（每帧消费后重置） */
  private confirmPressed: boolean = false

  /** "确认"键是否被按住（用于长按检测） */
  private confirmDown: boolean = false

  constructor() {
    this.bindEvents()
  }

  /** 绑定所有事件监听 */
  private bindEvents() {
    // ── 鼠标移动 ──
    window.addEventListener('mousemove', (e) => {
      this.mouseX = e.clientX
      this.mouseY = e.clientY
    })

    // ── 键盘按下 ──
    window.addEventListener('keydown', (e) => {
      this.keys.add(e.code)

      if (e.code === 'Enter' && !this.confirmDown) {
        this.confirmPressed = true
        this.confirmDown = true
      }

      // 防止空格/方向键滚动页面
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault()
      }
    })

    // ── 键盘抬起 ──
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code)

      if (e.code === 'Enter') {
        this.confirmDown = false
      }
    })

    // ── 窗口失去焦点时清空按键状态（防止卡键） ──
    window.addEventListener('blur', () => {
      this.keys.clear()
      this.confirmDown = false
    })
  }

  /**
   * 获取当前帧的输入快照
   * 每帧调用一次 GameScene.update() 之前获取
   */
  getSnapshot(screenCenterX: number, screenCenterY: number): InputSnapshot {
    // 计算从屏幕中心到鼠标的方向
    const dx = this.mouseX - screenCenterX
    const dy = this.mouseY - screenCenterY
    const targetAngle = Math.atan2(dy, dx)

    const snapshot: InputSnapshot = {
      targetAngle,
      isBoosting: this.keys.has('Space'),
      isConfirmPressed: this.confirmPressed,
    }

    // 消费 confirmPressed（避免同一帧被多次触发）
    this.confirmPressed = false

    return snapshot
  }
}
