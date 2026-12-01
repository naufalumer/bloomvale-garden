// Bloomvale world — the garden layout: beds, fence, path, props placement.
// Two columns of three raised beds flank the sandy path; the pond sits in the
// back-right corner, the gate at the path's south end, the beehive on the
// right edge (its bees boost the beds near it), the scarecrow on the left.

import * as THREE from '../vendor/three.module.min.js';
import { buildGround } from './assets/ground.js';
import { buildBed, soilColor } from './assets/bed.js';
import { buildCrop } from './assets/crops.js';
import { buildWeeds, buildRabbit, buildAphids } from './assets/pests.js';
import { buildLadybug, buildRobin, buildBee } from './assets/friends.js';
import {
  buildScarecrow, buildBeehive, buildFence, buildGate,
  buildCompost, buildLantern, buildHarvestBasket,
} from './assets/props.js';

/** Bed positions: 2 columns x 3 rows, flanking the path at x = 0. */
export const BED_POSITIONS = [
  { x: -4.6, z: -2.6 }, { x: 4.6, z: -2.6 },
  { x: -4.6, z: 0 }, { x: 4.6, z: 0 },
  { x: -4.6, z: 2.6 }, { x: 4.6, z: 2.6 },
];

export const HIVE_POS = { x: 6.5, z: 0.5 };
export const BASKET_POS = { x: 6.5, z: 4.3 };
export const GATE_POS = { x: 0, z: 5.4 };

/** Build the whole static garden. Returns handles the game keeps. */
export function buildWorld(scene) {
  const world = {
    bedGroups: [],
    bedSoilMats: [],
    bedCropSlots: [],
    bedWeedSlots: [],
    bedAphidSlots: [],
    rabbitSlot: new THREE.Group(),
    ladybugSlot: new THREE.Group(),
    beeSlots: [],
    robin: null,
    lanternLights: [],
    fireflies: null,
    basket: null,
    gate: null,
  };

  scene.add(buildGround());

  // Raised beds, one group each, with a slot for the crop meshes.
  BED_POSITIONS.forEach((pos, i) => {
    const bedGroup = buildBed(60);
    bedGroup.position.set(pos.x, 0, pos.z);
    scene.add(bedGroup);
    world.bedGroups.push(bedGroup);
    // The soil slab material, for moisture tint updates.
    const soilMesh = bedGroup.children.find((c) => c.geometry && c.geometry.type === 'BoxGeometry' && c.position.y === 0.14);
    world.bedSoilMats.push(soilMesh ? soilMesh.material : null);
    const cropSlot = new THREE.Group();
    cropSlot.position.set(pos.x, 0.28, pos.z);
    scene.add(cropSlot);
    world.bedCropSlots.push(cropSlot);
    const weedSlot = new THREE.Group();
    weedSlot.position.set(pos.x + 0.9, 0.28, pos.z + 0.5);
    scene.add(weedSlot);
    world.bedWeedSlots.push(weedSlot);
    const aphidSlot = new THREE.Group();
    aphidSlot.position.set(pos.x - 0.9, 0.5, pos.z - 0.4);
    scene.add(aphidSlot);
    world.bedAphidSlots.push(aphidSlot);
  });

  // Fence: full north run, two side runs, south run split for the gate gap.
  const fenceN = buildFence(15.2);
  fenceN.position.set(0, 0, -5.6);
  scene.add(fenceN);
  const fenceW = buildFence(11.2);
  fenceW.rotation.y = Math.PI / 2;
  fenceW.position.set(-7.6, 0, 0);
  scene.add(fenceW);
  const fenceE = buildFence(11.2);
  fenceE.rotation.y = Math.PI / 2;
  fenceE.position.set(7.6, 0, 0);
  scene.add(fenceE);
  for (const [cx, len] of [[-4.4, 6.4], [4.4, 6.4]]) {
    const fenceS = buildFence(len);
    fenceS.position.set(cx, 0, 5.6);
    scene.add(fenceS);
  }

  // Gate at the path's south end, facing into the garden.
  const gate = buildGate();
  gate.position.set(GATE_POS.x, 0, GATE_POS.z);
  gate.rotation.y = Math.PI;
  scene.add(gate);
  world.gate = gate;

  // Props: scarecrow left, beehive right, compost front-left, basket front-right.
  const scarecrow = buildScarecrow();
  scarecrow.position.set(-6.5, 0, -1.5);
  scarecrow.rotation.y = 0.5;
  scene.add(scarecrow);
  const hive = buildBeehive();
  hive.position.set(HIVE_POS.x, 0, HIVE_POS.z);
  scene.add(hive);
  const compost = buildCompost();
  compost.position.set(-6.5, 0, 4.3);
  scene.add(compost);
  const basket = buildHarvestBasket();
  basket.position.set(BASKET_POS.x, 0, BASKET_POS.z);
  scene.add(basket);
  world.basket = basket;

  // Lanterns flanking the path near the gate.
  for (const [lx, lz] of [[-1.4, 4.9], [1.4, 4.9], [-6.5, -4.5]]) {
    const lantern = buildLantern();
    lantern.position.set(lx, 0, lz);
    scene.add(lantern);
    lantern.traverse((c) => {
      if (c.name === 'lanternLight') world.lanternLights.push(c);
    });
  }

  // Robin on the north fence, bees orbiting the hive.
  const robin = buildRobin();
  robin.position.set(-3, 0.75, -5.6);
  scene.add(robin);
  world.robin = robin;
  for (let i = 0; i < 3; i++) {
    const bee = buildBee();
    scene.add(bee);
    world.beeSlots.push(bee);
  }

  // Fireflies (hidden by day): tiny glowing points for dusk.
  const fireflyGeo = new THREE.BufferGeometry();
  const fireflyPos = new Float32Array(24 * 3);
  for (let i = 0; i < 24; i++) {
    fireflyPos[i * 3] = (Math.random() - 0.5) * 14;
    fireflyPos[i * 3 + 1] = 0.4 + Math.random() * 1.2;
    fireflyPos[i * 3 + 2] = (Math.random() - 0.5) * 10;
  }
  fireflyGeo.setAttribute('position', new THREE.BufferAttribute(fireflyPos, 3));
  const fireflies = new THREE.Points(
    fireflyGeo,
    new THREE.PointsMaterial({ color: 0xffe89a, size: 0.09, transparent: true, opacity: 0 }),
  );
  scene.add(fireflies);
  world.fireflies = fireflies;

  scene.add(world.rabbitSlot);
  scene.add(world.ladybugSlot);
  return world;
}

