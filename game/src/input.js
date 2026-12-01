// Bloomvale input — keyboard + mouse, orbit camera.
// WASD/arrows move Moss, Space acts on the bed he faces, 1-5 pick a seed,
// E ends the day, B sells the harvest. Click a bed to plant/water/harvest,
// a weed to pull it, the rabbit to shoo it, the basket to sell. Drag orbits
// the camera, scroll zooms. A drag is not a click (movement threshold).

import * as THREE from '../vendor/three.module.min.js';

export function createInput(canvas, rig, handlers) {
  const keys = new Set();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let dragStart = null;
  let dragging = false;
  let downPos = null;

  const keymap = {
    KeyW: 'up', ArrowUp: 'up',
    KeyS: 'down', ArrowDown: 'down',
    KeyA: 'left', ArrowLeft: 'left',
    KeyD: 'right', ArrowRight: 'right',
  };

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (keymap[e.code]) {
      keys.add(keymap[e.code]);
      e.preventDefault();
      return;
    }
    if (e.code === 'Space') { handlers.onAction(); e.preventDefault(); }
    if (e.code === 'KeyE') handlers.onEndDay();
    if (e.code === 'KeyB') handlers.onSell();
    if (e.code === 'KeyM') handlers.onMute();
    if (e.code.startsWith('Digit')) {
      const n = Number(e.code.slice(5));
      if (n >= 1 && n <= 5) handlers.onSelectSeed(n - 1);
    }
  });
  window.addEventListener('keyup', (e) => {
    if (keymap[e.code]) keys.delete(keymap[e.code]);
  });

  /** Current movement axes from the held keys. */
  function axes() {
    let x = 0, z = 0;
    if (keys.has('left')) x -= 1;
    if (keys.has('right')) x += 1;
    if (keys.has('up')) z -= 1;
    if (keys.has('down')) z += 1;
    return { x, z };
  }

  function setPointer(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  canvas.addEventListener('pointerdown', (e) => {
    downPos = { x: e.clientX, y: e.clientY };
    dragStart = { x: e.clientX, y: e.clientY, az: rig.azimuth, el: rig.elevation };
    dragging = false;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragStart) return;
    const dx = e.clientX - dragStart.x, dy = e.clientY - dragStart.y;
    if (Math.abs(dx) + Math.abs(dy) > 6) dragging = true;
    if (dragging) {
      rig.azimuth = dragStart.az - dx * 0.005;
      rig.elevation = Math.max(0.25, Math.min(1.35, dragStart.el + dy * 0.004));
      rig.update();
    }
  });
  canvas.addEventListener('pointerup', (e) => {
    if (dragStart && !dragging && downPos) {
      setPointer(e);
      raycaster.setFromCamera(pointer, rig.camera);
      handlers.onClick(raycaster);
    }
    dragStart = null;
    dragging = false;
    downPos = null;
  });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    rig.distance = Math.max(8, Math.min(20, rig.distance + e.deltaY * 0.01));
    rig.update();
  }, { passive: false });

  return { axes };
}
