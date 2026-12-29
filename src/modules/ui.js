import { LEVELS, DESTINATION_META } from './levels.js';
import { SPECIES_CATALOG, drawFootprint } from './entities.js';

export class UIManager {
  constructor({ save, themes, audio }) {
    this.save = save;
    this.themes = themes;
    this.audio = audio;
    this.engine = null;
    this.selectedLevelIndex = 0;

    this.els = {
      biomeLabel: document.getElementById('biome-label'),
      tracked: document.getElementById('hud-tracked'),
      trail: document.getElementById('hud-trail'),
      score: document.getElementById('hud-score'),
      time: document.getElementById('hud-time'),
      stamina: document.getElementById('hud-stamina'),
      health: document.getElementById('hud-health'),
      toastContainer: document.getElementById('toast-container'),
      homeOverlay: document.getElementById('overlay-home'),
      pauseOverlay: document.getElementById('overlay-pause'),
      levelCompleteOverlay: document.getElementById('overlay-level-complete'),
      winOverlay: document.getElementById('overlay-win'),
      loseOverlay: document.getElementById('overlay-lose'),
      journalOverlay: document.getElementById('overlay-journal'),
      levelCards: document.getElementById('level-cards'),
      journalList: document.getElementById('journal-list'),
      lcTitle: document.getElementById('lc-title'),
      lcSummary: document.getElementById('lc-summary'),
      lcStats: document.getElementById('lc-stats'),
      winSummary: document.getElementById('win-summary'),
      winStats: document.getElementById('win-stats'),
      loseTitle: document.getElementById('lose-title'),
      loseSummary: document.getElementById('lose-summary'),
      loseStats: document.getElementById('lose-stats'),
      sideBiomeTitle: document.getElementById('side-biome-title'),
      sideBiomeDesc: document.getElementById('side-biome-desc'),
      sideAnimalCards: document.getElementById('side-animal-cards'),
      sideDestinations: document.getElementById('side-destinations'),
      workspaceGrid: document.getElementById('workspace-grid'),
      btnGuide: document.getElementById('btn-guide'),
      btnTheme: document.getElementById('btn-theme'),
      btnMute: document.getElementById('btn-mute'),
    };

    this.guideOpen = true;
    this._bindButtons();
    this._syncTopButtons();
    this._renderAnimalGuideCards();
  }

  bindEngine(engine) {
    this.engine = engine;
  }

  _bindButtons() {
    // Home
    document.getElementById('btn-start').addEventListener('click', () => {
      this.engine?.startLevel(this.selectedLevelIndex);
    });

    document.getElementById('btn-reset-save').addEventListener('click', () => {
      this.save.reset();
      this.selectedLevelIndex = 0;
      this.refreshMenu();
      this.showToast('Progress reset');
    });

    // Top bar & Pause
    document.getElementById('btn-pause').addEventListener('click', () => {
      this.engine?.togglePause();
    });

    document.getElementById('btn-resume').addEventListener('click', () => {
      this.engine?.resumeGame();
    });

    document.getElementById('btn-restart-level').addEventListener('click', () => {
      this.engine?.restartCurrentLevel();
    });

    document.getElementById('btn-pause-home').addEventListener('click', () => {
      this.engine?.goHome();
    });

    // Level Complete
    document.getElementById('btn-next-level').addEventListener('click', () => {
      this.engine?.startNextLevel();
    });

    document.getElementById('btn-lc-replay').addEventListener('click', () => {
      this.engine?.restartCurrentLevel();
    });

    document.getElementById('btn-lc-home').addEventListener('click', () => {
      this.engine?.goHome();
    });

    // Win
    document.getElementById('btn-win-play-again').addEventListener('click', () => {
      this.engine?.startLevel(0);
    });

    document.getElementById('btn-win-replay').addEventListener('click', () => {
      this.engine?.restartCurrentLevel();
    });

    document.getElementById('btn-win-home').addEventListener('click', () => {
      this.engine?.goHome();
    });

    // Lose
    document.getElementById('btn-lose-retry').addEventListener('click', () => {
      this.engine?.restartCurrentLevel();
    });

    document.getElementById('btn-lose-home').addEventListener('click', () => {
      this.engine?.goHome();
    });

    // Journal
    document.getElementById('btn-journal').addEventListener('click', () => {
      this.toggleJournal();
    });

    document.getElementById('btn-close-journal').addEventListener('click', () => {
      this.closeJournal();
    });

    // Guide Side Panel
    this.els.btnGuide.addEventListener('click', () => {
      this.toggleGuide();
    });

    document.getElementById('btn-close-guide').addEventListener('click', () => {
      this.toggleGuide(false);
    });

    // Settings
    this.els.btnMute.addEventListener('click', () => {
      this.toggleMute();
    });

    this.els.btnTheme.addEventListener('click', () => {
      const mode = this.themes.cycleMode();
      this.save.updateSettings({ themeMode: mode });
      this._syncTopButtons();
      this.showToast(`Theme: ${this.themes.getModeConfig().label}`);
    });
  }

