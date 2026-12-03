// CHAINBREAKER — the autopilot used by the playtest: ?demo=win plays itself
// to a win, ?demo=lose burns strikes and lets Lexi take the game. It calls the
// same playWord the player uses, so a demo win proves the game is winnable.
import { BY_FIRST, WORDS } from './words.js';
import { LETTER_VALUES, ROUNDS } from './config.js';
import { playWord } from './state.js';

/** The best legal word the autopilot can find right now. */
export function demoPickWord(game) {
  const minLen = ROUNDS[game.round - 1].minLen;
  const pool = game.wild ? [...WORDS] : (BY_FIRST.get(game.requiredLetter) ?? []);
  const fresh = pool.filter((w) => !game.used.has(w) && w.length >= minLen);
  if (fresh.length === 0) return null;
  const value = (w) => {
    let v = 0;
    for (const ch of w.toUpperCase()) v += LETTER_VALUES[ch] ?? 1;
    const keyBonus = w.toUpperCase().includes(game.keyLetter) ? 60 : 0;
    return v * 10 + (w.length - 2) * 5 + keyBonus + w.length * 3;
  };
  fresh.sort((a, b) => value(b) - value(a));
  return fresh[0];
}

/**
 * One autopilot step, called on a timer by main.js. Returns true when the
 * demo has finished the game (screen 'over'), else false.
 */
export function demoStep(game, mode) {
  if (game.screen !== 'play') return true;
  if (mode === 'lose') {
    // Always play a word the rules reject: a non-word, so every step is a strike.
    playWord(game, 'qqqq');
    return game.screen !== 'play';
  }
  const word = demoPickWord(game);
  if (!word) return false; // stuck this tick; Lexi or the clock will move things
  playWord(game, word);
  return game.screen !== 'play';
}
