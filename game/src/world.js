// Lantern of the Lost Tide — the game itself: state, inventory, and the
// three-step puzzle. One scene, one arc: the lamp is dark, the tide is
// coming in, and Maren must open the door, oil the lamp, and light it.
// Clicking a hotspot uses what Maren carries when it fits, and answers in
// words when it does not; she remembers every step, so no line repeats.

import { GROUND_Y, HOTSPOTS, LINES, OBJECTIVE, WALK_TO } from './config.js';

export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Cut for the cottage door.' },
  lantern: { id: 'lantern', name: 'Storm Lantern', blurb: 'The last flame on the cliff.' },
  oil: { id: 'oil', name: 'Oil Can', blurb: 'Half full. It sloshes.' },
};

export function freshWorld() {
  return {
    // Where Maren stands (feet x), where she is walking to, and which way she faces.
    x: 644,
    targetX: 644,
    facing: 1,
    walking: false,
    // The puzzle, in order: door open -> lamp oiled -> lamp lit (win).
    doorOpen: false,
    hasOil: false,
    lampOiled: false,
    lampLit: false,
    // What she carries, in the order she got it. Key and lantern from the start.
    inventory: [ITEMS.key, ITEMS.lantern],
    selected: null, // id of the selected inventory item, or null
    dialogue: LINES.intro,
    objective: OBJECTIVE.start,
    hover: null, // id of the hovered hotspot, or null
    focus: 0, // index into HOTSPOTS for keyboard play
    wonAt: 0, // seconds since the lamp was lit (drives the win banner)
    time: 0,
    // A pending arrival: when Maren reaches targetX, run this once.
    onArrive: null,
    log: [], // every dialogue line shown, in order (for the play-test)
  };
}

export function say(world, line) {
  world.dialogue = line;
  world.log.push(line);
}

function walkTo(world, x, then) {
  world.targetX = x;
  world.walking = true;
  world.onArrive = then || null;
}

export function stepWorld(world, dt) {
  world.time += dt;
  if (world.walking) {
    const speed = 170; // px per second: a purposeful walk, never a wait
    const dx = world.targetX - world.x;
    if (Math.abs(dx) <= speed * dt) {
      world.x = world.targetX;
      world.walking = false;
      const then = world.onArrive;
      world.onArrive = null;
      if (then) then();
    } else {
      world.x += Math.sign(dx) * speed * dt;
      world.facing = Math.sign(dx);
    }
  }
  if (world.lampLit) world.wonAt += dt;
}

/** The hotspot whose rect holds (x, y) in logical pixels, or null. Maren's
 * rect follows her: she walks, so her clickable shape walks with her. */
export function hotspotRect(h, world) {
  if (h.id === 'maren') return { x: world.x - 38, y: 528, w: 76, h: 116 };
  return h.rect;
}

/** Where a hotspot's floating diamond and label sit; Maren's follows her. */
export function hotspotMarker(h, world) {
  if (h.id === 'maren') return { x: world.x, y: 512 };
  return h.marker;
}

export function hotspotAt(x, y, world) {
  for (const h of HOTSPOTS) {
    const r = hotspotRect(h, world);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return h;
  }
  return null;
}

/** Clicking an inventory slot selects it (click again to put it away). */
export function selectItem(world, id) {
  if (world.lampLit) return 'lit';
  if (world.selected === id) {
    world.selected = null;
    return 'deselected';
  }
  world.selected = id;
  const line = id === 'key' ? LINES.selectKey : id === 'lantern' ? LINES.selectLantern : LINES.selectOil;
  say(world, line);
  return 'selected';
}

/**
 * The heart of the game: what happens when the player clicks a hotspot.
 * Returns a short tag the tests and the UI read: 'used' | 'took' | 'talked' |
 * 'wrong-item' | 'denied' | 'lit'. Using an item needs no selection: if Maren
 * carries the right thing, the hotspot takes it. A selected wrong item is
 * refused in words, and the selection stays, so the player can try elsewhere.
 */
export function useHotspot(world, id, sfx) {
  if (world.lampLit && id !== 'lamp') {
    say(world, LINES.marenWon);
    return 'talked';
  }
  const has = (item) => world.inventory.some((i) => i.id === item);

  if (id === 'door') {
    if (world.doorOpen) {
      walkTo(world, WALK_TO.door, () => say(world, LINES.doorAgain));
      return 'talked';
    }
    if (world.selected && world.selected !== 'key') {
      sfx.denied();
      say(world, LINES.wrongItemDoor);
      return 'wrong-item';
    }
    if (!has('key')) {
      sfx.denied();
      say(world, LINES.doorNoKey);
      return 'denied';
    }
    walkTo(world, WALK_TO.door, () => {
      world.doorOpen = true;
      world.objective = OBJECTIVE.door;
      world.selected = null;
      sfx.door();
      say(world, LINES.doorOpen);
    });
    return 'used';
  }

  if (id === 'crate') {
    if (world.hasOil) {
      walkTo(world, WALK_TO.crate, () => say(world, LINES.crateAgain));
      return 'talked';
    }
    if (world.selected) {
      sfx.denied();
      say(world, LINES.wrongItemCrate);
      return 'wrong-item';
    }
    walkTo(world, WALK_TO.crate, () => {
      world.hasOil = true;
      world.inventory.push(ITEMS.oil);
      sfx.pickup();
      say(world, LINES.crateFirst);
    });
    return 'took';
  }

  if (id === 'lamp') {
    if (world.lampLit) {
      say(world, LINES.marenWon);
      return 'talked';
    }
    if (!world.lampOiled) {
      if (world.selected && world.selected !== 'oil') {
        sfx.denied();
        say(world, LINES.wrongItemLamp);
        return 'wrong-item';
      }
      if (!has('oil')) {
        sfx.denied();
        say(world, LINES.lampDry);
        return 'denied';
      }
      walkTo(world, WALK_TO.lamp, () => {
        world.lampOiled = true;
        world.objective = OBJECTIVE.oiled;
        world.selected = null;
        sfx.pour();
        say(world, LINES.lampOiled);
      });
      return 'used';
    }
    if (world.selected && world.selected !== 'lantern') {
      sfx.denied();
      say(world, LINES.wrongItemLamp);
      return 'wrong-item';
    }
    if (!has('lantern')) {
      sfx.denied();
      say(world, LINES.lampAgain);
      return 'denied';
    }
    walkTo(world, WALK_TO.lamp, () => {
      world.lampLit = true;
      world.objective = OBJECTIVE.lit;
      world.selected = null;
      sfx.win();
      say(world, LINES.lampLit);
    });
    return 'lit';
  }

  if (id === 'maren') {
    let line = LINES.marenHint;
    if (world.lampLit) line = LINES.marenWon;
    else if (world.lampOiled) line = LINES.marenAfterOil;
    else if (world.doorOpen) line = LINES.marenAfterDoor;
    say(world, line);
    return 'talked';
  }
  return 'talked';
}

/** Restart after the win (R). Everything resets except the memory of the win. */
export function restart(world) {
  const fresh = freshWorld();
  fresh.dialogue = 'Again, then. The tide waits for no keeper — key, oil, flame.';
  fresh.log = [...world.log, fresh.dialogue];
  return fresh;
}

export { GROUND_Y };
