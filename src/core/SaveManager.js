/**
 * SaveManager — LocalStorage persistence for Wobble Lab progress, skins, and settings.
 */

const STORAGE_KEY = 'wobble_lab_save_v1';

export const DEFAULT_SAVE = {
  version: 1,
  unlockedLevel: 1,
  totalCoins: 0,
  equippedSkin: 'mint',
  unlockedSkins: ['mint'],
  levelStats: {}, // { [levelId]: { bestTime, stars, bestCoins, completed } }
  settings: {
    musicVolume: 0.45,
    sfxVolume: 0.75,
    muted: false,
    shadows: true,
    cameraSensitivity: 1.0,
    showTouchControls: 'auto' // 'auto' | 'on' | 'off'
  }
};

export class SaveManager {
  constructor() {
    this.data = this.load();
  }

  load() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_SAVE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_SAVE),
        ...parsed,
        settings: {
          ...DEFAULT_SAVE.settings,
          ...(parsed.settings || {})
        },
        levelStats: {
          ...(parsed.levelStats || {})
        },
        unlockedSkins: Array.isArray(parsed.unlockedSkins) && parsed.unlockedSkins.length
          ? Array.from(new Set(['mint', ...parsed.unlockedSkins]))
          : ['mint']
      };
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }

  save() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore storage quota or sandbox restrictions gracefully.
    }
  }

  getUnlockedLevel() {
    return this.data.unlockedLevel;
  }

  getTotalCoins() {
    return this.data.totalCoins;
  }

  getLevelStat(levelId) {
    return this.data.levelStats[levelId] || {
      bestTime: null,
      stars: 0,
      bestCoins: 0,
      completed: false
    };
  }

  getTotalStars() {
    return Object.values(this.data.levelStats).reduce((sum, s) => sum + (s.stars || 0), 0);
  }

  recordLevelComplete(levelId, timeSec, stars, levelCoins, totalLevelCount) {
    const prev = this.getLevelStat(levelId);
    const isNewBest = prev.bestTime === null || timeSec < prev.bestTime;
    const isFirstClear = !prev.completed;

    this.data.levelStats[levelId] = {
      bestTime: isNewBest ? Number(timeSec.toFixed(2)) : prev.bestTime,
      stars: Math.max(prev.stars || 0, stars),
      bestCoins: Math.max(prev.bestCoins || 0, levelCoins),
      completed: true
    };

    if (levelId >= this.data.unlockedLevel && levelId < totalLevelCount) {
      this.data.unlockedLevel = levelId + 1;
    }

    this.save();
    return { isNewBest, isFirstClear, prevBestTime: prev.bestTime };
  }

  addCoins(amount) {
    if (amount <= 0) return;
    this.data.totalCoins += amount;
    this.save();
  }

  hasSkin(skinId) {
    return this.data.unlockedSkins.includes(skinId);
  }

  getEquippedSkin() {
    return this.data.equippedSkin || 'mint';
  }

  buySkin(skinId, cost) {
    if (this.hasSkin(skinId)) {
      this.equipSkin(skinId);
      return true;
    }
    if (this.data.totalCoins < cost) return false;
    this.data.totalCoins -= cost;
    this.data.unlockedSkins.push(skinId);
    this.data.equippedSkin = skinId;
    this.save();
    return true;
  }

  equipSkin(skinId) {
    if (!this.hasSkin(skinId)) return false;
    this.data.equippedSkin = skinId;
    this.save();
    return true;
  }

  getSettings() {
    return { ...this.data.settings };
  }

  updateSettings(partial) {
    this.data.settings = { ...this.data.settings, ...partial };
    this.save();
  }

  resetProgress() {
    const currentSettings = this.getSettings();
    this.data = structuredClone(DEFAULT_SAVE);
    this.data.settings = currentSettings;
    this.save();
  }
}
