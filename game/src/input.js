// Lantern of the Lost Tide — mouse and keyboard, both first-class.
// The canvas is scaled to fit the window, so every pointer position is
// mapped back into the 1280x720 logical stage before a hotspot is tested.
// Inventory slots live in the same logical space, so a click on a slot
// selects the object and a click on a hotspot tries to use it.

import { HOTSPOTS, VIEW } from './config.js';
import { hotspotAt, selectItem, useHotspot } from './world.js';

/** Inventory slot rects, in logical pixels — the same numbers render.js draws. */
export function slotRect(index) {
  return { x: 130 + index * 54, y: 668, w: 44, h: 36 };
}

export function attachInput(canvas, world, sfx, onRestart) {
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function fit() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    scale = Math.min(w / VIEW.width, h / VIEW.height);
    offsetX = (w - VIEW.width * scale) / 2;
    offsetY = (h - VIEW.height * scale) / 2;
    canvas.style.width = `${VIEW.width * scale}px`;
    canvas.style.height = `${VIEW.height * scale}px`;
    canvas.style.left = `${offsetX}px`;
    canvas.style.top = `${offsetY}px`;
  }

  function toLogical(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) / (r.width / VIEW.width),
      y: (e.clientY - r.top) / (r.height / VIEW.height),
    };
  }

  function announce() {
    const status = document.getElementById('status');
    if (status) status.textContent = world.dialogue;
  }

  canvas.addEventListener('pointermove', (e) => {
    const p = toLogical(e);
    const h = hotspotAt(p.x, p.y, world);
    const next = h ? h.id : null;
    if (next !== world.hover) {
      world.hover = next;
      if (next) sfx.hover();
      canvas.style.cursor = next ? 'pointer' : 'default';
    }
  });

  canvas.addEventListener('pointerdown', (e) => {
    sfx.unlock();
    const p = toLogical(e);
    // Inventory first: a click on a slot selects the object.
    for (let i = 0; i < world.inventory.length; i += 1) {
      const r = slotRect(i);
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) {
        sfx.click();
        selectItem(world, world.inventory[i].id);
        announce();
        return;
      }
    }
    const h = hotspotAt(p.x, p.y, world);
    if (h) {
      sfx.click();
      useHotspot(world, h.id, sfx);
      announce();
    }
  });

  window.addEventListener('keydown', (e) => {
    sfx.unlock();
    if (e.key >= '1' && e.key <= '4') {
      const h = HOTSPOTS[Number(e.key) - 1];
      world.focus = Number(e.key) - 1;
      sfx.click();
      useHotspot(world, h.id, sfx);
      announce();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      world.focus = (world.focus + (e.shiftKey ? HOTSPOTS.length - 1 : 1)) % HOTSPOTS.length;
      world.hover = HOTSPOTS[world.focus].id;
      sfx.hover();
      return;
    }
    if (e.key === 'Enter') {
      const h = HOTSPOTS[world.focus];
      sfx.click();
      useHotspot(world, h.id, sfx);
      announce();
      return;
    }
    if (e.key === 'i' || e.key === 'I') {
      if (world.inventory.length > 0) {
        const idx = world.selected
          ? (world.inventory.findIndex((i) => i.id === world.selected) + 1) % world.inventory.length
          : 0;
        sfx.click();
        selectItem(world, world.inventory[idx].id);
        announce();
      }
      return;
    }
    if (e.key === 'm' || e.key === 'M') {
      const m = sfx.toggleMute();
      world.dialogue = m ? 'Hush. Only the sea now.' : 'The sea comes back. Key, oil, flame.';
      announce();
      return;
    }
    if ((e.key === 'r' || e.key === 'R') && world.lampLit) {
      onRestart();
    }
  });

  window.addEventListener('resize', fit);
  fit();
  return { fit };
}
