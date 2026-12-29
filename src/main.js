import { CONFIG } from './config.js';
import { GameLoop } from './engine/GameLoop.js';
import { InputManager } from './engine/InputManager.js';
import { Renderer } from './engine/Renderer.js';
import { SoundManager } from './engine/SoundManager.js';
import { StateManager } from './engine/StateManager.js';
import { GameOverState } from './states/GameOverState.js';
import { MenuState } from './states/MenuState.js';
import { PausedState } from './states/PausedState.js';
import { PlayingState } from './states/PlayingState.js';

function init() {
  const canvas = document.getElementById('game-canvas');
  const renderer = new Renderer(canvas);
  const input = new InputManager(canvas);
  const sound = new SoundManager();
  const stateManager = new StateManager();

  stateManager.register(CONFIG.STATES.MENU, new MenuState(stateManager, input, sound));
  stateManager.register(CONFIG.STATES.PLAYING, new PlayingState(stateManager, input, sound));
  stateManager.register(CONFIG.STATES.PAUSED, new PausedState(stateManager, input));
  stateManager.register(CONFIG.STATES.GAME_OVER, new GameOverState(stateManager, input, sound));

  stateManager.change(CONFIG.STATES.MENU);

  const loop = new GameLoop(
    (dt) => {
      stateManager.update(dt);
      input.clearFrame();
    },
    () => {
      renderer.clear();
      stateManager.render(renderer.ctx);
    }
  );

  loop.start();
}

window.addEventListener('DOMContentLoaded', init);
