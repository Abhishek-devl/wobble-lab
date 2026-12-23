/**
 * InputManager — Unified desktop keyboard + responsive mobile touch controls.
 */

export class InputManager {
  constructor() {
    this.keys = new Set();
    this.touchMove = { x: 0, y: 0 };
    this.jumpQueued = false;
    this.jumpHeld = false;
    this.callbacks = {
      onPause: null,
      onRestart: null,
      onAnyInteract: null
    };

    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onKeyUp = this._handleKeyUp.bind(this);
    this._onBlur = this._handleBlur.bind(this);

    window.addEventListener('keydown', this._onKeyDown, { passive: false });
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
  }

  isTouchDevice() {
    return (
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia?.('(pointer: coarse)').matches
    );
  }

  _handleKeyDown(e) {
    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }
    this.callbacks.onAnyInteract?.();

    const wasDown = this.keys.has(code);
    this.keys.add(code);

    if (code === 'Space' && !wasDown) {
      this.jumpQueued = true;
      this.jumpHeld = true;
    }
    if ((code === 'Escape' || code === 'KeyP') && !wasDown) {
      this.callbacks.onPause?.();
    }
    if (code === 'KeyR' && !wasDown) {
      this.callbacks.onRestart?.();
    }
  }

  _handleKeyUp(e) {
    const code = e.code;
    this.keys.delete(code);
    if (code === 'Space') {
      this.jumpHeld = false;
    }
  }

  _handleBlur() {
    this.keys.clear();
    this.touchMove.x = 0;
    this.touchMove.y = 0;
    this.jumpHeld = false;
    this.jumpQueued = false;
  }

  setTouchMove(x, y) {
    this.touchMove.x = Math.max(-1, Math.min(1, x));
    this.touchMove.y = Math.max(-1, Math.min(1, y));
  }

  triggerTouchJump() {
    this.callbacks.onAnyInteract?.();
    this.jumpQueued = true;
    this.jumpHeld = true;
  }

  releaseTouchJump() {
    this.jumpHeld = false;
  }

  getMoveVector() {
    let x = this.touchMove.x;
    let z = this.touchMove.y;

    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) x -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) x += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) z -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) z += 1;

    const len = Math.hypot(x, z);
    if (len > 1) {
      x /= len;
      z /= len;
    }
    return { x, z };
  }

  consumeJump() {
    if (this.jumpQueued) {
      this.jumpQueued = false;
      return true;
    }
    return false;
  }

  resetTransient() {
    this.jumpQueued = false;
    this.jumpHeld = false;
    this.touchMove.x = 0;
    this.touchMove.y = 0;
  }

  dispose() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
  }
}
