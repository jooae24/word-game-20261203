// CHAINBREAKER — the rules, in one place: state, validation, scoring,
// Lexi's answers, round flow, win and lose. No DOM here; render.js paints it.
import {
  KEY_TIME_BONUS, LETTER_VALUES, MAX_HEARTS, MAX_STRIKES, ROUNDS,
  STEP, TIME_PER_WORD, WILD_ENDERS,
} from './config.js';
import { BY_FIRST, WORDS } from './words.js';

/** A fresh game. `random` supplies the round seed words. */
export function createGame(random) {
  const game = {
    screen: 'title', // title | play | paused | over
    round: 1,
    roundScore: 0,
    lexiScore: 0,
    totalScore: 0,
    best: 0,
    hearts: MAX_HEARTS,
    strikes: 0,
    combo: 0,
    timeLeft: ROUNDS[0].time,
    timeMax: ROUNDS[0].time,
    requiredLetter: 'A',
    keyLetter: ROUNDS[0].key,
    wild: false,
    lastWord: null,
    lastBy: null,
    chain: [], // {word, points, by: 'you'|'lexi'|'seed', note}
    used: new Set(),
    lexiLast: null,
    lexiTimer: 0,
    lexiMood: 'is thinking…',
    roundsWon: 0,
    wordsPlayed: 0,
    lexiWords: 0,
    feedback: { kind: 'info', text: 'Welcome, breaker. Type a word and press Enter.' },
    result: null, // {win, reason, stats} once screen is 'over'
    paused: false,
    random,
  };
  startRound(game, 1);
  return game;
}

function pickSeedWord(game, letter) {
  const pool = (BY_FIRST.get(letter) ?? []).filter((w) => w.length >= 3 && w.length <= 5);
  const list = pool.length > 0 ? pool : [...WORDS].filter((w) => w.length >= 3 && w.length <= 5);
  return list[Math.floor(game.random() * list.length)];
}

/** (Re)start a round: fresh chain, fresh clock, Lexi back to zero. */
export function startRound(game, round) {
  const cfg = ROUNDS[round - 1];
  game.round = round;
  game.roundScore = 0;
  game.lexiScore = 0;
  game.timeLeft = cfg.time;
  game.timeMax = cfg.time;
  game.keyLetter = cfg.key;
  game.strikes = 0;
  game.combo = 0;
  game.chain = [];
  game.used = new Set();
  game.lexiTimer = cfg.lexiEvery;
  game.lexiLast = null;
  game.lexiMood = 'is thinking…';
  const seedLetter = 'ABCDEFGHIKLMNOPRSTW'[Math.floor(game.random() * 20)];
  const seed = pickSeedWord(game, seedLetter);
  game.lastWord = seed;
  game.lastBy = 'seed';
  game.used.add(seed);
  game.chain.push({ word: seed, points: 0, by: 'seed', note: `round ${round} seed` });
  game.requiredLetter = seed[seed.length - 1].toUpperCase();
  game.wild = WILD_ENDERS.includes(seed[seed.length - 1].toUpperCase());
  game.feedback = {
    kind: 'info',
    text: `Round ${round} — ${cfg.name}: continue the chain from “${seed.toUpperCase()}”. Target ${cfg.target}.`,
  };
}

/** Why a word is illegal, or null when it is legal. */
export function illegalReason(game, raw) {
  const word = raw.trim().toLowerCase();
  const cfg = ROUNDS[game.round - 1];
  if (word.length === 0) return 'Type a word first.';
  if (word.length < cfg.minLen) return `Too short — round ${game.round} needs ${cfg.minLen}+ letters.`;
  if (!/^[a-z]+$/.test(word)) return 'Letters only, no numbers or spaces.';
  if (!game.wild && word[0].toUpperCase() !== game.requiredLetter) {
    return `Must start with ${game.requiredLetter} — the chain ends in ${game.requiredLetter}.`;
  }
  if (!WORDS.has(word)) return `“${word.toUpperCase()}” is not in the word book.`;
  if (game.used.has(word)) return `“${word.toUpperCase()}” was already played in this round.`;
  return null;
}

