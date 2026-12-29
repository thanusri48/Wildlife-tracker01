export const SPECIES_CATALOG = {
  deer: {
    id: 'deer',
    name: 'White-tailed Deer',
    printType: 'deer',
    printDescription: 'Symmetrical split hoof with two pointed halves and a clear center gap.',
    fact: 'Can leap up to 10 ft high and sprint 30 mph when startled.',
    points: 120,
    speed: 62,
    fleeSpeed: 165,
    detectRadius: 125,
    scanRadius: 88,
    color: '#c98a52',
    accent: '#f0d8b8',
    notes: 'Leaves a crisp split-hoof print; crouch in tall grass to approach.',
  },
  fox: {
    id: 'fox',
    name: 'Red Fox',
    printType: 'fox',
    printDescription: 'Small heel pad with 4 narrow oval toes and no claw marks.',
    fact: 'Uses Earth’s magnetic field to help judge pouncing distance.',
    points: 150,
    speed: 78,
    fleeSpeed: 185,
    detectRadius: 115,
    scanRadius: 85,
    color: '#d95d2b',
    accent: '#fff2e6',
    notes: 'Leaves narrow 4-toed prints with no claws; quick and wary.',
  },
  bear: {
    id: 'bear',
    name: 'Black Bear',
    printType: 'bear',
    printDescription: 'Wide, broad main pad with 5 fanned toes and 5 sharp claws.',
    fact: 'Can smell food from over a mile away and climb trees effortlessly.',
    points: 220,
    speed: 56,
    fleeSpeed: 160,
    detectRadius: 132,
    scanRadius: 92,
    color: '#2d3138',
    accent: '#7a6855',
    notes: 'Leaves a wide pad print with 5 clawed toes. Keep a steady distance.',
  },
  owl: {
    id: 'owl',
    name: 'Great Horned Owl',
    printType: 'bird',
    printDescription: 'Three slender forward toes with a short rear toe.',
    fact: 'Its asymmetrical ears pinpoint prey in complete darkness.',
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
    printType: 'deer',
    printDescription: 'Narrow, swift split-hoof print built for hard ground.',
    fact: 'Stotting leaps signal fitness to predators across open plains.',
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
    printType: 'bird',
    printDescription: 'Talon-tipped three-toe print left near perches.',
    fact: 'Can spot small movement from hundreds of feet above.',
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
    printType: 'bird',
    printDescription: 'Long, wide-splayed wading toes for soft mud.',
    fact: 'Stands motionless for minutes before striking fish.',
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
    printType: 'fox',
    printDescription: 'Large, elongated 4-toed canine print.',
    fact: 'Packs can travel over 30 miles in a single day.',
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
    this.sprintSpeed = 232;
    this.stealthSpeed = 88;
    this.stamina = 100;
    this.health = 100;
    this.hearts = 3;
    this.maxHearts = 3;
    this.sprinting = false;
    this.stealth = false;
    this.inGrass = false;
    this.slowTimer = 0;
    this.invulnTimer = 0;
    this.facing = 0;
    this.walkCycle = 0;
    this.isMoving = false;
    this.scanCooldown = 0;
    this.pingCooldown = 0;
  }

  update(dt, moveVec, controls, bounds, obstacles) {
    const wantSprint = typeof controls === 'object' ? Boolean(controls.sprint) : false;
    const wantStealth = typeof controls === 'object' ? Boolean(controls.stealth) : Boolean(controls);

    this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    this.slowTimer = Math.max(0, this.slowTimer - dt);
    this.scanCooldown = Math.max(0, this.scanCooldown - dt);
    this.pingCooldown = Math.max(0, this.pingCooldown - dt);

    const moving = Math.hypot(moveVec.x, moveVec.y) > 0.05;
    this.isMoving = moving;

    this.stealth = Boolean(wantStealth && !wantSprint);
    this.sprinting = Boolean(wantSprint && moving && this.stamina > 1 && !this.stealth);

    if (this.sprinting) {
      this.stamina = Math.max(0, this.stamina - 24 * dt);
      if (this.stamina <= 0.5) {
        this.sprinting = false;
      }
    } else {
      this.stamina = Math.min(100, this.stamina + (moving ? 12 : 24) * dt);
    }

    let speed = this.baseSpeed;
    if (this.sprinting) {
      speed = this.sprintSpeed;
    } else if (this.stealth) {
      speed = this.stealthSpeed;
    }
    if (this.slowTimer > 0) speed *= 0.55;

    if (moving) {
      this.facing = Math.atan2(moveVec.y, moveVec.x);
      this.walkCycle += dt * (speed / 16);
      const nextX = this.x + moveVec.x * speed * dt;
      const nextY = this.y + moveVec.y * speed * dt;
      this._moveWithCollisions(nextX, nextY, bounds, obstacles);
    } else {
      this.walkCycle *= Math.max(0, 1 - dt * 12);
      if (Math.abs(this.walkCycle) < 0.02) this.walkCycle = 0;
    }
    return moving;
  }

  _moveWithCollisions(nextX, nextY, bounds, obstacles) {
    const margin = this.r + 6;
    const minX = margin;
    const maxX = bounds.width - margin;
    const minY = margin;
    const maxY = bounds.height - margin;

    let x = Math.max(minX, Math.min(maxX, nextX));
    let y = Math.max(minY, Math.min(maxY, nextY));

    // Multiple relaxation passes ensure smooth tangential sliding around rocks,
    // bushes, trees, and map boundaries without snagging.
    for (let pass = 0; pass < 3; pass++) {
      for (const obs of obstacles) {
        const dx = x - obs.x;
        const dy = y - obs.y;
        const dist = Math.hypot(dx, dy);
        const minDist = this.r + obs.r;
        if (dist < minDist) {
          const nx = dist > 0.0001 ? dx / dist : 1;
          const ny = dist > 0.0001 ? dy / dist : 0;
          x = obs.x + nx * minDist;
          y = obs.y + ny * minDist;
        }
      }
      x = Math.max(minX, Math.min(maxX, x));
      y = Math.max(minY, Math.min(maxY, y));
    }

    this.x = x;
    this.y = y;
  }

  damage(amount) {
    if (this.invulnTimer > 0) return false;
    this.health = Math.max(0, this.health - amount);
    this.invulnTimer = 0.85;
    return true;
  }

  loseHeart(invulnDuration = 1.5) {
    if (this.invulnTimer > 0) return false;
    this.hearts = Math.max(0, this.hearts - 1);
    this.invulnTimer = invulnDuration;
    return true;
  }

  draw(ctx, themeConfig) {
    ctx.save();
    ctx.translate(this.x, this.y);

    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 12) % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }

    // Stealth / grass concealment ring
    if (this.stealth || this.inGrass) {
      ctx.beginPath();
      ctx.arc(0, 0, this.r + 6, 0, Math.PI * 2);
      ctx.strokeStyle = this.inGrass ? 'rgba(110, 242, 158, 0.55)' : 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 4, this.r * 0.95, this.r * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(this.facing);
    const scale = this.stealth ? 0.88 : 1;
    ctx.scale(scale, scale);

    const stride = this.isMoving ? Math.sin(this.walkCycle) * (this.sprinting ? 6.5 : 4.5) : 0;
    const armSwing = -stride * 0.75;

    // Animated boots
    ctx.fillStyle = '#3b281c';
    ctx.beginPath();
    ctx.ellipse(stride, -7, 5, 3.2, 0, 0, Math.PI * 2);
    ctx.ellipse(-stride, 7, 5, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Field backpack
    ctx.fillStyle = '#355e3b';
    ctx.beginPath();
    ctx.roundRect(-13, -7, 7, 14, 3);
    ctx.fill();

    // Animated arms
    ctx.fillStyle = themeConfig.playerColor;
    ctx.beginPath();
    ctx.ellipse(armSwing, -10, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(-armSwing, 10, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Scanner in right hand
    ctx.fillStyle = '#8ce99a';
    ctx.fillRect(-armSwing + 2, 8.5, 3.5, 3);

    // Ranger torso / vest
    ctx.fillStyle = themeConfig.playerColor;
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ranger hat brim
    ctx.fillStyle = '#6e4e2e';
    ctx.beginPath();
    ctx.arc(2, 0, 9.2, 0, Math.PI * 2);
    ctx.fill();

    // Hatband
    ctx.strokeStyle = '#243829';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(2, 0, 6.2, 0, Math.PI * 2);
    ctx.stroke();

    // Hat crown
    ctx.fillStyle = '#8a623a';
    ctx.beginPath();
    ctx.arc(2, 0, 5.4, 0, Math.PI * 2);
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
    this.distanceSinceTrack = 0;
    this.trackSpacing = 28;
    this.stepSide = 1;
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
      const prevX = this.x;
      const prevY = this.y;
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

      const stepDx = this.x - prevX;
      const stepDy = this.y - prevY;
      const stepDist = Math.hypot(stepDx, stepDy);
      if (stepDist > 0.01) {
        const travelAngle = Math.atan2(stepDy, stepDx);
        this.distanceSinceTrack += stepDist;
        while (this.distanceSinceTrack >= this.trackSpacing) {
          this.distanceSinceTrack -= this.trackSpacing;
          const lateral = 3.5 * this.stepSide;
          this.stepSide *= -1;
          const perpX = -Math.sin(travelAngle) * lateral;
          const perpY = Math.cos(travelAngle) * lateral;
          tracks.push({
            x: this.x + perpX,
            y: this.y + perpY,
            angle: travelAngle,
            printType: this.species.printType || 'deer',
            life: 16,
            maxLife: 16,
            speciesName: this.species.name,
          });
        }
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

export function drawFootprint(ctx, track, palette) {
  ctx.save();
  ctx.translate(track.x, track.y);
  ctx.rotate(track.angle);
  const lifeAlpha =
    track.life !== undefined && track.maxLife ? Math.max(0.18, track.life / track.maxLife) : 1;
  const baseAlpha = track.fadeAlpha !== undefined ? track.fadeAlpha : lifeAlpha * 0.9;
  ctx.globalAlpha = track.collected ? Math.min(0.35, baseAlpha) : baseAlpha;

  const fill = palette.track || '#e8dec2';
  const outline = palette.trackOutline || 'rgba(12, 18, 14, 0.92)';
  ctx.fillStyle = fill;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.45;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const type = track.printType || 'deer';

  if (type === 'fox') {
    // Red Fox: small heel pad + 4 narrow toes, NO claws
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.quadraticCurveTo(-3, -3.2, 0, -2);
    ctx.quadraticCurveTo(-1, 0, 0, 2);
    ctx.quadraticCurveTo(-3, 3.2, -6, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const foxToes = [
      [2.2, -4.6, -0.22],
      [5.4, -1.8, -0.06],
      [5.4, 1.8, 0.06],
      [2.2, 4.6, 0.22],
    ];
    for (const [tx, ty, rot] of foxToes) {
      ctx.beginPath();
      ctx.ellipse(tx, ty, 2.7, 1.15, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (type === 'bear') {
    // Black Bear: wide broad pad + 5 toes + 5 sharp claws
    ctx.beginPath();
    ctx.ellipse(-3.5, 0, 4.2, 7.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const bearToes = [
      [2.5, -6.8, -0.35],
      [4.8, -3.5, -0.15],
      [5.8, 0, 0],
      [4.8, 3.5, 0.15],
      [2.5, 6.8, 0.35],
    ];
    for (const [tx, ty, rot] of bearToes) {
      ctx.beginPath();
      ctx.ellipse(tx, ty, 2.2, 1.55, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Claw extending forward from each toe
      const cx = tx + Math.cos(rot) * 2.2;
      const cy = ty + Math.sin(rot) * 2.2;
      const tipX = cx + Math.cos(rot) * 3.0;
      const tipY = cy + Math.sin(rot) * 3.0;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();
    }
  } else if (type === 'bird') {
    // Bird: 3 slender forward toes + 1 rear hallux
    const rays = [
      [7, 0],
      [5.5, -4.5],
      [5.5, 4.5],
      [-4.5, 0],
    ];
    ctx.lineWidth = 1.8;
    for (const [rx, ry] of rays) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(rx, ry);
      ctx.strokeStyle = outline;
      ctx.stroke();
    }
  } else {
    // White-tailed Deer: distinct split hoof (two symmetrical pointed halves)
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(6.8, side * 1.1);
      ctx.quadraticCurveTo(1.5, side * 5.2, -5.2, side * 3.4);
      ctx.quadraticCurveTo(-6.2, side * 1.8, -4.5, side * 1.0);
      ctx.lineTo(6.8, side * 1.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.restore();
}
