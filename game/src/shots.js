// CHAINBREAKER — staged screenshot scenes. Each one builds a dense, legal
// game state from the same state the live game uses, then the normal renderer
// paints it: a screenshot is a real render of the game's own code, never a mockup.
// Every staged chain is legal: each word starts with the previous word's last
// letter, none repeats, all meet the round's minimum length.
import { ROUNDS } from './config.js';

function chainEntry(word, points, by, note) {
  return { word, points, by, note };
}

/** Fill `game` with the named scene and return the screen to show. */
export function stageShot(name, game) {
  const setChain = (entries, lastWord, lastBy) => {
    game.chain = entries;
    game.used = new Set(entries.map((e) => e.word.toLowerCase()));
    game.lastWord = lastWord;
    game.lastBy = lastBy;
    game.requiredLetter = lastWord[lastWord.length - 1];
    game.wild = ['Q', 'X', 'Z', 'J'].includes(game.requiredLetter);
  };

  if (name === 'end') {
    // The win screen: all 7 rounds cleared.
    game.screen = 'over';
    game.round = 7;
    game.roundsWon = 7;
    game.totalScore = 3890;
    game.best = 3890;
    game.hearts = 2;
    game.wordsPlayed = 63;
    game.lexiWords = 57;
    game.roundScore = 650;
    game.lexiScore = 540;
    game.timeLeft = 14;
    game.timeMax = 40;
    game.keyLetter = 'L';
    game.lexiLast = { word: 'LETTER', points: 51 };
    game.lexiMood = 'bows out — well played!';
    setChain([
      chainEntry('GARDEN', 92, 'you', '×1.50'),
      chainEntry('NATION', 51, 'lexi', 'Lexi'),
      chainEntry('NATURE', 84, 'you', '×1.75'),
      chainEntry('ELEPHANT', 82, 'lexi', 'Lexi'),
      chainEntry('TRAVEL', 96, 'you', 'KEY L ×1.5'),
      chainEntry('LETTER', 51, 'lexi', 'Lexi'),
      chainEntry('ROCKET', 104, 'you', '×2.00'),
      chainEntry('TICKET', 97, 'you', 'KEY L ×1.5'),
    ], 'TICKET', 'you');
    game.result = {
      win: true, reason: 'all 7 rounds cleared — FINAL beaten',
      totalScore: 3890, roundsWon: 7, wordsPlayed: 63, lexiWords: 57, hearts: 2,
    };
    game.feedback = { kind: 'ok', text: '🏆 CHAIN CHAMPION! Lexi bows out — 3,890 points.' };
    return { screen: 'over' };
  }

  if (name === 'final') {
    // Round 7, the squeeze: Lexi AHEAD 622–590, 9 seconds left, 1 heart.
    game.screen = 'play';
    game.round = 7;
    game.totalScore = 3240;
    game.best = 3240;
    game.hearts = 1;
    game.strikes = 1;
    game.combo = 4;
    game.roundScore = 590;
    game.lexiScore = 622;
    game.timeLeft = 9;
    game.timeMax = 40;
    game.keyLetter = 'L';
    game.wordsPlayed = 58;
    game.lexiWords = 55;
    game.lexiLast = { word: 'TICKET', points: 56 };
    game.lexiMood = 'is one word from winning!';
    setChain([
      chainEntry('GARDEN', 92, 'you', '×1.50'),
      chainEntry('NATION', 51, 'lexi', 'Lexi'),
      chainEntry('NATURE', 84, 'you', '×1.75'),
      chainEntry('ELEPHANT', 82, 'lexi', 'Lexi'),
      chainEntry('TRAVEL', 96, 'you', 'KEY L ×1.5'),
      chainEntry('LETTER', 51, 'lexi', 'Lexi'),
      chainEntry('ROCKET', 104, 'you', '×2.00'),
      chainEntry('TICKET', 56, 'lexi', 'Lexi'),
    ], 'TICKET', 'lexi');
    game.feedback = { kind: 'bad', text: '⚠ Lexi leads 622–590 with 9s left — one big word (6+ letters, KEY L) takes it back!' };
    return { screen: 'play' };
  }

  if (name === 'mid') {
    // Round 3, mid-game: 150/260, Lexi 120, 28s left, full hearts.
    game.screen = 'play';
    game.round = 3;
    game.totalScore = 640;
    game.best = 2450;
    game.hearts = 3;
    game.strikes = 0;
    game.combo = 3;
    game.roundScore = 150;
    game.lexiScore = 120;
    game.timeLeft = 28;
    game.timeMax = 45;
    game.keyLetter = 'T';
    game.wordsPlayed = 14;
    game.lexiWords = 12;
    game.lexiLast = { word: 'ELECT', points: 26 };
    game.lexiMood = 'is thinking…';
    setChain([
      chainEntry('BRIDGE', 74, 'seed', 'round 3 seed'),
      chainEntry('EAGLE', 52, 'you', '×1.00'),
      chainEntry('EARTH', 24, 'lexi', 'Lexi'),
      chainEntry('HONEST', 71, 'you', 'KEY T ×1.5'),
      chainEntry('TRAIN', 26, 'lexi', 'Lexi'),
      chainEntry('NIGHT', 55, 'you', '×1.25'),
      chainEntry('TRADE', 27, 'lexi', 'Lexi'),
      chainEntry('ELECT', 26, 'lexi', 'Lexi'),
    ], 'ELECT', 'lexi');
    game.feedback = { kind: 'info', text: '🤖 Lexi plays ELECT +26 — your turn, start with T.' };
    return { screen: 'play' };
  }

  // Default: 'cover' — round 6 at its densest: 487/520, Lexi 445, 12s left,
  // 2 hearts, combo x2.25, long chain, KEY N in play.
  game.screen = 'play';
  game.round = 6;
  game.totalScore = 2140;
  game.best = 2450;
  game.hearts = 2;
  game.strikes = 0;
  game.combo = 6;
  game.roundScore = 487;
  game.lexiScore = 445;
  game.timeLeft = 12;
  game.timeMax = 40;
  game.keyLetter = 'N';
  game.wordsPlayed = 41;
  game.lexiWords = 38;
  game.lexiLast = { word: 'ELECT', points: 33 };
  game.lexiMood = 'is closing in…';
  setChain([
    chainEntry('MARKET', 88, 'you', '×1.50'),
    chainEntry('TIGER', 40, 'lexi', 'Lexi'),
    chainEntry('ROCKET', 104, 'you', '×1.75'),
    chainEntry('TRADE', 35, 'lexi', 'Lexi'),
    chainEntry('EAGLE', 52, 'you', '×2.00'),
    chainEntry('EARTH', 31, 'lexi', 'Lexi'),
    chainEntry('HOUSE', 66, 'you', 'KEY N ×1.5'),
    chainEntry('ELECT', 33, 'lexi', 'Lexi'),
  ], 'ELECT', 'lexi');
  game.feedback = { kind: 'ok', text: '✓ ELECT was Lexi’s — your turn: start with T. 33 points to the target!' };
  return { screen: 'play' };
}