/** Score a legal word: letter values + length bonus, times the combo, key letter pays 1.5x. */
export function scoreWord(game, word) {
  const cfg = ROUNDS[game.round - 1];
  const upper = word.toUpperCase();
  let letters = 0;
  for (const ch of upper) letters += LETTER_VALUES[ch] ?? 1;
  const base = letters * 10 + (upper.length - 2) * 5;
  const comboMult = Math.min(3, 1 + 0.25 * game.combo);
  const hasKey = upper.includes(game.keyLetter);
  const points = Math.round(base * comboMult * (hasKey ? 1.5 : 1));
  return { points, base, comboMult, hasKey, minLen: cfg.minLen };
}

/** Play the player's word. Returns {ok, points?, reason?}. */
export function playWord(game, raw) {
  if (game.screen !== 'play') return { ok: false, reason: 'The game is not running.' };
  const reason = illegalReason(game, raw);
  const word = raw.trim().toLowerCase();
  if (reason) {
    game.strikes += 1;
    game.combo = 0;
    game.feedback = { kind: 'bad', text: `✗ ${reason}  (strike ${game.strikes}/${MAX_STRIKES})` };
    if (game.strikes >= MAX_STRIKES) loseHeart(game, 'three bad words in a row');
    return { ok: false, reason };
  }
  const scored = scoreWord(game, word);
  game.combo += 1;
  game.wordsPlayed += 1;
  game.roundScore += scored.points;
  game.totalScore += scored.points;
  game.used.add(word);
  game.timeLeft = Math.min(game.timeMax, game.timeLeft + TIME_PER_WORD + (scored.hasKey ? KEY_TIME_BONUS : 0));
  game.strikes = 0;
  const upper = word.toUpperCase();
  game.chain.push({
    word: upper, points: scored.points, by: 'you',
    note: scored.hasKey ? `KEY ${game.keyLetter} ×1.5` : `×${scored.comboMult.toFixed(2)}`,
  });
  game.lastWord = upper;
  game.lastBy = 'you';
  game.requiredLetter = upper[upper.length - 1];
  game.wild = WILD_ENDERS.includes(game.requiredLetter);
  game.feedback = {
    kind: 'ok',
    text: `✓ ${upper} +${scored.points}${scored.hasKey ? ` — KEY LETTER ${game.keyLetter}! +50%, +3s` : ''}${game.wild ? ' — WILD! Next word may start with ANY letter.' : ''}`,
  };
  game.lexiTimer = Math.min(game.lexiTimer, 1.2); // Lexi answers quickly after you play
  if (game.roundScore >= ROUNDS[game.round - 1].target) winRound(game);
  return { ok: true, points: scored.points, scored };
}

/** Lexi's turn: the best word she can find from the required letter. */
export function lexiPlay(game) {
  const cfg = ROUNDS[game.round - 1];
  const pool = game.wild ? [...WORDS] : (BY_FIRST.get(game.requiredLetter) ?? []);
  const fresh = pool.filter((w) => !game.used.has(w) && w.length >= cfg.minLen);
  if (fresh.length === 0) {
    game.lexiMood = 'is stuck — no word!';
    return null;
  }
  // Prefer long words with rare letters; the final round plays greedily.
  const value = (w) => {
    let v = 0;
    for (const ch of w.toUpperCase()) v += LETTER_VALUES[ch] ?? 1;
    return v * 10 + (w.length - 2) * 5 + (game.round >= 7 ? w.length * 4 : 0);
  };
  fresh.sort((a, b) => value(b) - value(a));
  const pickFrom = Math.min(fresh.length, game.round >= 5 ? 3 : 6);
  const word = fresh[Math.floor(game.random() * pickFrom)];
  const upper = word.toUpperCase();
  // Lexi scores a fraction of a player's word: she must earn her target over
  // several answers, not take a round in one word. The fraction grows as the
  // rounds get harder (round 1 ≈ 1/3, round 7 ≈ 3/5).
  const factor = 0.3 + 0.04 * game.round;
  const points = Math.max(10, Math.round(value(word) * factor));
  game.lexiScore += points;
  game.lexiWords += 1;
  game.used.add(word);
  game.chain.push({ word: upper, points, by: 'lexi', note: 'Lexi' });
  game.lastWord = upper;
  game.lastBy = 'lexi';
  game.lexiLast = { word: upper, points };
  game.requiredLetter = upper[upper.length - 1];
  game.wild = WILD_ENDERS.includes(game.requiredLetter);
  game.lexiMood = 'just played';
  game.feedback = { kind: 'info', text: `🤖 Lexi plays ${upper} +${points} — your turn, start with ${game.wild ? 'ANY letter (WILD!)' : game.requiredLetter}.` };
  if (game.lexiScore >= cfg.target) loseRound(game, 'Lexi reached the target first');
  return { word: upper, points };
}

