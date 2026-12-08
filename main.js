import './style.css';
import { Game } from './game.js';
import { bindMenu } from './ui/menu.js';

const game = new Game();
bindMenu({
  onPlay: async () => {
    document.querySelector('#menu').classList.add('hidden');
    document.querySelector('#hud').classList.remove('hidden');
    await game.start();
  },
  onSuit: (id) => game.changeSuit(id)
});
window.addEventListener('beforeunload', () => game.dispose());