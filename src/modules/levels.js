export const DESTINATION_META = {
  water_hole: { id: 'water_hole', label: 'Water Hole', color: '#3fa7d6' },
  den: { id: 'den', label: 'Den', color: '#8d6e63' },
  feeding_ground: { id: 'feeding_ground', label: 'Feeding Ground', color: '#7bc96f' },
  nest: { id: 'nest', label: 'Nest', color: '#e6b85c' },
};

export const LEVELS = [
  {
    id: 'first-tracks',
    name: 'First Tracks',
    biome: 'forest',
    subtitle: 'Tutorial Reserve',
    description: 'Follow one short White-tailed Deer trail to the Water Hole. No hazards here!',
    isTutorial: true,
    timeLimit: 240,
    targetCount: 1,
    playerSpawn: { x: 90, y: 290, r: 28 },
    speciesPool: ['deer'],
    groundPatches: [
      { x: 180, y: 120, rx: 85, ry: 48, kind: 'moss' },
      { x: 480, y: 270, rx: 110, ry: 62, kind: 'dirt' },
      { x: 730, y: 420, rx: 95, ry: 52, kind: 'moss' },
      { x: 310, y: 470, rx: 80, ry: 42, kind: 'dirt' },
    ],
    destinations: [
      { type: 'water_hole', label: 'Water Hole', x: 265, y: 105, r: 44 },
      { type: 'den', label: 'Den', x: 790, y: 120, r: 38 },
      { type: 'feeding_ground', label: 'Feeding Ground', x: 490, y: 485, r: 44 },
      { type: 'nest', label: 'Nest', x: 815, y: 455, r: 34 },
    ],
    trails: [
      {
        animal: 'deer',
        destination: 'water_hole',
        prints: [
          { x: 125, y: 245 },
          { x: 158, y: 205 },
          { x: 192, y: 165 },
          { x: 224, y: 132 },
        ],
      },
    ],
    obstacles: [
      { type: 'tree', x: 215, y: 235, r: 28 },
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
    hazards: [],
  },
  {
    id: 'muddy-crossing',
    name: 'Muddy Crossing',
    biome: 'wetlands',
    subtitle: 'Slick Marsh Trails',
    description: 'Follow a deer trail and a fox trail while skirting around deep mud patches.',
    requireMudFreeRoute: true,
    timeLimit: 170,
    targetCount: 2,
    playerSpawn: { x: 90, y: 480, r: 28 },
    speciesPool: ['deer', 'fox'],
    groundPatches: [
      { x: 240, y: 180, rx: 95, ry: 50, kind: 'dirt' },
      { x: 540, y: 290, rx: 115, ry: 60, kind: 'moss' },
      { x: 760, y: 450, rx: 90, ry: 48, kind: 'dirt' },
    ],
    destinations: [
      { type: 'water_hole', label: 'Water Hole', x: 220, y: 115, r: 44 },
      { type: 'den', label: 'Den', x: 790, y: 115, r: 38 },
      { type: 'feeding_ground', label: 'Feeding Ground', x: 475, y: 475, r: 44 },
      { type: 'nest', label: 'Nest', x: 820, y: 460, r: 34 },
    ],
    trails: [
      {
        animal: 'deer',
        destination: 'water_hole',
        prints: [
          { x: 115, y: 420 },
          { x: 140, y: 345 },
          { x: 162, y: 265 },
          { x: 185, y: 195 },
          { x: 205, y: 145 },
        ],
      },
      {
        animal: 'fox',
        destination: 'den',
        prints: [
          { x: 295, y: 115 },
          { x: 405, y: 110 },
          { x: 515, y: 95 },
          { x: 635, y: 110 },
          { x: 735, y: 115 },
        ],
      },
    ],
    obstacles: [
      { type: 'tree', x: 285, y: 220, r: 30 },
      { type: 'tree', x: 525, y: 165, r: 32 },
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
      { type: 'bog', x: 245, y: 305, r: 40 },
      { type: 'bog', x: 420, y: 195, r: 42 },
      { type: 'bog', x: 645, y: 195, r: 40 },
      { type: 'bog', x: 470, y: 340, r: 44 },
    ],
  },
  {
    id: 'snake-path',
    name: 'Snake Path',
    biome: 'wetlands',
    subtitle: 'Viper Crossing',
    description: 'Track three wildlife trails while watching out for patrolling snakes along fixed paths.',
    timeLimit: 185,
    targetCount: 3,
    playerSpawn: { x: 90, y: 110, r: 28 },
    speciesPool: ['bear', 'fox', 'deer'],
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
    trails: [
      {
        animal: 'bear',
        destination: 'water_hole',
        prints: [
          { x: 110, y: 170 },
          { x: 130, y: 245 },
          { x: 185, y: 300 },
          { x: 190, y: 375 },
          { x: 210, y: 430 },
        ],
      },
      {
        animal: 'fox',
        destination: 'feeding_ground',
        prints: [
          { x: 280, y: 468 },
          { x: 345, y: 470 },
          { x: 405, y: 472 },
          { x: 455, y: 474 },
          { x: 485, y: 475 },
        ],
      },
      {
        animal: 'deer',
        destination: 'nest',
        prints: [
          { x: 575, y: 472 },
          { x: 640, y: 468 },
          { x: 700, y: 465 },
          { x: 755, y: 462 },
          { x: 795, y: 460 },
        ],
      },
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
      {
        type: 'snake',
        x: 150,
        y: 265,
        r: 14,
        speed: 95,
        waypoints: [
          { x: 95, y: 265 },
          { x: 245, y: 265 },
        ],
      },
      {
        type: 'snake',
        x: 375,
        y: 445,
        r: 14,
        speed: 105,
        waypoints: [
          { x: 305, y: 430 },
          { x: 305, y: 515 },
          { x: 455, y: 515 },
          { x: 455, y: 430 },
        ],
      },
      {
        type: 'snake',
        x: 680,
        y: 430,
        r: 14,
        speed: 110,
        waypoints: [
          { x: 605, y: 435 },
          { x: 760, y: 435 },
        ],
      },
    ],
  },
  {
    id: 'fading-trail',
    name: 'Fading Trail',
    biome: 'forest',
    subtitle: 'Snowfall Ridge',
    description: 'Follow bear and fox trails before falling snow fades older prints. Ignore the decoy bird trail!',
    fadingSnow: true,
    fadeDelay: 8,
    minPrintAlpha: 0.28,
    timeLimit: 185,
    targetCount: 2,
    playerSpawn: { x: 88, y: 290, r: 28 },
    speciesPool: ['bear', 'fox', 'owl'],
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
    trails: [
      {
        animal: 'bear',
        destination: 'water_hole',
        prints: [
          { x: 115, y: 245 },
          { x: 145, y: 205 },
          { x: 170, y: 170 },
          { x: 192, y: 142 },
          { x: 210, y: 124 },
        ],
      },
      {
        animal: 'fox',
        destination: 'den',
        prints: [
          { x: 300, y: 110 },
          { x: 400, y: 112 },
          { x: 505, y: 110 },
          { x: 630, y: 112 },
          { x: 745, y: 114 },
        ],
      },
    ],
    decoyTrail: {
      animal: 'owl',
      destination: 'feeding_ground',
      prints: [
        { x: 260, y: 315 },
        { x: 325, y: 350 },
        { x: 390, y: 395 },
        { x: 445, y: 435 },
      ],
    },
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
    id: 'night-expedition',
    name: 'Night Expedition',
    biome: 'savanna',
    subtitle: 'Starlit Reserve',
    description: 'Use your torch to track bear, fox, and deer trails after dark while avoiding mud and snakes.',
    nightTorch: true,
    torchRadius: 175,
    timeLimit: 200,
    targetCount: 3,
    playerSpawn: { x: 92, y: 470, r: 28 },
    speciesPool: ['bear', 'fox', 'deer'],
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
    trails: [
      {
        animal: 'bear',
        destination: 'water_hole',
        prints: [
          { x: 115, y: 405 },
          { x: 135, y: 335 },
          { x: 155, y: 265 },
          { x: 178, y: 195 },
          { x: 198, y: 145 },
        ],
      },
      {
        animal: 'fox',
        destination: 'den',
        prints: [
          { x: 285, y: 115 },
          { x: 415, y: 112 },
          { x: 585, y: 112 },
          { x: 685, y: 114 },
          { x: 755, y: 115 },
        ],
      },
      {
        animal: 'deer',
        destination: 'nest',
        prints: [
          { x: 800, y: 175 },
          { x: 805, y: 245 },
          { x: 810, y: 315 },
          { x: 815, y: 385 },
          { x: 818, y: 435 },
        ],
      },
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
      { type: 'bog', x: 245, y: 345, r: 38 },
      { type: 'bog', x: 565, y: 295, r: 42 },
      {
        type: 'snake',
        x: 430,
        y: 165,
        r: 14,
        speed: 95,
        waypoints: [
          { x: 390, y: 175 },
          { x: 530, y: 175 },
        ],
      },
      {
        type: 'snake',
        x: 755,
        y: 265,
        r: 14,
        speed: 100,
        waypoints: [
          { x: 725, y: 235 },
          { x: 725, y: 305 },
          { x: 770, y: 305 },
          { x: 770, y: 235 },
        ],
      },
    ],
  },
];

export function validateLevelLayout(level, bounds = { width: 960, height: 580 }, rangerSpeed = 148) {
  const errors = [];
  const dests = level.destinations || [];
  const spawn = level.playerSpawn;
  const spawnR = spawn.r || 28;
  const obstacles = level.obstacles || [];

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

  // Grid BFS reachability check (16px cells, 14px ranger radius)
  const cellSize = 16;
  const cols = Math.floor(bounds.width / cellSize);
  const rows = Math.floor(bounds.height / cellSize);
  const isBlocked = (col, row) => {
    if (col < 1 || col >= cols - 1 || row < 1 || row >= rows - 1) return true;
    const cx = col * cellSize + cellSize * 0.5;
    const cy = row * cellSize + cellSize * 0.5;
    return obstacles.some((o) => Math.hypot(cx - o.x, cy - o.y) < o.r + 12);
  };

  const visited = new Uint8Array(cols * rows);
  const startCol = Math.max(1, Math.min(cols - 2, Math.floor(spawn.x / cellSize)));
  const startRow = Math.max(1, Math.min(rows - 2, Math.floor(spawn.y / cellSize)));
  const queue = [[startCol, startRow]];
  visited[startRow * cols + startCol] = 1;

  for (let head = 0; head < queue.length; head++) {
    const [c, r] = queue[head];
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    for (const [dc, dr] of dirs) {
      const nc = c + dc;
      const nr = r + dr;
      if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
      const idx = nr * cols + nc;
      if (visited[idx] || isBlocked(nc, nr)) continue;
      visited[idx] = 1;
      queue.push([nc, nr]);
    }
  }

  const trails = level.trails || [];
  if (trails.length === 0) {
    errors.push(`${level.id}: missing trails data`);
  }

  let totalPathDist = 0;
  let prevPt = { x: spawn.x, y: spawn.y };

  trails.forEach((trail, tIdx) => {
    if (!dests.some((d) => d.type === trail.destination)) {
      errors.push(`${level.id}: trail ${tIdx + 1} references unknown destination "${trail.destination}"`);
    }
    if (!trail.prints || trail.prints.length === 0) {
      errors.push(`${level.id}: trail ${tIdx + 1} has no prints`);
      return;
    }

    trail.prints.forEach((p, pIdx) => {
      if (p.x < 24 || p.x > bounds.width - 24 || p.y < 24 || p.y > bounds.height - 24) {
        errors.push(`${level.id}: trail ${tIdx + 1} print #${pIdx + 1} is out of bounds`);
      }
      for (const obs of obstacles) {
        if (Math.hypot(p.x - obs.x, p.y - obs.y) < obs.r + 16) {
          errors.push(`${level.id}: trail ${tIdx + 1} print #${pIdx + 1} overlaps obstacle (${obs.type})`);
        }
      }
      const pc = Math.max(1, Math.min(cols - 2, Math.floor(p.x / cellSize)));
      const pr = Math.max(1, Math.min(rows - 2, Math.floor(p.y / cellSize)));
      if (!visited[pr * cols + pc]) {
        errors.push(`${level.id}: trail ${tIdx + 1} print #${pIdx + 1} is unreachable from start`);
      }
      totalPathDist += Math.hypot(p.x - prevPt.x, p.y - prevPt.y);
      prevPt = p;
    });
  });

  // Time limit feasibility: walking time at base speed + 12s buffer per trail
  const estimatedSeconds = totalPathDist / rangerSpeed + trails.length * 12;
  if (estimatedSeconds > level.timeLimit) {
    errors.push(
      `${level.id}: estimated completion ${estimatedSeconds.toFixed(1)}s exceeds timeLimit ${level.timeLimit}s`
    );
  }

  // Mud-free route check if required
  if (level.requireMudFreeRoute) {
    const muds = (level.hazards || []).filter((h) => h.type === 'bog');
    const isMudBlocked = (col, row) => {
      if (isBlocked(col, row)) return true;
      const cx = col * cellSize + cellSize * 0.5;
      const cy = row * cellSize + cellSize * 0.5;
      return muds.some((m) => Math.hypot(cx - m.x, cy - m.y) < m.r + 12);
    };

    const mudVisited = new Uint8Array(cols * rows);
    const mudQueue = [[startCol, startRow]];
    mudVisited[startRow * cols + startCol] = 1;
    for (let head = 0; head < mudQueue.length; head++) {
      const [c, r] = mudQueue[head];
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nc = c + dc;
        const nr = r + dr;
        if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
        const idx = nr * cols + nc;
        if (mudVisited[idx] || isMudBlocked(nc, nr)) continue;
        mudVisited[idx] = 1;
        mudQueue.push([nc, nr]);
      }
    }

    trails.forEach((trail, tIdx) => {
      (trail.prints || []).forEach((p, pIdx) => {
        const pc = Math.max(1, Math.min(cols - 2, Math.floor(p.x / cellSize)));
        const pr = Math.max(1, Math.min(rows - 2, Math.floor(p.y / cellSize)));
        if (!mudVisited[pr * cols + pc]) {
          errors.push(`${level.id}: trail ${tIdx + 1} print #${pIdx + 1} has no mud-free route`);
        }
      });
    });
  }

  return errors;
}

export function validateAllLevels() {
  return LEVELS.flatMap((lvl) => validateLevelLayout(lvl));
}
