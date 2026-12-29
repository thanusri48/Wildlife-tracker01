import { LEVELS } from './levels.js';
import { Player, WildlifeEntity, SPECIES_CATALOG, drawFootprint } from './entities.js';
import { HazardManager } from './hazards.js';

const LOGICAL_WIDTH = 960;
const LOGICAL_HEIGHT = 580;
const FIXED_DT = 1 / 60;
const MAX_FRAME_DT = 0.25;

export class GameEngine {
  constructor({ canvas, input, ui, themes, audio, save }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = input;
    this.ui = ui;
    this.themes = themes;
    this.audio = audio;
    this.save = save;

    this.logicalWidth = LOGICAL_WIDTH;
    this.logicalHeight = LOGICAL_HEIGHT;
    this.dpr = 1;
    this.input.setLogicalSize(this.logicalWidth, this.logicalHeight);

    // States: 'home' | 'playing' | 'paused' | 'levelComplete' | 'win' | 'lose'
    this.state = 'home';
    this.pausedByJournal = false;
    this.levelIndex = 0;
    this.level = LEVELS[0];
    this.player = null;
    this.wildlife = [];
    this.tracks = [];
    this.trailPrints = [];
    this.decoyPrints = [];
    this.decoyWarnCooldown = 0;
    this.snowflakes = [];
    this.trailElapsed = 0;
    this.fadeWarningShown = false;
    this.fadeStartedShown = false;
    this.trailIndex = 0;
    this.totalTrails = 3;
    this.currentTrailSpec = null;
    this.nextPrintIndex = 0;
    this.earlyPrintCooldown = 0;
    this.trailHintTimer = 0;
    this.pulseTime = 0;
    this.pulses = [];
    this.dustPuffs = [];
    this.dustSpawnTimer = 0;
    this.hazardManager = null;

    this.score = 0;
    this.trackedCount = 0;
    this.timeLeft = 0;
    this.hasMovedInLevel = false;
    this.lastFrameAt = 0;
    this.accumulator = 0;

    this._bindLifecycle();
    this._bindResize();
    this.ui.showStateOverlay(this.state);
    this._syncHud();
  }

