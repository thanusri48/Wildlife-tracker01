import { GameEngine } from './modules/engine.js';
import { InputHandler } from './modules/input.js';
import { UIManager } from './modules/ui.js';
import { ThemeManager } from './modules/themes.js';
import { AudioEngine } from './modules/audio.js';
import { SaveManager } from './modules/save.js';

function bootstrap() {
  const canvas = document.getElementById('game-canvas');
  const save = new SaveManager();
  const audio = new AudioEngine(save.getSettings().muted);
  const themes = new ThemeManager(save.getSettings().themeMode);
  const input = new InputHandler(canvas);
  const ui = new UIManager({ save, themes, audio });

  const engine = new GameEngine({
    canvas,
    input,
    ui,
    themes,
    audio,
    save,
  });

  const unlockAudio = () => {
    audio.unlock();
    window.removeEventListener('pointerdown', unlockAudio);
    window.removeEventListener('keydown', unlockAudio);
  };
  window.addEventListener('pointerdown', unlockAudio, { passive: true });
  window.addEventListener('keydown', unlockAudio);

  ui.bindEngine(engine);
  ui.refreshMenu();
  engine.startLoop();
}

window.addEventListener('DOMContentLoaded', bootstrap);
