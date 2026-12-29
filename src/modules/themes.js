const THEME_PALETTES = {
  forest: {
    id: 'forest',
    label: 'Forest',
    ground: '#1f3b29',
    groundAccent: '#284a34',
    tallGrass: '#2f5d3b',
    treeCrown: '#173221',
    treeTrunk: '#5c402c',
    rock: '#6c7a76',
    bushHighlight: '#478556',
    water: '#245d6e',
    track: '#f3e3b4',
    trackOutline: '#101812',
    labelBg: 'rgba(10, 18, 14, 0.86)',
    labelText: '#eef5ee',
    overlay: null,
    playerColor: '#f4b942',
    scanColor: '#6ef29e',
    pingColor: '#7be3ff',
  },
  desert: {
    id: 'desert',
    label: 'Desert',
    ground: '#b88b4a',
    groundAccent: '#c99b59',
    tallGrass: '#a3893b',
    treeCrown: '#4f7a3e',
    treeTrunk: '#755331',
    rock: '#8b684f',
    bushHighlight: '#7c9446',
    water: '#2e7d8c',
    track: '#3b2412',
    trackOutline: '#fff3d6',
    labelBg: 'rgba(26, 17, 10, 0.88)',
    labelText: '#fff5e0',
    overlay: 'rgba(255, 190, 90, 0.05)',
    playerColor: '#2d5a7b',
    scanColor: '#2ceaa3',
    pingColor: '#56cfe1',
  },
  arctic: {
    id: 'arctic',
    label: 'Arctic',
    ground: '#cfdce6',
    groundAccent: '#b8cad8',
    tallGrass: '#8da9bd',
    treeCrown: '#2f5266',
    treeTrunk: '#524944',
    rock: '#6d7f8d',
    bushHighlight: '#a8c2d1',
    water: '#2c6e91',
    track: '#1c2b3a',
    trackOutline: '#ffffff',
    labelBg: 'rgba(14, 24, 36, 0.88)',
    labelText: '#f4f9ff',
    overlay: 'rgba(190, 230, 255, 0.08)',
    playerColor: '#e07a2e',
    scanColor: '#1fb57a',
    pingColor: '#1982c4',
  },
  jungle: {
    id: 'jungle',
    label: 'Jungle',
    ground: '#163822',
    groundAccent: '#1f4b2f',
    tallGrass: '#286b3a',
    treeCrown: '#0e2918',
    treeTrunk: '#4d3320',
    rock: '#596960',
    bushHighlight: '#3ba352',
    water: '#1e6b6b',
    track: '#f9e79f',
    trackOutline: '#0b140d',
    labelBg: 'rgba(8, 20, 12, 0.88)',
    labelText: '#eaf7ec',
    overlay: 'rgba(20, 80, 40, 0.08)',
    playerColor: '#ffbe0b',
    scanColor: '#5effa1',
    pingColor: '#64dfdf',
  },
  night_safari: {
    id: 'night_safari',
    label: 'Night Safari',
    ground: '#141b2d',
    groundAccent: '#1d2740',
    tallGrass: '#243a4d',
    treeCrown: '#0f1b29',
    treeTrunk: '#3e332f',
    rock: '#4b556b',
    bushHighlight: '#355c6e',
    water: '#1b4965',
    track: '#ffe680',
    trackOutline: '#080b12',
    labelBg: 'rgba(8, 12, 22, 0.90)',
    labelText: '#f7f9ff',
    overlay: 'rgba(8, 12, 28, 0.24)',
    playerColor: '#ffd166',
    scanColor: '#6ef29e',
    pingColor: '#7be3ff',
  },
};

const MODE_ORDER = ['forest', 'desert', 'arctic', 'jungle', 'night_safari'];

export class ThemeManager {
  constructor(initialMode = 'forest') {
    this.mode = THEME_PALETTES[initialMode] ? initialMode : 'forest';
  }

  getMode() {
    return this.mode;
  }

  getModeConfig() {
    return THEME_PALETTES[this.mode];
  }

  setMode(mode) {
    if (THEME_PALETTES[mode]) {
      this.mode = mode;
    }
    return this.mode;
  }

  cycleMode() {
    const idx = MODE_ORDER.indexOf(this.mode);
    this.mode = MODE_ORDER[(idx + 1) % MODE_ORDER.length];
    return this.mode;
  }

  getBiomePalette() {
    return THEME_PALETTES[this.mode] || THEME_PALETTES.forest;
  }
}
