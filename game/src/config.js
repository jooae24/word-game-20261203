/* CHAINBREAKER — tuning, rounds, letter values. */
export const STEP = 1 / 60;

/** Letter values, Scrabble-style: rare letters pay. */
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
  Y: 4, Z: 10,
};

/** A word ending in one of these frees the next word to start with any letter. */
export const WILD_ENDERS = ['Q', 'X', 'Z', 'J'];

/** The 7 rounds: name, target score, minimum word length, round seconds,
 *  how often Lexi answers (seconds), and the round's key letter. */
export const ROUNDS = [
  { name: 'WARM-UP', target: 120, minLen: 3, time: 45, lexiEvery: 6.0, key: 'E' },
  { name: 'QUICKFIRE', target: 180, minLen: 3, time: 45, lexiEvery: 5.0, key: 'A' },
  { name: 'LONG WORDS', target: 260, minLen: 4, time: 45, lexiEvery: 4.5, key: 'T' },
  { name: 'KEY HUNT', target: 340, minLen: 4, time: 42, lexiEvery: 4.0, key: 'S' },
  { name: 'PRESSURE', target: 420, minLen: 5, time: 42, lexiEvery: 3.5, key: 'R' },
  { name: 'THE SQUEEZE', target: 520, minLen: 5, time: 40, lexiEvery: 3.0, key: 'N' },
  { name: 'FINAL — LEXI UNLEASHED', target: 650, minLen: 6, time: 40, lexiEvery: 2.5, key: 'L' },
];

export const MAX_HEARTS = 3;
export const MAX_STRIKES = 3;
export const TIME_PER_WORD = 5;
export const KEY_TIME_BONUS = 3;
export const BEST_KEY = 'chainbreaker-best';
