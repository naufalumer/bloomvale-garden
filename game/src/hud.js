// Bloomvale HUD — coins, seed + harvest inventory, season calendar, goal bar.
// The HUD is DOM over the canvas: tidy cream panels at the edges, the beds
// stay the hero. Every shot must show the inventory and the calendar.

import { CROP_ORDER, CROPS, GOAL_COINS, SEASON_DAYS, SEASON_NAME } from './config.js';
import { calendarDays, seasonBonusNote } from './season.js';
import { goalProgress } from './economy.js';
import { moistureLabel } from './soil.js';

let els = null;

/** Grab the HUD elements once (index.html holds them). */
export function bindHud() {
  els = {
    coins: document.getElementById('hud-coins'),
    day: document.getElementById('hud-day'),
    goalFill: document.getElementById('goal-fill'),
    goalText: document.getElementById('goal-text'),
    seeds: document.getElementById('seed-list'),
    harvest: document.getElementById('harvest-list'),
    calendar: document.getElementById('calendar-days'),
    bonus: document.getElementById('calendar-bonus'),
    toast: document.getElementById('toast'),
    banner: document.getElementById('banner'),
    bedInfo: document.getElementById('bed-info'),
  };
  return els;
}

function seedRow(state, id) {
  const crop = CROPS[id];
  const count = state.seeds[id] ?? 0;
  const selected = state.selectedSeed === id;
  const dot = `<span class="seed-dot" style="background:#${crop.color.toString(16).padStart(6, '0')}"></span>`;
  return `<button class="seed-row${selected ? ' selected' : ''}" data-seed="${id}" title="${crop.blurb}">${dot}<span class="seed-name">${crop.name}</span><span class="seed-meta">${crop.days}d · ${crop.seedCost}c</span><span class="seed-count">x${count}</span></button>`;
}

function harvestRow(id) {
  const crop = CROPS[id];
  return `<span class="harvest-chip"><span class="seed-dot" style="background:#${crop.color.toString(16).padStart(6, '0')}"></span>${crop.name}</span>`;
}

/** Refresh every HUD panel from the state. */
export function updateHud(state) {
  if (!els) return;
  els.coins.textContent = `${state.coins} 🪙`;
  els.day.textContent = `${SEASON_NAME} · Day ${state.day} of ${SEASON_DAYS}`;
  const pct = Math.round(goalProgress(state) * 100);
  els.goalFill.style.width = `${pct}%`;
  els.goalText.textContent = `Season goal: ${state.coins} / ${GOAL_COINS} coins`;
  els.seeds.innerHTML = CROP_ORDER.map((id) => seedRow(state, id)).join('');
  const harvested = CROP_ORDER.filter((id) => (state.harvest[id] ?? 0) > 0);
  els.harvest.innerHTML = harvested.length
    ? harvested.map((id) => `${harvestRow(id)} x${state.harvest[id]}`).join(' ')
    : '<span class="hud-dim">Nothing harvested yet — ripe crops go here.</span>';
  els.calendar.innerHTML = calendarDays(state.day).map((d) => (
    `<span class="cal-day${d.isToday ? ' today' : ''}" title="Day ${d.day}">${d.icon}<b>${d.day}</b></span>`
  )).join('');
  els.bonus.textContent = seasonBonusNote(state.day);
}

/** Show the hovered / nearest bed's status under the seed list. */
export function updateBedInfo(state, bedIndex) {
  if (!els) return;
  if (bedIndex < 0) {
    els.bedInfo.innerHTML = '<span class="hud-dim">Click a bed to plant, water or harvest.</span>';
    return;
  }
  const bed = state.beds[bedIndex];
  const lines = [`<b>Bed ${bedIndex + 1}</b> · soil ${moistureLabel(bed.moisture)} (${bed.moisture})`];
  if (bed.crop) {
    const crop = CROPS[bed.crop];
    lines.push(`${crop.name} — ${['Sprout', 'Leafy', 'Flowering', 'Ripe'][bed.stage]}${bed.stage === 3 ? ' ✨' : ''}`);
    if (bed.weeds) lines.push('🌿 Weedy — click to pull');
    if (bed.aphids) lines.push('🐛 Aphids — the ladybug can help');
  } else {
    lines.push(bed.weeds ? '🌿 Weedy — click to pull' : 'Empty — plant a seed!');
  }
  els.bedInfo.innerHTML = lines.join('<br>');
}

let toastTimer = 0;

/** A toast message, shown briefly at the bottom. */
export function showToast(text, ms = 2600) {
  if (!els) return;
  els.toast.textContent = text;
  els.toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => els.toast.classList.remove('show'), ms);
}

/** A big centre banner (day change, win, lose). */
export function showBanner(text, sub = '') {
  if (!els) return;
  els.banner.innerHTML = `<div class="banner-title">${text}</div>${sub ? `<div class="banner-sub">${sub}</div>` : ''}`;
  els.banner.classList.add('show');
  window.setTimeout(() => els.banner.classList.remove('show'), 2200);
}
