// Lantern of the Lost Tide — the painting. One canvas, layered by hand:
// dusk sky, a low sun, the sea, the cliff, the cottage, the lighthouse,
// Maren herself, then the game's own interface (hotspot glows, dialogue bar,
// inventory strip). Nothing is an image: every shape is drawn, so the game
// is one self-contained page. The same file draws the staged screenshots.

import { GROUND_Y, HOTSPOTS, PALETTE, VIEW, WALK_TO } from './config.js';
import { hotspotMarker, hotspotRect } from './world.js';

/** Deterministic random: the same seed always paints the same sky. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261206);
const STARS = Array.from({ length: 90 }, () => ({
  x: rand() * VIEW.width,
  y: rand() * 300,
  r: 0.6 + rand() * 1.4,
  p: rand() * Math.PI * 2,
}));
const RAIN = Array.from({ length: 70 }, () => ({
  x: rand() * VIEW.width,
  y: rand() * VIEW.height,
  l: 10 + rand() * 14,
  s: 240 + rand() * 160,
}));
const CLOUDS = [
  { x: 120, y: 90, w: 260, h: 34 },
  { x: 520, y: 60, w: 320, h: 28 },
  { x: 980, y: 140, w: 240, h: 30 },
  { x: 700, y: 180, w: 200, h: 24 },
];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSky(ctx, t, lit) {
  const g = ctx.createLinearGradient(0, 0, 0, 430);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, 432);

  // Stars, fading in as the eye goes up.
  for (const s of STARS) {
    ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 1.4 + s.p);
    ctx.fillStyle = '#e8ecff';
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;

  // The low sun, sinking into the sea's edge.
  const sg = ctx.createRadialGradient(640, 420, 4, 640, 420, 180);
  sg.addColorStop(0, 'rgba(255, 190, 90, 0.95)');
  sg.addColorStop(0.35, 'rgba(255, 122, 61, 0.55)');
  sg.addColorStop(1, 'rgba(255, 122, 61, 0)');
  ctx.fillStyle = sg;
  ctx.fillRect(440, 220, 400, 400);
  ctx.fillStyle = PALETTE.sunCore;
  ellipse(ctx, 640, 420, 34, 30);

  // Slow clouds, dark violet against the dusk.
  ctx.fillStyle = 'rgba(38, 28, 58, 0.75)';
  for (const c of CLOUDS) {
    ellipse(ctx, c.x, c.y, c.w / 2, c.h / 2);
    ellipse(ctx, c.x + c.w * 0.28, c.y - 8, c.w / 3, c.h / 2.4);
  }

  // When the lamp is lit the whole sky warms a touch.
  if (lit) {
    ctx.fillStyle = 'rgba(255, 170, 80, 0.06)';
    ctx.fillRect(0, 0, VIEW.width, 432);
  }
}

function drawSea(ctx, t) {
  const g = ctx.createLinearGradient(0, 430, 0, 560);
  g.addColorStop(0, PALETTE.seaLight);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 430, VIEW.width, 132);

  // The sun's road on the water: one soft column of light, broken into
  // jittered dashes so it shimmers instead of stacking into steps.
  const road = ctx.createLinearGradient(0, 432, 0, 556);
  road.addColorStop(0, 'rgba(255, 150, 70, 0.20)');
  road.addColorStop(1, 'rgba(255, 150, 70, 0)');
  ctx.fillStyle = road;
  ctx.fillRect(560, 432, 160, 124);
  const roadRand = mulberry32(77);
  for (let i = 0; i < 12; i += 1) {
    const y = 438 + i * 9;
    const w = 30 + roadRand() * 70;
    const x = 640 - w / 2 + (roadRand() - 0.5) * 36;
    ctx.fillStyle = `rgba(255, 160, 80, ${0.30 - i * 0.02})`;
    ctx.fillRect(x, y, w, 3);
  }
  // Rolling wave lines, three depths.
  ctx.strokeStyle = 'rgba(159, 216, 210, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row += 1) {
    ctx.beginPath();
    const y0 = 452 + row * 34;
    for (let x = 0; x <= VIEW.width; x += 16) {
      const y = y0 + Math.sin(x * 0.02 + t * 1.2 + row * 2.1) * 4;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Foam where the sea meets the cliff.
  ctx.fillStyle = 'rgba(159, 216, 210, 0.25)';
  for (let x = 0; x < VIEW.width; x += 34) {
    const y = 556 + Math.sin(x * 0.05 + t * 2.4) * 3;
    ellipse(ctx, x, y, 12, 3);
  }
}

function drawCliff(ctx) {
  ctx.fillStyle = PALETTE.cliff;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(0, 720);
  ctx.lineTo(VIEW.width, 720);
  ctx.lineTo(VIEW.width, 560);
  ctx.lineTo(1080, 560);
  ctx.quadraticCurveTo(900, 548, 760, 560);
  ctx.quadraticCurveTo(520, 574, 340, 560);
  ctx.quadraticCurveTo(160, 548, 0, 560);
  ctx.closePath();
  ctx.fill();
  // A lighter edge along the top, and tufts of salt grass.
  ctx.strokeStyle = PALETTE.cliffEdge;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.quadraticCurveTo(160, 548, 340, 560);
  ctx.quadraticCurveTo(520, 574, 760, 560);
  ctx.quadraticCurveTo(900, 548, 1080, 560);
  ctx.lineTo(VIEW.width, 560);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.grass;
  ctx.lineWidth = 2;
  const tufts = [60, 150, 420, 700, 820, 1120, 1210];
  for (const x of tufts) {
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + i * 5, 562);
      ctx.lineTo(x + i * 8, 548);
      ctx.stroke();
    }
  }
}

function drawLighthouse(ctx, t, world) {
  const lit = world.lampLit;
  // Tower: a tapered body with painted bands.
  ctx.fillStyle = PALETTE.towerCream;
  ctx.beginPath();
  ctx.moveTo(892, 560);
  ctx.lineTo(912, 190);
  ctx.lineTo(976, 190);
  ctx.lineTo(996, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.towerRed;
  ctx.beginPath();
  ctx.moveTo(898, 460);
  ctx.lineTo(904, 380);
  ctx.lineTo(984, 380);
  ctx.lineTo(990, 460);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(906, 290);
  ctx.lineTo(910, 220);
  ctx.lineTo(978, 220);
  ctx.lineTo(982, 290);
  ctx.closePath();
  ctx.fill();
  // Shading on the tower's night side.
  ctx.fillStyle = 'rgba(20, 20, 40, 0.25)';
  ctx.beginPath();
  ctx.moveTo(950, 190);
  ctx.lineTo(976, 190);
  ctx.lineTo(996, 560);
  ctx.lineTo(950, 560);
  ctx.closePath();
  ctx.fill();
  // Gallery rail and lamp room.
  ctx.fillStyle = PALETTE.towerDark;
  ctx.fillRect(902, 178, 84, 14);
  ctx.fillStyle = lit ? '#ffe9a8' : '#1c2433';
  ctx.fillRect(912, 108, 64, 70);
  ctx.strokeStyle = '#0e1118';
  ctx.lineWidth = 3;
  ctx.strokeRect(912, 108, 64, 70);
  ctx.beginPath();
  ctx.moveTo(912, 108);
  ctx.lineTo(944, 138);
  ctx.lineTo(976, 108);
  ctx.moveTo(944, 108);
  ctx.lineTo(944, 178);
  ctx.stroke();
  // Roof cap.
  ctx.fillStyle = '#7e2f26';
  ctx.beginPath();
  ctx.moveTo(904, 108);
  ctx.lineTo(944, 76);
  ctx.lineTo(984, 108);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ellipse(ctx, 944, 72, 4, 4);

  if (lit) {
    // The lamp's own glow.
    const lg = ctx.createRadialGradient(944, 143, 6, 944, 143, 130);
    lg.addColorStop(0, 'rgba(255, 220, 130, 0.85)');
    lg.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = lg;
    ctx.fillRect(814, 13, 260, 260);
    // The sweeping beam: one slow rotation across the sea.
    const ang = 0.5 + Math.sin(t * 0.45) * 0.55;
    ctx.save();
    ctx.translate(944, 143);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, 560, 0);
    beam.addColorStop(0, 'rgba(255, 225, 150, 0.5)');
    beam.addColorStop(1, 'rgba(255, 225, 150, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(560, -90);
    ctx.lineTo(560, 90);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (world.lampOiled) {
    // Oiled but unlit: a faint readiness in the glass.
    ctx.fillStyle = 'rgba(255, 200, 110, 0.12)';
    ctx.fillRect(912, 108, 64, 70);
  }
}

function drawCottage(ctx, world) {
  // Stone walls, slate roof, one warm window, one arched door.
  ctx.fillStyle = PALETTE.cottageStone;
  ctx.fillRect(120, 400, 300, 160);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  for (let y = 416; y < 548; y += 22) ctx.fillRect(120, y, 300, 3);
  ctx.fillStyle = PALETTE.cottageRoof;
  ctx.beginPath();
  ctx.moveTo(104, 402);
  ctx.lineTo(270, 330);
  ctx.lineTo(436, 402);
  ctx.closePath();
  ctx.fill();
  // Chimney with a thin curl of smoke.
  ctx.fillStyle = '#4a3a2c';
  ctx.fillRect(368, 332, 26, 52);
  ctx.strokeStyle = 'rgba(220, 220, 230, 0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(381, 330);
  ctx.quadraticCurveTo(396, 300, 384, 278);
  ctx.quadraticCurveTo(374, 260, 386, 244);
  ctx.stroke();
  // Window, always warm: someone is home.
  ctx.fillStyle = PALETTE.windowWarm;
  ctx.fillRect(152, 432, 56, 64);
  ctx.strokeStyle = '#2b2620';
  ctx.lineWidth = 4;
  ctx.strokeRect(152, 432, 56, 64);
  ctx.beginPath();
  ctx.moveTo(180, 432);
  ctx.lineTo(180, 496);
  ctx.moveTo(152, 464);
  ctx.lineTo(208, 464);
  ctx.stroke();
  const wg = ctx.createRadialGradient(180, 464, 4, 180, 464, 90);
  wg.addColorStop(0, 'rgba(255, 196, 107, 0.35)');
  wg.addColorStop(1, 'rgba(255, 196, 107, 0)');
  ctx.fillStyle = wg;
  ctx.fillRect(90, 374, 180, 180);

  // The door: arched, brass-knobbed, and — once opened — spilling light.
  if (world.doorOpen) {
    ctx.fillStyle = '#3a2412';
    ctx.beginPath();
    ctx.moveTo(238, 560);
    ctx.lineTo(238, 476);
    ctx.quadraticCurveTo(280, 438, 322, 476);
    ctx.lineTo(322, 560);
    ctx.closePath();
    ctx.fill();
    const dg = ctx.createLinearGradient(238, 470, 322, 560);
    dg.addColorStop(0, 'rgba(255, 190, 90, 0.95)');
    dg.addColorStop(1, 'rgba(255, 150, 60, 0.75)');
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.moveTo(246, 560);
    ctx.lineTo(246, 480);
    ctx.quadraticCurveTo(280, 448, 314, 480);
    ctx.lineTo(314, 560);
    ctx.closePath();
    ctx.fill();
    // Light spilling onto the step.
    ctx.fillStyle = 'rgba(255, 190, 90, 0.25)';
    ctx.beginPath();
    ctx.moveTo(246, 560);
    ctx.lineTo(314, 560);
    ctx.lineTo(344, 600);
    ctx.lineTo(216, 600);
    ctx.closePath();
    ctx.fill();
    // The open door itself, swung out to the left.
    ctx.fillStyle = PALETTE.doorWood;
    ctx.beginPath();
    ctx.moveTo(238, 560);
    ctx.lineTo(204, 552);
    ctx.lineTo(204, 470);
    ctx.lineTo(238, 476);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = PALETTE.doorWood;
    ctx.beginPath();
    ctx.moveTo(238, 560);
    ctx.lineTo(238, 476);
    ctx.quadraticCurveTo(280, 438, 322, 476);
    ctx.lineTo(322, 560);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(280, 452);
    ctx.lineTo(280, 560);
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ellipse(ctx, 308, 512, 5, 5);
  }
}

function drawCrate(ctx, world) {
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(478, 498, 92, 62);
  ctx.fillStyle = '#8d6a3e';
  ctx.fillRect(478, 498, 92, 12);
  ctx.strokeStyle = '#4a3418';
  ctx.lineWidth = 3;
  ctx.strokeRect(478, 498, 92, 62);
  ctx.beginPath();
  ctx.moveTo(478, 529);
  ctx.lineTo(570, 529);
  ctx.moveTo(524, 498);
  ctx.lineTo(524, 560);
  ctx.stroke();
  // Rope cross.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(478, 510);
  ctx.lineTo(570, 548);
  ctx.moveTo(570, 510);
  ctx.lineTo(478, 548);
  ctx.stroke();
  if (world.hasOil) {
    // Lid ajar, straw showing: the oil is gone with Maren.
    ctx.fillStyle = '#8d6a3e';
    ctx.save();
    ctx.translate(478, 498);
    ctx.rotate(-0.28);
    ctx.fillRect(0, -8, 92, 10);
    ctx.restore();
    ctx.strokeStyle = '#d8c08a';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.moveTo(490 + i * 12, 502);
      ctx.lineTo(494 + i * 12, 492);
      ctx.stroke();
    }
  }
}

function drawMaren(ctx, world, t) {
  const x = world.x;
  const bob = world.walking ? Math.abs(Math.sin(t * 9)) * 3 : Math.sin(t * 1.8) * 1.2;
  const feet = GROUND_Y - bob;
  const dir = world.facing;
  ctx.save();
  ctx.translate(x, feet);
  ctx.scale(dir, 1);
  // Lantern glow first, behind her hand.
  const flick = 0.75 + 0.25 * Math.sin(t * 7.3) * Math.sin(t * 3.1);
  const lg = ctx.createRadialGradient(26, -58, 2, 26, -58, 70);
  lg.addColorStop(0, `rgba(255, 200, 110, ${0.5 * flick})`);
  lg.addColorStop(1, 'rgba(255, 200, 110, 0)');
  ctx.fillStyle = lg;
  ctx.fillRect(-50, -130, 160, 150);
  // Cloak: one long shape, dark teal, warm rim on the sea side.
  ctx.fillStyle = '#1d2f3a';
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.quadraticCurveTo(-30, -70, -14, -96);
  ctx.quadraticCurveTo(0, -108, 14, -96);
  ctx.quadraticCurveTo(30, -70, 26, 0);
  ctx.quadraticCurveTo(0, 6, -26, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 170, 90, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(14, -96);
  ctx.quadraticCurveTo(30, -70, 26, -6);
  ctx.stroke();
  // Hood and the shadowed face inside it.
  ctx.fillStyle = '#24384a';
  ctx.beginPath();
  ctx.arc(0, -102, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0d1117';
  ctx.beginPath();
  ctx.ellipse(3, -100, 10, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  // Two eye glints: she reads by silhouette, like the brief asks.
  ctx.fillStyle = '#ffd9a0';
  ellipse(ctx, 0, -102, 1.6, 1.6);
  ellipse(ctx, 7, -102, 1.6, 1.6);
  // Her arm, out to the lantern.
  ctx.strokeStyle = '#1d2f3a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(8, -78);
  ctx.lineTo(24, -62);
  ctx.stroke();
  // The storm lantern she carries.
  ctx.fillStyle = '#2b2620';
  rr(ctx, 18, -72, 18, 24, 4);
  ctx.fill();
  ctx.fillStyle = '#ffb347';
  rr(ctx, 21, -68, 12, 16, 3);
  ctx.fill();
  ctx.strokeStyle = '#2b2620';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(27, -72, 6, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
}

function drawRain(ctx, t) {
  ctx.strokeStyle = 'rgba(180, 200, 230, 0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const d of RAIN) {
    const y = (d.y + t * d.s) % VIEW.height;
    const x = d.x - ((t * d.s * 0.18) % VIEW.width);
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + d.l);
  }
  ctx.stroke();
}

function drawHotspots(ctx, world, t) {
  for (const h of HOTSPOTS) {
    const rect = hotspotRect(h, world);
    const marker = hotspotMarker(h, world);
    const isHover = world.hover === h.id;
    const isFocus = HOTSPOTS[world.focus].id === h.id;
    const pulse = 0.45 + 0.3 * Math.sin(t * 2.6 + marker.x);
    ctx.save();
    ctx.strokeStyle = isHover || isFocus ? PALETTE.gold : `rgba(242, 193, 78, ${pulse})`;
    ctx.lineWidth = isHover || isFocus ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -t * 14;
    rr(ctx, rect.x - 6, rect.y - 6, rect.w + 12, rect.h + 12, 12);
    ctx.stroke();
    ctx.restore();
    // A small floating diamond above each hotspot: it says "click me".
    const my = marker.y + Math.sin(t * 2 + marker.x) * 3;
    ctx.fillStyle = isHover || isFocus ? PALETTE.gold : 'rgba(242, 193, 78, 0.85)';
    ctx.beginPath();
    ctx.moveTo(marker.x, my - 7);
    ctx.lineTo(marker.x + 6, my);
    ctx.lineTo(marker.x, my + 7);
    ctx.lineTo(marker.x - 6, my);
    ctx.closePath();
    ctx.fill();
    // The hovered or keyboard-focused hotspot names itself.
    if (isHover || isFocus) {
      ctx.font = '600 15px system-ui, sans-serif';
      const w = ctx.measureText(h.label).width + 20;
      const bx = Math.min(Math.max(marker.x - w / 2, 8), VIEW.width - w - 8);
      const by = marker.y - 38;
      ctx.fillStyle = 'rgba(10, 12, 20, 0.88)';
      rr(ctx, bx, by, w, 26, 8);
      ctx.fill();
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 1;
      rr(ctx, bx, by, w, 26, 8);
      ctx.stroke();
      ctx.fillStyle = PALETTE.cream;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(h.label, bx + w / 2, by + 14);
    }
  }
}

function drawItemIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 24, s / 24);
  ctx.strokeStyle = PALETTE.gold;
  ctx.fillStyle = PALETTE.gold;
  ctx.lineWidth = 2.4;
  if (id === 'key') {
    ctx.beginPath();
    ctx.arc(7, 7, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(11, 11);
    ctx.lineTo(20, 20);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(16, 16);
    ctx.lineTo(20, 13);
    ctx.moveTo(18, 18);
    ctx.lineTo(21, 16);
    ctx.stroke();
  } else if (id === 'lantern') {
    ctx.beginPath();
    ctx.arc(12, 5, 4, Math.PI, 0);
    ctx.stroke();
    rr(ctx, 6, 8, 12, 13, 3);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(12, 15, 3.4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // oil can: body, spout, handle
    rr(ctx, 4, 10, 13, 11, 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(17, 12);
    ctx.lineTo(22, 5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(8, 8, 4, Math.PI, 0);
    ctx.stroke();
  }
  ctx.restore();
}

function drawUI(ctx, world, t) {
  // Dialogue bar: Maren's name, her line, and the objective, small, at right.
  ctx.fillStyle = 'rgba(8, 10, 18, 0.86)';
  rr(ctx, 24, 596, VIEW.width - 48, 56, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(242, 193, 78, 0.55)';
  ctx.lineWidth = 1.5;
  rr(ctx, 24, 596, VIEW.width - 48, 56, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('MAREN', 42, 618);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(world.dialogue, 42, 640, VIEW.width - 320);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(world.objective, VIEW.width - 42, 618);
  ctx.textAlign = 'left';

  // Inventory strip: two objects from the start, a third when the oil is found.
  ctx.fillStyle = 'rgba(8, 10, 18, 0.86)';
  rr(ctx, 24, 660, VIEW.width - 48, 52, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(242, 193, 78, 0.55)';
  rr(ctx, 24, 660, VIEW.width - 48, 52, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillText('SATCHEL', 42, 692);
  let sx = 130;
  for (const item of world.inventory) {
    const selected = world.selected === item.id;
    ctx.fillStyle = selected ? 'rgba(242, 193, 78, 0.25)' : 'rgba(255, 255, 255, 0.06)';
    rr(ctx, sx, 668, 44, 36, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.gold : 'rgba(242, 193, 78, 0.4)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    rr(ctx, sx, 668, 44, 36, 8);
    ctx.stroke();
    drawItemIcon(ctx, item.id, sx + 10, 672, 24);
    sx += 54;
  }
  // Empty slots stay visible, so the strip reads as a strip even at the start.
  for (let i = world.inventory.length; i < 3; i += 1) {
    ctx.strokeStyle = 'rgba(242, 193, 78, 0.18)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.5;
    rr(ctx, sx, 668, 44, 36, 8);
    ctx.stroke();
    ctx.setLineDash([]);
    sx += 54;
  }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '12px system-ui, sans-serif';
  const sel = world.selected ? world.inventory.find((i) => i.id === world.selected) : null;
  ctx.fillText(
    sel ? `${sel.name} — ${sel.blurb} (click a hotspot to use it)` : 'Click an object to carry it in hand, then click where it belongs.',
    320,
    692,
  );
  ctx.fillStyle = 'rgba(184, 169, 140, 0.8)';
  ctx.textAlign = 'right';
  ctx.fillText('1–4 hotspots · Tab cycle · Enter use · R restart · M mute', VIEW.width - 42, 692);
  ctx.textAlign = 'left';

  // The win banner, fading in over the first two seconds of the lit lamp.
  if (world.lampLit) {
    const a = Math.min(1, world.wonAt / 2);
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(8, 10, 18, 0.72)';
    rr(ctx, 380, 250, 520, 92, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    rr(ctx, 380, 250, 520, 92, 14);
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.font = '700 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE LIGHT IS LIT', 640, 296);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('The ships will see us tonight. Press R to keep again.', 640, 324);
    ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
  }
}

/** Paint one frame. `t` is seconds since the scene opened. */
export function render(ctx, world, t) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawSky(ctx, t, world.lampLit);
  drawSea(ctx, t);
  drawLighthouse(ctx, t, world);
  drawCottage(ctx, world);
  drawCrate(ctx, world);
  drawMaren(ctx, world, t);
  drawRain(ctx, t);
  drawHotspots(ctx, world, t);
  drawUI(ctx, world, t);
}

export { WALK_TO };
