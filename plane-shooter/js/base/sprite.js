/**
 * 基础精灵类
 * 提供图片加载、坐标属性、矩形砖撞检测
 */
export default class Sprite {
  constructor(imgSrc = '', width = 0, height = 0) {
    this.img = null;
    this.width = width;
    this.height = height;
    this.x = 0;
    this.y = 0;

    if (imgSrc) {
      this.img = wx.createImage();
      this.img.src = imgSrc;
    }
  }

  render(ctx) {
    if (this.img) {
      ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
    }
  }

  // AABB 矩形砖撞检测
  isCollidesWith(other) {
    return !(
      other.x > this.x + this.width ||
      other.x + other.width < this.x ||
      other.y > this.y + this.height ||
      other.y + other.height < this.y
    );
  }
}
