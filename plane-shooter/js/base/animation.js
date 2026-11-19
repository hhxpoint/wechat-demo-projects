/**
 * 帧动画辅助类
 * 管理动画帧的切换频率
 */
export default class Animation {
  constructor(frames = [], fps = 12) {
    this.frames = frames;
    this.fps = fps;
    this.frameInterval = 60 / fps;
    this.currentFrame = 0;
    this.tick = 0;
  }

  update() {
    this.tick++;
    if (this.tick >= this.frameInterval) {
      this.tick = 0;
      this.currentFrame = (this.currentFrame + 1) % this.frames.length;
    }
  }

  getCurrentFrame() {
    return this.frames[this.currentFrame];
  }

  reset() {
    this.currentFrame = 0;
    this.tick = 0;
  }
}
