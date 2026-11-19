/**
 * 粒子效果（金币收集爆炸用）
 */
export default class Particle {
  constructor() {
    this.x = 0; this.y = 0;
    this.vx = 0; this.vy = 0;
    this.r = 4; this.life = 0;
    this.color = '#FFD700';
  }

  init(x, y, color = '#FFD700') {
    this.x = x; this.y = y;
    this.color = color;
    this.vx = (Math.random() - 0.5) * 6;
    this.vy = -2 - Math.random() * 4;
    this.life = 28;
    this.r = 3 + Math.random() * 3;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.28;
    this.vx *= 0.95;
    this.life--;
    this.r *= 0.93;
  }

  isDead() { return this.life <= 0 || this.r < 0.5; }

  render(ctx) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.life / 28) * 0.9;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, Math.max(0.1, this.r), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
