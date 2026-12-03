// CHAINBREAKER — paints the whole game state into the DOM. Pure view: it never
// changes the rules, so a staged screenshot is a real render of the real game.
import { LETTER_VALUES, MAX_HEARTS, ROUNDS } from './config.js';

const $ = (id) => document.getElementById(id);

function tiles(word, cls) {
  const host = document.createElement('div');
  host.style.display = 'contents';
  for (const ch of word) {
    const t = document.createElement('span');
    t.className = `tile ${cls ?? ''}`;
    t.textContent = ch;
    const v = document.createElement('small');
    v.textContent = LETTER_VALUES[ch] ?? 1;
    t.appendChild(v);
    host.appendChild(t);
  }
  return host;
}

export function createRenderer() {
  // Build the on-screen keyboard once.
  const kb = $('keyboard');
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (const ch of letters) {
    const b = document.createElement('button');
    b.className = 'key';
    b.type = 'button';
    b.textContent = ch;
    b.dataset.letter = ch;
    kb.appendChild(b);
  }
  const back = document.createElement('button');
  back.className = 'key wide';
  back.type = 'button';
  back.textContent = '⌫ DEL';
  back.dataset.letter = 'BACK';
  kb.appendChild(back);
  const enter = document.createElement('button');
  enter.className = 'key wide';
  enter.type = 'button';
  enter.textContent = '⏎ PLAY';
  enter.dataset.letter = 'ENTER';
  kb.appendChild(enter);

  // Build the rounds list once.
  const rl = $('rounds-list');
  for (const [i, r] of ROUNDS.entries()) {
    const li = document.createElement('li');
    li.id = `round-row-${i + 1}`;
    li.innerHTML = `<span>${i + 1}. ${r.name}</span><span>target ${r.target} · ${r.minLen}+ letters</span>`;
    rl.appendChild(li);
  }
}

export function render(game) {
  const cfg = ROUNDS[game.round - 1];
  $('hud-round').textContent = `${game.round} / ${ROUNDS.length}`;
  $('hud-round-name').textContent = cfg.name;
  $('hud-score').textContent = game.totalScore.toLocaleString('en-US');
  $('hud-best').textContent = game.best.toLocaleString('en-US');
  $('hud-hearts').textContent = '♥'.repeat(game.hearts) + '♡'.repeat(MAX_HEARTS - game.hearts);
  $('hud-strikes').textContent = `strikes ${game.strikes}/3`;
  $('hud-time').textContent = Math.ceil(game.timeLeft);
  const fill = $('hud-timer-fill');
  fill.style.width = `${Math.max(0, (game.timeLeft / game.timeMax) * 100)}%`;
  fill.className = game.timeLeft <= 10 ? 'low' : game.timeLeft <= 20 ? 'mid' : '';

  // The chain card.
  const req = $('req-letter');
  req.textContent = game.wild ? '?' : game.requiredLetter;
  req.classList.toggle('wild', game.wild);
  $('req-note').textContent = game.wild
    ? 'WILD! The last word ended Q·X·Z·J — any letter starts the next word'
    : `any word starting with ${game.requiredLetter}`;
  const comboMult = Math.min(3, 1 + 0.25 * Math.max(0, game.combo - 1));
  $('hud-combo').textContent = `×${comboMult.toFixed(2)}`;
  $('hud-combo-note').textContent = game.combo > 0 ? `${game.combo} valid in a row` : '0 in a row';
  const lastTiles = $('last-word-tiles');
  lastTiles.replaceChildren();
  if (game.lastWord) lastTiles.appendChild(tiles(game.lastWord, game.lastBy === 'lexi' ? 'lexi' : game.lastBy === 'seed' ? 'seed' : ''));
  $('last-word-by').textContent = game.lastBy === 'you'
    ? `played by YOU — continue from ${game.lastWord[game.lastWord.length - 1]}`
    : game.lastBy === 'lexi'
      ? 'played by LEXI — she set the letter, you answer it'
      : `seed word — the round opens with it`;

  const fb = $('feedback');
  fb.textContent = game.feedback.text;
  fb.className = game.feedback.kind;

  $('chip-key').innerHTML = `🔑 KEY LETTER <b>${game.keyLetter}</b> · +50% &amp; +3s`;
  $('chip-min').innerHTML = `MIN LENGTH <b>${cfg.minLen}</b>`;
  for (const b of document.querySelectorAll('#keyboard .key[data-letter]')) {
    if (b.dataset.letter.length === 1) b.classList.toggle('keyletter', b.dataset.letter === game.keyLetter);
  }

  // Chain history, newest first, last 8.
  const hist = $('history');
  hist.replaceChildren();
  const recent = game.chain.slice(-8).reverse();
  for (const entry of recent) {
    const li = document.createElement('li');
    if (entry.by === 'lexi') li.className = 'lexi';
    li.innerHTML = `<span class="who">${entry.by === 'you' ? 'YOU' : entry.by === 'lexi' ? 'LEXI' : 'SEED'}</span>` +
      `<span class="w">${entry.word}</span><span class="note">${entry.note}</span>` +
      `<span class="pts">${entry.points > 0 ? `+${entry.points}` : '—'}</span>`;
    hist.appendChild(li);
  }

  // Rival race.
  $('lexi-mood').textContent = game.lexiMood;
  $('race-target').textContent = cfg.target;
  $('race-you').style.width = `${Math.min(100, (game.roundScore / cfg.target) * 100)}%`;
  $('race-lexi').style.width = `${Math.min(100, (game.lexiScore / cfg.target) * 100)}%`;
  $('race-you-num').textContent = game.roundScore;
  $('race-lexi-num').textContent = game.lexiScore;
  $('lexi-last').textContent = game.lexiLast
    ? `Lexi's last word: ${game.lexiLast.word} (+${game.lexiLast.points}). She has played ${game.lexiWords} words this game.`
    : 'Lexi has not played yet — she answers every few seconds.';

  // Rounds list states.
  for (let i = 1; i <= ROUNDS.length; i += 1) {
    const row = $(`round-row-${i}`);
    row.className = i < game.round || (i === game.round && game.screen === 'over' && game.result?.win)
      ? 'done'
      : i === game.round ? 'now' : 'todo';
  }

  $('foot-status').textContent = `Round ${game.round} — ${cfg.name} · target ${cfg.target} · Lexi answers every ${cfg.lexiEvery.toFixed(1)}s · ${game.wordsPlayed} words played`;
}
