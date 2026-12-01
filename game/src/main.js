// Bloomvale main — game bootstrap, loop, state machine, interactions.
// One file, one job: wire the systems together and run the frame loop.
// State lives here; soil/season/economy/pests/npcs/daynight own the rules.

import * as THREE from '../vendor/three.module.min.js';
import { CROPS, CROP_ORDER, START_COINS, START_SEEDS, GOAL_COINS, SEASON_DAYS } from './config.js';
import { makeRng } from './random.js';
import { createRenderer, createScene, createCameraRig, setTimeOfDay } from './render.js';
import { buildWorld, syncBedVisuals, BED_POSITIONS, HIVE_POS, BASKET_POS } from './world.js';
import { createPlayer, movePlayer, idlePlayer, nearestBed, faceToward } from './player.js';
import { createInput } from './input.js';
import { bindHud, updateHud, updateBedInfo, showToast, showBanner } from './hud.js';
import {
  startAudio, toggleMute, sfxPlant, sfxWater, sfxHarvest,
  sfxCoin, sfxWeed, sfxRabbit, sfxDayEnd, sfxError,
} from './audio.js';
import { plantSeed, buySeed, harvestBed, harvestTally, seedCost, goalReached } from './economy.js';
import { waterSoil } from './soil.js';
import { pullWeeds, shooRabbit, tickRabbit } from './pests.js';
import { tickLadybug } from './npcs.js';
import { endDay, daySummary, seasonResult } from './daynight.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? 1);
const rng = makeRng(seed * 7919 + 13);

// ---- state ----
const state = {
  day: 1,
  coins: START_COINS,
  seeds: { ...START_SEEDS },
  harvest: { radish: 0, carrot: 0, strawberry: 0, sunflower: 0, pumpkin: 0 },
  selectedSeed: 'radish',
  beds: BED_POSITIONS.map((p) => ({
    crop: null, stage: 0, growth: 0, moisture: 60,
    weeds: false, aphids: false, plantedDay: 0, pos: { ...p },
  })),
  phase: 'play',
  rabbit: null,
  ladybug: null,
  timeOfDay: 0.15,
  stats: { harvested: 0, weedsPulled: 0, earnedToday: 0, soldToday: 0 },
};

// ---- three setup ----
const canvas = document.getElementById('game');
const renderer = createRenderer(canvas);
const { scene, sun, hemi } = createScene();
const rig = createCameraRig();
const world = buildWorld(scene);
const player = createPlayer(scene);

// Raycast targets: beds, weeds, rabbit, basket, compost.
world.bedGroups.forEach((g, i) => { g.userData = { bedIndex: i }; });
world.bedWeedSlots.forEach((g, i) => { g.userData = { bedIndex: i, kind: 'weed' }; });
world.rabbitSlot.userData = { kind: 'rabbit' };
world.basket.userData = { kind: 'basket' };
world.bedCropSlots.forEach((g, i) => { g.userData = { bedIndex: i }; });

bindHud();
updateHud(state);
updateBedInfo(state, -1);
syncBedVisuals(state, world);
setTimeOfDay(sun, hemi, scene, state.timeOfDay);

// ---- particles: splash droplets, coin bursts, harvest sparkles ----
const particles = [];
function burst(x, y, z, color, n = 10, up = 2.2, spread = 1.2) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 8, 6),
      new THREE.MeshBasicMaterial({ color }),
    );
    m.position.set(x, y, z);
    scene.add(m);
    particles.push({
      mesh: m,
      vx: (Math.random() - 0.5) * spread,
      vy: up * (0.6 + Math.random() * 0.7),
      vz: (Math.random() - 0.5) * spread,
      life: 0.7,
    });
  }
}
function tickParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    p.vy -= 6 * dt;
    p.mesh.position.x += p.vx * dt;
    p.mesh.position.y += p.vy * dt;
    p.mesh.position.z += p.vz * dt;
    if (p.life <= 0 || p.mesh.position.y < 0.02) {
      scene.remove(p.mesh);
      particles.splice(i, 1);
    }
  }
}

