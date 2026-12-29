import { CONFIG } from '../config.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.virtualWidth = CONFIG.VIRTUAL_WIDTH;
    this.virtualHeight = CONFIG.VIRTUAL_HEIGHT;
    this.scale = 1;
    this.dpr = 1;

    this.resize = this.resize.bind(this);
    window.addEventListener('resize', this.resize);
    this.resize();
  }

  resize() {
    const parent = this.canvas.parentElement;
    const availW = parent ? parent.clientWidth : window.innerWidth;
    const availH = parent ? parent.clientHeight : window.innerHeight;

    const targetRatio = this.virtualWidth / this.virtualHeight;
    const availRatio = availW / availH;

    let displayW;
    let displayH;

    if (availRatio > targetRatio) {
      displayH = availH;
      displayW = displayH * targetRatio;
    } else {
      displayW = availW;
      displayH = displayW / targetRatio;
    }

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.style.width = `${Math.floor(displayW)}px`;
    this.canvas.style.height = `${Math.floor(displayH)}px`;
    this.canvas.width = Math.floor(this.virtualWidth * this.dpr);
    this.canvas.height = Math.floor(this.virtualHeight * this.dpr);

    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  clear() {
    this.ctx.clearRect(0, 0, this.virtualWidth, this.virtualHeight);
  }

  destroy() {
    window.removeEventListener('resize', this.resize);
  }
}
