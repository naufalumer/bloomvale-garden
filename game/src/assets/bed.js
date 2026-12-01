// Bloomvale bed — a raised wooden bed with dark soil and 3x2 planting spots.
// The soil tint shows moisture at a glance: dry pale, wet dark. The bed is
// 3.4 wide x 2.2 deep; spots are where crops are planted (world.js lays them out).

import * as THREE from '../../vendor/three.module.min.js';
import { COLORS, std, ball, squashedBall, tube, box, group } from '../materials.js';
import { SOIL } from '../config.js';

/** Soil colour for a moisture value 0-100: pale dry -> rich dark wet. */
export function soilColor(moisture) {
  const t = Math.max(0, Math.min(100, moisture)) / 100;
  const dry = new THREE.Color(COLORS.soilDry);
  const wet = new THREE.Color(COLORS.soilWet);
  return dry.lerp(wet, t);
}

/** One planting spot: a soft soil mound with a tiny rim. */
export function plantingSpot(moisture = 60) {
  const g = group();
  const mound = squashedBall(0.3, 0x8a5a33, { mat: std(soilColor(moisture), { rough: 0.95 }), y: 0.02, sy: 0.28, sx: 1, sz: 0.8 });
  g.add(mound);
  // A few soil crumbs for texture.
  g.add(ball(0.045, 0x6e4525, { x: -0.12, y: 0.06, z: 0.05 }));
  g.add(ball(0.04, 0x6e4525, { x: 0.14, y: 0.06, z: -0.06 }));
  g.add(ball(0.035, 0x6e4525, { x: 0.02, y: 0.06, z: 0.12 }));
  return g;
}

/** A raised bed, 3.4 x 2.2, with 6 planting spots. Moisture tints the soil. */
export function buildBed(moisture = 60) {
  const bed = group();
  const woodMat = std(COLORS.wood, { rough: 0.8 });
  const woodDark = std(COLORS.woodDark, { rough: 0.8 });

  // Wooden frame: four chunky planks with rounded post caps at the corners.
  bed.add(box(3.4, 0.32, 0.18, COLORS.wood, { mat: woodMat, y: 0.16, z: -1.01 }));
  bed.add(box(3.4, 0.32, 0.18, COLORS.wood, { mat: woodMat, y: 0.16, z: 1.01 }));
  bed.add(box(0.18, 0.32, 1.84, COLORS.wood, { mat: woodMat, x: -1.61, y: 0.16 }));
  bed.add(box(0.18, 0.32, 1.84, COLORS.wood, { mat: woodMat, x: 1.61, y: 0.16 }));
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      bed.add(ball(0.13, COLORS.woodDark, { mat: woodDark, x: sx * 1.61, y: 0.36, z: sz * 1.01 }));
    }
  }
  // Soil slab inside the frame, tinted by moisture.
  const soil = box(3.05, 0.26, 1.85, 0x8a5a33, { mat: std(soilColor(moisture), { rough: 0.95 }), y: 0.14 });
  bed.add(soil);
  // Six planting spots in a 3x2 grid.
  for (let ix = 0; ix < 3; ix++) {
    for (let iz = 0; iz < 2; iz++) {
      const spot = plantingSpot(moisture);
      spot.position.set(-1.0 + ix * 1.0, 0.27, -0.45 + iz * 0.9);
      bed.add(spot);
    }
  }
  return bed;
}
