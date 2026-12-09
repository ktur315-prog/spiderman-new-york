export function bindMenu({onPlay,onSuit}) {
  document.querySelector('#play').addEventListener('click',onPlay);
  document.querySelector('#suits').addEventListener('click',()=>document.querySelector('#suit-panel').classList.toggle('hidden'));
  document.querySelector('#suit-select').addEventListener('change',e=>onSuit(e.target.value));
}