  _bindLifecycle() {
    this.input.onPauseToggle = () => {
      if (this.state === 'playing' || this.state === 'paused') {
        this.togglePause();
      }
    };
    this.input.onJournalToggle = () => {
      this.ui.toggleJournal();
    };
    this.input.onGuideToggle = () => {
      this.ui.toggleGuide();
    };
    this.input.onMuteToggle = () => {
      this.ui.toggleMute();
    };

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (this.state === 'playing') {
          this.pauseGame('Paused (tab hidden)');
        }
      } else {
        this.lastFrameAt = performance.now();
        this.accumulator = 0;
      }
    });
  }

  _bindResize() {
    const stageWrap = this.canvas.parentElement;
    const resize = () => this.resizeCanvas();

    window.addEventListener('resize', resize);
    if (stageWrap && typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(resize);
      this.resizeObserver.observe(stageWrap);
    }
    this.resizeCanvas();
  }

  resizeCanvas() {
    const stageWrap = this.canvas.parentElement;
    if (!stageWrap) return;

    const availW = Math.max(1, stageWrap.clientWidth);
    const availH = Math.max(1, stageWrap.clientHeight);
    const scale = Math.min(availW / this.logicalWidth, availH / this.logicalHeight);

    const displayW = Math.max(1, Math.floor(this.logicalWidth * scale));
    const displayH = Math.max(1, Math.floor(this.logicalHeight * scale));

    this.canvas.style.width = `${displayW}px`;
    this.canvas.style.height = `${displayH}px`;

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    const bufferW = Math.round(this.logicalWidth * this.dpr);
    const bufferH = Math.round(this.logicalHeight * this.dpr);

    if (this.canvas.width !== bufferW || this.canvas.height !== bufferH) {
      this.canvas.width = bufferW;
      this.canvas.height = bufferH;
    }
  }

  startLoop() {
    this.lastFrameAt = performance.now();
    this.accumulator = 0;

    const tick = (now) => {
      const rawDt = Math.max(0, (now - this.lastFrameAt) / 1000);
      this.lastFrameAt = now;

      if (!document.hidden && this.state === 'playing') {
        const frameDt = Math.min(MAX_FRAME_DT, rawDt);
        this.accumulator += frameDt;

        while (this.accumulator >= FIXED_DT) {
          this.update(FIXED_DT);
          this.accumulator -= FIXED_DT;
          if (this.state !== 'playing') {
            this.accumulator = 0;
            break;
          }
        }
      } else {
        this.accumulator = 0;
        this.input.clearFrame();
      }

      this.render();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  startLevel(index) {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    this.level = LEVELS[this.levelIndex];
    this.player = new Player(this.level.playerSpawn.x, this.level.playerSpawn.y);

    const diff = this.save.getSettings().difficulty || 'normal';
    const timeMult = diff === 'easy' ? 1.3 : diff === 'hard' ? 0.75 : 1.0;
    const hazardSpeedMult = diff === 'easy' ? 0.75 : diff === 'hard' ? 1.35 : 1.0;

    this.hazardManager = new HazardManager(this.level.hazards, hazardSpeedMult);
    this.tracks = [];
    this.pulses = [];
    this.dustPuffs = [];
    this.dustSpawnTimer = 0;
    this.score = 0;
    this.trackedCount = 0;
    this.timeLeft = Math.round(this.level.timeLimit * timeMult);
    this.hasMovedInLevel = false;
    this.pausedByJournal = false;
    this.accumulator = 0;
    this.lastFrameAt = performance.now();
    this.input.pointerTarget = null;
    this.input.clearFrame();

    this.wildlife = this._spawnWildlife(this.level);
    this.trailIndex = 0;
    this.totalTrails = (this.level.trails || []).length || Math.min(3, (this.level.destinations || []).length || 1);
    this.trailPrints = this._buildSequentialTrail(this.level, this.trailIndex);
    this.decoyPrints = this._buildDecoyTrail(this.level);
    this.decoyWarnCooldown = 0;
    this.snowflakes = this.level.fadingSnow ? this._createSnowflakes(75) : [];
    this.trailElapsed = 0;
    this.fadeWarningShown = false;
    this.fadeStartedShown = false;
    this.nextPrintIndex = 0;
    this.earlyPrintCooldown = 0;
    this.trailHintTimer = 0;
    this.state = 'playing';
    this.ui.showStateOverlay('playing');
    if (this.level.fadingSnow) {
      this.fadeWarningShown = true;
      this.ui.showToast(`Snowfall starting! Older prints will fade in ${this.level.fadeDelay || 8}s.`, true);
    } else {
      this.ui.showToast(`${this.level.name}: Scan ${this.level.targetCount} wildlife!`);
    }
    this._syncHud();
  }

  restartCurrentLevel() {
    this.startLevel(this.levelIndex);
  }

  startNextLevel() {
    if (this.levelIndex + 1 < LEVELS.length) {
      this.startLevel(this.levelIndex + 1);
    } else {
      this.goHome();
    }
  }

  goHome() {
    this.state = 'home';
    this.pausedByJournal = false;
    this.accumulator = 0;
    this.ui.refreshMenu();
    this.ui.showStateOverlay('home');
    this._syncHud();
  }

  pauseGame(toastMessage = null) {
    if (this.state !== 'playing') return;
    this.state = 'paused';
    this.accumulator = 0;
    this.ui.showStateOverlay('paused');
    this._syncHud();
    if (toastMessage) {
      this.ui.showToast(toastMessage);
    }
  }

  resumeGame() {
    if (this.state !== 'paused') return;
    this.pausedByJournal = false;
    this.lastFrameAt = performance.now();
    this.accumulator = 0;
    this.state = 'playing';
    this.ui.showStateOverlay('playing');
    this._syncHud();
  }

  togglePause() {
    if (this.state === 'playing') {
      this.pauseGame();
    } else if (this.state === 'paused') {
      this.resumeGame();
    }
  }

  setModalPause(isOpen) {
    if (isOpen && this.state === 'playing') {
      this.pausedByJournal = true;
      this.state = 'paused';
      this.accumulator = 0;
      this._syncHud();
    } else if (!isOpen && this.pausedByJournal && this.state === 'paused') {
      this.pausedByJournal = false;
      this.lastFrameAt = performance.now();
      this.accumulator = 0;
      this.state = 'playing';
      this._syncHud();
    }
  }

  setJournalPause(isOpen) {
    this.setModalPause(isOpen);
  }

  _spawnWildlife(level) {
    const spawns = [];
    const total = level.targetCount + 1;
    const bounds = { width: this.logicalWidth, height: this.logicalHeight };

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

    const bounds = { width: this.logicalWidth, height: this.logicalHeight };
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.pulseTime += dt;
    this.trailElapsed += dt;
    this.decoyWarnCooldown = Math.max(0, this.decoyWarnCooldown - dt);
    this.earlyPrintCooldown = Math.max(0, this.earlyPrintCooldown - dt);
    this.trailHintTimer = Math.max(0, this.trailHintTimer - dt);

    if (this.level.fadingSnow) {
      this._updateSnowAndFadingPrints(dt);
    }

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
      {
        sprint: this.input.isSprintHeld(),
        stealth: this.input.isStealthHeld(),
      },
      bounds,
      this.level.obstacles
    );
    if (moving) {
      this.hasMovedInLevel = true;
      this.audio.playStep(this.player.stealth || this.player.inGrass);
      if (this.player.sprinting) {
        this.dustSpawnTimer -= dt;
        if (this.dustSpawnTimer <= 0) {
          this.dustSpawnTimer = 0.08;
          this.dustPuffs.push({
            x: this.player.x - Math.cos(this.player.facing) * 10 + (Math.random() - 0.5) * 6,
            y: this.player.y - Math.sin(this.player.facing) * 10 + (Math.random() - 0.5) * 6,
            r: 3 + Math.random() * 2.5,
            life: 0.42,
            maxLife: 0.42,
          });
        }
      }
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
      } else if (ev.type === 'bite') {
        this.audio.playHazard();
        this.ui.showToast(ev.label, true);
      } else if (ev.type === 'mud') {
        this.audio.playAlert();
        this.ui.showToast(ev.label, true);
      }
    }

    // Sequential tracking check
    this._updateSequentialTrail();

    // Fade tracks & pulses
    for (let i = this.tracks.length - 1; i >= 0; i--) {
      this.tracks[i].life -= dt;
      if (this.tracks[i].life <= 0) this.tracks.splice(i, 1);
    }

    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const p = this.pulses[i];
      p.r += dt * (p.kind === 'ping' ? 320 : p.kind === 'printGlow' ? 95 : 220);
      p.alpha = Math.max(0, 1 - p.r / p.maxR);
      if (p.r >= p.maxR) this.pulses.splice(i, 1);
    }

    for (let i = this.dustPuffs.length - 1; i >= 0; i--) {
      const d = this.dustPuffs[i];
      d.life -= dt;
      d.r += dt * 10;
      if (d.life <= 0) this.dustPuffs.splice(i, 1);
    }

    this._syncHud();

    // Win / Loss checks
    if (this.player.health <= 0) {
      this._handleLose('health');
    } else if (this.player.hearts <= 0) {
      this._handleLose('hearts');
    } else if (this.timeLeft <= 0) {
      this._handleLose('time');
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

  _handleVictory() {
    const timeBonus = Math.round(this.timeLeft * 3);
    this.score += timeBonus;
    this.save.recordScore(this.level.id, this.score);
    this.audio.playVictory();

    const hasNextLevel = this.levelIndex + 1 < LEVELS.length;
    if (hasNextLevel) {
      this.save.unlockLevel(this.levelIndex + 1);
      this.state = 'levelComplete';
      this.ui.showLevelComplete({
        levelName: this.level.name,
        score: this.score,
        tracked: this.trackedCount,
        targetCount: this.level.targetCount,
        timeBonus,
      });
    } else {
      this.state = 'win';
      this.ui.showWin({
        levelName: this.level.name,
        score: this.score,
        timeLeft: this.timeLeft,
        hearts: this.player ? this.player.hearts : 3,
        maxHearts: this.player ? this.player.maxHearts : 3,
      });
    }
  }

  _handleLose(reason) {
    this.state = 'lose';
    this.audio.playGameOver();
    this.ui.showLose({
      reason,
      score: this.score,
      tracked: this.trackedCount,
      targetCount: this.level.targetCount,
    });
  }

  _getObjectiveText() {
    if (this.state === 'home') {
      return 'Choose an expedition (Levels 1–5) and press Start Expedition to begin.';
    }
    if (this.state === 'paused') {
      return 'Expedition paused. Resume when ready to continue tracking.';
    }
    if (this.state === 'identifying') {
      return `Trail ${this.trailIndex + 1} of ${this.totalTrails} complete! Identify the animal and its destination.`;
    }
    if (this.state === 'levelComplete') {
      return `${this.level.name} complete! Continue to the next reserve.`;
    }
    if (this.state === 'win') {
      return 'All 5 reserves surveyed! You mastered Wildlife Tracker.';
    }
    if (this.state === 'lose') {
      return 'Expedition ended. Retry the level or return Home.';
    }
    if (this.nextPrintIndex === 0) {
      return `Trail ${this.trailIndex + 1} of ${this.totalTrails}: Walk onto the glowing START print to begin.`;
    }
    return `Trail ${this.trailIndex + 1} of ${this.totalTrails}: Follow print #${this.nextPrintIndex + 1} of ${this.trailPrints.length} in order.`;
  }

  _syncHud() {
    this.ui.updateHud({
      biomeName: this.level.name,
      biomeDesc: this.level.description,
      destinations: this.level.destinations || [],
      levelNumber: this.levelIndex + 1,
      totalLevels: LEVELS.length,
      trailNumber: this.trailIndex + 1,
      totalTrails: this.totalTrails,
      trailDone: this.nextPrintIndex,
      trailTotal: this.trailPrints.length,
      hearts: this.player ? this.player.hearts : 3,
      maxHearts: this.player ? this.player.maxHearts : 3,
      score: this.score,
      timeLeft: this.timeLeft,
      objectiveText: this._getObjectiveText(),
      stamina: this.player ? this.player.stamina : 100,
      health: this.player ? this.player.health : 100,
    });
    this.ui.setTutorialHint(this._getTutorialHint());
  }

  _getTutorialHint() {
    if (!this.level?.isTutorial) return '';
    if (this.state === 'identifying') {
      return 'Hint: Open the Field Guide (G or Guide button) to match the split-hoof print and destination.';
    }
    if (this.state !== 'playing') return '';
    if (!this.hasMovedInLevel) {
      return 'Hint 1/3 — Move: Use WASD or Arrow keys to walk (hold Shift to sprint).';
    }
    if (this.nextPrintIndex === 0) {
      return 'Hint 2/3 — Follow Prints: Step onto the glowing START print, then follow each print in order.';
    }
    return 'Hint 3/3 — Field Guide: Keep following the prints, and press G or click Guide anytime to check print clues.';
  }

  render() {
    const ctx = this.ctx;
    const w = this.logicalWidth;
    const h = this.logicalHeight;
    const palette = this.themes.getBiomePalette(this.level.biome);
    const themeConfig = this.themes.getModeConfig();

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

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

    // Ground terrain patches
    this._drawGroundPatches(ctx, palette);

    // Tall grass patches
    for (const g of this.level.grassPatches) {
      ctx.fillStyle = palette.tallGrass;
      ctx.beginPath();
      ctx.roundRect(g.x, g.y, g.w, g.h, 14);
      ctx.fill();
    }

    // Start point & 4 labelled destinations
    this._drawStartPoint(ctx, this.level.playerSpawn);
    this._drawDestinations(ctx, this.level.destinations || []);

    // Sequential trail & dynamic tracks
    this._drawDecoyTrail(ctx, palette);
    this._drawSequentialTrail(ctx, palette);
    for (const t of this.tracks) {
      drawFootprint(ctx, t, palette);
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
      } else if (obs.type === 'bush') {
        ctx.fillStyle = palette.treeCrown;
        ctx.beginPath();
        ctx.arc(-obs.r * 0.32, 2, obs.r * 0.72, 0, Math.PI * 2);
        ctx.arc(obs.r * 0.32, 2, obs.r * 0.72, 0, Math.PI * 2);
        ctx.arc(0, -obs.r * 0.28, obs.r * 0.78, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = palette.bushHighlight || palette.tallGrass;
        ctx.beginPath();
        ctx.arc(0, -2, obs.r * 0.45, 0, Math.PI * 2);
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

    // Sprint dust puffs
    for (const d of this.dustPuffs) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, d.life / d.maxLife) * 0.48;
      ctx.fillStyle = '#e5dcc5';
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Player
    this.player?.draw(ctx, themeConfig);

    // Scan / Ping / Print-found glow pulses
    for (const p of this.pulses) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      if (p.kind === 'printGlow') {
        const grad = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.r);
        grad.addColorStop(0, 'rgba(110, 242, 158, 0.55)');
        grad.addColorStop(1, 'rgba(110, 242, 158, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = p.kind === 'ping' ? themeConfig.pingColor : themeConfig.scanColor;
        ctx.lineWidth = p.kind === 'ping' ? 2.5 : 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Theme tint overlay
    if (themeConfig.overlay) {
      ctx.fillStyle = themeConfig.overlay;
      ctx.fillRect(0, 0, w, h);
    }

    if (this.snowflakes.length > 0) {
      this._drawSnow(ctx);
    }

    if (this.level.nightTorch && this.player) {
      this._drawNightTorch(ctx, w, h);
    }

    ctx.restore();
  }

  _drawGroundPatches(ctx, palette) {
    const patches = this.level.groundPatches || [];
    for (const p of patches) {
      ctx.save();
      ctx.translate(p.x, p.y);
      if (p.kind === 'moss') {
        ctx.fillStyle = 'rgba(58, 120, 74, 0.28)';
      } else if (p.kind === 'sand') {
        ctx.fillStyle = 'rgba(214, 182, 114, 0.26)';
      } else {
        ctx.fillStyle = 'rgba(110, 82, 54, 0.26)';
      }
      ctx.beginPath();
      ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = palette.groundAccent;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawStartPoint(ctx, spawn) {
    ctx.save();
    ctx.translate(spawn.x, spawn.y);

    // Trailhead clearing ring
    ctx.fillStyle = 'rgba(244, 185, 66, 0.16)';
    ctx.beginPath();
    ctx.arc(0, 0, spawn.r || 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#f4b942';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Compass diamond marker
    ctx.fillStyle = '#f4b942';
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(7, 0);
    ctx.lineTo(0, 10);
    ctx.lineTo(-7, 0);
    ctx.closePath();
    ctx.fill();

    this._drawMapLabel(ctx, 'START', 0, (spawn.r || 28) + 14, '#f4b942');
    ctx.restore();
  }

  _drawDestinations(ctx, destinations) {
    for (const d of destinations) {
      ctx.save();
      ctx.translate(d.x, d.y);

      if (d.type === 'water_hole') {
        // Sandy bank
        ctx.fillStyle = '#9e8b66';
        ctx.beginPath();
        ctx.ellipse(0, 0, d.r, d.r * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
        // Water body
        ctx.fillStyle = '#2c7da0';
        ctx.beginPath();
        ctx.ellipse(0, 0, d.r * 0.82, d.r * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();
        // Shimmer ripple
        ctx.strokeStyle = 'rgba(190, 238, 255, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(-6, -3, d.r * 0.35, d.r * 0.18, 0, 0, Math.PI * 2);
        ctx.stroke();
        // Lily pad
        ctx.fillStyle = '#52b788';
        ctx.beginPath();
        ctx.arc(12, 6, 5.5, 0.3, Math.PI * 1.9);
        ctx.lineTo(12, 6);
        ctx.fill();
      } else if (d.type === 'den') {
        // Rocky earth mound
        ctx.fillStyle = '#6d5848';
        ctx.beginPath();
        ctx.ellipse(0, 4, d.r * 0.92, d.r * 0.68, 0, 0, Math.PI * 2);
        ctx.fill();
        // Upper ridge
        ctx.fillStyle = '#826b58';
        ctx.beginPath();
        ctx.arc(0, -4, d.r * 0.68, Math.PI, 0);
        ctx.fill();
        // Dark cave entrance
        ctx.fillStyle = '#1d1612';
        ctx.beginPath();
        ctx.ellipse(0, 6, d.r * 0.44, d.r * 0.34, 0, Math.PI, 0);
        ctx.lineTo(d.r * 0.44, 14);
        ctx.lineTo(-d.r * 0.44, 14);
        ctx.closePath();
        ctx.fill();
        // Stones
        ctx.fillStyle = '#9aa5a0';
        ctx.beginPath();
        ctx.arc(-18, 12, 5, 0, Math.PI * 2);
        ctx.arc(19, 10, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.type === 'feeding_ground') {
        // Forage clearing
        ctx.fillStyle = 'rgba(123, 201, 111, 0.28)';
        ctx.beginPath();
        ctx.ellipse(0, 0, d.r, d.r * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(146, 224, 134, 0.65)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        // Scattered berries / acorns
        const spots = [
          [-14, -6, '#e76f51'],
          [10, -9, '#f4a261'],
          [-6, 9, '#e9c46a'],
          [16, 7, '#e76f51'],
          [0, -1, '#a7c957'],
        ];
        for (const [sx, sy, col] of spots) {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (d.type === 'nest') {
        // Woven twig ring
        ctx.fillStyle = '#7f5539';
        ctx.beginPath();
        ctx.arc(0, 0, d.r * 0.74, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#b08968';
        ctx.lineWidth = 3;
        ctx.stroke();
        // Inner moss cup
        ctx.fillStyle = '#4a3222';
        ctx.beginPath();
        ctx.arc(0, 0, d.r * 0.46, 0, Math.PI * 2);
        ctx.fill();
        // Speckled eggs
        ctx.fillStyle = '#f2e8cf';
        ctx.beginPath();
        ctx.ellipse(-4, -1, 4.2, 5.4, -0.2, 0, Math.PI * 2);
        ctx.ellipse(4.5, 2, 4.2, 5.4, 0.25, 0, Math.PI * 2);
        ctx.fill();
      }

      this._drawMapLabel(ctx, d.label, 0, d.r * 0.78 + 14, '#eef5ee');
      ctx.restore();
    }
  }

  _drawMapLabel(ctx, text, x, y, color) {
    const palette = this.themes.getBiomePalette();
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const padX = 7;
    const textW = ctx.measureText(text).width;
    ctx.fillStyle = palette.labelBg || 'rgba(10, 18, 14, 0.86)';
    ctx.beginPath();
    ctx.roundRect(x - textW / 2 - padX, y - 9, textW + padX * 2, 18, 9);
    ctx.fill();
    ctx.fillStyle = color || palette.labelText || '#eef5ee';
    ctx.fillText(text, x, y);
  }

  _buildSequentialTrail(level, trailIdx = 0) {
    const trailData = level.trails?.[trailIdx];
    const destinations = level.destinations || [{ type: 'water_hole', label: 'Water Hole', x: 460, y: 200 }];

    if (trailData && Array.isArray(trailData.prints) && trailData.prints.length > 0) {
      const dest = destinations.find((d) => d.type === trailData.destination) || destinations[0];
      const speciesId = trailData.animal || 'fox';
      const printType = SPECIES_CATALOG[speciesId]?.printType || 'fox';
      this.currentTrailSpec = {
        speciesId,
        destinationType: dest.type,
        destinationLabel: dest.label,
      };

      return trailData.prints.map((pt, idx) => {
        const nextPt = trailData.prints[idx + 1] || dest;
        const prevPt = trailData.prints[idx - 1];
        const angle = nextPt
          ? Math.atan2(nextPt.y - pt.y, nextPt.x - pt.x)
          : prevPt
            ? Math.atan2(pt.y - prevPt.y, pt.x - prevPt.x)
            : 0;
        return {
          index: idx,
          x: pt.x,
          y: pt.y,
          angle,
          printType,
          collected: false,
        };
      });
    }

    const dest = destinations[(trailIdx + this.levelIndex) % destinations.length];
    const startOrigin = trailIdx === 0 || !this.player ? level.playerSpawn : { x: this.player.x, y: this.player.y };

    const dx = dest.x - startOrigin.x;
    const dy = dest.y - startOrigin.y;
    const totalDist = Math.max(1, Math.hypot(dx, dy));
    const ux = dx / totalDist;
    const uy = dy / totalDist;
    const angle = Math.atan2(dy, dx);

    const speciesOrder = ['fox', 'deer', 'bear'];
    const speciesId = speciesOrder[(trailIdx + this.levelIndex) % speciesOrder.length];
    const printType = SPECIES_CATALOG[speciesId].printType;
    this.currentTrailSpec = {
      speciesId,
      destinationType: dest.type,
      destinationLabel: dest.label,
    };

    const count = 6;
    const startOffset = Math.min(64, Math.max(36, totalDist * 0.14));
    const endOffset = Math.max(startOffset + 110, totalDist - 55);
    const step = (endOffset - startOffset) / (count - 1);

    const prints = [];
    for (let i = 0; i < count; i++) {
      const dist = startOffset + step * i;
      const sway = Math.sin(i * 1.1) * 14;
      let px = startOrigin.x + ux * dist - uy * sway;
      let py = startOrigin.y + uy * dist + ux * sway;

      for (const obs of level.obstacles || []) {
        const odx = px - obs.x;
        const ody = py - obs.y;
        const odist = Math.hypot(odx, ody);
        const minDist = obs.r + 20;
        if (odist < minDist && odist > 0.001) {
          px = obs.x + (odx / odist) * minDist;
          py = obs.y + (ody / odist) * minDist;
        }
      }

      prints.push({
        index: i,
        x: Math.max(40, Math.min(this.logicalWidth - 40, px)),
        y: Math.max(40, Math.min(this.logicalHeight - 40, py)),
        angle,
        printType,
        collected: false,
      });
    }
    return prints;
  }

  _updateSequentialTrail() {
    if (!this.trailPrints.length || this.nextPrintIndex >= this.trailPrints.length) return;

    const triggerDist = this.player.r + 15;
    const target = this.trailPrints[this.nextPrintIndex];
    const distToNext = Math.hypot(this.player.x - target.x, this.player.y - target.y);

    if (distToNext <= triggerDist) {
      target.collected = true;
      this.nextPrintIndex += 1;
      this.score += 25;
      this.trailHintTimer = 0;
      this.audio.playPrintFound();
      this.pulses.push({ x: target.x, y: target.y, r: 8, maxR: 46, kind: 'printGlow', alpha: 1 });

      if (this.nextPrintIndex >= this.trailPrints.length) {
        // Pause timer and ask player to identify the animal and destination
        this.state = 'identifying';
        this.accumulator = 0;
        this.ui.showIdentificationPrompt({
          animalIds: ['fox', 'deer', 'bear'],
          destinations: this.level.destinations || [],
        });
        this._syncHud();
      } else {
        this.ui.showToast(`Print ${this.nextPrintIndex} / ${this.trailPrints.length} tracked`);
      }
      return;
    }

    // Walking onto a later print early does nothing and points back to the correct one
    for (let i = this.nextPrintIndex + 1; i < this.trailPrints.length; i++) {
      const later = this.trailPrints[i];
      if (later.collected) continue;
      const distToLater = Math.hypot(this.player.x - later.x, this.player.y - later.y);
      if (distToLater <= triggerDist) {
        this.trailHintTimer = 1.6;
        if (this.earlyPrintCooldown <= 0) {
          this.earlyPrintCooldown = 1.8;
          this.ui.showToast(`Follow print #${this.nextPrintIndex + 1} first!`, true);
        }
        break;
      }
    }

    // Decoy trail clue check
    if (this.decoyPrints.length > 0 && this.decoyWarnCooldown <= 0) {
      for (const dp of this.decoyPrints) {
        if (Math.hypot(this.player.x - dp.x, this.player.y - dp.y) <= triggerDist) {
          this.decoyWarnCooldown = 2.6;
          this.ui.showToast('Decoy bird trail! Check the Field Guide — not a bear or fox print.', true);
          break;
        }
      }
    }
  }

  submitIdentification(animalId, destType) {
    if (this.state !== 'identifying' || !this.currentTrailSpec) return;

    const animalOk = animalId === this.currentTrailSpec.speciesId;
    const destOk = destType === this.currentTrailSpec.destinationType;

    if (animalOk && destOk) {
      this.score += 250;
      this.save.discoverSpecies(animalId);
      this.audio.playCorrect();

      if (this.trailIndex + 1 < this.totalTrails) {
        this.trailIndex += 1;
        this.trailPrints = this._buildSequentialTrail(this.level, this.trailIndex);
        this.nextPrintIndex = 0;
        this.trailElapsed = 0;
        this.fadeStartedShown = false;
        this.lastFrameAt = performance.now();
        this.accumulator = 0;
        this.state = 'playing';
        this.ui.showStateOverlay('playing');
        this.ui.showToast(`Correct! (+250) Trail ${this.trailIndex + 1} of ${this.totalTrails} started.`);
        this._syncHud();
      } else {
        this._handleVictory();
      }
      return;
    }

    // Wrong answer costs 1 heart and explains which clue to check
    this.player.hearts = Math.max(0, this.player.hearts - 1);
    this.audio.playWrongAnswer();
    this._syncHud();

    if (this.player.hearts <= 0) {
      this._handleLose('hearts');
      return;
    }

    const spec = SPECIES_CATALOG[this.currentTrailSpec.speciesId];
    if (!animalOk && destOk) {
      this.ui.setIdentifyFeedback(
        `Wrong animal (-1 ♥). Check the footprint shape: ${spec.printDescription}`
      );
    } else if (animalOk && !destOk) {
      this.ui.setIdentifyFeedback(
        `Animal is right, wrong destination (-1 ♥). Check which destination the prints point toward on the map.`
      );
    } else {
      this.ui.setIdentifyFeedback(
        `Both clues missed (-1 ♥). Check the print shape (${spec.printDescription}) and follow the direction the trail points.`
      );
    }
  }

  _drawSequentialTrail(ctx, palette) {
    if (!this.trailPrints.length) return;

    const pulse = 0.5 + 0.5 * Math.sin(this.pulseTime * 5);

    // Subtle connecting dashed guide between consecutive prints
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    this.trailPrints.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    for (const p of this.trailPrints) {
      // Highlight ring for first print (START) or next expected print
      if (!p.collected && p.index === this.nextPrintIndex) {
        ctx.save();
        ctx.translate(p.x, p.y);
        const isFirst = p.index === 0;
        const ringR = (isFirst ? 20 : 17) + pulse * 4;
        ctx.shadowColor = isFirst ? '#ffd166' : '#6ef29e';
        ctx.shadowBlur = 12 + pulse * 8;
        ctx.strokeStyle = isFirst ? '#ffd166' : '#6ef29e';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;

        this._drawMapLabel(
          ctx,
          isFirst ? 'START' : `#${p.index + 1}`,
          0,
          -ringR - 11,
          isFirst ? '#ffd166' : '#6ef29e'
        );
        ctx.restore();
      }

      drawFootprint(ctx, p, palette);
    }

    // If player stepped on a later print early, point back toward the correct print
    if (this.trailHintTimer > 0 && this.nextPrintIndex < this.trailPrints.length && this.player) {
      const target = this.trailPrints[this.nextPrintIndex];
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(this.player.x, this.player.y);
      ctx.lineTo(target.x, target.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  _buildDecoyTrail(level) {
    const decoy = level.decoyTrail;
    if (!decoy || !Array.isArray(decoy.prints)) return [];
    const printType = SPECIES_CATALOG[decoy.animal]?.printType || 'bird';
    return decoy.prints.map((pt, idx) => {
      const nextPt = decoy.prints[idx + 1];
      const prevPt = decoy.prints[idx - 1];
      const angle = nextPt
        ? Math.atan2(nextPt.y - pt.y, nextPt.x - pt.x)
        : prevPt
          ? Math.atan2(pt.y - prevPt.y, pt.x - prevPt.x)
          : 0;
      return {
        index: idx,
        x: pt.x,
        y: pt.y,
        angle,
        printType,
        collected: false,
      };
    });
  }

  _drawDecoyTrail(ctx, palette) {
    if (!this.decoyPrints.length) return;
    for (const dp of this.decoyPrints) {
      drawFootprint(ctx, dp, palette);
    }
  }

  _createSnowflakes(count) {
    const flakes = [];
    for (let i = 0; i < count; i++) {
      flakes.push({
        x: Math.random() * this.logicalWidth,
        y: Math.random() * this.logicalHeight,
        r: 1.4 + Math.random() * 2.4,
        vy: 26 + Math.random() * 34,
        vx: -12 + Math.random() * 24,
      });
    }
    return flakes;
  }

  _updateSnowAndFadingPrints(dt) {
    for (const f of this.snowflakes) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.y > this.logicalHeight + 4) {
        f.y = -4;
        f.x = Math.random() * this.logicalWidth;
      }
      if (f.x < -4) f.x = this.logicalWidth + 4;
      if (f.x > this.logicalWidth + 4) f.x = -4;
    }

    const fadeDelay = this.level.fadeDelay || 8;
    const minAlpha = this.level.minPrintAlpha ?? 0.28;

    if (this.trailElapsed >= fadeDelay && !this.fadeStartedShown) {
      this.fadeStartedShown = true;
      this.ui.showToast('Snow is covering older prints — follow the trail!', true);
    }

    if (this.trailElapsed >= fadeDelay) {
      const over = this.trailElapsed - fadeDelay;
      const total = Math.max(1, this.trailPrints.length);
      this.trailPrints.forEach((p, idx) => {
        // Older (earlier) prints fade sooner, but never below minAlpha
        const ageFactor = Math.max(0.2, 1 - idx / total);
        const fade = Math.max(minAlpha, 1 - over * 0.055 * ageFactor);
        p.fadeAlpha = fade;
      });
    }
  }

  _drawSnow(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(240, 248, 255, 0.72)';
    for (const f of this.snowflakes) {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawNightTorch(ctx, w, h) {
    const px = this.player.x;
    const py = this.player.y;
    const radius = this.level.torchRadius || 175;

    ctx.save();
    // Darkness veil with a soft warm torch cutout around the ranger
    const grad = ctx.createRadialGradient(px, py, radius * 0.25, px, py, radius);
    grad.addColorStop(0, 'rgba(255, 224, 150, 0.05)');
    grad.addColorStop(0.55, 'rgba(10, 14, 24, 0.35)');
    grad.addColorStop(1, 'rgba(4, 7, 14, 0.80)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle visibility rings on hazards so players can spot & react to them in the dark
    for (const hz of this.hazardManager?.hazards || []) {
      const dist = Math.hypot(hz.x - px, hz.y - py);
      if (dist > radius * 0.85) {
        ctx.save();
        ctx.strokeStyle = hz.type === 'snake' ? 'rgba(255, 95, 95, 0.55)' : 'rgba(210, 170, 120, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(hz.x, hz.y, hz.r + 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.restore();
  }
}
