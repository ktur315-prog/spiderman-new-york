import './style.css';
import { Game } from './game.js';
import { bindMenu } from './ui/menu.js';

const game = new Game();
const loading = document.querySelector('#loading');
const loadingText = loading?.querySelector('small');

bindMenu({
  onPlay: async () => {
    document.querySelector('#menu')?.classList.add('hidden');
    document.querySelector('#hud')?.classList.remove('hidden');
    if (loading) loading.classList.remove('hidden');
    if (loadingText) loadingText.textContent = 'Starting game...';
    try {
      await game.start();
    } catch (error) {
      console.error(error);
      if (loading) loading.classList.remove('hidden');
      if (loadingText) loadingText.textContent = `Could not start: ${error?.message || error}. Check model files / server, then tap here to retry.`;
    }
  },
  onSuit: (id) => game.changeSuit(id)
});

loading?.addEventListener('click', () => {
  if (!game.started && !game.starting) document.querySelector('#play')?.click();
});
window.addEventListener('beforeunload', () => game.dispose());
