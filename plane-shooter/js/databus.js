import { DEFAULT_SKIN_ID, SIGNIN_REWARDS, SKINS } from './config/skins';

let instance;

const STORE_KEY_BEST = 'tanghulu_best_score';
const STORE_KEY_PROFILE = 'tanghulu_profile_v2';
const NICKNAME_PREFIX = '葫芦';
const NICKNAME_MIN = 1000;
const NICKNAME_MAX = 9999;

function getDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = `${date.getMonth() + 1}`.padStart(2, '0');
  const d = `${date.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function daysBetween(dateAKey, dateBKey) {
  if (!dateAKey || !dateBKey) return 999;
  const a = new Date(`${dateAKey}T00:00:00`);
  const b = new Date(`${dateBKey}T00:00:00`);
  return Math.floor((b.getTime() - a.getTime()) / 86400000);
}

function createRandomNickname() {
  const num = Math.floor(Math.random() * (NICKNAME_MAX - NICKNAME_MIN + 1)) + NICKNAME_MIN;
  return `${NICKNAME_PREFIX}${num}`;
}

function isSystemNickname(name) {
  return new RegExp(`^${NICKNAME_PREFIX}\\d{4}$`).test(String(name || '').trim());
}

export default class DataBus {
  constructor() {
    if (instance) return instance;
    instance = this;

    this.bestScore = this._loadBestScore();
    this._loadProfile();
    this.reset();
  }

  reset() {
    this.frame = 0;
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.fallStreak = 0;
    this.isGameOver = false;

    this.towerRotation = 0;
    this.targetRotation = 0;
    this.cameraY = 0;
    this.cameraScale = 0.82;
    this.targetCameraScale = 0.82;
    this.scalePunch = 0;
    this.shakeFrames = 0;
    this.shakeStrength = 0;
    this.shakeX = 0;
    this.shakeY = 0;
    this.slowMotionFrames = 0;

    this.lastRoundDurationMs = this.lastRoundDurationMs || 0;
    this.lastRoundDurationText = this.lastRoundDurationText || '00:00.000';

    this.layers = [];
    this.effects = [];
  }

  tick(scale = 1) {
    this.frame += 1;

    const delta = this.targetRotation - this.towerRotation;
    this.towerRotation += delta * 0.28 * scale;

    this.cameraScale += (this.targetCameraScale + this.scalePunch - this.cameraScale) * 0.18;
    this.scalePunch *= Math.pow(0.68, scale);

    if (this.shakeFrames > 0) {
      this.shakeFrames -= 1;
      this.shakeX = (Math.random() - 0.5) * this.shakeStrength;
      this.shakeY = (Math.random() - 0.5) * this.shakeStrength;
      this.shakeStrength *= 0.88;
    } else {
      this.shakeX = 0;
      this.shakeY = 0;
    }

    if (this.slowMotionFrames > 0) this.slowMotionFrames -= 1;

    for (let i = this.effects.length - 1; i >= 0; i--) {
      const fx = this.effects[i];
      fx.x += (fx.vx || 0) * scale;
      fx.y += fx.vy * scale;
      fx.vy += (fx.ay || 0) * scale;
      fx.rotation = (fx.rotation || 0) + (fx.vr || 0) * scale;
      if (fx.alpha !== undefined) fx.alpha *= fx.fade || 0.96;
      fx.life -= scale;
      if (fx.life <= 0) this.effects.splice(i, 1);
    }
  }

  addScore(base) {
    this.combo += 1;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    const mul = Math.min(1 + Math.floor((this.combo - 1) / 3), 5);
    const gained = base * mul;
    this.score += gained;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this._saveBestScore();
    }
    return { gained, mul };
  }

  breakCombo() {
    this.combo = 0;
    this.fallStreak = 0;
  }

  gameOver() {
    this.isGameOver = true;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this._saveBestScore();
    }
  }

  addEffect(effect) {
    this.effects.push(effect);
  }

  setNickname(name) {
    const val = String(name || '').trim().slice(0, 12);
    if (!isSystemNickname(val)) return false;
    this.nickname = val;
    this._saveProfile();
    return true;
  }

  refreshNickname() {
    this.nickname = createRandomNickname();
    this._saveProfile();
    return this.nickname;
  }

  addCoins(amount) {
    const delta = Math.max(0, Math.floor(amount));
    this.coins += delta;
    this._saveProfile();
    return this.coins;
  }

  spendCoins(amount) {
    const cost = Math.max(0, Math.floor(amount));
    if (this.coins < cost) return false;
    this.coins -= cost;
    this._saveProfile();
    return true;
  }

  getSkinList() {
    return SKINS.map((skin) => ({
      ...skin,
      unlocked: this.unlockedSkins.includes(skin.id),
      selected: this.selectedSkin === skin.id,
    }));
  }

  getCurrentSkin() {
    return SKINS.find((s) => s.id === this.selectedSkin) || SKINS[0];
  }

  buyOrSelectSkin(skinId) {
    const skin = SKINS.find((s) => s.id === skinId);
    if (!skin) return { ok: false, reason: 'invalid' };

    if (!this.unlockedSkins.includes(skinId)) {
      if (!this.spendCoins(skin.price)) return { ok: false, reason: 'coin' };
      this.unlockedSkins.push(skinId);
    }

    this.selectedSkin = skinId;
    this._saveProfile();
    return { ok: true, skin };
  }

  getSigninState() {
    const today = getDateKey();
    const diff = daysBetween(this.lastSigninDate, today);
    const signedToday = this.lastSigninDate === today;
    const streakBase = diff === 1 || signedToday ? this.signinStreak : 0;

    const days = SIGNIN_REWARDS.map((reward, i) => ({
      day: i + 1,
      reward,
      state: i < (streakBase % 7) ? 'claimed' : 'todo',
    }));

    if (signedToday) {
      const idx = ((this.signinStreak - 1) % 7 + 7) % 7;
      days[idx].state = 'today';
    } else {
      const idx = streakBase % 7;
      days[idx].state = 'today';
    }

    return {
      signedToday,
      streak: streakBase,
      todayIndex: streakBase % 7,
      rewards: days,
    };
  }

  claimTodaySignin() {
    const today = getDateKey();
    if (this.lastSigninDate === today) return { ok: false, reason: 'already' };

    const diff = daysBetween(this.lastSigninDate, today);
    if (diff !== 1) this.signinStreak = 0;

    const index = this.signinStreak % 7;
    const reward = SIGNIN_REWARDS[index];

    this.signinStreak += 1;
    this.lastSigninDate = today;
    this.coins += reward;
    this._saveProfile();
    return { ok: true, reward, day: index + 1 };
  }

  pulseCamera(value = 0.02) {
    this.scalePunch = Math.max(this.scalePunch, value);
  }

  shake(frames = 6, strength = 6) {
    this.shakeFrames = Math.max(this.shakeFrames, frames);
    this.shakeStrength = Math.max(this.shakeStrength, strength);
  }

  slowMotion(frames = 6) {
    this.slowMotionFrames = Math.max(this.slowMotionFrames, frames);
  }

  _loadBestScore() {
    try {
      const val = wx.getStorageSync(STORE_KEY_BEST);
      const num = Number(val);
      return Number.isFinite(num) && num > 0 ? Math.floor(num) : 0;
    } catch (e) {
      return 0;
    }
  }

  _defaultProfile() {
    return {
      nickname: createRandomNickname(),
      coins: 0,
      selectedSkin: DEFAULT_SKIN_ID,
      unlockedSkins: [DEFAULT_SKIN_ID],
      lastSigninDate: '',
      signinStreak: 0,
    };
  }

  _loadProfile() {
    const defaults = this._defaultProfile();
    let shouldSaveProfile = false;
    try {
      const raw = wx.getStorageSync(STORE_KEY_PROFILE);
      const profile = raw && typeof raw === 'object' ? raw : defaults;
      this.nickname = isSystemNickname(profile.nickname)
        ? profile.nickname.trim().slice(0, 12)
        : defaults.nickname;
      shouldSaveProfile = this.nickname !== profile.nickname;
      this.coins = Number.isFinite(Number(profile.coins)) ? Math.max(0, Math.floor(profile.coins)) : defaults.coins;
      this.selectedSkin = profile.selectedSkin || defaults.selectedSkin;
      this.unlockedSkins = Array.isArray(profile.unlockedSkins) && profile.unlockedSkins.length
        ? Array.from(new Set(profile.unlockedSkins))
        : defaults.unlockedSkins.slice();
      this.lastSigninDate = profile.lastSigninDate || '';
      this.signinStreak = Number.isFinite(Number(profile.signinStreak)) ? Math.max(0, Math.floor(profile.signinStreak)) : 0;
    } catch (e) {
      this.nickname = defaults.nickname;
      this.coins = defaults.coins;
      this.selectedSkin = defaults.selectedSkin;
      this.unlockedSkins = defaults.unlockedSkins.slice();
      this.lastSigninDate = defaults.lastSigninDate;
      this.signinStreak = defaults.signinStreak;
    }

    if (!this.unlockedSkins.includes(this.selectedSkin)) {
      this.unlockedSkins.push(this.selectedSkin);
      shouldSaveProfile = true;
    }

    if (!this.nickname) {
      this.nickname = defaults.nickname;
      shouldSaveProfile = true;
    }

    if (shouldSaveProfile) {
      this._saveProfile();
    }
  }

  _saveProfile() {
    try {
      wx.setStorageSync(STORE_KEY_PROFILE, {
        nickname: this.nickname,
        coins: this.coins,
        selectedSkin: this.selectedSkin,
        unlockedSkins: this.unlockedSkins,
        lastSigninDate: this.lastSigninDate,
        signinStreak: this.signinStreak,
      });
    } catch (e) {
      // ignore storage failure on limited devices
    }
  }

  _saveBestScore() {
    try {
      wx.setStorageSync(STORE_KEY_BEST, this.bestScore);
    } catch (e) {
      // ignore storage failure on limited devices
    }
  }
}
