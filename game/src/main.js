// CHAINBREAKER — boot and the one loop: input is read as it happens, the
// clock and Lexi advance in fixed steps, and the renderer paints what is there.
// ?seed=N fixes the randomness. ?shot=cover|mid|final|end stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady.
// ?demo=win|lose runs the autopilot (the playtest) instead of waiting for a player.
import { BEST_KEY, ROUNDS } from './config.js';
import { createRandom } from './random.js';
import { createGame, playWord, tick } from './state.js';
import { createInput } from './input.js';
import { createRenderer, render } from './render.js';
import { stageShot } from './shots.js';
import { demoStep } from './demo.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const demo = params.get('demo');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlaySub = document.getElementById('overlay-sub');
const overlayBody = document.getElementById('overlay-body');
const overlayBtn = document.getElementById('overlay-btn');

let game = createGame(createRandom(seed));
game.best = readBest();
createRenderer();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off: the best score then lasts this visit only.
  }
}

function showTitle() {
  game.screen = 'title';
  overlayTitle.textContent = 'CHAINBREAKER';
  overlayTitle.className = '';
  overlaySub.textContent = 'A last-letter word duel against Lexi, the rival who never sleeps.';
  overlayBody.innerHTML = `
    <table>
      <tr><td>THE TWIST</td><td>One shared chain: every word — yours <b>and</b> Lexi's — must start with the last letter of the word before it. Lexi answers every word you play.</td></tr>
      <tr><td>WIN</td><td>Clear all 7 rounds: reach each round's target before Lexi does. Round 7 needs 6+ letter words.</td></tr>
      <tr><td>LOSE</td><td>Time runs out, Lexi hits the target first, or all 3 hearts are gone.</td></tr>
      <tr><td>SCORE</td><td>Letter values ×10 + length bonus, × combo (up to ×3). A word holding the KEY LETTER pays ×1.5 and +3s. Rare letters J·Q·X·Z pay most.</td></tr>
      <tr><td>WILD</td><td>A word ending Q, X, Z or J frees the next word to start with ANY letter.</td></tr>
      <tr><td>BAD WORD</td><td>Wrong letter, too short, not in the book, already used: a strike. 3 strikes = a heart.</td></tr>
      <tr><td>CONTROLS</td><td>Type + Enter to play · click the letter keys · Esc pause · R restart.</td></tr>
    </table>`;
  overlayBtn.textContent = 'START ROUND 1';
  overlay.classList.remove('hidden');
}

function showOver() {
  const r = game.result;
  overlayTitle.textContent = r.win ? '🏆 CHAIN CHAMPION!' : '💔 LEXI WINS';
  overlayTitle.className = r.win ? 'win' : 'lose';
  overlaySub.textContent = r.win
    ? 'All 7 rounds cleared. The chain is yours.'
    : `Game over — ${r.reason}.`;
  overlayBody.innerHTML = `
    <table>
      <tr><td>FINAL SCORE</td><td><b>${r.totalScore.toLocaleString('en-US')}</b>${r.totalScore > game.best ? ' — a new best!' : ''}</td></tr>
      <tr><td>ROUNDS CLEARED</td><td>${r.roundsWon} / 7</td></tr>
      <tr><td>YOUR WORDS</td><td>${r.wordsPlayed} · Lexi played ${r.lexiWords}</td></tr>
      <tr><td>HEARTS LEFT</td><td>${'♥'.repeat(r.hearts)}${'♡'.repeat(3 - r.hearts)}</td></tr>
    </table>`;
  overlayBtn.textContent = 'PLAY AGAIN (R)';
  overlay.classList.remove('hidden');
}

function showPaused() {
  overlayTitle.textContent = 'PAUSED';
  overlayTitle.className = '';
  overlaySub.textContent = `Round ${game.round} — ${ROUNDS[game.round - 1].name}. The chain waits.`;
  overlayBody.innerHTML = `<p style="text-align:center">Score ${game.totalScore} · round ${game.roundScore}/${ROUNDS[game.round - 1].target} · Lexi ${game.lexiScore} · ${Math.ceil(game.timeLeft)}s left</p>`;
  overlayBtn.textContent = 'RESUME (Esc)';
  overlay.classList.remove('hidden');
}

function hideOverlay() {
  overlay.classList.add('hidden');
}

function startFresh() {
  game = createGame(createRandom(seed));
  game.best = readBest();
  game.screen = 'play';
  hideOverlay();
  render(game);
  input.focus();
}

const input = createInput(game, {
  getGame: () => game,
  onPlay(word) {
    const result = playWord(game, word);
    if (game.screen === 'over') {
      if (game.totalScore > game.best) {
        game.best = game.totalScore;
        saveBest(game.best);
      }
      showOver();
    }
    render(game);
    return result;
  },
  onPause() {
    if (game.screen === 'play') {
      game.screen = 'paused';
      showPaused();
    } else if (game.screen === 'paused') {
      game.screen = 'play';
      hideOverlay();
      input.focus();
    }
    render(game);
  },
  onStart() {
    if (game.screen === 'title') startFresh();
    else if (game.screen === 'over') startFresh();
    else if (game.screen === 'paused') {
      game.screen = 'play';
      hideOverlay();
      input.focus();
    }
  },
  onRestart() {
    if (game.screen === 'over' || game.screen === 'title') startFresh();
  },
});

// The playtest handle: the CDP driver reads state and results through this.
window.__chainbreaker = {
  get game() { return game; },
  playWord: (word) => playWord(game, word),
  version: '1.0',
};

function runShot(name) {
  stageShot(name, game);
  render(game);
  if (game.screen === 'over') showOver();
  let painted = 0;
  function paint() {
    render(game);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

if (shot) {
  runShot(shot);
} else if (demo === 'win' || demo === 'lose') {
  // The autopilot plays the live game, 6x faster, until it ends.
  game.screen = 'play';
  hideOverlay();
  render(game);
  window.__demoMode = demo;
  const demoTimer = window.setInterval(() => {
    const done = demoStep(game, demo);
    render(game);
    if (done || game.screen === 'over') {
      window.clearInterval(demoTimer);
      if (game.totalScore > game.best) {
        game.best = game.totalScore;
        saveBest(game.best);
      }
      window.__demoDone = true;
      window.__demoResult = game.result;
      showOver();
      render(game);
    }
  }, 350);
  let last = performance.now();
  (function loop(now) {
    const dt = Math.min(0.1, (now - last) / 1000) * 6;
    last = now;
    if (game.screen === 'play') tick(game, dt);
    requestAnimationFrame(loop);
  })(last);
} else {
  // The live game: title screen over a staged mid-game board.
  stageShot('mid', game);
  render(game);
  showTitle();
  let last = performance.now();
  let renderAcc = 0;
  (function loop(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (game.screen === 'play') {
      tick(game, dt);
      renderAcc += dt;
      if (renderAcc >= 0.15) {
        renderAcc = 0;
        render(game);
      }
      if (game.screen === 'over') {
        if (game.totalScore > game.best) {
          game.best = game.totalScore;
          saveBest(game.best);
        }
        showOver();
        render(game);
      }
    }
    requestAnimationFrame(loop);
  })(last);
}
