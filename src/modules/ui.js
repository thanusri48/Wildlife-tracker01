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
      appShell: document.getElementById('app'),
      biomeLabel: document.getElementById('biome-label'),
      level: document.getElementById('hud-level'),
      trail: document.getElementById('hud-trail'),
      hearts: document.getElementById('hud-hearts'),
      score: document.getElementById('hud-score'),
      time: document.getElementById('hud-time'),
      objective: document.getElementById('hud-objective'),
      stamina: document.getElementById('hud-stamina'),
      health: document.getElementById('hud-health'),
      toastContainer: document.getElementById('toast-container'),
      tutorialHint: document.getElementById('tutorial-hint'),
      homeOverlay: document.getElementById('overlay-home'),
      pauseOverlay: document.getElementById('overlay-pause'),
      levelCompleteOverlay: document.getElementById('overlay-level-complete'),
      winOverlay: document.getElementById('overlay-win'),
      loseOverlay: document.getElementById('overlay-lose'),
      identifyOverlay: document.getElementById('overlay-identify'),
      levelsOverlay: document.getElementById('overlay-levels'),
      settingsOverlay: document.getElementById('overlay-settings'),
      highscoresOverlay: document.getElementById('overlay-highscores'),
      helpOverlay: document.getElementById('overlay-help'),
      journalOverlay: document.getElementById('overlay-journal'),
      modalLevelCards: document.getElementById('modal-level-cards'),
      highscoreList: document.getElementById('highscore-list'),
      difficultyPills: document.getElementById('difficulty-pills'),
      homeThemePills: document.getElementById('home-theme-pills'),
      journalList: document.getElementById('journal-list'),
      lcTitle: document.getElementById('lc-title'),
      lcSummary: document.getElementById('lc-summary'),
      lcStats: document.getElementById('lc-stats'),
      winSummary: document.getElementById('win-summary'),
      winStats: document.getElementById('win-stats'),
      loseTitle: document.getElementById('lose-title'),
      loseSummary: document.getElementById('lose-summary'),
      loseStats: document.getElementById('lose-stats'),
      idAnimalOptions: document.getElementById('id-animal-options'),
      idDestOptions: document.getElementById('id-dest-options'),
      idFeedback: document.getElementById('id-feedback'),
      sideBiomeTitle: document.getElementById('side-biome-title'),
      sideBiomeDesc: document.getElementById('side-biome-desc'),
      sideAnimalCards: document.getElementById('side-animal-cards'),
      sideDestinations: document.getElementById('side-destinations'),
      workspaceGrid: document.getElementById('workspace-grid'),
      btnGuide: document.getElementById('btn-guide'),
      btnTheme: document.getElementById('btn-theme'),
      btnMute: document.getElementById('btn-mute'),
      btnSettingsMute: document.getElementById('btn-settings-mute'),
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
      const startIdx = Math.min(this.selectedLevelIndex, this.save.getUnlockedLevel());
      this.engine?.startLevel(startIdx);
    });

    document.getElementById('btn-choose-level').addEventListener('click', () => {
      this.toggleLevelsModal();
    });

    document.getElementById('btn-high-scores').addEventListener('click', () => {
      this.openHighScores();
    });

    document.getElementById('btn-close-highscores').addEventListener('click', () => {
      this.els.highscoresOverlay.classList.remove('visible');
    });

    document.getElementById('btn-help').addEventListener('click', () => {
      this.els.helpOverlay.classList.add('visible');
    });

    document.getElementById('btn-close-help').addEventListener('click', () => {
      this.els.helpOverlay.classList.remove('visible');
    });

    document.getElementById('btn-reset-save').addEventListener('click', () => {
      this.save.reset();
      this.selectedLevelIndex = 0;
      this.refreshMenu();
      this.renderHighScores();
      this.showToast('Progress reset');
    });

    this.els.difficultyPills?.querySelectorAll('[data-difficulty]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const diff = btn.getAttribute('data-difficulty');
        this.save.updateSettings({ difficulty: diff });
        this.refreshMenu();
      });
    });

    this.els.homeThemePills?.querySelectorAll('[data-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-theme');
        this.themes.setMode(mode);
        this.save.updateSettings({ themeMode: mode });
        this._syncTopButtons();
        this.refreshMenu();
      });
    });

    // Top bar & Pause
    document.getElementById('btn-home').addEventListener('click', () => {
      this.closeAuxOverlays();
      this.engine?.goHome();
    });

    document.getElementById('btn-level-select').addEventListener('click', () => {
      this.toggleLevelsModal();
    });

    document.getElementById('btn-close-levels').addEventListener('click', () => {
      this.closeLevelsModal();
    });

    document.getElementById('btn-settings').addEventListener('click', () => {
      this.toggleSettingsModal();
    });

    document.getElementById('btn-close-settings').addEventListener('click', () => {
      this.closeSettingsModal();
    });

    document.getElementById('btn-pause').addEventListener('click', () => {
      this.engine?.togglePause();
    });

    document.getElementById('btn-restart').addEventListener('click', () => {
      this.closeAuxOverlays();
      this.engine?.restartCurrentLevel();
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

    // Identification
    document.getElementById('btn-submit-id').addEventListener('click', () => {
      if (!this.selectedIdAnimal || !this.selectedIdDest) {
        this.setIdentifyFeedback('Select both an animal and a destination first.');
        return;
      }
      this.engine?.submitIdentification(this.selectedIdAnimal, this.selectedIdDest);
    });

    // Settings
    this.els.btnMute.addEventListener('click', () => {
      this.toggleMute();
    });

    this.els.btnSettingsMute.addEventListener('click', () => {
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
    const soundLabel = this.audio.isMuted() ? 'On' : 'Off';
    this.els.btnMute.textContent = `Mute: ${this.audio.isMuted() ? 'On' : 'Off'}`;
    if (this.els.btnSettingsMute) {
      this.els.btnSettingsMute.textContent = `Sound: ${this.audio.isMuted() ? 'Off' : 'On'}`;
    }
    this.els.btnTheme.textContent = `Theme: ${this.themes.getModeConfig().label}`;
    if (this.els.btnGuide) {
      this.els.btnGuide.textContent = this.guideOpen ? 'Guide: Open' : 'Guide (G)';
    }
  }

  closeAuxOverlays() {
    this.els.levelsOverlay?.classList.remove('visible');
    this.els.settingsOverlay?.classList.remove('visible');
    this.els.highscoresOverlay?.classList.remove('visible');
    this.els.helpOverlay?.classList.remove('visible');
    this.els.journalOverlay?.classList.remove('visible');
  }

  openHighScores() {
    this.renderHighScores();
    this.els.highscoresOverlay.classList.add('visible');
  }

  renderHighScores() {
    if (!this.els.highscoreList) return;
    const unlocked = this.save.getUnlockedLevel();
    this.els.highscoreList.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const best = this.save.getBestScore(lvl.id);
      const locked = idx > unlocked;
      const row = document.createElement('div');
      row.className = 'highscore-row';
      row.innerHTML = `
        <span>${idx + 1}. ${lvl.name}</span>
        <strong>${locked ? 'Locked' : best}</strong>
      `;
      this.els.highscoreList.appendChild(row);
    });
  }

  toggleLevelsModal() {
    const isOpen = this.els.levelsOverlay.classList.contains('visible');
    if (isOpen) {
      this.closeLevelsModal();
    } else {
      this.closeAuxOverlays();
      this._renderLevelCards(this.els.modalLevelCards, (idx) => {
        this.selectedLevelIndex = idx;
        this.closeLevelsModal();
        this.engine?.startLevel(idx);
      });
      this.els.levelsOverlay.classList.add('visible');
      this.engine?.setModalPause(true);
    }
  }

  closeLevelsModal() {
    this.els.levelsOverlay.classList.remove('visible');
    this.engine?.setModalPause(false);
  }

  toggleSettingsModal() {
    const isOpen = this.els.settingsOverlay.classList.contains('visible');
    if (isOpen) {
      this.closeSettingsModal();
    } else {
      this.closeAuxOverlays();
      this.els.settingsOverlay.classList.add('visible');
      this.engine?.setModalPause(true);
    }
  }

  closeSettingsModal() {
    this.els.settingsOverlay.classList.remove('visible');
    this.engine?.setModalPause(false);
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

    const diff = this.save.getSettings().difficulty || 'normal';
    this.els.difficultyPills?.querySelectorAll('[data-difficulty]').forEach((btn) => {
      btn.classList.toggle('selected', btn.getAttribute('data-difficulty') === diff);
    });

    const themeMode = this.themes.getMode();
    this.els.homeThemePills?.querySelectorAll('[data-theme]').forEach((btn) => {
      btn.classList.toggle('selected', btn.getAttribute('data-theme') === themeMode);
    });

    this._renderLevelCards(this.els.modalLevelCards, (idx) => {
      this.selectedLevelIndex = idx;
      this.closeLevelsModal();
      this.engine?.startLevel(idx);
    });
  }

  _renderLevelCards(container, onSelect) {
    if (!container) return;
    const unlocked = this.save.getUnlockedLevel();
    container.innerHTML = '';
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
        card.addEventListener('click', () => onSelect(idx));
      }
      container.appendChild(card);
    });
  }

  updateHud({
    biomeName,
    biomeDesc,
    destinations,
    levelNumber,
    totalLevels,
    trailNumber,
    totalTrails,
    trailDone,
    trailTotal,
    hearts,
    maxHearts,
    score,
    timeLeft,
    objectiveText,
    stamina,
    health,
  }) {
    this.els.biomeLabel.textContent = biomeName;
    if (this.els.level) {
      this.els.level.textContent = `${levelNumber ?? 1} / ${totalLevels ?? LEVELS.length}`;
    }
    if (this.els.trail) {
      this.els.trail.textContent = `${trailNumber ?? 1}/${totalTrails ?? 1} (${trailDone ?? 0}/${trailTotal ?? 0})`;
    }
    if (this.els.hearts) {
      const h = Math.max(0, hearts ?? 3);
      const mh = Math.max(h, maxHearts ?? 3);
      this.els.hearts.textContent = '♥'.repeat(h) + '♡'.repeat(mh - h);
    }
    if (this.els.objective && objectiveText) {
      this.els.objective.textContent = objectiveText;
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
    const isHome = state === 'home';
    this.els.appShell?.classList.toggle('is-home', isHome);
    this.els.homeOverlay.classList.toggle('visible', isHome);
    this.els.pauseOverlay.classList.toggle('visible', state === 'paused');
    this.els.levelCompleteOverlay.classList.toggle('visible', state === 'levelComplete');
    this.els.winOverlay.classList.toggle('visible', state === 'win');
    this.els.loseOverlay.classList.toggle('visible', state === 'lose');
    this.els.identifyOverlay.classList.toggle('visible', state === 'identifying');
    this.els.journalOverlay.classList.toggle('visible', state === 'journal');
    if (state !== 'levels') this.els.levelsOverlay?.classList.remove('visible');
    if (state !== 'settings') this.els.settingsOverlay?.classList.remove('visible');
    if (!isHome) {
      this.els.highscoresOverlay?.classList.remove('visible');
      this.els.helpOverlay?.classList.remove('visible');
    }
    this.engine?.resizeCanvas();
  }

  showIdentificationPrompt({ animalIds, destinations }) {
    this.selectedIdAnimal = null;
    this.selectedIdDest = null;
    this.setIdentifyFeedback('');

    this.els.idAnimalOptions.innerHTML = '';
    animalIds.forEach((id) => {
      const spec = SPECIES_CATALOG[id];
      if (!spec) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'id-choice';
      btn.textContent = spec.name;
      btn.addEventListener('click', () => {
        this.selectedIdAnimal = id;
        this.els.idAnimalOptions.querySelectorAll('.id-choice').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
      this.els.idAnimalOptions.appendChild(btn);
    });

    this.els.idDestOptions.innerHTML = '';
    destinations.forEach((d) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'id-choice';
      btn.textContent = d.label;
      btn.addEventListener('click', () => {
        this.selectedIdDest = d.type;
        this.els.idDestOptions.querySelectorAll('.id-choice').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
      this.els.idDestOptions.appendChild(btn);
    });

    this.showStateOverlay('identifying');
  }

  setIdentifyFeedback(message) {
    if (this.els.idFeedback) {
      this.els.idFeedback.textContent = message;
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

  showWin({ levelName, score, timeLeft, hearts, maxHearts }) {
    const mins = Math.floor(Math.max(0, timeLeft ?? 0) / 60);
    const secs = Math.floor(Math.max(0, timeLeft ?? 0) % 60);
    const timeFormatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    const heartsStr = '♥'.repeat(Math.max(0, hearts ?? 0)) + '♡'.repeat(Math.max(0, (maxHearts ?? 3) - (hearts ?? 0)));

    this.els.winSummary.textContent = `You completed ${levelName} and surveyed all 5 reserves!`;
    this.els.winStats.innerHTML = `
      <div class="result-stat"><span>Score</span><strong>${score}</strong></div>
      <div class="result-stat"><span>Time Left</span><strong>${timeFormatted}</strong></div>
      <div class="result-stat"><span>Hearts Left</span><strong class="hearts-display">${heartsStr}</strong></div>
    `;
    this.showStateOverlay('win');
  }

  showLose({ reason, score, tracked, targetCount }) {
    if (reason === 'time') {
      this.els.loseTitle.textContent = 'Time Expired';
      this.els.loseSummary.textContent = 'Nightfall arrived before the wildlife survey was finished.';
    } else if (reason === 'hearts') {
      this.els.loseTitle.textContent = 'Out of Hearts';
      this.els.loseSummary.textContent = 'Too many incorrect identifications! Review the Field Guide clues and try again.';
    } else {
      this.els.loseTitle.textContent = 'Trail Lost';
      this.els.loseSummary.textContent = 'You took too much damage from hazards along the trail.';
    }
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

  setTutorialHint(text) {
    if (!this.els.tutorialHint) return;
    if (!text) {
      this.els.tutorialHint.classList.add('hidden');
      this.els.tutorialHint.textContent = '';
    } else {
      this.els.tutorialHint.textContent = text;
      this.els.tutorialHint.classList.remove('hidden');
    }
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
