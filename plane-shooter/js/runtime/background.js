import Sprite from '../base/sprite';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../render';

const W = SCREEN_WIDTH;
const H = SCREEN_HEIGHT;

export default class Background extends Sprite {
  constructor() {
    super('', W, H);
    this.tick = 0;
  }

  update() {
    this.tick += 1;
  }

  renderSky(ctx) {
    this._drawSky(ctx);
  }

  renderCylinder(ctx, centerX, cameraY) {
    this._drawCylinder(ctx, centerX, cameraY);
  }

  _drawSky(ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#b5b5b8');
    g.addColorStop(0.45, '#94959a');
    g.addColorStop(1, '#4d4e54');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    const sideShade = ctx.createLinearGradient(0, 0, W, 0);
    sideShade.addColorStop(0, 'rgba(0,0,0,0.26)');
    sideShade.addColorStop(0.18, 'rgba(0,0,0,0.06)');
    sideShade.addColorStop(0.82, 'rgba(0,0,0,0.06)');
    sideShade.addColorStop(1, 'rgba(0,0,0,0.26)');
    ctx.fillStyle = sideShade;
    ctx.fillRect(0, 0, W, H);
  }

  _drawCylinder(ctx, centerX, cameraY) {
    const colW = Math.min(W * 0.46, 204);
    const x = centerX - colW / 2;
    const topInset = colW * 0.1;

    const colG = ctx.createLinearGradient(x, 0, x + colW, 0);
    colG.addColorStop(0, '#f7f7f8');
    colG.addColorStop(0.2, '#d9d9dc');
    colG.addColorStop(0.52, '#f3f3f5');
    colG.addColorStop(0.78, '#d8d8db');
    colG.addColorStop(1, '#f0f0f2');

    ctx.beginPath();
    ctx.moveTo(x + topInset, 0);
    ctx.lineTo(x + colW - topInset, 0);
    ctx.lineTo(x + colW, H);
    ctx.lineTo(x, H);
    ctx.closePath();
    ctx.fillStyle = colG;
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.52)';
    ctx.beginPath();
    ctx.moveTo(x + colW * 0.22, 0);
    ctx.lineTo(x + colW * 0.29, 0);
    ctx.lineTo(x + colW * 0.24, H);
    ctx.lineTo(x + colW * 0.17, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.moveTo(x + colW * 0.49, 0);
    ctx.lineTo(x + colW * 0.55, 0);
    ctx.lineTo(x + colW * 0.52, H);
    ctx.lineTo(x + colW * 0.46, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(0,0,0,0.11)';
    ctx.beginPath();
    ctx.moveTo(x + colW * 0.72, 0);
    ctx.lineTo(x + colW * 0.82, 0);
    ctx.lineTo(x + colW * 0.86, H);
    ctx.lineTo(x + colW * 0.76, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(0,0,0,0.04)';
    ctx.beginPath();
    ctx.moveTo(x + colW * 0.08, 0);
    ctx.lineTo(x + colW * 0.92, 0);
    ctx.lineTo(x + colW * 0.97, H);
    ctx.lineTo(x + colW * 0.03, H);
    ctx.closePath();
    ctx.fill();

    const worldStep = 220;
    const start = Math.floor(cameraY / worldStep) - 2;
    for (let i = 0; i < 12; i++) {
      const y = (start + i) * worldStep - cameraY;
      if (y < -80 || y > H + 80) continue;
      ctx.save();
      ctx.translate(centerX, y);
      ctx.scale(1, 0.34);
      ctx.fillStyle = 'rgba(0,0,0,0.1)';
      ctx.beginPath();
      ctx.ellipse(0, 0, colW * 0.48, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const vignette = ctx.createRadialGradient(centerX, H * 0.42, colW * 0.2, centerX, H * 0.42, W * 0.8);
    vignette.addColorStop(0, 'rgba(255,255,255,0)');
    vignette.addColorStop(1, 'rgba(0,0,0,0.16)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, W, H);
  }
}
