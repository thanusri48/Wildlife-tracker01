export const SPECIES_CATALOG = {
  deer: {
    id: 'deer',
    name: 'Forest Deer',
    points: 120,
    speed: 62,
    fleeSpeed: 165,
    detectRadius: 125,
    scanRadius: 88,
    color: '#c98a52',
    accent: '#f0d8b8',
    notes: 'Keen hearing; crouch in tall grass to approach within scanner range.',
  },
  fox: {
    id: 'fox',
    name: 'Red Fox',
    points: 150,
    speed: 78,
    fleeSpeed: 185,
    detectRadius: 115,
    scanRadius: 85,
    color: '#d95d2b',
    accent: '#fff2e6',
    notes: 'Quick and curious, darts away rapidly if startled.',
  },
  owl: {
    id: 'owl',
    name: 'Great Horned Owl',
    points: 180,
    speed: 44,
    fleeSpeed: 155,
    detectRadius: 140,
    scanRadius: 92,
    color: '#8c745c',
    accent: '#f4d35e',
    notes: 'Perceptive watcher with wide awareness radius.',
  },
  gazelle: {
    id: 'gazelle',
    name: 'Plains Gazelle',
    points: 170,
    speed: 84,
    fleeSpeed: 205,
    detectRadius: 145,
    scanRadius: 88,
    color: '#d4a15e',
    accent: '#fff3d6',
    notes: 'Fastest runner on the savanna. Approach from behind or through grass.',
  },
  hawk: {
    id: 'hawk',
    name: 'Crested Hawk',
    points: 200,
    speed: 72,
    fleeSpeed: 190,
    detectRadius: 150,
    scanRadius: 94,
    color: '#7a5438',
    accent: '#f2c14e',
    notes: 'Soars between clearings and spots careless movement.',
  },
  heron: {
    id: 'heron',
    name: 'Marsh Heron',
    points: 210,
    speed: 52,
    fleeSpeed: 170,
    detectRadius: 130,
    scanRadius: 90,
    color: '#9db4c0',
    accent: '#e0fbfc',
    notes: 'Wades near reedbeds; patient stealth rewards high survey scores.',
  },
  wolf: {
    id: 'wolf',
    name: 'Timber Wolf',
    points: 240,
    speed: 76,
    fleeSpeed: 195,
    detectRadius: 138,
    scanRadius: 86,
    color: '#6b7280',
    accent: '#d1d5db',
    notes: 'Elusive pack scout that leaves clear paw tracks across damp ground.',
  },
};