  _syncTopButtons() {
    this.els.btnMute.textContent = `Sound: ${this.audio.isMuted() ? 'Off' : 'On'}`;
    this.els.btnTheme.textContent = `Theme: ${this.themes.getModeConfig().label}`;
    if (this.els.btnGuide) {
      this.els.btnGuide.textContent = this.guideOpen ? 'Guide: Open' : 'Guide (G)';
    }
  }

  toggleGuide(forceState = null) {
    this.guideOpen = forceState !== null ? Boolean(forceState) : !this.guideOpen;
    if (this.els.workspaceGrid) {
      this.els.workspaceGrid.classList.toggle('guide-closed', !this.guideOpen);
    }
    this._syncTopButtons();
    this.engine?.resizeCanvas();
  }

  _renderAnimalGuideCards() {
    if (!this.els.sideAnimalCards) return;
    this.els.sideAnimalCards.innerHTML = '';

    const featuredOrder = ['fox', 'deer', 'bear', 'owl', 'gazelle', 'hawk', 'heron', 'wolf'];
    featuredOrder.forEach((key) => {
      const spec = SPECIES_CATALOG[key];
      if (!spec) return;

      const card = document.createElement('article');
      card.className = 'animal-card';

      const canvas = document.createElement('canvas');
      canvas.width = 48;
      canvas.height = 48;
      canvas.className = 'print-badge';
      canvas.setAttribute('aria-label', `${spec.name} footprint`);
      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.translate(24, 24);
      ctx.scale(2.1, 2.1);
      ctx.translate(-24, -24);
      drawFootprint(
        ctx,
        { x: 24, y: 24, angle: -Math.PI / 2, printType: spec.printType },
        { track: '#e8dec2' }
      );
      ctx.restore();

      const body = document.createElement('div');
      body.className = 'animal-card-body';
      body.innerHTML = `
        <h5>${spec.name}</h5>
        <p>${spec.printDescription}</p>
        <p class="animal-fact">Fact: ${spec.fact}</p>
      `;

      card.appendChild(canvas);
      card.appendChild(body);
      this.els.sideAnimalCards.appendChild(card);
    });
  }

  toggleMute() {
    const nextMuted = !this.audio.isMuted();
    this.audio.setMuted(nextMuted);
    this.save.updateSettings({ muted: nextMuted });
    this._syncTopButtons();
  }

