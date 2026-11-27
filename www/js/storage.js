/**
 * Storage Manager - Player Profile, Coins, Settings & 50 Levels Progress
 */
class StorageManager {
  constructor() {
    this.STORAGE_KEY = 'COLOR_SORT_MASTER_SAVE_V3';
    this.data = this.load();
  }

  getDefaults() {
    return {
      playerName: 'FAIZI',
      currentLevel: 1,
      maxUnlockedLevel: 1,
      coins: 1250, // Default 1,250 coins matching design
      bgmEnabled: true,
      sfxEnabled: true,
      hapticsEnabled: true,
      starsPerLevel: {} // e.g. { "1": 3, "2": 2 }
    };
  }

  load() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (raw) {
        return { ...this.getDefaults(), ...JSON.parse(raw) };
      }
    } catch (e) {
      console.warn('LocalStorage load error:', e);
    }
    return this.getDefaults();
  }

  save() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.warn('LocalStorage save error:', e);
    }
  }

  getPlayerName() {
    return this.data.playerName || 'Player 1';
  }

  setPlayerName(name) {
    this.data.playerName = (name || 'Player 1').trim().slice(0, 16);
    this.save();
  }

  getLevel() {
    return this.data.currentLevel || 1;
  }

  setLevel(lvl) {
    const maxLvl = (window.levelManager && window.levelManager.totalLevels) || 50;
    this.data.currentLevel = Math.max(1, Math.min(maxLvl, lvl));
    if (this.data.currentLevel > this.data.maxUnlockedLevel) {
      this.data.maxUnlockedLevel = this.data.currentLevel;
    }
    this.save();
  }

  unlockNextLevel(completedLevel) {
    const maxLvl = (window.levelManager && window.levelManager.totalLevels) || 50;
    const nextLevel = Math.min(maxLvl, completedLevel + 1);
    if (nextLevel > this.data.maxUnlockedLevel) {
      this.data.maxUnlockedLevel = nextLevel;
    }
    this.data.currentLevel = nextLevel;
    this.save();
    return nextLevel;
  }

  getMaxUnlockedLevel() {
    return this.data.maxUnlockedLevel || 1;
  }

  isLevelUnlocked(lvl) {
    return lvl <= (this.data.maxUnlockedLevel || 1);
  }

  getCoins() {
    return typeof this.data.coins === 'number' ? this.data.coins : 1250;
  }

  addCoins(amount) {
    this.data.coins = this.getCoins() + amount;
    this.save();
    return this.data.coins;
  }

  spendCoins(amount) {
    const cur = this.getCoins();
    if (cur >= amount) {
      this.data.coins = cur - amount;
      this.save();
      return true;
    }
    return false;
  }

  isBgmEnabled() {
    return this.data.bgmEnabled !== false;
  }

  setBgmEnabled(val) {
    this.data.bgmEnabled = !!val;
    this.save();
  }

  isSfxEnabled() {
    return this.data.sfxEnabled !== false;
  }

  setSfxEnabled(val) {
    this.data.sfxEnabled = !!val;
    this.save();
  }

  isHapticsEnabled() {
    return this.data.hapticsEnabled !== false;
  }

  setHapticsEnabled(val) {
    this.data.hapticsEnabled = !!val;
    this.save();
  }

  getStars(level) {
    if (!this.data.starsPerLevel) return 0;
    return this.data.starsPerLevel[level] || 0;
  }

  setStars(level, stars) {
    if (!this.data.starsPerLevel) this.data.starsPerLevel = {};
    const prev = this.data.starsPerLevel[level] || 0;
    if (stars > prev) {
      this.data.starsPerLevel[level] = stars;
      this.save();
    }
  }

  resetProgress() {
    this.data = this.getDefaults();
    this.save();
  }
}

window.storageManager = new StorageManager();
