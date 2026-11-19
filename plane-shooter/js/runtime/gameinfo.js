import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../render';

const W = SCREEN_WIDTH;
const H = SCREEN_HEIGHT;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawGlassCard(ctx, x, y, w, h, alpha = 0.85) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, `rgba(255,255,255,${0.2 * alpha})`);
  g.addColorStop(1, `rgba(18,22,30,${0.64 * alpha})`);
  ctx.fillStyle = g;
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();

  ctx.strokeStyle = `rgba(255,255,255,${0.18 * alpha})`;
  ctx.lineWidth = 1.2;
  roundRect(ctx, x, y, w, h, 18);
  ctx.stroke();
}

function formatDuration(ms) {
  const total = Math.max(0, Math.floor(ms || 0));
  const min = Math.floor(total / 60000);
  const sec = Math.floor((total % 60000) / 1000);
  const milli = total % 1000;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${String(milli).padStart(3, '0')}`;
}

export default class GameInfo {
  constructor() {
    this.pulse = 0;
    this.floatTexts = [];
    this.toast = '';
    this.toastTick = 0;

    this.menu = 'home';
    this.startHitAreas = [];

    this.restartBtnArea = {
      startX: W / 2 - 108,
      startY: H * 0.64,
      endX: W / 2 + 108,
      endY: H * 0.64 + 56,
    };

    this.homeBtnArea = {
      startX: W / 2 - 108,
      startY: H * 0.72,
      endX: W / 2 + 108,
      endY: H * 0.72 + 52,
    };
  }

  setMenu(menu) {
    this.menu = menu;
  }

  showToast(text) {
    this.toast = text;
    this.toastTick = 120;
  }

  addFloatText(text, x, y, color = '#fff100') {
    this.floatTexts.push({ text, x, y, color, life: 46, vy: -1.5 });
  }

  pickAction(x, y, phase) {
    if (phase === 'over') {
      const b = this.restartBtnArea;
      if (x >= b.startX && x <= b.endX && y >= b.startY && y <= b.endY) return { type: 'restart' };
      const h = this.homeBtnArea;
      if (x >= h.startX && x <= h.endX && y >= h.startY && y <= h.endY) return { type: 'home' };
      return null;
    }

    if (phase !== 'start') return null;

    for (let i = 0; i < this.startHitAreas.length; i++) {
      const item = this.startHitAreas[i];
      const a = item.area;
      if (x >= a.startX && x <= a.endX && y >= a.startY && y <= a.endY) {
        return item.action;
      }
    }
    return null;
  }

  _addArea(area, action) {
    this.startHitAreas.push({ area, action });
  }

  _updateFloatTexts() {
    for (let i = this.floatTexts.length - 1; i >= 0; i--) {
      const ft = this.floatTexts[i];
      ft.life -= 1;
      ft.y += ft.vy;
      if (ft.life <= 0) this.floatTexts.splice(i, 1);
    }
    if (this.toastTick > 0) this.toastTick -= 1;
  }

  render(ctx, phase) {
    this.pulse += 1;
    this._updateFloatTexts();

    if (phase === 'start') {
      this._renderStart(ctx);
      return;
    }

    this._renderHud(ctx);
    this._renderFloatTexts(ctx);

    if (phase === 'over') {
      this._renderGameOver(ctx);
    }
  }

  _renderStart(ctx) {
    const db = GameGlobal.databus;
    this.startHitAreas = [];

    ctx.save();

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, 'rgba(12,17,28,0.24)');
    bg.addColorStop(0.55, 'rgba(8,10,16,0.45)');
    bg.addColorStop(1, 'rgba(0,0,0,0.66)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const halo = ctx.createRadialGradient(W * 0.2, H * 0.16, 10, W * 0.2, H * 0.16, W * 0.62);
    halo.addColorStop(0, 'rgba(130,186,255,0.2)');
    halo.addColorStop(1, 'rgba(130,186,255,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);

    const halo2 = ctx.createRadialGradient(W * 0.86, H * 0.24, 10, W * 0.86, H * 0.24, W * 0.55);
    halo2.addColorStop(0, 'rgba(255,220,120,0.18)');
    halo2.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = halo2;
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#fff100';
    ctx.font = 'bold 48px Arial';
    ctx.fillText('糖葫芦历险记', 24, 76);

    ctx.fillStyle = 'rgba(255,255,255,0.86)';
    ctx.font = '16px Arial';
    ctx.fillText('现代跳塔挑战 - 一场足够惊艳的冒险', 24, 116);

    drawGlassCard(ctx, 20, 134, W - 40, 74);
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.font = 'bold 18px Arial';
    ctx.fillText(`昵称：${db.nickname}`, 34, 159);
    ctx.fillText(`金币：${db.coins}`, W * 0.55, 159);

    const nickBtn = { startX: W - 130, startY: 148, endX: W - 30, endY: 196 };
    const nickG = ctx.createLinearGradient(nickBtn.startX, nickBtn.startY, nickBtn.endX, nickBtn.endY);
    nickG.addColorStop(0, '#81d4fa');
    nickG.addColorStop(1, '#2f8cff');
    ctx.fillStyle = nickG;
    roundRect(ctx, nickBtn.startX, nickBtn.startY, nickBtn.endX - nickBtn.startX, nickBtn.endY - nickBtn.startY, 16);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('换一个', (nickBtn.startX + nickBtn.endX) / 2, 172);
    this._addArea(nickBtn, { type: 'edit-nickname' });

    const tabs = [
      { key: 'home', label: '开始' },
      { key: 'shop', label: '皮肤' },
      { key: 'signin', label: '签到' },
    ];

    const tabY = 224;
    const tabW = (W - 56) / 3;
    ctx.textAlign = 'center';
    tabs.forEach((tab, i) => {
      const x = 20 + i * tabW + i * 8;
      const area = { startX: x, startY: tabY, endX: x + tabW, endY: tabY + 42 };
      const active = this.menu === tab.key;
      const tg = ctx.createLinearGradient(area.startX, area.startY, area.endX, area.endY);
      tg.addColorStop(0, active ? '#ffec80' : 'rgba(255,255,255,0.18)');
      tg.addColorStop(1, active ? '#ffc94d' : 'rgba(255,255,255,0.08)');
      ctx.fillStyle = tg;
      roundRect(ctx, area.startX, area.startY, tabW, 42, 14);
      ctx.fill();
      ctx.fillStyle = active ? '#23262c' : 'rgba(255,255,255,0.9)';
      ctx.font = 'bold 16px Arial';
      ctx.fillText(tab.label, (area.startX + area.endX) / 2, tabY + 21);
      this._addArea(area, { type: 'switch-menu', menu: tab.key });
    });

    if (this.menu === 'home') {
      this._renderHomePanel(ctx, db);
    } else if (this.menu === 'shop') {
      this._renderShopPanel(ctx, db);
    } else {
      this._renderSigninPanel(ctx, db);
    }

    if (this.toastTick > 0 && this.toast) {
      const alpha = Math.min(1, this.toastTick / 24);
      ctx.globalAlpha = alpha;
      drawGlassCard(ctx, W / 2 - 130, H - 86, 260, 44, 0.92);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 17px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(this.toast, W / 2, H - 64);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  _renderHomePanel(ctx, db) {
    drawGlassCard(ctx, 20, 282, W - 40, 260, 0.95);

    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    ctx.font = 'bold 18px Arial';
    ctx.fillText('当前皮肤', 36, 314);

    const current = db.getCurrentSkin();
    ctx.fillStyle = '#fff100';
    ctx.font = 'bold 20px Arial';
    ctx.fillText(current.name, 36, 344);

    ctx.fillStyle = 'rgba(255,255,255,0.76)';
    ctx.font = '15px Arial';
    ctx.fillText(`最高分：${db.bestScore}`, 36, 374);
    ctx.fillText('拖动旋转柱体，连续穿层提升连击并拿更多金币', 36, 404);

    const btn = { startX: 40, startY: 454, endX: W - 40, endY: 518 };
    const pulseScale = 1 + Math.sin(this.pulse * 0.08) * 0.02;
    ctx.save();
    ctx.translate((btn.startX + btn.endX) / 2, (btn.startY + btn.endY) / 2);
    ctx.scale(pulseScale, pulseScale);
    ctx.translate(-(btn.startX + btn.endX) / 2, -(btn.startY + btn.endY) / 2);
    const gg = ctx.createLinearGradient(btn.startX, btn.startY, btn.endX, btn.endY);
    gg.addColorStop(0, '#fff078');
    gg.addColorStop(1, '#ffb530');
    ctx.fillStyle = gg;
    roundRect(ctx, btn.startX, btn.startY, btn.endX - btn.startX, btn.endY - btn.startY, 22);
    ctx.fill();
    ctx.fillStyle = '#2a2a2a';
    ctx.textAlign = 'center';
    ctx.font = 'bold 28px Arial';
    ctx.fillText('开始挑战', W / 2, (btn.startY + btn.endY) / 2 + 1);
    ctx.restore();

    this._addArea(btn, { type: 'play' });
  }

  _renderShopPanel(ctx, db) {
    drawGlassCard(ctx, 20, 282, W - 40, 376, 0.95);

    const skins = db.getSkinList();
    let y = 306;
    for (let i = 0; i < skins.length; i++) {
      const skin = skins[i];
      const card = { x: 32, y, w: W - 64, h: 100 };
      drawGlassCard(ctx, card.x, card.y, card.w, card.h, 0.86);

      this._drawSkinPreview(ctx, card.x + 44, card.y + 52, 20, skin, this.pulse * 0.02);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 22px Arial';
      ctx.fillText(skin.name, card.x + 82, card.y + 32);

      ctx.font = '15px Arial';
      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      ctx.fillText(skin.unlocked ? '已解锁' : `价格：${skin.price} 金币`, card.x + 82, card.y + 62);

      const btn = {
        startX: card.x + card.w - 122,
        startY: card.y + 25,
        endX: card.x + card.w - 16,
        endY: card.y + 76,
      };
      const canUse = skin.unlocked;
      const active = skin.selected;
      const bgg = ctx.createLinearGradient(btn.startX, btn.startY, btn.endX, btn.endY);
      bgg.addColorStop(0, active ? '#8ef8b5' : canUse ? '#8fd1ff' : '#ffcf72');
      bgg.addColorStop(1, active ? '#39c878' : canUse ? '#3e92ff' : '#ff9a42');
      ctx.fillStyle = bgg;
      roundRect(ctx, btn.startX, btn.startY, btn.endX - btn.startX, btn.endY - btn.startY, 16);
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#1f2022';
      ctx.font = 'bold 16px Arial';
      ctx.fillText(active ? '使用中' : canUse ? '使用' : '购买', (btn.startX + btn.endX) / 2, (btn.startY + btn.endY) / 2 + 1);
      this._addArea(btn, { type: 'skin-action', skinId: skin.id });

      y += 116;
    }
  }

  _drawSkinPreview(ctx, x, y, r, skin, spin) {
    const c = skin.colors;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(spin);

    const glow = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.9);
    glow.addColorStop(0, c.glow);
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2);
    ctx.fill();

    const body = ctx.createRadialGradient(-3, -4, 1.5, 0, 0, r);
    body.addColorStop(0, c.base1);
    body.addColorStop(0.5, c.base2);
    body.addColorStop(1, c.base3);
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    if (skin.id === 'strawberry') {
      ctx.fillStyle = c.seed;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const d = r * (0.35 + (i % 2) * 0.12);
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * d, Math.sin(a) * d, 0.9, 1.5, a, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (skin.id === 'pineapple') {
      ctx.strokeStyle = c.seed;
      ctx.lineWidth = 1.3;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(-r * 0.9, i * 3.5 - 4);
        ctx.lineTo(r * 0.9, i * 3.5 + 4);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-r * 0.9, i * 3.5 + 4);
        ctx.lineTo(r * 0.9, i * 3.5 - 4);
        ctx.stroke();
      }
    } else if (skin.id === 'kiwi') {
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = c.seed;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const d = r * 0.43;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * d, Math.sin(a) * d, 0.8, 1.4, a, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.beginPath();
    ctx.arc(-r * 0.26, -r * 0.34, r * 0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  _renderSigninPanel(ctx, db) {
    drawGlassCard(ctx, 20, 282, W - 40, 360, 0.95);
    const state = db.getSigninState();

    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.font = 'bold 18px Arial';
    ctx.fillText(`连续签到 ${state.streak} 天`, 36, 314);

    const progressX = 36;
    const progressY = 326;
    const progressW = W - 72;
    const progressH = 8;
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    roundRect(ctx, progressX, progressY, progressW, progressH, 5);
    ctx.fill();
    const pr = Math.min(1, (state.streak % 7) / 7 + (state.signedToday ? 1 / 7 : 0));
    const pg = ctx.createLinearGradient(progressX, progressY, progressX + progressW, progressY);
    pg.addColorStop(0, '#9df8b4');
    pg.addColorStop(1, '#50dc84');
    ctx.fillStyle = pg;
    roundRect(ctx, progressX, progressY, progressW * pr, progressH, 5);
    ctx.fill();

    const startX = 34;
    const startY = 336;
    const boxW = (W - 68 - 12) / 4;
    const boxH = 82;

    for (let i = 0; i < state.rewards.length; i++) {
      const r = state.rewards[i];
      const row = i < 4 ? 0 : 1;
      const col = i < 4 ? i : i - 4;
      const x = startX + col * (boxW + 4);
      const y = startY + row * (boxH + 8);

      let colorA = 'rgba(255,255,255,0.14)';
      let colorB = 'rgba(255,255,255,0.08)';
      if (r.state === 'today') {
        colorA = '#fff08a';
        colorB = '#ffc24e';
      } else if (r.state === 'claimed') {
        colorA = '#96f1bd';
        colorB = '#4ccf88';
      }

      const gg = ctx.createLinearGradient(x, y, x + boxW, y + boxH);
      gg.addColorStop(0, colorA);
      gg.addColorStop(1, colorB);
      ctx.fillStyle = gg;
      roundRect(ctx, x, y, boxW, boxH, 14);
      ctx.fill();

      if (r.state === 'today') {
        const pulse = 0.35 + Math.abs(Math.sin(this.pulse * 0.1)) * 0.45;
        ctx.strokeStyle = `rgba(255,255,180,${pulse})`;
        ctx.lineWidth = 3;
        roundRect(ctx, x + 1, y + 1, boxW - 2, boxH - 2, 13);
        ctx.stroke();
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = r.state === 'todo' ? 'rgba(255,255,255,0.88)' : '#24282e';
      ctx.font = 'bold 15px Arial';
      ctx.fillText(`第${r.day}天`, x + boxW / 2, y + 24);
      ctx.font = 'bold 17px Arial';
      ctx.fillText(`${r.reward} 金币`, x + boxW / 2, y + 54);
    }

    const btn = { startX: 40, startY: 536, endX: W - 40, endY: 596 };
    const available = !state.signedToday;
    const gg = ctx.createLinearGradient(btn.startX, btn.startY, btn.endX, btn.endY);
    gg.addColorStop(0, available ? '#9cf8b3' : 'rgba(255,255,255,0.2)');
    gg.addColorStop(1, available ? '#49d879' : 'rgba(255,255,255,0.1)');
    ctx.fillStyle = gg;
    roundRect(ctx, btn.startX, btn.startY, btn.endX - btn.startX, btn.endY - btn.startY, 20);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = available ? '#1e2b22' : 'rgba(255,255,255,0.75)';
    ctx.font = 'bold 22px Arial';
    ctx.fillText(available ? '领取今日签到' : '今日已签到', W / 2, (btn.startY + btn.endY) / 2 + 1);
    this._addArea(btn, { type: 'signin-claim' });
  }

  _renderHud(ctx) {
    const db = GameGlobal.databus;
    ctx.save();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    ctx.font = 'bold 58px Arial';
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(0,0,0,0.26)';
    ctx.fillStyle = '#fff100';
    ctx.strokeText(String(db.score), 16, 36);
    ctx.fillText(String(db.score), 16, 36);

    ctx.font = 'bold 18px Arial';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${db.nickname}`, 18, 14);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffe37d';
    ctx.fillText(`金币 ${db.coins}`, W - 18, 16);

    if (db.combo >= 2) {
      ctx.textAlign = 'left';
      ctx.font = 'bold 24px Arial';
      ctx.fillStyle = '#fff100';
      ctx.fillText(`x${db.combo}`, 20, 102);
    }

    ctx.restore();
  }

  _renderFloatTexts(ctx) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    this.floatTexts.forEach((ft) => {
      const alpha = Math.max(0, ft.life / 46);
      ctx.globalAlpha = alpha;
      ctx.font = 'bold 40px Arial';
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = 4;
      ctx.fillStyle = ft.color;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillText(ft.text, ft.x, ft.y);
    });

    ctx.globalAlpha = 1;
    ctx.restore();
  }

  _renderGameOver(ctx) {
    const db = GameGlobal.databus;
    const durationText = db.lastRoundDurationText || formatDuration(db.lastRoundDurationMs || 0);
    const sec = Math.max(0.001, (db.lastRoundDurationMs || 1) / 1000);
    const avgScore = (db.score / sec).toFixed(1);

    ctx.save();

    const mask = ctx.createLinearGradient(0, 0, 0, H);
    mask.addColorStop(0, 'rgba(8,10,16,0.42)');
    mask.addColorStop(1, 'rgba(0,0,0,0.72)');
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, W, H);

    const panelX = W / 2 - 146;
    const panelY = H * 0.16;
    const panelW = 292;
    const panelH = 370;

    const glow = ctx.createRadialGradient(W / 2, panelY + panelH * 0.18, 10, W / 2, panelY + panelH * 0.18, 200);
    glow.addColorStop(0, 'rgba(255,220,120,0.2)');
    glow.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    const panel = ctx.createLinearGradient(panelX, panelY, panelX, panelY + panelH);
    panel.addColorStop(0, '#f8f9fc');
    panel.addColorStop(1, '#d8dde7');
    ctx.fillStyle = panel;
    roundRect(ctx, panelX, panelY, panelW, panelH, 18);
    ctx.fill();

    ctx.strokeStyle = 'rgba(0,0,0,0.1)';
    ctx.lineWidth = 2;
    roundRect(ctx, panelX, panelY, panelW, panelH, 18);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = 'bold 40px Arial';
    ctx.fillStyle = '#222834';
    ctx.fillText('挑战结束', W / 2, panelY + 48);

    const chip = { x: panelX + 22, y: panelY + 72, w: panelW - 44, h: 40 };
    const chipG = ctx.createLinearGradient(chip.x, chip.y, chip.x + chip.w, chip.y);
    chipG.addColorStop(0, 'rgba(56,112,255,0.9)');
    chipG.addColorStop(1, 'rgba(101,205,255,0.9)');
    ctx.fillStyle = chipG;
    roundRect(ctx, chip.x, chip.y, chip.w, chip.h, 14);
    ctx.fill();
    ctx.fillStyle = '#f2f9ff';
    ctx.font = 'bold 22px Arial';
    ctx.fillText(`本局分数 ${db.score}`, W / 2, chip.y + chip.h / 2);

    this._drawResultRow(ctx, panelX + 24, panelY + 130, panelW - 48, '最高分', `${db.bestScore}`);
    this._drawResultRow(ctx, panelX + 24, panelY + 172, panelW - 48, '金币', `${db.coins}`);
    this._drawResultRow(ctx, panelX + 24, panelY + 214, panelW - 48, '用时', durationText);
    this._drawResultRow(ctx, panelX + 24, panelY + 256, panelW - 48, '得分效率', `${avgScore}/秒`);

    this.restartBtnArea = {
      startX: W / 2 - 108,
      startY: panelY + panelH + 16,
      endX: W / 2 + 108,
      endY: panelY + panelH + 72,
    };

    this.homeBtnArea = {
      startX: W / 2 - 108,
      startY: panelY + panelH + 80,
      endX: W / 2 + 108,
      endY: panelY + panelH + 132,
    };

    const btn = this.restartBtnArea;
    const btnW = btn.endX - btn.startX;
    const btnH = btn.endY - btn.startY;

    const bg = ctx.createLinearGradient(btn.startX, btn.startY, btn.endX, btn.endY);
    bg.addColorStop(0, '#ffe766');
    bg.addColorStop(1, '#ffbf2d');
    ctx.fillStyle = bg;
    roundRect(ctx, btn.startX, btn.startY, btnW, btnH, 28);
    ctx.fill();

    ctx.font = 'bold 26px Arial';
    ctx.fillStyle = '#222';
    ctx.fillText('再来一局', W / 2, (btn.startY + btn.endY) / 2);

    const hb = this.homeBtnArea;
    const hbg = ctx.createLinearGradient(hb.startX, hb.startY, hb.endX, hb.endY);
    hbg.addColorStop(0, 'rgba(53,98,255,0.9)');
    hbg.addColorStop(1, 'rgba(77,190,255,0.92)');
    ctx.fillStyle = hbg;
    roundRect(ctx, hb.startX, hb.startY, hb.endX - hb.startX, hb.endY - hb.startY, 24);
    ctx.fill();
    ctx.font = 'bold 22px Arial';
    ctx.fillStyle = '#f6fbff';
    ctx.fillText('返回首页', (hb.startX + hb.endX) / 2, (hb.startY + hb.endY) / 2);

    ctx.restore();
  }

  _drawResultRow(ctx, x, y, w, label, value) {
    const g = ctx.createLinearGradient(x, y, x + w, y + 34);
    g.addColorStop(0, 'rgba(255,255,255,0.62)');
    g.addColorStop(1, 'rgba(220,227,238,0.58)');
    ctx.fillStyle = g;
    roundRect(ctx, x, y, w, 34, 10);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#4f596b';
    ctx.font = 'bold 16px Arial';
    ctx.fillText(label, x + 12, y + 17);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#1f2633';
    ctx.font = 'bold 17px Arial';
    ctx.fillText(value, x + w - 12, y + 17);
  }
}