  refreshMenu() {
    const unlocked = this.save.getUnlockedLevel();
    if (this.selectedLevelIndex > unlocked) {
      this.selectedLevelIndex = unlocked;
    }

    this.els.levelCards.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const isLocked = idx > unlocked;
      const best = this.save.getBestScore(lvl.id);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `level-card${idx === this.selectedLevelIndex ? ' selected' : ''}${isLocked ? ' locked' : ''}`;
      card.disabled = isLocked;
      card.innerHTML = `
        <span class="lvl-title">${idx + 1}. ${lvl.name}</span>
        <span class="lvl-meta">${lvl.subtitle} • ${lvl.targetCount} targets</span>
        <span class="lvl-meta">${isLocked ? 'Locked' : `Best: ${best}`}</span>
      `;
      if (!isLocked) {
        card.addEventListener('click', () => {
          this.selectedLevelIndex = idx;
          this.refreshMenu();
        });
      }
      this.els.levelCards.appendChild(card);
    });
  }

  updateHud({ biomeName, biomeDesc, destinations, tracked, targetCount, trailDone, trailTotal, score, timeLeft, stamina, health }) {
    this.els.biomeLabel.textContent = biomeName;
    this.els.tracked.textContent = `${tracked} / ${targetCount}`;
    if (this.els.trail) {
      this.els.trail.textContent = `${trailDone ?? 0} / ${trailTotal ?? 0}`;
    }
    this.els.score.textContent = `${score}`;

    if (this.els.sideBiomeTitle && biomeName) {
      this.els.sideBiomeTitle.textContent = biomeName;
    }
    if (this.els.sideBiomeDesc && biomeDesc) {
      this.els.sideBiomeDesc.textContent = biomeDesc;
    }
    if (this.els.sideDestinations && destinations && this.els.sideDestinations.dataset.level !== biomeName) {
      this.els.sideDestinations.dataset.level = biomeName;
      this.els.sideDestinations.innerHTML = '';
      destinations.forEach((d) => {
        const meta = DESTINATION_META[d.type] || { color: '#52c47a' };
        const li = document.createElement('li');
        li.className = 'dest-item';
        li.innerHTML = `<span class="dest-swatch" style="background:${meta.color}"></span><span>${d.label}</span>`;
        this.els.sideDestinations.appendChild(li);
      });
    }

    const mins = Math.floor(Math.max(0, timeLeft) / 60);
    const secs = Math.floor(Math.max(0, timeLeft) % 60);
    this.els.time.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    this.els.stamina.style.width = `${Math.max(0, Math.min(100, stamina))}%`;
    this.els.health.style.width = `${Math.max(0, Math.min(100, health))}%`;
  }

  showStateOverlay(state) {
    this.els.homeOverlay.classList.toggle('visible', state === 'home');
    this.els.pauseOverlay.classList.toggle('visible', state === 'paused');
    this.els.levelCompleteOverlay.classList.toggle('visible', state === 'levelComplete');
    this.els.winOverlay.classList.toggle('visible', state === 'win');
    this.els.loseOverlay.classList.toggle('visible', state === 'lose');
    if (state !== 'journal') {
      this.els.journalOverlay.classList.remove('visible');
    }
  }

  _statsHtml({ tracked, targetCount, timeBonus, score }) {
    return `
      <div class="result-stat"><span>Tracked</span><strong>${tracked} / ${targetCount}</strong></div>
      <div class="result-stat"><span>Time Bonus</span><strong>+${timeBonus}</strong></div>
      <div class="result-stat"><span>Total Score</span><strong>${score}</strong></div>
    `;
  }

  showLevelComplete({ levelName, score, tracked, targetCount, timeBonus }) {
    this.els.lcTitle.textContent = `${levelName} Surveyed!`;
    this.els.lcStats.innerHTML = this._statsHtml({ tracked, targetCount, timeBonus, score });
    this.showStateOverlay('levelComplete');
  }

  showWin({ levelName, score, tracked, targetCount, timeBonus }) {
    this.els.winSummary.textContent = `You completed ${levelName} and surveyed every biome!`;
    this.els.winStats.innerHTML = this._statsHtml({ tracked, targetCount, timeBonus, score });
    this.showStateOverlay('win');
  }

  showLose({ reason, score, tracked, targetCount }) {
    this.els.loseTitle.textContent = reason === 'time' ? 'Time Expired' : 'Trail Lost';
    this.els.loseSummary.textContent =
      reason === 'time'
        ? 'Nightfall arrived before the wildlife survey was finished.'
        : 'You took too much damage from hazards along the trail.';
    this.els.loseStats.innerHTML = this._statsHtml({ tracked, targetCount, timeBonus: 0, score });
    this.showStateOverlay('lose');
  }

  toggleJournal() {
    const isOpen = this.els.journalOverlay.classList.contains('visible');
    if (isOpen) {
      this.closeJournal();
    } else {
      this.renderJournal();
      this.els.journalOverlay.classList.add('visible');
      this.engine?.setJournalPause(true);
    }
  }

  closeJournal() {
    this.els.journalOverlay.classList.remove('visible');
    this.engine?.setJournalPause(false);
  }

  renderJournal() {
    const discovered = this.save.getDiscoveredSpecies();
    this.els.journalList.innerHTML = '';

    Object.values(SPECIES_CATALOG).forEach((spec) => {
      const count = discovered[spec.id] || 0;
      const card = document.createElement('div');
      card.className = `journal-card${count === 0 ? ' undiscovered' : ''}`;
      card.innerHTML = `
        <h4>
          <span>${count > 0 ? spec.name : 'Unknown Species'}</span>
          <span>${count > 0 ? `×${count}` : 'Locked'}</span>
        </h4>
        <p>${count > 0 ? spec.notes : 'Scan this creature in the wild to unlock its field entry.'}</p>
      `;
      this.els.journalList.appendChild(card);
    });
  }

  showToast(message, isWarn = false) {
    const el = document.createElement('div');
    el.className = `toast${isWarn ? ' warn' : ''}`;
    el.textContent = message;
    this.els.toastContainer.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 2400);
  }
}
