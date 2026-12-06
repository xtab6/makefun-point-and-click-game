// Lantern of the Lost Tide — one scene, one job: every number the game shares.
// Logical canvas is 1280x720; render.js scales it to the window. All art is
// drawn, nothing is loaded: the painted look comes from layered gradients and
// soft shapes, never from an image file.

export const VIEW = { width: 1280, height: 720 };
export const HORIZON_Y = 430; // where the sea meets the sky
export const SHORE_Y = 560; // where the cliff top meets the ground the keeper walks
export const GROUND_Y = 640; // the keeper's feet

export const PALETTE = {
  skyTop: '#141c38',
  skyMid: '#3a2a4e',
  skyLow: '#c65a2e',
  sunCore: '#ffb347',
  sunGlow: '#ff7a3d',
  seaDeep: '#0c2530',
  seaLight: '#155263',
  foam: '#9fd8d2',
  cliff: '#171d29',
  cliffEdge: '#232c3d',
  grass: '#3d5a3a',
  towerCream: '#e8dcc0',
  towerRed: '#a33b2e',
  towerDark: '#2b2620',
  cottageStone: '#6b5a48',
  cottageRoof: '#2e3440',
  doorWood: '#5a3a22',
  doorGlow: '#ffb347',
  windowWarm: '#ffc46b',
  gold: '#f2c14e',
  goldDim: '#8a6d2f',
  ink: '#0b0e16',
  cream: '#f4e8d0',
  muted: '#b8a98c',
};

// The three hotspots the brief asks for, plus the keeper herself, who answers
// when clicked. Rects are in logical pixels, on the 1280x720 stage.
export const HOTSPOTS = [
  {
    id: 'door',
    label: 'Cottage door',
    hint: 'Locked. The brass key should turn it.',
    rect: { x: 238, y: 452, w: 84, h: 108 },
    marker: { x: 280, y: 436 },
  },
  {
    id: 'crate',
    label: 'Supply crate',
    hint: 'Something rattles inside. Oil, maybe.',
    rect: { x: 478, y: 498, w: 92, h: 62 },
    marker: { x: 524, y: 482 },
  },
  {
    id: 'lamp',
    label: 'Lamp room',
    hint: 'Dark glass. No light has burned here tonight.',
    rect: { x: 896, y: 108, w: 96, h: 92 },
    marker: { x: 944, y: 92 },
  },
  {
    id: 'maren',
    label: 'Maren, the keeper',
    hint: 'She has kept this light for eleven winters.',
    rect: { x: 606, y: 528, w: 76, h: 116 },
    marker: { x: 644, y: 512 },
  },
];

// Where Maren stands when she walks to a hotspot (feet on GROUND_Y).
export const WALK_TO = {
  door: 322,
  crate: 604,
  lamp: 880,
  maren: 644,
};

// Every line Maren ever says. The world picks by state, so she remembers
// what the player already did — clicking the same thing twice never repeats
// the first line.
export const LINES = {
  intro:
    "The lamp's dark and the tide's coming in. I've the brass key and my storm lantern — the oil's in the crate, if the door will open.",
  doorLocked:
    "Locked tight. Eleven winters of salt in that lock — but the brass key was cut for it.",
  doorNoKey: 'Locked. I need the key for this door.',
  doorOpen:
    "There — the old key still turns. Warm air, and the stair smelling of oil and rain. The lamp's waiting up top.",
  doorAgain: "The door stands open. The lamp stairs are just inside — up we go, when the lamp is ready.",
  crateFirst:
    "The crate's lid sticks... there. Oil can, still half full. That's the lamp's supper sorted.",
  crateAgain: 'Nothing left in the crate but straw and a mouse that owes me rent.',
  crateEmpty: 'The crate is empty now. Straw, and a mouse that owes me rent.',
  lampDry:
    "The lamp's dry as bone. It needs oil before any flame will take — the can's in my satchel now.",
  lampNoOil: "The lamp's dry as bone. Oil first, then flame.",
  lampOiled:
    'Oil in, wick trimmed. One flame and she burns. My lantern — hold it steady to the wick.',
  lampAgain: 'Oil in, wick trimmed. She only wants a flame now.',
  lampLit:
    "There she burns! Look at her throw — the tide can come, the ships will see us. Eleven winters, and she still answers.",
  marenHint:
    "Key for the door, oil for the lamp, my lantern for the flame. In that order, and she'll burn.",
  marenAfterDoor:
    'The door is open. Oil the lamp, then give her my lantern’s flame.',
  marenAfterOil:
    'The lamp is oiled. Only the flame is missing — my lantern, held to the wick.',
  marenWon:
    'She burns, she burns. Go on, look at her — that light is every ship tonight, safe home.',
  wrongItemDoor: 'That won’t open a salt-swollen lock. The brass key was cut for it.',
  wrongItemLamp: 'The lamp wants oil first, then a flame — not that.',
  wrongItemCrate: 'The crate opens by hand. No need to spend anything on it.',
  selectKey: 'Brass key in hand. It was cut for the cottage door.',
  selectLantern: 'Storm lantern in hand. Its flame is the only one left on this cliff.',
  selectOil: 'Oil can in hand. Heavy, and it sloshes.',
};

export const OBJECTIVE = {
  start: 'Objective: open the cottage door, oil the lamp, light it.',
  door: 'Objective: oil the lamp, then light it with the lantern.',
  oiled: 'Objective: light the lamp with the storm lantern.',
  lit: 'The light is lit. The ships will see us.',
};
