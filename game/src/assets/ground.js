// Bloomvale ground — the garden plot itself.
// A fenced square of soft grass, a sandy path, grass tufts, wildflowers and
// a corner pond. Rounded forms throughout; the pond is a glossy blue disc
// sunk into a sandy rim, never a flat plane.

import * as THREE from '../../vendor/three.module.min.js';
import { COLORS, std, gloss, ball, squashedBall, tube, cone, group } from '../materials.js';
import { makeRng } from '../random.js';

/** A grass tuft: three tapered cones fanning out. */
export function grassTuft(x, z, s = 1) {
  const g = group();
  for (let i = -1; i <= 1; i++) {
    g.add(cone(0.05 * s, 0.22 * s, 0x7ec850, { x: x + i * 0.06 * s, y: 0.11 * s, z, rz: i * 0.25 }));
  }
  return g;
}

/** A wildflower: stem, five round petals, yellow centre. */
export function wildflower(x, z, petalColor) {
  const g = group();
  g.add(tube(0.012, 0.015, 0.22, 0x4f9e3a, { x, y: 0.11, z }));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    g.add(squashedBall(0.035, petalColor, { x: x + Math.cos(a) * 0.045, y: 0.24, z: z + Math.sin(a) * 0.045, sy: 0.5 }));
  }
  g.add(ball(0.025, 0xffd23c, { x, y: 0.25, z }));
  return g;
}

/** The garden ground: 16x12 grass slab with a sandy path and a corner pond. */
export function buildGround() {
  const g = group();
  const rng = makeRng(7);

  // Grass slab: a thick rounded slab with a soft earth edge underneath.
  const slab = squashedBall(1, 0x8fd35f, { y: -0.06, sy: 0.09, sx: 8.2, sz: 6.2 });
  g.add(slab);
  const earth = squashedBall(1, 0x6e4525, { y: -0.22, sy: 0.07, sx: 8.0, sz: 6.0 });
  g.add(earth);

  // Sandy path: a chain of overlapping flattened discs down the middle.
  for (let i = 0; i < 9; i++) {
    const z = -4.6 + i * 1.15;
    g.add(squashedBall(0.55, 0xe8d5a8, { x: 0, y: 0.02, z, sy: 0.08, sx: 1.15, sz: 1.3 }));
  }
  // Path edging stones.
  for (let i = 0; i < 8; i++) {
    const z = -4.2 + i * 1.2;
    g.add(squashedBall(0.09, 0xd8d2c4, { x: -0.62, y: 0.05, z, sy: 0.6 }));
    g.add(squashedBall(0.09, 0xd8d2c4, { x: 0.62, y: 0.05, z, sy: 0.6 }));
  }

  // Corner pond (back right): sandy rim ring + glossy blue water disc + lily pads.
  const pond = group();
  pond.add(squashedBall(1.15, 0xe8d5a8, { y: 0.02, sy: 0.08, sx: 1, sz: 0.85 }));
  const water = squashedBall(0.95, 0x7ec8e8, { mat: gloss(0x7ec8e8, { rough: 0.12 }), y: 0.05, sy: 0.07, sx: 1, sz: 0.85 });
  pond.add(water);
  pond.add(squashedBall(0.16, 0x4f9e3a, { x: -0.35, y: 0.07, z: 0.15, sy: 0.25 }));
  pond.add(squashedBall(0.12, 0x4f9e3a, { x: 0.3, y: 0.07, z: -0.2, sy: 0.25 }));
  pond.add(ball(0.05, 0xff9ec4, { x: -0.35, y: 0.1, z: 0.15 }));
  pond.add(ball(0.06, 0xffffff, { x: 0.3, y: 0.1, z: -0.2 }));
  pond.position.set(5.6, 0, -3.6);
  g.add(pond);

  // Grass tufts scattered (seeded, deterministic).
  for (let i = 0; i < 26; i++) {
    const x = rng.float(-7.4, 7.4);
    const z = rng.float(-5.2, 5.2);
    if (Math.abs(x) < 1.1 && z > -5) continue; // keep the path clear
    if (Math.abs(x) < 4.6 && Math.abs(z) < 3.4) continue; // keep the beds clear
    g.add(grassTuft(x, z, rng.float(0.7, 1.3)));
  }
  // Wildflowers around the edges.
  const petalColors = [0xff9ec4, 0xffd23c, 0xffffff, 0x9b7ede];
  for (let i = 0; i < 12; i++) {
    const edge = i % 4;
    let x, z;
    if (edge === 0) { x = rng.float(-7, 7); z = -5.3; }
    else if (edge === 1) { x = rng.float(-7, 7); z = 5.3; }
    else if (edge === 2) { x = -7.4; z = rng.float(-5, 5); }
    else { x = 7.4; z = rng.float(-5, 5); }
    g.add(wildflower(x, z, petalColors[i % petalColors.length]));
  }
  return g;
}
