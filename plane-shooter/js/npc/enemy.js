import Sprite from '../base/sprite';
import { SCREEN_HEIGHT } from '../render';

const TAU = Math.PI * 2;
const HALF = Math.PI;

function normalizeAngle(angle) {
  let out = angle % TAU;
  if (out < 0) out += TAU;
  return out;
}

function splitArc(start, size) {
  const s = normalizeAngle(start);
  const end = s + size;
  if (end <= TAU) return [[s, end]];
  return [[s, TAU], [0, end - TAU]];
}

function intersectIntervals(aStart, aEnd, bStart, bEnd) {
  const start = Math.max(aStart, bStart);
  const end = Math.min(aEnd, bEnd);
  if (end <= start) return null;
  return [start, end];
}

export default class PlatformLayer extends Sprite {
  constructor() {
    super('', 0, 0);
    this.index = 0;
    this.y = 0;
    this.radius = 148;
    this.thickness = 52;
    this.gapStart = 0;
    this.gapSize = 1.08;
    this.hasDanger = false;
    this.dangerStart = 0;
    this.dangerSize = 0.45;
    this.passed = false;
    this.broken = false;
    this.impactMarks = [];
    this.clearing = false;
    this.clearProgress = 0;
    this.clearAlpha = 1;
    this.clearChunks = [];
  }

  init(index, y, dangerChance = 0.35) {
    this.index = index;
    this.y = y;
    this.gapStart = Math.random() * TAU;
    this.gapSize = 0.96 + Math.random() * 0.32;

    this.hasDanger = Math.random() < dangerChance;
    this.dangerSize = 0.4 + Math.random() * 0.24;

    const solidStart = normalizeAngle(this.gapStart + this.gapSize + 0.18);
    const solidLen = TAU - this.gapSize - 0.36;
    this.dangerStart = normalizeAngle(solidStart + Math.random() * Math.max(0.05, solidLen - this.dangerSize));

    this.passed = false;
    this.broken = false;
    this.impactMarks = [];
    this.clearing = false;
    this.clearProgress = 0;
    this.clearAlpha = 1;
    this.clearChunks = [];
  }

  update(scale = 1) {
    for (let i = this.impactMarks.length - 1; i >= 0; i--) {
      const mark = this.impactMarks[i];
      mark.alpha *= Math.pow(0.992, scale);
      mark.life -= scale;
      if (mark.life <= 0 || mark.alpha < 0.03) this.impactMarks.splice(i, 1);
    }

    if (this.clearing) {
      this.clearProgress += 0.075 * scale;
      this.clearAlpha = Math.max(0, 1 - this.clearProgress * 0.92);

      for (let i = 0; i < this.clearChunks.length; i++) {
        const ch = this.clearChunks[i];
        ch.a += (ch.va + ch.spinVel) * scale;
        ch.r += ch.vr * scale;
        ch.y += ch.vy * scale;
        ch.vy += 0.18 * scale;
        ch.spinVel *= Math.pow(0.84, scale);
      }

      if (this.clearProgress >= 1.05) this.broken = true;
    }
  }

  beginClearAnimation(towerRotation) {
    if (this.clearing || this.broken) return;
    this.clearing = true;
    this.clearProgress = 0;
    this.clearAlpha = 1;
    this.clearChunks = [];

    const solidStart = normalizeAngle(this.gapStart + this.gapSize + towerRotation);
    const solidSize = TAU - this.gapSize;
    const chunkCount = 5;
    const unit = solidSize / chunkCount;

    for (let i = 0; i < chunkCount; i++) {
      const s = solidStart + i * unit + 0.04;
      const e = s + unit * 0.82;
      this.clearChunks.push({
        s,
        e,
        a: 0,
        va: (Math.random() - 0.5) * 0.012,
        r: 0,
        vr: 0.86 + Math.random() * 0.56,
        y: 0,
        vy: -2.2 - Math.random() * 1.4,
        spinVel: (Math.random() - 0.5) * 0.085,
      });
    }
  }

  isOutOfCamera(cameraY) {
    return this.y - cameraY < -140;
  }

  isOutOfScreen(cameraY) {
    return this.y - cameraY > SCREEN_HEIGHT + 200;
  }

  _inArc(angle, start, size) {
    const ranges = splitArc(start, size);
    const a = normalizeAngle(angle);
    for (let i = 0; i < ranges.length; i++) {
      const range = ranges[i];
      if (a >= range[0] && a <= range[1]) return true;
    }
    return false;
  }

  isInGap(worldAngle, towerRotation) {
    const local = normalizeAngle(worldAngle - towerRotation);
    return this._inArc(local, this.gapStart, this.gapSize);
  }

