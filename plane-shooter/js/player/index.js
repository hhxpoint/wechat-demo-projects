import Sprite from '../base/sprite';
import { DEFAULT_SKIN_ID, SKIN_MAP } from '../config/skins';

const RISE_GRAVITY = 0.48;
const FALL_GRAVITY = 0.92;
const BASE_BOUNCE_VY = -10.8;
const MAX_FALL_SPEED = 30;

export default class Hero extends Sprite {
  constructor() {
    super('', 28, 28);
    this.radius = 14;
    this.worldY = 0;
    this.prevWorldY = 0;
    this.vy = 0;
    this.spin = 0;
    this.smashFrames = 0;
    this.squash = 0;
    this.trail = [];
  }

  reset(worldY) {
    this.worldY = worldY;
    this.prevWorldY = worldY;
    this.vy = -10;
    this.spin = 0;
    this.smashFrames = 0;
    this.squash = 0;
    this.trail = [];
  }

  update(scale = 1) {
    if (GameGlobal.databus.isGameOver) return;

    this.prevWorldY = this.worldY;
    this.vy = Math.min(MAX_FALL_SPEED, this.vy + (this.vy < 0 ? RISE_GRAVITY : FALL_GRAVITY) * scale);
    this.worldY += this.vy * scale;
    this.spin += Math.min(0.26, Math.abs(this.vy) * 0.012) * scale;

    this.trail.push({
      y: this.worldY,
      r: this.radius * (0.28 + Math.min(0.5, Math.abs(this.vy) / 28)),
      alpha: this.inSmash ? 0.26 : 0.18,
    });

    if (this.trail.length > 16) this.trail.shift();
    for (let i = 0; i < this.trail.length; i++) {
      this.trail[i].alpha *= 0.88;
    }

    if (this.smashFrames > 0) this.smashFrames -= scale;
    this.squash *= Math.pow(0.82, scale);
  }

  bounce(impactSpeed = 16) {
    const power = Math.min(1, Math.max(0, (impactSpeed - 8) / 18));
    this.vy = BASE_BOUNCE_VY - power * 2.8;
    this.smashFrames = 0;
    this.squash = 1.2 + power * 0.7;
  }

  enableSmash(frames) {
    this.smashFrames = Math.max(this.smashFrames, frames);
  }

  get inSmash() {
    return this.smashFrames > 0;
  }

  render(ctx, x, cameraY) {
    const y = this.worldY - cameraY;

    this._renderTrail(ctx, x, cameraY);
    this._renderShadow(ctx, x, y);
    this._renderBall(ctx, x, y);
  }

  _renderTrail(ctx, x, cameraY) {
    ctx.save();
    for (let i = this.trail.length - 1; i >= 0; i--) {
      const p = this.trail[i];
      if (p.alpha <= 0.01) continue;
      const py = p.y - cameraY;
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = this.inSmash ? '#ffb88a' : '#9ea1a8';
      ctx.beginPath();
      ctx.arc(x, py, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _renderShadow(ctx, x, y) {
    ctx.save();
    const alpha = 0.16 + Math.min(0.2, Math.abs(this.vy) * 0.01);
    ctx.fillStyle = `rgba(0,0,0,${alpha})`;
    ctx.beginPath();
    ctx.ellipse(x - 18, y + 18, 18, 7, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _renderBall(ctx, x, y) {
    const db = GameGlobal.databus;
    const skinId = db && db.selectedSkin ? db.selectedSkin : DEFAULT_SKIN_ID;
    const skinDef = SKIN_MAP[skinId] || SKIN_MAP[DEFAULT_SKIN_ID];

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(this.spin);

    const squashX = 1 + this.squash * 0.18;
    const squashY = 1 - this.squash * 0.14;
    ctx.scale(squashX, squashY);

    const glow = ctx.createRadialGradient(0, 0, this.radius * 0.2, 0, 0, this.radius * 1.8);
    glow.addColorStop(0, this.inSmash ? 'rgba(255,130,60,0.5)' : skinDef.colors.glow);
    glow.addColorStop(1, 'rgba(255,80,20,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 1.8, 0, Math.PI * 2);
    ctx.fill();

    const ballGradient = ctx.createRadialGradient(-4, -7, 2, 0, 0, this.radius);
    ballGradient.addColorStop(0, skinDef.colors.base1);
    ballGradient.addColorStop(0.5, skinDef.colors.base2);
    ballGradient.addColorStop(1, skinDef.colors.base3);
    ctx.fillStyle = ballGradient;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();

    this._drawSkinPattern(ctx, skinId, skinDef.colors);

    const syrup = ctx.createRadialGradient(-3, -6, 0, 0, 0, this.radius);
    syrup.addColorStop(0, skinDef.colors.syrup1);
    syrup.addColorStop(0.45, skinDef.colors.syrup2);
    syrup.addColorStop(1, skinDef.colors.syrup3);
    ctx.fillStyle = syrup;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.beginPath();
    ctx.arc(-5, -7, 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.arc(2, 3, 2.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = skinDef.colors.stick;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -this.radius - 1);
    ctx.lineTo(0, -this.radius - 12 - this.squash * 1.2);
    ctx.stroke();

    if (this.inSmash) {
      ctx.strokeStyle = '#ffd0b0';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 3, -0.5, 1.6);
      ctx.stroke();
    }

    ctx.restore();
  }

  _drawSkinPattern(ctx, skinId, colors) {
    if (skinId === 'strawberry') {
      ctx.fillStyle = colors.seed;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.2;
        const d = this.radius * (0.32 + (i % 2) * 0.14);
        const x = Math.cos(a) * d;
        const y = Math.sin(a) * d;
        ctx.beginPath();
        ctx.ellipse(x, y, 1.1, 1.8, a, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (skinId === 'pineapple') {
      ctx.strokeStyle = colors.seed;
      ctx.lineWidth = 1.6;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(-this.radius * 0.9, i * 4 - 5);
        ctx.lineTo(this.radius * 0.9, i * 4 + 5);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-this.radius * 0.9, i * 4 + 5);
        ctx.lineTo(this.radius * 0.9, i * 4 - 5);
        ctx.stroke();
      }
      return;
    }

    if (skinId === 'kiwi') {
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 0.56, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = colors.seed;
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const d = this.radius * 0.44;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * d, Math.sin(a) * d, 0.9, 1.6, a, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}
