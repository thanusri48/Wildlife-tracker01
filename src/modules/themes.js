const BIOME_PALETTES = {
  forest: {
    ground: '#1f3b29',
    groundAccent: '#264731',
    tallGrass: '#2f5d3b',
    treeCrown: '#173221',
    treeTrunk: '#5c402c',
    rock: '#5f6c68',
    water: '#245d6e',
    track: '#d8c38a',
    ambientTint: 'rgba(18, 40, 25, 0.08)',
  },
  savanna: {
    ground: '#6e5c2e',
    groundAccent: '#7d6935',
    tallGrass: '#9a843d',
    treeCrown: '#465e29',
    treeTrunk: '#694a2b',
    rock: '#786c60',
    water: '#2f727d',
    track: '#f7e5ab',
    ambientTint: 'rgba(244, 185, 66, 0.06)',
  },
  wetlands: {
    ground: '#213a3a',
    groundAccent: '#284646',
    tallGrass: '#38635a',
    treeCrown: '#1b3831',
    treeTrunk: '#4d3b32',
    rock: '#596b6e',
    water: '#21586e',
    track: '#bfe8dc',
    ambientTint: 'rgba(130, 200, 210, 0.08)',
  },
};

const THEME_MODES = {
  natural: {
    label: 'Natural',
    overlay: null,
    playerColor: '#f4b942',
    scanColor: '#6ef29e',
    pingColor: '#7be3ff',
  },
  dusk: {
    label: 'Dusk',
    overlay: 'rgba(18, 16, 44, 0.24)',
    playerColor: '#ffd166',
    scanColor: '#7df9b8',
    pingColor: '#88d9ff',
  },
  nightvision: {
    label: 'Night Vision',
    overlay: 'rgba(12, 48, 22, 0.34)',
    playerColor: '#b9ff66',
    scanColor: '#66ff99',
    pingColor: '#a6ffea',
  },
};

const MODE_ORDER = ['natural', 'dusk', 'nightvision'];

export class ThemeManager {
  constructor(initialMode = 'natural') {
    this.mode = THEME_MODES[initialMode] ? initialMode : 'natural';
  }

  getMode() {
    return this.mode;
  }

  getModeConfig() {
    return THEME_MODES[this.mode];
  }

  setMode(mode) {
    if (THEME_MODES[mode]) {
      this.mode = mode;
    }
    return this.mode;
  }

  cycleMode() {
    const idx = MODE_ORDER.indexOf(this.mode);
    this.mode = MODE_ORDER[(idx + 1) % MODE_ORDER.length];
    return this.mode;
  }

  getBiomePalette(biomeKey) {
    return BIOME_PALETTES[biomeKey] || BIOME_PALETTES.forest;
  }
}
