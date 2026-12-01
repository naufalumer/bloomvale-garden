// Bloomvale shots — deterministic staged screenshots (?shot=…&seed=1).
// Each shot sets the state, the world and the light for one moment of the
// season, then the game renders it: the same pattern as the survival build.
// Every shot shows beds at several stages, the can in hand, the seed +
// harvest inventory, and the season calendar on screen.

import { CROPS, START_SEEDS } from './config.js';
import { syncBedVisuals, BED_POSITIONS } from './world.js';
import { setTimeOfDay } from './render.js';
import { showToast, updateHud, updateBedInfo } from './hud.js';

/** A bed preset: [cropId, stage, growth, moisture, weeds, aphids]. */
function bedPreset(crop, stage, growth, moisture = 65, weeds = false, aphids = false) {
  return { crop, stage, growth, moisture, weeds, aphids, plantedDay: 1 };
}

function emptyBed(moisture = 60, weeds = false) {
  return { crop: null, stage: 0, growth: 0, moisture, weeds, aphids: false, plantedDay: 0 };
}

function applyBeds(state, presets) {
  state.beds = presets.map((p) => ({ ...p, pos: { x: 0, z: 0 } }));
  state.beds.forEach((bed, i) => {
    bed.pos = { ...BED_POSITIONS[i] };
  });
}

/** Stage one shot. Returns the time of day (0 morning … 1 dusk). */
export function stageShot(name, state, world, player, lights) {
  const { scene, sun, hemi } = lights;
  let timeOfDay = 0.15;
  state.phase = 'shot';
  state.rabbit = null;
  state.ladybug = null;
  state.stats = { harvested: 0, weedsPulled: 0, earnedToday: 0, soldToday: 0 };

  if (name === 'start') {
    // Day 1 morning: fresh beds, Moss facing the camera, full seed stock.
    state.day = 1;
    state.coins = 20;
    state.seeds = { ...START_SEEDS };
    state.harvest = { radish: 0, carrot: 0, strawberry: 0, sunflower: 0, pumpkin: 0 };
    state.selectedSeed = 'radish';
    applyBeds(state, [
      bedPreset('radish', 0, 0, 70), bedPreset('carrot', 0, 0, 70),
      emptyBed(65), emptyBed(55), emptyBed(65), emptyBed(60),
    ]);
    player.pos.set(-2.7, 0, 3.6);
    player.facing = 0.35;
    player.group.position.copy(player.pos);
    player.group.rotation.y = player.facing;
    timeOfDay = 0.1;
  } else if (name === 'play') {
    // Day 5 midday: beds at several stages at once, rabbit + ladybug + weeds.
    state.day = 5;
    state.coins = 47;
    state.seeds = { radish: 2, carrot: 1, strawberry: 1, sunflower: 1, pumpkin: 0 };
    state.harvest = { radish: 2, carrot: 1, strawberry: 0, sunflower: 0, pumpkin: 0 };
    state.selectedSeed = 'strawberry';
    applyBeds(state, [
      bedPreset('radish', 3, 1, 55), bedPreset('carrot', 2, 1, 70),
      bedPreset('strawberry', 1, 1, 65), bedPreset('sunflower', 3, 3, 60),
      bedPreset('pumpkin', 2, 2, 45), emptyBed(30, true),
    ]);
    state.rabbit = { bed: 0, timer: 20, nibbles: 0 };
    state.ladybug = { bed: 2, timer: 12 };
    player.pos.set(-1.5, 0, 3.2);
    player.facing = 0.3;
    player.group.position.copy(player.pos);
    player.group.rotation.y = player.facing;
    timeOfDay = 0.45;
  } else if (name === 'harvest') {
    // Day 8: ripe pumpkins + sunflowers, basket full, harvest burst, coins.
    state.day = 8;
    state.coins = 86;
    state.seeds = { radish: 1, carrot: 1, strawberry: 2, sunflower: 0, pumpkin: 0 };
    state.harvest = { radish: 2, carrot: 1, strawberry: 1, sunflower: 2, pumpkin: 1 };
    state.selectedSeed = 'pumpkin';
    applyBeds(state, [
      bedPreset('pumpkin', 3, 4, 60), bedPreset('sunflower', 3, 3, 65),
      bedPreset('strawberry', 3, 3, 70), bedPreset('carrot', 3, 2, 55),
      bedPreset('radish', 1, 0, 60), emptyBed(50),
    ]);
    state.stats.harvested = 7;
    state.stats.earnedToday = 20;
    player.pos.set(1.8, 0, 3.0);
    player.facing = Math.PI * 0.75;
    player.group.position.copy(player.pos);
    player.group.rotation.y = player.facing;
    timeOfDay = 0.35;
    showToast('Pumpkin harvested! +26 coins', 60000);
  } else if (name === 'season') {
    // Day 10 dusk: full garden, lantern glow, fireflies, goal nearly met.
    state.day = 10;
    state.coins = 112;
    state.seeds = { radish: 0, carrot: 1, strawberry: 1, sunflower: 0, pumpkin: 0 };
    state.harvest = { radish: 3, carrot: 2, strawberry: 2, sunflower: 1, pumpkin: 1 };
    state.selectedSeed = 'strawberry';
    applyBeds(state, [
      bedPreset('pumpkin', 3, 4, 55), bedPreset('sunflower', 2, 2, 60),
      bedPreset('strawberry', 3, 3, 65), bedPreset('carrot', 2, 1, 50),
      bedPreset('radish', 3, 1, 60), bedPreset('sunflower', 1, 1, 55),
    ]);
    state.stats.harvested = 9;
    player.pos.set(0, 0, 3.6);
    player.facing = 0.15;
    player.group.position.copy(player.pos);
    player.group.rotation.y = player.facing;
    timeOfDay = 0.95;
  } else {
    return stageShot('start', state, world, player, lights);
  }

  setTimeOfDay(sun, hemi, scene, timeOfDay);
  world.fireflies.material.opacity = timeOfDay > 0.8 ? 0.9 : 0;
  for (const light of world.lanternLights) light.intensity = timeOfDay > 0.8 ? 1.6 : 0;
  syncBedVisuals(state, world);
  updateHud(state);
  updateBedInfo(state, 0);
  return timeOfDay;
}
