import './styles/main.css';
import { GameManager } from './core/GameManager.js';

const canvas = document.getElementById('game-canvas');
const uiRoot = document.getElementById('ui-layer');

const game = new GameManager(canvas, uiRoot);
game.init().catch((err) => {
  console.error('Failed to initialize Wobble Lab:', err);
});
