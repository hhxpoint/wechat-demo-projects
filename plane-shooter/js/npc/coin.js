import Sprite from '../base/sprite';
import { SCREEN_HEIGHT, HERO_BASE_Y, LANE_XS } from '../render';

const COIN_SIZE = 28;
const COIN_SPEED = 6; // 与背景/障碍物速度一致
const COIN_SCORE = 10;

/**
 * 金币（纵深跑酷版）
 * 从屏幕上方生成，向下滚动
 * 随机分配到三条赛道，高度分两档：正常站立高度 / 起跳高度（只能跳着收集）
 */
export default class Coin extends Sprite {
  constructor() {
    super('', COIN_SIZE, COIN_SIZE);
    this.floatTick = 0;
    this.baseY = 0;
    this.laneIndex = 1;
  }

  init(laneIndex, airborne = false) {
    this.laneIndex = laneIndex;
    this.floatTick = Math.floor(Math.random() * 100);

    const cx = LANE_XS[laneIndex];
    this.x = cx - COIN_SIZE / 2;
    // 从屏幕上方一定距离生成
    this.y = -COIN_SIZE - 20;

    // airborne=true 表示高空金币，需要跳跃才能拿到
    this.airborne = airborne;
    // 金币在屏幕中的目标纵向位置
    this.baseY = airborne
      ? HERO_BASE_Y - 130  // 空中金币（跳跃顶点附近）
      : HERO_BASE_Y - COIN_SIZE - 8; // 地面金币
  }

  get score() {
    return COIN_SCORE;
  }

  update() {
    this.y += GameGlobal.databus.speed;
    this.floatTick++;
  }

  isOutOfScreen() {
    return this.y > SCREEN_HEIGHT + 20;
  }

  render(ctx) {
    const cx = this.x + COIN_SIZE / 2;
    const cy = this.y + COIN_SIZE / 2;
    const r = COIN_SIZE / 2;

    ctx.save();

    if (this.airborne) {
      // ── 空中蓝色琉璃宝石 ────────────────────────────
      const eg = ctx.createRadialGradient(cx, cy, r * 0.3, cx, cy, r * 1.8);
      eg.addColorStop(0, 'rgba(100,200,255,0.55)'); eg.addColorStop(1, 'rgba(0,100,255,0)');
      ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(cx, cy, r * 1.8, 0, Math.PI * 2); ctx.fill();

      const bg = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.25, r * 0.05, cx, cy, r);
      bg.addColorStop(0, '#80D8FF'); bg.addColorStop(0.5, '#0288D1'); bg.addColorStop(1, '#01579B');
      ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = 'rgba(150,220,255,0.5)'; ctx.lineWidth = 1.2;
      for (let a = 0; a < 6; a++) {
        const ang = (a / 6) * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * r * 0.78, cy + Math.sin(ang) * r * 0.78); ctx.stroke();
      }
      const hl = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, 0, cx - r * 0.2, cy - r * 0.25, r * 0.5);
      hl.addColorStop(0, 'rgba(255,255,255,0.9)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = hl; ctx.beginPath(); ctx.arc(cx - r * 0.25, cy - r * 0.3, r * 0.42, 0, Math.PI * 2); ctx.fill();
    } else {
      // ── 地面中国铜钱造型 ──────────────────────────────
      const eg = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 1.7);
      eg.addColorStop(0, 'rgba(255,200,30,0.5)'); eg.addColorStop(1, 'rgba(255,100,0,0)');
      ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(cx, cy, r * 1.7, 0, Math.PI * 2); ctx.fill();

      const bg = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.25, r * 0.08, cx, cy, r);
      bg.addColorStop(0, '#FFE082'); bg.addColorStop(0.5, '#FFA000'); bg.addColorStop(1, '#E65100');
      ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = 'rgba(255,230,80,0.7)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2); ctx.stroke();

      const sq = r * 0.28;
      ctx.fillStyle = 'rgba(80,20,0,0.6)'; ctx.fillRect(cx - sq, cy - sq, sq * 2, sq * 2);

      const hl = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, 0, cx - r * 0.2, cy - r * 0.25, r * 0.5);
      hl.addColorStop(0, 'rgba(255,255,255,0.85)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = hl; ctx.beginPath(); ctx.arc(cx - r * 0.25, cy - r * 0.3, r * 0.42, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
  }
}