export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.r = 14;
    this.baseSpeed = 148;
    this.stealthSpeed = 88;
    this.stamina = 100;
    this.health = 100;
    this.stealth = false;
    this.inGrass = false;
    this.slowTimer = 0;
    this.invulnTimer = 0;
    this.facing = 0;
    this.scanCooldown = 0;
    this.pingCooldown = 0;
  }

  update(dt, moveVec, isStealth, bounds, obstacles) {
    this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    this.slowTimer = Math.max(0, this.slowTimer - dt);
    this.scanCooldown = Math.max(0, this.scanCooldown - dt);
    this.pingCooldown = Math.max(0, this.pingCooldown - dt);

    const moving = Math.hypot(moveVec.x, moveVec.y) > 0.05;
    this.stealth = Boolean(isStealth && this.stamina > 2);

    if (this.stealth && moving) {
      this.stamina = Math.max(0, this.stamina - 18 * dt);
    } else {
      this.stamina = Math.min(100, this.stamina + (moving ? 10 : 22) * dt);
    }

    let speed = this.stealth ? this.stealthSpeed : this.baseSpeed;
    if (this.slowTimer > 0) speed *= 0.55;

    if (moving) {
      this.facing = Math.atan2(moveVec.y, moveVec.x);
      const nextX = this.x + moveVec.x * speed * dt;
      const nextY = this.y + moveVec.y * speed * dt;
      this._moveWithCollisions(nextX, nextY, bounds, obstacles);
    }
    return moving;
  }

  _moveWithCollisions(nextX, nextY, bounds, obstacles) {
    let x = Math.max(this.r + 6, Math.min(bounds.width - this.r - 6, nextX));
    let y = Math.max(this.r + 6, Math.min(bounds.height - this.r - 6, nextY));

    for (const obs of obstacles) {
      const dx = x - obs.x;
      const dy = y - obs.y;
      const dist = Math.hypot(dx, dy);
      const minDist = this.r + obs.r;
      if (dist < minDist && dist > 0.001) {
        const push = minDist - dist;
        x += (dx / dist) * push;
        y += (dy / dist) * push;
      }
    }

    this.x = Math.max(this.r + 6, Math.min(bounds.width - this.r - 6, x));
    this.y = Math.max(this.r + 6, Math.min(bounds.height - this.r - 6, y));
  }

  damage(amount) {
    if (this.invulnTimer > 0) return false;
    this.health = Math.max(0, this.health - amount);
    this.invulnTimer = 0.85;
    return true;
  }

  draw(ctx, themeConfig) {
    ctx.save();
    ctx.translate(this.x, this.y);

    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 12) % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }

    // Stealth aura
    if (this.stealth || this.inGrass) {
      ctx.beginPath();
      ctx.arc(0, 0, this.r + 6, 0, Math.PI * 2);
      ctx.strokeStyle = this.inGrass ? 'rgba(110, 242, 158, 0.55)' : 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Body
    ctx.rotate(this.facing);
    ctx.fillStyle = themeConfig.playerColor;
    ctx.beginPath();
    ctx.arc(0, 0, this.stealth ? this.r * 0.86 : this.r, 0, Math.PI * 2);
    ctx.fill();

    // Ranger hat / direction visor
    ctx.fillStyle = '#1b2b21';
    ctx.beginPath();
    ctx.arc(5, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

export class WildlifeEntity {
  constructor(speciesKey, x, y) {
    const spec = SPECIES_CATALOG[speciesKey] || SPECIES_CATALOG.deer;
    this.species = spec;
    this.x = x;
    this.y = y;
    this.r = 14;
    this.state = 'wander'; // wander | alert | flee | scanned
    this.angle = Math.random() * Math.PI * 2;
    this.stateTimer = 1 + Math.random() * 2;
    this.alertProgress = 0;
    this.trackTimer = 0.4;
    this.scanned = false;
  }

  update(dt, player, bounds, obstacles, tracks) {
    if (this.scanned) return { alertedNow: false };

    let alertedNow = false;
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy);

    let effectiveDetect = this.species.detectRadius;
    if (player.stealth) effectiveDetect *= 0.62;
    if (player.inGrass) effectiveDetect *= 0.55;

    if (dist < effectiveDetect) {
      const prevState = this.state;
      this.alertProgress = Math.min(1, this.alertProgress + dt * 1.45);
      if (this.alertProgress >= 1) {
        this.state = 'flee';
        this.angle = Math.atan2(this.y - player.y, this.x - player.x);
      } else {
        this.state = 'alert';
        if (prevState === 'wander') alertedNow = true;
      }
    } else {
      this.alertProgress = Math.max(0, this.alertProgress - dt * 0.6);
      if (this.state === 'flee' && dist > effectiveDetect * 1.55) {
        this.state = 'wander';
      } else if (this.state === 'alert' && this.alertProgress <= 0.05) {
        this.state = 'wander';
      }
    }

    let speed = this.species.speed;
    if (this.state === 'alert') {
      speed = 0;
    } else if (this.state === 'flee') {
      speed = this.species.fleeSpeed;
    } else {
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        this.angle += (Math.random() - 0.5) * 1.9;
        this.stateTimer = 1.5 + Math.random() * 2.5;
      }
    }

    if (speed > 0) {
      const nx = this.x + Math.cos(this.angle) * speed * dt;
      const ny = this.y + Math.sin(this.angle) * speed * dt;

      if (nx < 28 || nx > bounds.width - 28) {
        this.angle = Math.PI - this.angle;
      }
      if (ny < 28 || ny > bounds.height - 28) {
        this.angle = -this.angle;
      }

      this.x = Math.max(24, Math.min(bounds.width - 24, nx));
      this.y = Math.max(24, Math.min(bounds.height - 24, ny));

      for (const obs of obstacles) {
        const odx = this.x - obs.x;
        const ody = this.y - obs.y;
        const odist = Math.hypot(odx, ody);
        const minDist = this.r + obs.r + 2;
        if (odist < minDist && odist > 0.001) {
          this.x += (odx / odist) * (minDist - odist);
          this.y += (ody / odist) * (minDist - odist);
          this.angle += Math.PI * 0.65;
        }
      }

      this.trackTimer -= dt;
      if (this.trackTimer <= 0) {
        this.trackTimer = this.state === 'flee' ? 0.25 : 0.65;
        tracks.push({
          x: this.x,
          y: this.y,
          angle: this.angle,
          life: 14,
          maxLife: 14,
          speciesName: this.species.name,
        });
      }
    }

    return { alertedNow };
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    if (this.scanned) {
      ctx.globalAlpha = 0.45;
    }

    // Scan range ring when player is not yet scanned
    if (!this.scanned) {
      ctx.beginPath();
      ctx.arc(0, 0, this.species.scanRadius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.rotate(this.angle);

    // Body oval
    ctx.fillStyle = this.species.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = this.species.accent;
    ctx.beginPath();
    ctx.arc(11, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Alert badge
    if (!this.scanned && (this.state === 'alert' || this.state === 'flee')) {
      ctx.save();
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = this.state === 'flee' ? '#ff6b6b' : '#ffd166';
      ctx.fillText(this.state === 'flee' ? '!!' : '!', this.x, this.y - 20);
      ctx.restore();
    }
  }
}
