import { LEVELS } from './levels.js';
import { SPECIES_CATALOG } from './entities.js';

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
      score: document.getElementById('hud-score'),
      time: document.getElementById('hud-time'),
      stamina: document.getElementById('hud-stamina'),
      health: document.getElementById('hud-health'),
      toastContainer: document.getElementById('toast-container'),
      menuOverlay: document.getElementById('overlay-menu'),
      pauseOverlay: document.getElementById('overlay-pause'),
      resultOverlay: document.getElementById('overlay-result'),
      journalOverlay: document.getElementById('overlay-journal'),
      levelCards: document.getElementById('level-cards'),
      journalList: document.getElementById('journal-list'),
      resultEyebrow: document.getElementById('result-eyebrow'),
      resultTitle: document.getElementById('result-title'),
      resultSummary: document.getElementById('result-summary'),
      resultStats: document.getElementById('result-stats'),
      btnNextLevel: document.getElementById('btn-next-level'),
      btnTheme: document.getElementById('btn-theme'),
      btnMute: document.getElementById('btn-mute'),
    };

    this._bindButtons();
    this._syncTopButtons();
  }

  bindEngine(engine) {
    this.engine = engine;
  }

  _bindButtons() {
    document.getElementById('btn-start').addEventListener('click', () => {
      this.engine?.startLevel(this.selectedLevelIndex);
    });

    document.getElementById('btn-reset-save').addEventListener('click', () => {
      this.save.reset();
      this.selectedLevelIndex = 0;
      this.refreshMenu();
      this.showToast('Progress reset');
    });

    document.getElementById('btn-pause').addEventListener('click', () => {
      this.engine?.togglePause();
    });

    document.getElementById('btn-resume').addEventListener('click', () => {
      this.engine?.togglePause();
    });

    document.getElementById('btn-restart-level').addEventListener('click', () => {
      this.engine?.restartCurrentLevel();
    });

    document.getElementById('btn-quit-menu').addEventListener('click', () => {
      this.engine?.returnToMenu();
    });

    document.getElementById('btn-next-level').addEventListener('click', () => {
      this.engine?.startNextLevel();
    });

    document.getElementById('btn-retry-level').addEventListener('click', () => {
      this.engine?.restartCurrentLevel();
    });

    document.getElementById('btn-result-menu').addEventListener('click', () => {
      this.engine?.returnToMenu();
    });

    document.getElementById('btn-journal').addEventListener('click', () => {
      this.toggleJournal();
    });

    document.getElementById('btn-close-journal').addEventListener('click', () => {
      this.closeJournal();
    });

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

  updateHud({ biomeName, tracked, targetCount, score, timeLeft, stamina, health }) {
    this.els.biomeLabel.textContent = biomeName;
    this.els.tracked.textContent = `${tracked} / ${targetCount}`;
    this.els.score.textContent = `${score}`;

    const mins = Math.floor(Math.max(0, timeLeft) / 60);
    const secs = Math.floor(Math.max(0, timeLeft) % 60);
    this.els.time.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    this.els.stamina.style.width = `${Math.max(0, Math.min(100, stamina))}%`;
    this.els.health.style.width = `${Math.max(0, Math.min(100, health))}%`;
  }

  showOverlay(name) {
    this.els.menuOverlay.classList.toggle('visible', name === 'menu');
    this.els.pauseOverlay.classList.toggle('visible', name === 'pause');
    this.els.resultOverlay.classList.toggle('visible', name === 'result');
    if (name !== 'journal') {
      this.els.journalOverlay.classList.remove('visible');
    }
  }

  showResult({ victory, levelName, score, tracked, targetCount, timeBonus, hasNextLevel }) {
    this.els.resultEyebrow.textContent = victory ? 'Expedition Complete' : 'Expedition Ended';
    this.els.resultTitle.textContent = victory ? `${levelName} Surveyed!` : 'Trail Lost';
    this.els.resultSummary.textContent = victory
      ? 'Great fieldwork! Your sightings have been logged in the Wildlife Journal.'
      : 'You ran out of health or time before completing the survey.';

    this.els.resultStats.innerHTML = `
      <div class="result-stat"><span>Tracked</span><strong>${tracked} / ${targetCount}</strong></div>
      <div class="result-stat"><span>Time Bonus</span><strong>+${timeBonus}</strong></div>
      <div class="result-stat"><span>Total Score</span><strong>${score}</strong></div>
    `;

    this.els.btnNextLevel.style.display = victory && hasNextLevel ? 'inline-block' : 'none';
    this.showOverlay('result');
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
