import { LEVELS } from './levels.js';
import { Player, WildlifeEntity } from './entities.js';
import { HazardManager } from './hazards.js';

export class GameEngine {
  constructor({ canvas, input, ui, themes, audio, save }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = input;
    this.ui = ui;
    this.themes = themes;
    this.audio = audio;
    this.save = save;

    this.state = 'menu'; // menu | playing | paused | result
    this.pausedByJournal = false;
    this.levelIndex = 0;
    this.level = LEVELS[0];
    this.player = null;
    this.wildlife = [];
    this.tracks = [];
    this.pulses = [];
    this.hazardManager = null;

    this.score = 0;
    this.trackedCount = 0;
    this.timeLeft = 0;
    this.lastFrameAt = 0;

    this.input.onPauseToggle = () => {
      if (this.state === 'playing' || this.state === 'paused') {
        this.togglePause();
      }
    };
    this.input.onJournalToggle = () => {
      this.ui.toggleJournal();
    };
    this.input.onMuteToggle = () => {
      this.ui.toggleMute();
    };
  }

  startLoop() {
    this.lastFrameAt = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - this.lastFrameAt) / 1000);
      this.lastFrameAt = now;
      this.update(dt);
      this.render();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  startLevel(index) {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    this.level = LEVELS[this.levelIndex];
    this.player = new Player(this.level.playerSpawn.x, this.level.playerSpawn.y);
    this.hazardManager = new HazardManager(this.level.hazards);
    this.tracks = [];
    this.pulses = [];
    this.score = 0;
    this.trackedCount = 0;
    this.timeLeft = this.level.timeLimit;
    this.pausedByJournal = false;

    this.wildlife = this._spawnWildlife(this.level);
    this.state = 'playing';
    this.ui.showOverlay('none');
    this.ui.showToast(`${this.level.name}: Scan ${this.level.targetCount} wildlife!`);
    this._syncHud();
  }

  restartCurrentLevel() {
    this.startLevel(this.levelIndex);
  }

  startNextLevel() {
    if (this.levelIndex + 1 < LEVELS.length) {
      this.startLevel(this.levelIndex + 1);
    } else {
      this.returnToMenu();
    }
  }

  returnToMenu() {
    this.state = 'menu';
    this.ui.refreshMenu();
    this.ui.showOverlay('menu');
  }

  togglePause() {
    if (this.state === 'playing') {
      this.state = 'paused';
      this.ui.showOverlay('pause');
    } else if (this.state === 'paused') {
      this.state = 'playing';
      this.ui.showOverlay('none');
    }
  }

  setJournalPause(isOpen) {
    if (isOpen && this.state === 'playing') {
      this.pausedByJournal = true;
      this.state = 'paused';
    } else if (!isOpen && this.pausedByJournal && this.state === 'paused') {
      this.pausedByJournal = false;
      this.state = 'playing';
    }
  }

  _spawnWildlife(level) {
    const spawns = [];
    const total = level.targetCount + 1;
    const bounds = { width: this.canvas.width, height: this.canvas.height };

    for (let i = 0; i < total; i++) {
      const speciesKey = level.speciesPool[i % level.speciesPool.length];
      let x = 200;
      let y = 140;
      for (let attempt = 0; attempt < 25; attempt++) {
        x = 140 + Math.random() * (bounds.width - 200);
        y = 70 + Math.random() * (bounds.height - 140);
        const farFromPlayer = Math.hypot(x - level.playerSpawn.x, y - level.playerSpawn.y) > 190;
        const clearOfObs = level.obstacles.every((o) => Math.hypot(x - o.x, y - o.y) > o.r + 28);
        if (farFromPlayer && clearOfObs) break;
      }
      spawns.push(new WildlifeEntity(speciesKey, x, y));
    }
    return spawns;
  }

  update(dt) {
    if (this.state !== 'playing') {
      this.input.clearFrame();
      return;
    }

    const bounds = { width: this.canvas.width, height: this.canvas.height };
    this.timeLeft = Math.max(0, this.timeLeft - dt);

    // Tall grass stealth check
    this.player.inGrass = this.level.grassPatches.some(
      (g) =>
        this.player.x >= g.x &&
        this.player.x <= g.x + g.w &&
        this.player.y >= g.y &&
        this.player.y <= g.y + g.h
    );

    const moveVec = this.input.getMoveVector(this.player);
    const moving = this.player.update(
      dt,
      moveVec,
      this.input.isStealthHeld(),
      bounds,
      this.level.obstacles
    );
    if (moving) {
      this.audio.playStep(this.player.stealth || this.player.inGrass);
    }

    if (this.input.consumePingPressed() && this.player.pingCooldown <= 0) {
      this.player.pingCooldown = 2.0;
      this.audio.playPing();
      this.pulses.push({ x: this.player.x, y: this.player.y, r: 12, maxR: 280, kind: 'ping', alpha: 1 });
    }

    if (this.input.consumeScanPressed() && this.player.scanCooldown <= 0) {
      this.player.scanCooldown = 0.55;
      this._attemptScan();
    }

    // Update wildlife & tracks
    for (const animal of this.wildlife) {
      const { alertedNow } = animal.update(dt, this.player, bounds, this.level.obstacles, this.tracks);
      if (alertedNow) {
        this.audio.playAlert();
      }
    }

    // Update hazards
    const hazardEvents = this.hazardManager.update(dt, this.player, bounds);
    for (const ev of hazardEvents) {
      if (ev.type === 'damage') {
        this.audio.playHazard();
        this.ui.showToast(ev.label, true);
      }
    }

    // Fade tracks & pulses
    for (let i = this.tracks.length - 1; i >= 0; i--) {
      this.tracks[i].life -= dt;
      if (this.tracks[i].life <= 0) this.tracks.splice(i, 1);
    }

    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const p = this.pulses[i];
      p.r += dt * (p.kind === 'ping' ? 320 : 220);
      p.alpha = Math.max(0, 1 - p.r / p.maxR);
      if (p.r >= p.maxR) this.pulses.splice(i, 1);
    }

    this._syncHud();

    // Win / Loss checks
    if (this.trackedCount >= this.level.targetCount) {
      this._finishLevel(true);
    } else if (this.player.health <= 0 || this.timeLeft <= 0) {
      this._finishLevel(false);
    }

    this.input.clearFrame();
  }

  _attemptScan() {
    this.pulses.push({ x: this.player.x, y: this.player.y, r: 10, maxR: 100, kind: 'scan', alpha: 1 });
    let scannedAny = false;

    for (const animal of this.wildlife) {
      if (animal.scanned) continue;
      const dist = Math.hypot(animal.x - this.player.x, animal.y - this.player.y);
      if (dist <= animal.species.scanRadius) {
        animal.scanned = true;
        scannedAny = true;
        this.trackedCount += 1;
        const stealthBonus = this.player.stealth || this.player.inGrass ? 50 : 0;
        const gained = animal.species.points + stealthBonus;
        this.score += gained;

        const isNew = this.save.discoverSpecies(animal.species.id);
        this.audio.playScanSuccess();
        this.ui.showToast(
          `${isNew ? 'New Species! ' : ''}${animal.species.name} (+${gained})`
        );
        break;
      }
    }

    if (!scannedAny) {
      this.ui.showToast('Move closer to wildlife to scan', true);
    }
  }

  _finishLevel(victory) {
    this.state = 'result';
    let timeBonus = 0;
    if (victory) {
      timeBonus = Math.round(this.timeLeft * 3);
      this.score += timeBonus;
      this.save.recordScore(this.level.id, this.score);
      if (this.levelIndex + 1 < LEVELS.length) {
        this.save.unlockLevel(this.levelIndex + 1);
      }
      this.audio.playVictory();
    } else {
      this.audio.playGameOver();
    }

    this.ui.showResult({
      victory,
      levelName: this.level.name,
      score: this.score,
      tracked: this.trackedCount,
      targetCount: this.level.targetCount,
      timeBonus,
      hasNextLevel: this.levelIndex + 1 < LEVELS.length,
    });
  }

  _syncHud() {
    this.ui.updateHud({
      biomeName: this.level.name,
      tracked: this.trackedCount,
      targetCount: this.level.targetCount,
      score: this.score,
      timeLeft: this.timeLeft,
      stamina: this.player ? this.player.stamina : 100,
      health: this.player ? this.player.health : 100,
    });
  }

  render() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const palette = this.themes.getBiomePalette(this.level.biome);
    const themeConfig = this.themes.getModeConfig();

    // Ground
    ctx.fillStyle = palette.ground;
    ctx.fillRect(0, 0, w, h);

    // Subtle ground grid tiles
    ctx.strokeStyle = palette.groundAccent;
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Tall grass patches
    for (const g of this.level.grassPatches) {
      ctx.fillStyle = palette.tallGrass;
      ctx.beginPath();
      ctx.roundRect(g.x, g.y, g.w, g.h, 14);
      ctx.fill();
    }

    // Tracks
    for (const t of this.tracks) {
      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.rotate(t.angle);
      ctx.globalAlpha = Math.max(0.12, t.life / t.maxLife) * 0.8;
      ctx.fillStyle = palette.track;
      ctx.beginPath();
      ctx.ellipse(-3, -3, 3.2, 2, 0, 0, Math.PI * 2);
      ctx.ellipse(3, 3, 3.2, 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Hazards
    this.hazardManager?.draw(ctx);

    // Obstacles
    for (const obs of this.level.obstacles) {
      ctx.save();
      ctx.translate(obs.x, obs.y);
      if (obs.type === 'tree') {
        ctx.fillStyle = palette.treeTrunk;
        ctx.beginPath();
        ctx.arc(0, 5, obs.r * 0.35, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = palette.treeCrown;
        ctx.beginPath();
        ctx.arc(0, -2, obs.r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = palette.rock;
        ctx.beginPath();
        ctx.arc(0, 0, obs.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Wildlife
    for (const animal of this.wildlife) {
      animal.draw(ctx);
    }

    // Player
    this.player?.draw(ctx, themeConfig);

    // Scan / Ping pulses
    for (const p of this.pulses) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.strokeStyle = p.kind === 'ping' ? themeConfig.pingColor : themeConfig.scanColor;
      ctx.lineWidth = p.kind === 'ping' ? 2.5 : 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Theme tint overlay
    if (themeConfig.overlay) {
      ctx.fillStyle = themeConfig.overlay;
      ctx.fillRect(0, 0, w, h);
    }
  }
}
