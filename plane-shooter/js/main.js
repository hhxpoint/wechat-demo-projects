import DataBus from './databus';
import { ctx, SCREEN_WIDTH, SCREEN_HEIGHT } from './render';
import Background from './runtime/background';
import GameInfo from './runtime/gameinfo';
import Music from './runtime/music';
import Hero from './player/index';
import PlatformLayer from './npc/enemy';

GameGlobal.databus = new DataBus();

const PHASE = {
  START: 'start',
  PLAY: 'play',
  OVER: 'over',
};

const CENTER_X = SCREEN_WIDTH * 0.5;
const HERO_SCREEN_Y = SCREEN_HEIGHT * 0.24;
const BALL_ANGLE = Math.PI / 2;
const LAYER_GAP_Y = 132;
const INIT_LAYER_COUNT = 20;
const PASS_SCORE = 1;
const BREAK_SCORE = 3;
const SMASH_THRESHOLD = 2;

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export default class Main {
  constructor() {
    this.raf = null;
    this.phase = PHASE.START;

    this.touching = false;
    this.lastTouchX = 0;
    this.roundSettled = false;
    this.roundStartTs = 0;

    this.bg = new Background();
    this.hero = new Hero();
    this.gameInfo = new GameInfo();
    this.music = new Music();
    this.music.playBgm();

    this._bindInput();
    this._loop();
  }

  _handleStartAction(action) {
    if (!action) return;
    const db = GameGlobal.databus;

    if (action.type === 'play') {
      this._startGame();
      return;
    }

    if (action.type === 'edit-nickname') {
      const nickname = db.refreshNickname();
      this.gameInfo.showToast(`已切换昵称：${nickname}`);
      return;
    }

    if (action.type === 'switch-menu') {
      this.gameInfo.setMenu(action.menu);
      return;
    }

    if (action.type === 'signin-claim') {
      const result = db.claimTodaySignin();
      if (result.ok) {
        this.gameInfo.showToast(`签到成功：+${result.reward} 金币`);
      } else {
        this.gameInfo.showToast('今天已经签到了');
      }
      return;
    }

    if (action.type === 'skin-action') {
      const result = db.buyOrSelectSkin(action.skinId);
      if (result.ok) {
        this.gameInfo.showToast(`已使用皮肤：${result.skin.name}`);
      } else if (result.reason === 'coin') {
        this.gameInfo.showToast('金币不足，先去挑战拿金币');
      }
    }
  }

  _bindInput() {
    wx.onTouchStart((e) => {
      const t = e.touches[0];
      const x = t.clientX;
      const y = t.clientY;

      if (this.phase === PHASE.START) {
        this._handleStartAction(this.gameInfo.pickAction(x, y, PHASE.START));
        return;
      }

      if (this.phase === PHASE.OVER) {
        const action = this.gameInfo.pickAction(x, y, PHASE.OVER);
        if (action) {
          if (action.type === 'restart') this._startGame();
          if (action.type === 'home') this._goHome();
        }
        return;
      }

      this.touching = true;
      this.lastTouchX = x;
    });

    wx.onTouchMove((e) => {
      if (this.phase !== PHASE.PLAY || !this.touching) return;
      const t = e.touches[0];
      const dx = t.clientX - this.lastTouchX;
      this.lastTouchX = t.clientX;

      const db = GameGlobal.databus;
      db.targetRotation += dx * 0.014;
    });

    wx.onTouchEnd(() => {
      this.touching = false;
    });
  }

  _startGame() {
    const db = GameGlobal.databus;
    db.reset();
    this.roundSettled = false;
    this.roundStartTs = Date.now();

    const startWorldY = 220;
    this.hero.reset(startWorldY - 104);

    db.layers = [];
    for (let i = 0; i < INIT_LAYER_COUNT; i++) {
      const layer = new PlatformLayer();
      const dangerChance = i < 2 ? 0 : clamp(0.18 + i * 0.02, 0.18, 0.5);
      layer.init(i, startWorldY + i * LAYER_GAP_Y, dangerChance);
      db.layers.push(layer);
    }

    db.cameraY = this.hero.worldY - HERO_SCREEN_Y;
    this.phase = PHASE.PLAY;
  }

  _goHome() {
    const db = GameGlobal.databus;
    db.reset();
    this.hero.reset(116);
    this.gameInfo.setMenu('home');
    this.phase = PHASE.START;
    this.roundSettled = false;
  }

  _finishRound() {
    if (this.roundSettled) return;
    this.roundSettled = true;

    const db = GameGlobal.databus;
    const elapsedMs = Math.max(1, Date.now() - this.roundStartTs);
    db.lastRoundDurationMs = elapsedMs;
    db.lastRoundDurationText = this._formatDuration(elapsedMs);
    const bonus = Math.max(10, Math.floor(db.score * 0.45));
    db.addCoins(bonus);
    this.gameInfo.showToast(`结算金币 +${bonus}`);
  }

  _formatDuration(ms) {
    const total = Math.max(0, Math.floor(ms));
    const min = Math.floor(total / 60000);
    const sec = Math.floor((total % 60000) / 1000);
    const milli = total % 1000;
    return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${String(milli).padStart(3, '0')}`;
  }

  _spawnLayerIfNeeded() {
    const db = GameGlobal.databus;
    if (db.layers.length === 0) return;

    while (db.layers.length > 0 && db.layers[0].isOutOfCamera(db.cameraY)) {
      db.layers.shift();
    }

    let last = db.layers[db.layers.length - 1];
    while (last && last.y - db.cameraY < SCREEN_HEIGHT + 240) {
      const layer = new PlatformLayer();
      const idx = last.index + 1;
      const dangerChance = clamp(0.2 + db.score * 0.003, 0.2, 0.62);
      layer.init(idx, last.y + LAYER_GAP_Y, dangerChance);
      db.layers.push(layer);
      last = layer;
    }
  }

  _ballWorldX() {
    return CENTER_X;
  }

  _checkLayerCollision() {
    const db = GameGlobal.databus;
    const hero = this.hero;

    const prevBottom = hero.prevWorldY + hero.radius;
    const nowBottom = hero.worldY + hero.radius;
    if (hero.vy <= 0) return;

    for (let i = 0; i < db.layers.length; i++) {
      const layer = db.layers[i];
      if (layer.broken) continue;
      if (!(prevBottom <= layer.y && nowBottom >= layer.y)) continue;

      const inGap = layer.isInGap(BALL_ANGLE, db.towerRotation);
      if (inGap) {
        if (!layer.passed) {
          layer.passed = true;
          db.fallStreak += 1;
          if (db.fallStreak >= SMASH_THRESHOLD) hero.enableSmash(28);
          const scoreAdd = db.addScore(PASS_SCORE + Math.max(0, db.fallStreak - 1));
          this.gameInfo.addFloatText(`+${scoreAdd.gained}`, this._ballWorldX(), hero.worldY - db.cameraY - 60);
          db.pulseCamera(0.012);
        }
        continue;
      }

      if (hero.inSmash) {
        layer.broken = true;
        const scoreAdd = db.addScore(BREAK_SCORE);
        this.gameInfo.addFloatText(`+${scoreAdd.gained}`, this._ballWorldX() + 8, hero.worldY - db.cameraY - 50, '#ffbe3b');
        db.shake(8, 7);
        db.pulseCamera(0.03);
        db.slowMotion(7);
        for (let p = 0; p < 6; p++) {
          db.addEffect({
            x: this._ballWorldX() + (Math.random() - 0.5) * 20,
            y: layer.y - db.cameraY + 4,
            vx: (Math.random() - 0.5) * 2.2,
            vy: -2.5 - Math.random() * 1.8,
            ay: 0.12,
            life: 24 + Math.floor(Math.random() * 14),
            color: '#ffb164',
            size: 2 + Math.random() * 3,
          });
        }

        for (let p = 0; p < 8; p++) {
          db.addEffect({
            type: 'shard',
            x: this._ballWorldX() + (Math.random() - 0.5) * 30,
            y: layer.y - db.cameraY + 6,
            vx: (Math.random() - 0.5) * 3.8,
            vy: -1.8 - Math.random() * 2.4,
            ay: 0.14,
            width: 10 + Math.random() * 12,
            height: 5 + Math.random() * 7,
            rotation: Math.random() * Math.PI,
            vr: (Math.random() - 0.5) * 0.22,
            life: 28 + Math.floor(Math.random() * 18),
            color: p % 3 === 0 ? '#ff7a45' : '#282b2f',
          });
        }
        continue;
      }

      if (layer.isInDanger(BALL_ANGLE, db.towerRotation)) {
        db.gameOver();
        this.phase = PHASE.OVER;
        this._finishRound();
        db.shake(12, 10);
        db.pulseCamera(0.04);
        this.music.playCrash();
        return;
      }

      const impactSpeed = hero.vy;
      hero.worldY = layer.y - hero.radius;
      hero.bounce(impactSpeed);
      layer.addImpactMark(BALL_ANGLE, db.towerRotation, Math.min(1.4, impactSpeed / 16));
      db.breakCombo();
      db.shake(5, 4);
      db.pulseCamera(0.014);
      this.music.playCoin();

      for (let p = 0; p < 12; p++) {
        db.addEffect({
          x: this._ballWorldX() + (Math.random() - 0.5) * 18,
          y: layer.y - db.cameraY,
          vx: (Math.random() - 0.5) * 1.6,
          vy: -1.2 - Math.random() * 1.6,
          ay: 0.1,
          life: 22 + Math.floor(Math.random() * 10),
          color: '#f2f2f2',
          size: 2 + Math.random() * 2.2,
        });
      }
      return;
    }
  }

  _updatePassedLayerClears() {
    const db = GameGlobal.databus;
    const heroY = this.hero.worldY;

    for (let i = 0; i < db.layers.length; i++) {
      const layer = db.layers[i];
      if (!layer.passed || layer.clearing || layer.broken) continue;

      if (heroY - layer.y > 82) {
        layer.beginClearAnimation(db.towerRotation);
        db.shake(4, 3.5);
      }
    }
  }

  _update() {
    this.bg.update();

    if (this.phase !== PHASE.PLAY) return;

    const db = GameGlobal.databus;
    const motionScale = db.slowMotionFrames > 0 ? 0.46 : 1;
    db.tick(motionScale);
    db.layers.forEach((layer) => layer.update(motionScale));

    this.hero.update(motionScale);
    this._checkLayerCollision();
    this._updatePassedLayerClears();

    db.cameraY = this.hero.worldY - HERO_SCREEN_Y;
    if (db.cameraY < 0) db.cameraY = 0;

    this._spawnLayerIfNeeded();

    if (this.hero.worldY - db.cameraY > SCREEN_HEIGHT + 80) {
      db.gameOver();
      this.phase = PHASE.OVER;
      this._finishRound();
    }
  }

  _renderEffects() {
    const db = GameGlobal.databus;
    ctx.save();
    for (let i = 0; i < db.effects.length; i++) {
      const fx = db.effects[i];
      const alpha = fx.alpha !== undefined ? fx.alpha : Math.max(0, fx.life / 36);
      ctx.globalAlpha = alpha;
      if (fx.type === 'shard') {
        ctx.save();
        ctx.translate(fx.x, fx.y);
        ctx.rotate(fx.rotation || 0);
        ctx.fillStyle = fx.color;
        ctx.beginPath();
        ctx.moveTo(-fx.width * 0.52, -fx.height * 0.18);
        ctx.lineTo(-fx.width * 0.1, -fx.height * 0.56);
        ctx.lineTo(fx.width * 0.46, -fx.height * 0.12);
        ctx.lineTo(fx.width * 0.36, fx.height * 0.44);
        ctx.lineTo(-fx.width * 0.34, fx.height * 0.52);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.beginPath();
        ctx.moveTo(-fx.width * 0.34, -fx.height * 0.08);
        ctx.lineTo(-fx.width * 0.02, -fx.height * 0.34);
        ctx.lineTo(fx.width * 0.22, -fx.height * 0.08);
        ctx.lineTo(-fx.width * 0.08, fx.height * 0.08);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = fx.color;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, fx.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  _render() {
    const db = GameGlobal.databus;
    ctx.clearRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

    this.bg.renderSky(ctx);

    ctx.save();
    ctx.translate(db.shakeX, db.shakeY);
    ctx.translate(SCREEN_WIDTH * 0.5, SCREEN_HEIGHT * 0.5);
    ctx.scale(db.cameraScale, db.cameraScale);
    ctx.translate(-SCREEN_WIDTH * 0.5, -SCREEN_HEIGHT * 0.5);

    for (let i = 0; i < db.layers.length; i++) {
      db.layers[i].renderBack(ctx, CENTER_X, db.cameraY, db.towerRotation);
    }

    this.bg.renderCylinder(ctx, CENTER_X, db.cameraY);
    this.hero.render(ctx, this._ballWorldX(), db.cameraY);
    this._renderEffects();

    for (let i = 0; i < db.layers.length; i++) {
      db.layers[i].renderFront(ctx, CENTER_X, db.cameraY, db.towerRotation);
    }

    ctx.restore();

    this.gameInfo.render(ctx, this.phase);
  }

  _loop() {
    const step = () => {
      this._update();
      this._render();
      this.raf = requestAnimationFrame(step);
    };

    this.raf = requestAnimationFrame(step);
  }
}