  isInDanger(worldAngle, towerRotation) {
    if (!this.hasDanger) return false;
    const local = normalizeAngle(worldAngle - towerRotation);
    if (this._inArc(local, this.gapStart, this.gapSize)) return false;
    return this._inArc(local, this.dangerStart, this.dangerSize);
  }

  addImpactMark(worldAngle, towerRotation, power = 1) {
    const dots = [];
    for (let i = 0; i < 8; i++) {
      dots.push({
        x: (Math.random() - 0.5) * 28,
        y: (Math.random() - 0.5) * 10,
        r: 1.1 + Math.random() * 2.1,
      });
    }

    this.impactMarks.push({
      angle: normalizeAngle(worldAngle - towerRotation),
      size: 0.82 + power * 0.28,
      alpha: 0.94,
      life: 260,
      dots,
    });
  }

  renderBack(ctx, centerX, cameraY, towerRotation) {
    this._renderHalf(ctx, centerX, cameraY, towerRotation, false);
  }

  renderFront(ctx, centerX, cameraY, towerRotation) {
    this._renderHalf(ctx, centerX, cameraY, towerRotation, true);
  }

  _renderHalf(ctx, centerX, cameraY, towerRotation, isFront) {
    if (this.broken || this.isOutOfScreen(cameraY) || this.isOutOfCamera(cameraY)) return;

    const y = this.y - cameraY;
    const clipStart = isFront ? 0 : HALF;
    const clipEnd = isFront ? HALF : TAU;
    const solidStart = this.gapStart + this.gapSize + towerRotation;
    const solidSize = TAU - this.gapSize;
    const thickness = this.thickness * (this.clearing ? 1 - this.clearProgress * 0.2 : 1);
    const bodyGradient = ctx.createLinearGradient(centerX - this.radius, y, centerX + this.radius, y);
    bodyGradient.addColorStop(0, isFront ? '#1b1d20' : '#15171a');
    bodyGradient.addColorStop(0.5, isFront ? '#32363b' : '#272b2f');
    bodyGradient.addColorStop(1, isFront ? '#1a1c1f' : '#131417');

    ctx.save();
    ctx.translate(centerX, y);
    ctx.scale(1, 0.34);
    ctx.lineCap = 'butt';
    ctx.globalAlpha = this.clearAlpha;

    this._strokeClippedArc(ctx, solidStart, solidSize, clipStart, clipEnd, this.radius + 4, 24, thickness + 24, isFront ? '#0e0f12' : '#0a0b0d');
    this._strokeClippedArc(ctx, solidStart, solidSize, clipStart, clipEnd, this.radius, 0, thickness, bodyGradient);
    this._strokeClippedArc(ctx, solidStart, solidSize, clipStart, clipEnd, this.radius - thickness * 0.22, -6, 4, 'rgba(255,255,255,0.14)');
    this._strokeClippedArc(ctx, solidStart, solidSize, clipStart, clipEnd, this.radius - thickness * 0.46, 9, 6, isFront ? 'rgba(0,0,0,0.36)' : 'rgba(0,0,0,0.22)');
    this._strokeClippedArc(ctx, solidStart, solidSize, clipStart, clipEnd, this.radius - thickness * 0.76, 13, Math.max(8, thickness * 0.28), isFront ? 'rgba(0,0,0,0.42)' : 'rgba(0,0,0,0.3)');
    this._strokeClippedArc(ctx, solidStart, solidSize, clipStart, clipEnd, this.radius - thickness * 0.66, 10, 2, 'rgba(255,255,255,0.09)');

    this._drawBlockRibs(ctx, solidStart, solidSize, clipStart, clipEnd, thickness);

    if (this.hasDanger) {
      const dangerStart = this.dangerStart + towerRotation;
      this._strokeClippedArc(ctx, dangerStart, this.dangerSize, clipStart, clipEnd, this.radius, -1, thickness - 3, '#ff7a45');
      this._strokeClippedArc(ctx, dangerStart, this.dangerSize, clipStart, clipEnd, this.radius - thickness * 0.25, -4, 4, 'rgba(255,220,190,0.45)');
      this._strokeClippedArc(ctx, dangerStart, this.dangerSize, clipStart, clipEnd, this.radius - thickness * 0.65, 11, Math.max(6, thickness * 0.2), 'rgba(130,30,10,0.45)');
    }

    if (!this.clearing) this._renderMarks(ctx, towerRotation, isFront);
    if (this.clearing) this._renderClearChunks(ctx, clipStart, clipEnd, isFront);

    ctx.restore();
  }