function loseHeart(game, why) {
  game.hearts -= 1;
  game.strikes = 0;
  game.combo = 0;
  if (game.hearts <= 0) {
    endGame(game, false, why);
    return;
  }
  // A heart lost re-seeds the chain so the player is never stuck.
  const seedLetter = 'ABCDEFGHIKLMNOPRSTW'[Math.floor(game.random() * 20)];
  const seed = pickSeedWord(game, seedLetter);
  game.lastWord = seed;
  game.lastBy = 'seed';
  game.used.add(seed);
  game.chain.push({ word: seed, points: 0, by: 'seed', note: `fresh start — ${why}` });
  game.requiredLetter = seed[seed.length - 1].toUpperCase();
  game.wild = WILD_ENDERS.includes(seed[seed.length - 1].toUpperCase());
  game.feedback = { kind: 'bad', text: `💔 Heart lost — ${why}. ${game.hearts} left. Fresh chain from “${seed.toUpperCase()}”.` };
}

function loseRound(game, why) {
  if (game.screen !== 'play') return;
  game.hearts -= 1;
  if (game.hearts <= 0) {
    endGame(game, false, why);
    return;
  }
  game.feedback = { kind: 'bad', text: `💔 Round ${game.round} lost — ${why}. ${game.hearts} hearts left. Round restarts.` };
  startRound(game, game.round);
  game.feedback = { kind: 'bad', text: `💔 Round lost — ${why}. ${game.hearts} hearts left. Try round ${game.round} again.` };
}

function winRound(game) {
  if (game.screen !== 'play') return;
  const bonus = Math.ceil(game.timeLeft) * 10;
  game.totalScore += bonus;
  game.roundsWon += 1;
  const cfg = ROUNDS[game.round - 1];
  game.feedback = { kind: 'ok', text: `🎉 Round ${game.round} cleared! Time bonus +${bonus}.` };
  if (game.round >= ROUNDS.length) {
    endGame(game, true, `all 7 rounds cleared — ${cfg.name} beaten`);
    return;
  }
  startRound(game, game.round + 1);
  game.feedback = { kind: 'ok', text: `🎉 Round ${game.round - 1} cleared! Time bonus +${bonus}. Round ${game.round} — ${ROUNDS[game.round - 1].name}.` };
}

function endGame(game, win, reason) {
  game.screen = 'over';
  game.result = {
    win, reason,
    totalScore: game.totalScore,
    roundsWon: game.roundsWon,
    wordsPlayed: game.wordsPlayed,
    lexiWords: game.lexiWords,
    hearts: game.hearts,
  };
}

/** Advance the clock and Lexi. Called with real seconds each frame. */
export function tick(game, dt) {
  if (game.screen !== 'play' || game.paused) return;
  game.timeLeft -= dt;
  game.lexiTimer -= dt;
  if (game.lexiTimer <= 0) {
    lexiPlay(game);
    game.lexiTimer = ROUNDS[game.round - 1].lexiEvery;
  }
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    if (game.roundScore >= ROUNDS[game.round - 1].target) winRound(game);
    else loseRound(game, 'time ran out');
  }
}

export { STEP };
