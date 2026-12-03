// CHAINBREAKER — keyboard and mouse input. Typing goes to the word box;
// Enter plays, Esc pauses, R restarts from an end screen; the on-screen
// letter keys do the same for mouse players.
export function createInput(game, hooks) {
  const input = document.getElementById('word-input');
  // `game` is replaced on restart; always read the live one.
  const live = () => (typeof hooks.getGame === 'function' ? hooks.getGame() : game);

  function submit() {
    const word = input.value;
    if (!word) return;
    const result = hooks.onPlay(word);
    if (result.ok) {
      input.value = '';
      input.classList.remove('shake');
    } else {
      input.classList.remove('shake');
      void input.offsetWidth; // restart the shake animation
      input.classList.add('shake');
      input.select();
    }
    input.focus();
  }

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      submit();
    }
    // Escape is handled once, by the document listener below — handling it
    // here too would toggle pause twice for one keypress.
  });

  document.getElementById('btn-play').addEventListener('click', () => {
    input.focus();
    submit();
  });

  document.getElementById('keyboard').addEventListener('click', (event) => {
    const button = event.target.closest('[data-letter]');
    if (!button) return;
    input.focus();
    const letter = button.dataset.letter;
    if (letter === 'BACK') input.value = input.value.slice(0, -1);
    else if (letter === 'ENTER') submit();
    else if (input.value.length < 12) input.value += letter.toLowerCase();
  });

  document.addEventListener('keydown', (event) => {
    const g = live();
    if (event.key === 'Escape') hooks.onPause();
    if ((event.key === 'r' || event.key === 'R') && g.screen === 'over') hooks.onRestart();
    if (event.key === 'Enter' && g.screen === 'over') hooks.onRestart();
    if ((event.key === 'r' || event.key === 'R') && g.screen === 'title') hooks.onStart();
    if (event.key === 'Enter' && g.screen === 'title' && document.activeElement !== input) hooks.onStart();
  });

  document.getElementById('overlay-btn').addEventListener('click', () => {
    const g = live();
    if (g.screen === 'title' || g.screen === 'over') hooks.onStart();
    else if (g.screen === 'paused') hooks.onPause();
  });

  return {
    focus() { input.focus(); },
    clear() { input.value = ''; input.classList.remove('shake'); },
  };
}
