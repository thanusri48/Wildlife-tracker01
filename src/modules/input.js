export class InputHandler {
  constructor(canvas, logicalWidth = 960, logicalHeight = 580) {
    this.canvas = canvas;
    this.logicalWidth = logicalWidth;
    this.logicalHeight = logicalHeight;
    this.keys = new Set();
    this.justPressed = new Set();
    this.virtualDirs = { up: false, down: false, left: false, right: false };
    this.virtualStealth = false;
    this.pointerTarget = null;
    this.onPauseToggle = null;
    this.onJournalToggle = null;
    this.onGuideToggle = null;
    this.onMuteToggle = null;

    this._bindKeyboard();
    this._bindPointer();
    this._bindTouchButtons();
  }

  setLogicalSize(width, height) {
    this.logicalWidth = width;
    this.logicalHeight = height;
  }

  _bindKeyboard() {
    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
        e.preventDefault();
      }
      if (!this.keys.has(code)) {
        this.justPressed.add(code);
        if (code === 'Escape' || code === 'KeyP') {
          this.onPauseToggle?.();
        } else if (code === 'KeyJ') {
          this.onJournalToggle?.();
        } else if (code === 'KeyG') {
          this.onGuideToggle?.();
        } else if (code === 'KeyM') {
          this.onMuteToggle?.();
        }
      }
      this.keys.add(code);
      if (
        code === 'KeyW' ||
        code === 'KeyA' ||
        code === 'KeyS' ||
        code === 'KeyD' ||
        code.startsWith('Arrow')
      ) {
        this.pointerTarget = null;
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
      this.justPressed.clear();
      this.virtualDirs = { up: false, down: false, left: false, right: false };
      this.virtualStealth = false;
    });
  }

  _bindPointer() {
    this.canvas.addEventListener('pointerdown', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const scaleX = this.logicalWidth / rect.width;
      const scaleY = this.logicalHeight / rect.height;
      this.pointerTarget = {
        x: Math.max(0, Math.min(this.logicalWidth, (e.clientX - rect.left) * scaleX)),
        y: Math.max(0, Math.min(this.logicalHeight, (e.clientY - rect.top) * scaleY)),
      };
    });
  }

  _bindTouchButtons() {
    document.querySelectorAll('[data-dir]').forEach((btn) => {
      const dir = btn.getAttribute('data-dir');
      const setState = (active) => {
        this.virtualDirs[dir] = active;
        if (active) this.pointerTarget = null;
      };
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        setState(true);
      });
      btn.addEventListener('pointerup', () => setState(false));
      btn.addEventListener('pointerleave', () => setState(false));
      btn.addEventListener('pointercancel', () => setState(false));
    });

    const stealthBtn = document.getElementById('touch-stealth');
    if (stealthBtn) {
      stealthBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.virtualStealth = !this.virtualStealth;
        stealthBtn.classList.toggle('active', this.virtualStealth);
      });
    }

    const scanBtn = document.getElementById('touch-scan');
    if (scanBtn) {
      scanBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.justPressed.add('Space');
      });
    }

    const pingBtn = document.getElementById('touch-ping');
    if (pingBtn) {
      pingBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.justPressed.add('KeyF');
      });
    }
  }

  getMoveVector(playerPos) {
    let dx = 0;
    let dy = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp') || this.virtualDirs.up) dy -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown') || this.virtualDirs.down) dy += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft') || this.virtualDirs.left) dx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight') || this.virtualDirs.right) dx += 1;

    if (dx === 0 && dy === 0 && this.pointerTarget && playerPos) {
      const pdx = this.pointerTarget.x - playerPos.x;
      const pdy = this.pointerTarget.y - playerPos.y;
      const dist = Math.hypot(pdx, pdy);
      if (dist > 10) {
        dx = pdx / dist;
        dy = pdy / dist;
      } else {
        this.pointerTarget = null;
      }
    }

    const len = Math.hypot(dx, dy);
    if (len > 0) {
      dx /= len;
      dy /= len;
    }
    return { x: dx, y: dy };
  }

  isSprintHeld() {
    return this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
  }

  isStealthHeld() {
    return this.keys.has('KeyC') || this.keys.has('ControlLeft') || this.virtualStealth;
  }

  consumeScanPressed() {
    const pressed = this.justPressed.has('Space') || this.justPressed.has('KeyE');
    this.justPressed.delete('Space');
    this.justPressed.delete('KeyE');
    return pressed;
  }

  consumePingPressed() {
    const pressed = this.justPressed.has('KeyF');
    this.justPressed.delete('KeyF');
    return pressed;
  }

  clearFrame() {
    this.justPressed.clear();
  }
}
