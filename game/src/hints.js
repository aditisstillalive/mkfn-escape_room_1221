// The hint system: a room lists its steps in solving order, each with a test that says whether it
// is done and two hints, a nudge then a plain one. Nothing is offered until the room has stalled:
// no pickup, glass clue, combine or open lock for RULES.stallSeconds.

import { RULES } from './config.js';

/** Whether the player has gone long enough without progress for the hint lamp to light. */
export function isStalled(game) {
  const s = game.state;
  return s.clock - s.lastProgress >= RULES.stallSeconds;
}

/** Seconds until the hint lamp lights (0 when it is lit). */
export function secondsUntilHint(game) {
  const s = game.state;
  return Math.max(0, RULES.stallSeconds - (s.clock - s.lastProgress));
}

/** The first unfinished step of the room. */
export function currentStep(game) {
  return game.room.hints.find((step) => !step.done(game)) ?? null;
}

/** The next hint for the current step: the nudge first, then the plain one. */
export function hintFor(game) {
  const step = currentStep(game);
  if (!step) return null;
  const s = game.state;
  const key = `${game.room.id}:${step.id}`;
  const tier = Math.min(s.hintTiers[key] ?? 0, step.hints.length - 1);
  s.hintTiers[key] = tier + 1;
  return { text: step.hints[tier], tier };
}
