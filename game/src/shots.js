// Lantern of the Lost Tide — the screenshot scenes behind ?shot=.
// Each one plays the real rules forward from a fresh world, or sets the exact
// state a short game really reaches, so every frame is what the game itself
// draws: same code, same state, same seed, same frame every time.

import { LINES, OBJECTIVE, WALK_TO } from './config.js';
import { ITEMS, freshWorld, say } from './world.js';

/** The fixed clock each staged shot renders at, so waves and rain never move. */
export const SHOT_TIME = 4.2;

function place(world, x, facing) {
  world.x = x;
  world.targetX = x;
  world.walking = false;
  world.facing = facing || 1;
  world.time = SHOT_TIME;
}

/**
 * Stage `name` on a fresh world and return it: start (the cover: Maren with
 * key and lantern, door locked, lamp dark), crate (oil just taken), door
 * (door open, warm light on the step), end (lamp lit, beam sweeping, won).
 * Any other name stages the start.
 */
export function stageShot(name, world) {
  const w = world || freshWorld();
  if (name === 'crate') {
    w.hasOil = true;
    w.inventory.push(ITEMS.oil);
    place(w, WALK_TO.crate, -1);
    say(w, LINES.crateFirst);
    return w;
  }
  if (name === 'door') {
    w.hasOil = true;
    w.inventory.push(ITEMS.oil);
    w.doorOpen = true;
    w.objective = OBJECTIVE.door;
    place(w, WALK_TO.door, 1);
    say(w, LINES.doorOpen);
    return w;
  }
  if (name === 'end') {
    w.hasOil = true;
    w.inventory.push(ITEMS.oil);
    w.doorOpen = true;
    w.lampOiled = true;
    w.lampLit = true;
    w.objective = OBJECTIVE.lit;
    w.wonAt = 2.5;
    place(w, WALK_TO.lamp, 1);
    say(w, LINES.lampLit);
    return w;
  }
  place(w, 644, 1);
  say(w, LINES.intro);
  return w;
}
