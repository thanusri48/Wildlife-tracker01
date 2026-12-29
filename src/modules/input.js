export class InputHandler {
  constructor(canvas, logicalWidth = 960, logicalHeight = 580) {
    this.canvas = canvas;
    this.logicalWidth = logicalWidth;
    this.logicalHeight = logicalHeight;
    this.keys = new Set();
    this.justPressed = new Set();
    this.joystickVec = { x: 0, y: 0 };
    this.joystickPointerId = null;
    this.virtualSprint = false;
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
      this.joystickVec = { x: 0, y: 0 };
      this.joystickPointerId = null;
      this.virtualSprint = false;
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
    const joy = document.getElementById('touch-joystick');
    const knob = document.getElementById('joystick-knob');
    if (joy && knob) {
      const maxRadius = 28;
      const updateStick = (clientX, clientY) => {
        const rect = joy.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxRadius) {
          dx = (dx / dist) * maxRadius;
          dy = (dy / dist) * maxRadius;
        }
        knob.style.transform = `translate(${dx}px, ${dy}px)`;
        this.joystickVec = dist > 4 ? { x: dx / maxRadius, y: dy / maxRadius } : { x: 0, y: 0 };
        this.pointerTarget = null;
      };

      const resetStick = () => {
        this.joystickPointerId = null;
        this.joystickVec = { x: 0, y: 0 };
        knob.style.transform = 'translate(0px, 0px)';
      };

      joy.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.joystickPointerId = e.pointerId;
        joy.setPointerCapture?.(e.pointerId);
        updateStick(e.clientX, e.clientY);
      });
      joy.addEventListener('pointermove', (e) => {
        if (e.pointerId !== this.joystickPointerId) return;
        updateStick(e.clientX, e.clientY);
      });
      joy.addEventListener('pointerup', (e) => {
        if (e.pointerId === this.joystickPointerId) resetStick();
      });
      joy.addEventListener('pointercancel', (e) => {
        if (e.pointerId === this.joystickPointerId) resetStick();
      });
    }

    const sprintBtn = document.getElementById('touch-sprint');
    if (sprintBtn) {
      const setSprint = (active) => {
        this.virtualSprint = active;
        sprintBtn.classList.toggle('active', active);
      };
      sprintBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        setSprint(true);
      });
      sprintBtn.addEventListener('pointerup', () => setSprint(false));
      sprintBtn.addEventListener('pointerleave', () => setSprint(false));
      sprintBtn.addEventListener('pointercancel', () => setSprint(false));
    }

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
  }

  getMoveVector(playerPos) {
    let dx = 0;
    let dy = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) dy -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) dy += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) dx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) dx += 1;

    if (dx === 0 && dy === 0 && (Math.abs(this.joystickVec.x) > 0.01 || Math.abs(this.joystickVec.y) > 0.01)) {
      dx = this.joystickVec.x;
      dy = this.joystickVec.y;
    }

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
    return this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.virtualSprint;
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
