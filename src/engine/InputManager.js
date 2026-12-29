import { CONFIG } from '../config.js';

export class InputManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.pressedKeys = new Set();
    this.justPressedActions = new Set();
    this.lastClickPos = null;

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    this.canvas.addEventListener('pointerdown', this._onPointerDown);
  }

  _mapKeyToAction(code) {
    switch (code) {
      case 'Space':
        return 'ROW';
      case 'ArrowUp':
      case 'KeyW':
        return 'STEER_UP';
      case 'ArrowDown':
      case 'KeyS':
        return 'STEER_DOWN';
      case 'Enter':
        return 'CONFIRM';
      case 'Escape':
      case 'KeyP':
        return 'PAUSE';
      case 'KeyR':
        return 'RESTART';
      case 'KeyM':
        return 'MUTE';
      default:
        return null;
    }
  }

  _onKeyDown(e) {
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) {
      e.preventDefault();
    }
    if (this.pressedKeys.has(e.code)) return;
    this.pressedKeys.add(e.code);

    const action = this._mapKeyToAction(e.code);
    if (action) {
      this.justPressedActions.add(action);
    }
  }

  _onKeyUp(e) {
    this.pressedKeys.delete(e.code);
  }

  _onPointerDown(e) {
    e.preventDefault();
    const rect = this.canvas.getBoundingClientRect();
    this.lastClickPos = {
      x: ((e.clientX - rect.left) / rect.width) * CONFIG.VIRTUAL_WIDTH,
      y: ((e.clientY - rect.top) / rect.height) * CONFIG.VIRTUAL_HEIGHT,
    };
    this.justPressedActions.add('POINTER');
    this.justPressedActions.add('ROW');
  }

  consumeClickInRect(x, y, w, h) {
    if (!this.lastClickPos) return false;
    const hit =
      this.lastClickPos.x >= x &&
      this.lastClickPos.x <= x + w &&
      this.lastClickPos.y >= y &&
      this.lastClickPos.y <= y + h;
    if (hit) {
      this.lastClickPos = null;
      this.justPressedActions.delete('POINTER');
      this.justPressedActions.delete('ROW');
    }
    return hit;
  }

  consumeAction(action) {
    if (this.justPressedActions.has(action)) {
      this.justPressedActions.delete(action);
      return true;
    }
    return false;
  }

  clearFrame() {
    this.justPressedActions.clear();
    this.lastClickPos = null;
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
  }
}
