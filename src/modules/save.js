const STORAGE_KEY = 'wildlife_tracker_save_v1';

const DEFAULT_SAVE = {
  unlockedLevel: 0,
  bestScores: {},
  discoveredSpecies: {},
  settings: {
    muted: false,
    themeMode: 'natural',
    difficulty: 'normal',
  },
};

export class SaveManager {
  constructor() {
    this.data = this._load();
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_SAVE);
      const parsed = JSON.parse(raw);
      return {
        unlockedLevel: Number.isInteger(parsed.unlockedLevel) ? parsed.unlockedLevel : 0,
        bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
        discoveredSpecies:
          parsed.discoveredSpecies && typeof parsed.discoveredSpecies === 'object'
            ? parsed.discoveredSpecies
            : {},
        settings: {
          muted: Boolean(parsed.settings?.muted),
          themeMode: parsed.settings?.themeMode || 'natural',
          difficulty: parsed.settings?.difficulty || 'normal',
        },
      };
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }

  _persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }

  getUnlockedLevel() {
    return this.data.unlockedLevel;
  }

  unlockLevel(index) {
    if (index > this.data.unlockedLevel) {
      this.data.unlockedLevel = index;
      this._persist();
    }
  }

  getBestScore(levelId) {
    return this.data.bestScores[levelId] || 0;
  }

  recordScore(levelId, score) {
    const prev = this.getBestScore(levelId);
    if (score > prev) {
      this.data.bestScores[levelId] = score;
      this._persist();
      return true;
    }
    return false;
  }

  discoverSpecies(speciesId) {
    const prevCount = this.data.discoveredSpecies[speciesId] || 0;
    this.data.discoveredSpecies[speciesId] = prevCount + 1;
    this._persist();
    return prevCount === 0;
  }

  getDiscoveredSpecies() {
    return this.data.discoveredSpecies;
  }

  getSettings() {
    return this.data.settings;
  }

  updateSettings(partial) {
    this.data.settings = { ...this.data.settings, ...partial };
    this._persist();
  }

  reset() {
    const settings = { ...this.data.settings };
    this.data = structuredClone(DEFAULT_SAVE);
    this.data.settings = settings;
    this._persist();
  }
}
