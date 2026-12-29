export const DESTINATION_META = {
  water_hole: { id: 'water_hole', label: 'Water Hole', color: '#3fa7d6' },
  den: { id: 'den', label: 'Den', color: '#8d6e63' },
  feeding_ground: { id: 'feeding_ground', label: 'Feeding Ground', color: '#7bc96f' },
  nest: { id: 'nest', label: 'Nest', color: '#e6b85c' },
};

export const LEVELS = [
  {
    id: 'whispering-pines',
    name: 'Whispering Pines',
    biome: 'forest',
    subtitle: 'Temperate Woodland',
    description: 'Track forest deer, red foxes, and great horned owls among dense pines.',
    timeLimit: 150,
    targetCount: 4,
    playerSpawn: { x: 90, y: 290, r: 28 },
    speciesPool: ['deer', 'fox', 'bear', 'owl'],
    groundPatches: [
      { x: 180, y: 120, rx: 85, ry: 48, kind: 'moss' },
      { x: 480, y: 270, rx: 110, ry: 62, kind: 'dirt' },
      { x: 730, y: 420, rx: 95, ry: 52, kind: 'moss' },
      { x: 310, y: 470, rx: 80, ry: 42, kind: 'dirt' },
    ],
    destinations: [
      { type: 'water_hole', label: 'Water Hole', x: 250, y: 105, r: 44 },
      { type: 'den', label: 'Den', x: 790, y: 120, r: 38 },
      { type: 'feeding_ground', label: 'Feeding Ground', x: 490, y: 485, r: 44 },
      { type: 'nest', label: 'Nest', x: 815, y: 455, r: 34 },
    ],
    obstacles: [
      { type: 'tree', x: 195, y: 215, r: 28 },
      { type: 'tree', x: 330, y: 390, r: 30 },
      { type: 'tree', x: 465, y: 195, r: 32 },
      { type: 'tree', x: 645, y: 145, r: 28 },
      { type: 'tree', x: 685, y: 365, r: 30 },
      { type: 'rock', x: 375, y: 295, r: 24 },
      { type: 'rock', x: 580, y: 315, r: 26 },
      { type: 'rock', x: 830, y: 265, r: 24 },
      { type: 'bush', x: 165, y: 410, r: 22 },
      { type: 'bush', x: 530, y: 110, r: 24 },
    ],
    grassPatches: [
      { x: 155, y: 250, w: 120, h: 85 },
      { x: 395, y: 95, w: 110, h: 80 },
      { x: 565, y: 395, w: 135, h: 85 },
      { x: 715, y: 205, w: 125, h: 85 },
    ],
    hazards: [
      { type: 'briar', x: 325, y: 195, r: 32 },
      { type: 'briar', x: 635, y: 255, r: 34 },
      { type: 'snare', x: 470, y: 345, r: 16 },
    ],
  },
  {
    id: 'sunlit-savanna',
    name: 'Sunlit Savanna',
    biome: 'savanna',
    subtitle: 'Golden Plains',
    description: 'Open sightlines make stealth vital. Watch for territorial boars and dry thorns.',
    timeLimit: 165,
    targetCount: 5,
    playerSpawn: { x: 90, y: 480, r: 28 },
    speciesPool: ['gazelle', 'fox', 'hawk', 'deer'],
    groundPatches: [
      { x: 240, y: 180, rx: 95, ry: 50, kind: 'dirt' },
      { x: 540, y: 290, rx: 115, ry: 60, kind: 'sand' },
      { x: 760, y: 450, rx: 90, ry: 48, kind: 'dirt' },
    ],
    destinations: [
      { type: 'water_hole', label: 'Water Hole', x: 220, y: 115, r: 44 },
      { type: 'den', label: 'Den', x: 790, y: 115, r: 38 },
      { type: 'feeding_ground', label: 'Feeding Ground', x: 475, y: 475, r: 44 },
      { type: 'nest', label: 'Nest', x: 820, y: 460, r: 34 },
    ],
    obstacles: [
      { type: 'tree', x: 285, y: 220, r: 30 },
      { type: 'tree', x: 525, y: 150, r: 32 },
      { type: 'tree', x: 745, y: 335, r: 30 },
      { type: 'rock', x: 345, y: 400, r: 26 },
      { type: 'rock', x: 605, y: 280, r: 26 },
      { type: 'rock', x: 830, y: 235, r: 24 },
      { type: 'bush', x: 185, y: 335, r: 22 },
      { type: 'bush', x: 650, y: 430, r: 22 },
    ],
    grassPatches: [
      { x: 130, y: 215, w: 130, h: 85 },
      { x: 365, y: 215, w: 150, h: 90 },
      { x: 615, y: 340, w: 110, h: 80 },
      { x: 625, y: 95, w: 115, h: 80 },
    ],
    hazards: [
      { type: 'briar', x: 365, y: 485, r: 32 },
      { type: 'snare', x: 290, y: 305, r: 16 },
      { type: 'snare', x: 690, y: 225, r: 16 },
      { type: 'boar', x: 515, y: 350, r: 18, patrolRadius: 90 },
    ],
  },
  {
    id: 'misty-wetlands',
    name: 'Misty Wetlands',
    biome: 'wetlands',
    subtitle: 'Marsh & Reedbeds',
    description: 'Navigate deep mud bogs and marsh reeds to document rare herons and wolves.',
    timeLimit: 180,
    targetCount: 6,
    playerSpawn: { x: 90, y: 110, r: 28 },
    speciesPool: ['heron', 'wolf', 'owl', 'deer'],
    groundPatches: [
      { x: 240, y: 310, rx: 95, ry: 55, kind: 'moss' },
      { x: 530, y: 230, rx: 110, ry: 58, kind: 'dirt' },
      { x: 750, y: 370, rx: 95, ry: 50, kind: 'moss' },
    ],
    destinations: [
      { type: 'water_hole', label: 'Water Hole', x: 220, y: 465, r: 44 },
      { type: 'den', label: 'Den', x: 790, y: 115, r: 38 },
      { type: 'feeding_ground', label: 'Feeding Ground', x: 510, y: 475, r: 44 },
      { type: 'nest', label: 'Nest', x: 820, y: 460, r: 34 },
    ],
    obstacles: [
      { type: 'tree', x: 235, y: 225, r: 28 },
      { type: 'tree', x: 460, y: 155, r: 30 },
      { type: 'tree', x: 715, y: 225, r: 30 },
      { type: 'tree', x: 660, y: 385, r: 28 },
      { type: 'rock', x: 350, y: 390, r: 26 },
      { type: 'rock', x: 545, y: 305, r: 24 },
      { type: 'rock', x: 835, y: 325, r: 24 },
      { type: 'bush', x: 145, y: 325, r: 22 },
      { type: 'bush', x: 610, y: 120, r: 22 },
    ],
    grassPatches: [
      { x: 120, y: 365, w: 125, h: 70 },
      { x: 360, y: 225, w: 145, h: 85 },
      { x: 550, y: 85, w: 130, h: 80 },
      { x: 695, y: 295, w: 115, h: 85 },
    ],
    hazards: [
      { type: 'bog', x: 285, y: 125, r: 42 },
      { type: 'bog', x: 425, y: 445, r: 38 },
      { type: 'snare', x: 390, y: 315, r: 16 },
      { type: 'boar', x: 620, y: 250, r: 18, patrolRadius: 95 },
      { type: 'boar', x: 265, y: 355, r: 18, patrolRadius: 75 },
    ],
  },
  {
    id: 'alpine-ridge',
    name: 'Alpine Ridge',
    biome: 'forest',
    subtitle: 'Highland Timberline',
    description: 'Rocky switchbacks and cold clearings hide wary bears and wolves.',
    timeLimit: 185,
    targetCount: 6,
    playerSpawn: { x: 88, y: 290, r: 28 },
    speciesPool: ['bear', 'wolf', 'deer', 'owl'],
    groundPatches: [
      { x: 260, y: 165, rx: 90, ry: 48, kind: 'dirt' },
      { x: 520, y: 295, rx: 105, ry: 58, kind: 'moss' },
      { x: 745, y: 410, rx: 88, ry: 46, kind: 'dirt' },
    ],
    destinations: [
      { type: 'water_hole', label: 'Water Hole', x: 230, y: 110, r: 44 },
      { type: 'den', label: 'Den', x: 800, y: 115, r: 38 },
      { type: 'feeding_ground', label: 'Feeding Ground', x: 495, y: 475, r: 44 },
      { type: 'nest', label: 'Nest', x: 820, y: 460, r: 34 },
    ],
    obstacles: [
      { type: 'rock', x: 215, y: 225, r: 28 },
      { type: 'rock', x: 445, y: 170, r: 28 },
      { type: 'rock', x: 625, y: 330, r: 26 },
      { type: 'tree', x: 350, y: 375, r: 30 },
      { type: 'tree', x: 695, y: 205, r: 30 },
      { type: 'bush', x: 175, y: 420, r: 22 },
      { type: 'bush', x: 560, y: 130, r: 22 },
    ],
    grassPatches: [
      { x: 145, y: 245, w: 120, h: 80 },
      { x: 360, y: 230, w: 135, h: 85 },
      { x: 645, y: 365, w: 115, h: 75 },
    ],
    hazards: [
      { type: 'briar', x: 315, y: 190, r: 32 },
      { type: 'snare', x: 515, y: 255, r: 16 },
      { type: 'boar', x: 575, y: 390, r: 18, patrolRadius: 85 },
      { type: 'boar', x: 745, y: 285, r: 18, patrolRadius: 75 },
    ],
  },
  {
    id: 'twilight-canyon',
    name: 'Twilight Canyon',
    biome: 'savanna',
    subtitle: 'Redrock Gorge',
    description: 'The final expedition. Navigate canyon boulders and track elusive predators.',
    timeLimit: 195,
    targetCount: 7,
    playerSpawn: { x: 92, y: 470, r: 28 },
    speciesPool: ['fox', 'bear', 'wolf', 'hawk', 'deer'],
    groundPatches: [
      { x: 255, y: 280, rx: 95, ry: 54, kind: 'sand' },
      { x: 540, y: 220, rx: 110, ry: 56, kind: 'dirt' },
      { x: 755, y: 350, rx: 90, ry: 48, kind: 'sand' },
    ],
    destinations: [
      { type: 'water_hole', label: 'Water Hole', x: 215, y: 115, r: 44 },
      { type: 'den', label: 'Den', x: 795, y: 115, r: 38 },
      { type: 'feeding_ground', label: 'Feeding Ground', x: 485, y: 475, r: 44 },
      { type: 'nest', label: 'Nest', x: 820, y: 465, r: 34 },
    ],
    obstacles: [
      { type: 'rock', x: 265, y: 220, r: 28 },
      { type: 'rock', x: 460, y: 310, r: 28 },
      { type: 'rock', x: 640, y: 205, r: 28 },
      { type: 'rock', x: 725, y: 365, r: 26 },
      { type: 'tree', x: 355, y: 145, r: 28 },
      { type: 'tree', x: 615, y: 405, r: 28 },
      { type: 'bush', x: 185, y: 345, r: 22 },
      { type: 'bush', x: 530, y: 130, r: 22 },
    ],
    grassPatches: [
      { x: 130, y: 215, w: 115, h: 80 },
      { x: 355, y: 235, w: 140, h: 80 },
      { x: 650, y: 260, w: 120, h: 80 },
    ],
    hazards: [
      { type: 'briar', x: 345, y: 445, r: 32 },
      { type: 'snare', x: 295, y: 315, r: 16 },
      { type: 'snare', x: 565, y: 285, r: 16 },
      { type: 'boar', x: 475, y: 195, r: 18, patrolRadius: 85 },
      { type: 'boar', x: 760, y: 265, r: 18, patrolRadius: 75 },
    ],
  },
];

export function validateLevelLayout(level, bounds = { width: 960, height: 580 }) {
  const errors = [];
  const dests = level.destinations || [];
  const spawn = level.playerSpawn;
  const spawnR = spawn.r || 28;

  for (let i = 0; i < dests.length; i++) {
    const d = dests[i];
    if (d.x - d.r < 12 || d.x + d.r > bounds.width - 12 || d.y - d.r < 12 || d.y + d.r > bounds.height - 12) {
      errors.push(`${level.id}: ${d.label} exceeds canvas bounds`);
    }
    const distSpawn = Math.hypot(d.x - spawn.x, d.y - spawn.y);
    if (distSpawn < d.r + spawnR + 24) {
      errors.push(`${level.id}: ${d.label} overlaps start point`);
    }
    for (let j = i + 1; j < dests.length; j++) {
      const other = dests[j];
      const distOther = Math.hypot(d.x - other.x, d.y - other.y);
      if (distOther < d.r + other.r + 24) {
        errors.push(`${level.id}: ${d.label} overlaps ${other.label}`);
      }
    }
  }
  return errors;
}