/** Rebuild every bed's crop / weed / aphid meshes from the state. */
export function syncBedVisuals(state, world) {
  state.beds.forEach((bed, i) => {
    const slot = world.bedCropSlots[i];
    while (slot.children.length) slot.remove(slot.children[0]);
    if (bed.crop) {
      // One crop mesh per planting spot is too many; show one per bed at the
      // centre spot, scaled to the bed, plus two smaller ones at the sides.
      const main = buildCrop(bed.crop, bed.stage);
      main.position.set(0, 0, 0);
      slot.add(main);
      const left = buildCrop(bed.crop, Math.max(0, bed.stage - 1));
      left.position.set(-1.0, 0, 0.45);
      left.scale.setScalar(0.85);
      slot.add(left);
      const right = buildCrop(bed.crop, Math.max(0, bed.stage - 1));
      right.position.set(1.0, 0, -0.45);
      right.scale.setScalar(0.85);
      slot.add(right);
      if (bed.stage === 3) {
        // Ripe crops glow and bounce: a warm light over the bed.
        const glow = new THREE.PointLight(0xffd23c, 0.7, 2.2);
        glow.position.set(0, 0.7, 0);
        slot.add(glow);
      }
    }
    // Moisture tint on the soil slab.
    const mat = world.bedSoilMats[i];
    if (mat) mat.color.copy(soilColor(bed.moisture));
    // Weeds mesh.
    const weedSlot = world.bedWeedSlots[i];
    while (weedSlot.children.length) weedSlot.remove(weedSlot.children[0]);
    if (bed.weeds) weedSlot.add(buildWeeds());
    // Aphids mesh.
    const aphidSlot = world.bedAphidSlots[i];
    while (aphidSlot.children.length) aphidSlot.remove(aphidSlot.children[0]);
    if (bed.aphids) aphidSlot.add(buildAphids());
  });

  // Rabbit mesh on its target bed.
  while (world.rabbitSlot.children.length) world.rabbitSlot.remove(world.rabbitSlot.children[0]);
  if (state.rabbit) {
    const pos = BED_POSITIONS[state.rabbit.bed];
    const rabbit = buildRabbit();
    rabbit.position.set(pos.x + 0.8, 0.28, pos.z + 0.4);
    world.rabbitSlot.add(rabbit);
  }
  // Ladybug mesh on its bed.
  while (world.ladybugSlot.children.length) world.ladybugSlot.remove(world.ladybugSlot.children[0]);
  if (state.ladybug) {
    const pos = BED_POSITIONS[state.ladybug.bed];
    const bug = buildLadybug();
    bug.position.set(pos.x - 0.6, 0.55, pos.z - 0.3);
    bug.scale.setScalar(1.4);
    world.ladybugSlot.add(bug);
  }
}