// ---- bed actions: plant / water / harvest / pull, in that order ----
function actOnBed(bedIndex) {
  if (state.phase !== 'play' || bedIndex < 0) return;
  const bed = state.beds[bedIndex];
  const pos = BED_POSITIONS[bedIndex];
  faceToward(player, pos.x, pos.z);
  if (bed.weeds) {
    if (pullWeeds(state, bedIndex)) {
      sfxWeed();
      burst(pos.x + 0.9, 0.5, pos.z + 0.5, 0x2f6b2a, 8, 1.6);
      showToast(`Weeds pulled — +1 coin at the compost.`);
      syncBedVisuals(state, world);
      updateHud(state);
    }
    return;
  }
  if (bed.crop && bed.stage >= 3) {
    const got = harvestBed(state, bedIndex);
    if (got) {
      sfxHarvest();
      sfxCoin();
      burst(pos.x, 0.8, pos.z, 0xffd23c, 12, 2.6);
      burst(pos.x, 0.6, pos.z, CROPS[got.cropId].color, 8, 2.0);
      showToast(`${CROPS[got.cropId].name} harvested! +${got.price} coins`);
      syncBedVisuals(state, world);
      updateHud(state);
    }
    return;
  }
  if (bed.crop) {
    waterSoil(bed);
    sfxWater();
    burst(pos.x, 0.5, pos.z, 0x9fdcff, 14, 1.8, 1.6);
    showToast(`${CROPS[bed.crop].name} watered — soil is wet.`);
    syncBedVisuals(state, world);
    updateHud(state);
    return;
  }
  // Empty bed: plant the selected seed.
  const id = state.selectedSeed;
  if ((state.seeds[id] ?? 0) <= 0) {
    if (buySeed(state, id)) {
      showToast(`Bought a ${CROPS[id].name} seed for ${seedCost(id)} coins.`);
    } else {
      sfxError();
      showToast(`No ${CROPS[id].name} seeds — and not enough coins to buy one.`);
      updateHud(state);
      return;
    }
  }
  if (plantSeed(state, bedIndex, id)) {
    sfxPlant();
    burst(pos.x, 0.4, pos.z, CROPS[id].leaf, 8, 1.4);
    showToast(`${CROPS[id].name} planted — ${CROPS[id].blurb}`);
    syncBedVisuals(state, world);
    updateHud(state);
  }
}

// ---- day end ----
let duskT = -1;
function endDayFlow() {
  if (state.phase !== 'play' || duskT >= 0) return;
  state.phase = 'dusk';
  duskT = 0;
  sfxDayEnd();
  showToast('The day ends — dusk falls over Bloomvale…');
}

function finishDusk() {
  const earned = state.stats.earnedToday;
  const harvested = state.stats.harvested;
  const weeds = state.stats.weedsPulled;
  const notes = endDay(state, rng, HIVE_POS);
  state.stats = { harvested: 0, weedsPulled: 0, earnedToday: 0, soldToday: 0 };
  const result = seasonResult(state);
  if (result === 'won') {
    state.phase = 'over';
    showBanner('🌻 Season complete — you win!', `Bloomvale blooms with ${state.coins} coins. The goal was ${GOAL_COINS}.`);
    showToast(`You reached the season goal with ${state.coins} coins!`);
  } else if (result === 'lost') {
    state.phase = 'over';
    showBanner('🥀 Season over', `You finished with ${state.coins} coins — the goal was ${GOAL_COINS}. Try again!`);
    showToast('The season ended below the goal. Plant earlier next time!');
  } else {
    state.phase = 'play';
    state.timeOfDay = 0.15;
    setTimeOfDay(sun, hemi, scene, state.timeOfDay);
    world.fireflies.material.opacity = 0;
    for (const light of world.lanternLights) light.intensity = 0;
    const summary = daySummary({ ...state, stats: { harvested, weedsPulled: weeds, earnedToday: earned, soldToday: 0 } }, notes);
    showBanner(`Day ${state.day} of ${SEASON_DAYS}`, summary);
    if (notes.length) showToast(notes[0]);
  }
  syncBedVisuals(state, world);
  updateHud(state);
}

// ---- input ----
const input = createInput(canvas, rig, {
  onAction() {
    startAudio();
    actOnBed(nearestBed(player, BED_POSITIONS));
    updateBedInfo(state, nearestBed(player, BED_POSITIONS));
  },
  onClick(raycaster) {
    startAudio();
    const hits = raycaster.intersectObjects(scene.children, true);
    for (const hit of hits) {
      let obj = hit.object;
      while (obj) {
        const ud = obj.userData;
        if (ud && ud.kind === 'rabbit') {
          if (shooRabbit(state)) {
            sfxRabbit();
            showToast('Shooed! The rabbit hops away — crop saved.');
            syncBedVisuals(state, world);
          }
          return;
        }
        if (ud && ud.kind === 'basket') {
          sfxCoin();
          showToast(harvestTally(state));
          return;
        }
        if (ud && typeof ud.bedIndex === 'number') {
          actOnBed(ud.bedIndex);
          updateBedInfo(state, ud.bedIndex);
          return;
        }
        obj = obj.parent;
      }
    }
  },
  onEndDay() { startAudio(); endDayFlow(); },
  onSell() { showToast(harvestTally(state)); },
  onMute() {
    const m = toggleMute();
    showToast(m ? 'Sound off.' : 'Sound on.');
  },
  onSelectSeed(n) {
    state.selectedSeed = CROP_ORDER[n];
    updateHud(state);
    showToast(`${CROPS[state.selectedSeed].name} seeds selected.`);
  },
});