  _drawBlockRibs(ctx, solidStart, solidSize, clipStart, clipEnd, thickness) {
    const steps = 6;
    const unit = solidSize / steps;
    for (let i = 1; i < steps; i++) {
      const a = solidStart + unit * i;
      this._strokeClippedArc(ctx, a - 0.01, 0.02, clipStart, clipEnd, this.radius - thickness * 0.04, 4, thickness * 0.22, 'rgba(0,0,0,0.28)');
      this._strokeClippedArc(ctx, a - 0.01, 0.02, clipStart, clipEnd, this.radius - thickness * 0.32, 0, 2, 'rgba(255,255,255,0.08)');
    }
  }

  _renderClearChunks(ctx, clipStart, clipEnd, isFront) {
    for (let i = 0; i < this.clearChunks.length; i++) {
      const ch = this.clearChunks[i];
      const s = ch.s + ch.a;
      const e = ch.e + ch.a;
      const radius = this.radius + ch.r;
      const topColor = isFront ? '#2f3439' : '#262a2f';
      const sideColor = isFront ? '#0f1013' : '#0b0c0e';

      this._strokeClippedArc(ctx, s, e - s, clipStart, clipEnd, radius + 4, 24 + ch.y, this.thickness + 22, sideColor);
      this._strokeClippedArc(ctx, s, e - s, clipStart, clipEnd, radius, ch.y, this.thickness, topColor);

      // 内壁露出
      this._strokeClippedArc(ctx, s, e - s, clipStart, clipEnd, radius - this.thickness * 0.74, 14 + ch.y, Math.max(8, this.thickness * 0.3), isFront ? '#0a0b0d' : '#090a0b');
      this._strokeClippedArc(ctx, s, e - s, clipStart, clipEnd, radius - this.thickness * 0.63, 11 + ch.y, 2, 'rgba(255,255,255,0.1)');

      // 切面阴影与高光
      this._drawChunkCutFace(ctx, s, radius, this.thickness, ch.y, isFront, 1);
      this._drawChunkCutFace(ctx, e, radius, this.thickness, ch.y, isFront, -1);
    }
  }

  _drawChunkCutFace(ctx, angle, radius, thickness, yOffset, isFront, dir) {
    const outerX = Math.cos(angle) * radius;
    const outerY = Math.sin(angle) * radius + yOffset;
    const innerX = Math.cos(angle) * (radius - thickness * 0.95);
    const innerY = Math.sin(angle) * (radius - thickness * 0.95) + yOffset + 8;

    const tangent = angle + (dir > 0 ? Math.PI / 2 : -Math.PI / 2);
    const tx = Math.cos(tangent) * (thickness * 0.12);
    const ty = Math.sin(tangent) * (thickness * 0.12);

    ctx.fillStyle = isFront ? 'rgba(8,9,11,0.64)' : 'rgba(6,7,9,0.52)';
    ctx.beginPath();
    ctx.moveTo(outerX, outerY);
    ctx.lineTo(outerX + tx, outerY + ty);
    ctx.lineTo(innerX + tx * 0.55, innerY + ty * 0.55);
    ctx.lineTo(innerX, innerY);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(outerX + tx * 0.6, outerY + ty * 0.6);
    ctx.lineTo(innerX + tx * 0.4, innerY + ty * 0.4);
    ctx.stroke();
  }

  _renderMarks(ctx, towerRotation, isFront) {
    for (let i = 0; i < this.impactMarks.length; i++) {
      const mark = this.impactMarks[i];
      const worldAngle = normalizeAngle(mark.angle + towerRotation);
      const front = worldAngle >= 0 && worldAngle <= HALF;
      if (front !== isFront) continue;

      const px = Math.cos(worldAngle) * (this.radius - this.thickness * 0.58);
      const py = Math.sin(worldAngle) * (this.radius - this.thickness * 0.58) - 2;

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(worldAngle);
      ctx.globalAlpha = mark.alpha;
      ctx.fillStyle = 'rgba(246,246,246,0.92)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 16 * mark.size, 7 * mark.size, 0, 0, TAU);
      ctx.fill();

      for (let j = 0; j < mark.dots.length; j++) {
        const dot = mark.dots[j];
        ctx.beginPath();
        ctx.arc(dot.x * mark.size, dot.y * mark.size, dot.r, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  _strokeClippedArc(ctx, arcStart, arcSize, clipStart, clipEnd, radius, yOffset, lineWidth, strokeStyle) {
    const arcRanges = splitArc(arcStart, arcSize);
    const clipRanges = splitArc(clipStart, clipEnd - clipStart);

    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;

    for (let i = 0; i < arcRanges.length; i++) {
      for (let j = 0; j < clipRanges.length; j++) {
        const hit = intersectIntervals(arcRanges[i][0], arcRanges[i][1], clipRanges[j][0], clipRanges[j][1]);
        if (!hit) continue;
        ctx.beginPath();
        ctx.arc(0, yOffset, radius, hit[0], hit[1]);
        ctx.stroke();
      }
    }
  }
}