// Seed rows: click to select; click an empty packet to buy one.
document.getElementById('seed-list').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-seed]');
  if (!btn) return;
  startAudio();
  const id = btn.dataset.seed;
  state.selectedSeed = id;
  if ((state.seeds[id] ?? 0) <= 0) {
    if (buySeed(state, id)) showToast(`Bought a ${CROPS[id].name} seed for ${seedCost(id)} coins.`);
    else showToast(`Not enough coins for a ${CROPS[id].name} seed.`);
  }
  updateHud(state);
});
document.getElementById('btn-end-day').addEventListener('click', () => { startAudio(); endDayFlow(); });
document.getElementById('btn-mute').addEventListener('click', () => {
  startAudio();
  const m = toggleMute();
  showToast(m ? 'Sound off.' : 'Sound on.');
});
document.getElementById('btn-basket').addEventListener('click', () => { startAudio(); showToast(harvestTally(state)); });

// ---- shots: stage and freeze ----
if (shotName) {
  stageShot(shotName, state, world, player, { scene, sun, hemi });
  state.phase = 'shot';
  // Frame the shot: a lower camera so Moss's face (not just his hat) shows.
  const shotCam = {
    start: { elevation: 0.55, distance: 11.5 },
    play: { elevation: 0.6, distance: 12 },
    harvest: { elevation: 0.6, distance: 12 },
    season: { elevation: 0.75, distance: 13 },
  }[shotName] ?? { elevation: 0.7, distance: 12 };
  rig.elevation = shotCam.elevation;
  rig.distance = shotCam.distance;
  rig.update();
  document.getElementById('btn-end-day').style.display = 'none';
} else {
  showBanner('Welcome to Bloomvale!', 'Plant, water, harvest — reach 120 coins by Day 10.');
}

// ---- frame loop ----
const clock = new THREE.Clock();
let firstFrame = true;
let beeAngle = 0;
let robinT = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  if (state.phase === 'play') {
    const { x, z } = input.axes();
    if (x || z) movePlayer(player, x, z, dt);
    else idlePlayer(player);
    // Rabbit nibbles on its timer.
    const eaten = tickRabbit(state, dt);
    if (eaten) {
      sfxRabbit();
      showToast(`The rabbit nibbled your ripe ${CROPS[eaten].name}!`);
      syncBedVisuals(state, world);
    }
    tickLadybug(state, dt);
  }

  // Dusk animation: the light sinks over 1.8 s, then the day turns over.
  if (state.phase === 'dusk' && duskT >= 0) {
    duskT += dt / 1.8;
    const k = Math.min(1, duskT);
    state.timeOfDay = 0.15 + k * 0.85;
    setTimeOfDay(sun, hemi, scene, state.timeOfDay);
    world.fireflies.material.opacity = k * 0.9;
    for (const light of world.lanternLights) light.intensity = k * 1.6;
    if (duskT >= 1) {
      duskT = -1;
      finishDusk();
    }
  }

  // Ripe crops bounce gently; bees orbit the hive; the robin hops the fence.
  state.beds.forEach((bed, i) => {
    const slot = world.bedCropSlots[i];
    if (bed.crop && bed.stage === 3) {
      const s = 1 + Math.sin(t * 4 + i) * 0.04;
      slot.scale.setScalar(s);
    } else {
      slot.scale.setScalar(1);
    }
  });
  beeAngle += dt * 0.9;
  world.beeSlots.forEach((bee, i) => {
    const a = beeAngle + (i * Math.PI * 2) / 3;
    bee.position.set(
      HIVE_POS.x + Math.cos(a) * 1.1,
      0.9 + Math.sin(t * 3 + i) * 0.15,
      HIVE_POS.z + Math.sin(a) * 1.1,
    );
    bee.rotation.y = -a;
  });
  if (world.robin) {
    robinT += dt * 0.12;
    const rx = Math.sin(robinT) * 5;
    world.robin.position.set(rx, 0.75 + Math.abs(Math.sin(t * 6)) * 0.08, -5.6);
    world.robin.rotation.y = Math.cos(robinT) >= 0 ? 0 : Math.PI;
  }
  // Fireflies drift.
  if (world.fireflies.material.opacity > 0) {
    const pos = world.fireflies.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      pos.setY(i, 0.4 + Math.abs(Math.sin(t * 0.7 + i)) * 1.2);
    }
    pos.needsUpdate = true;
  }

  tickParticles(dt);
  renderer.render(scene, rig.camera);
  if (firstFrame) {
    firstFrame = false;
    window.__bloomvaleReady = true;
  }
}
animate();

window.addEventListener('resize', () => {
  rig.camera.aspect = window.innerWidth / window.innerHeight;
  rig.camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
