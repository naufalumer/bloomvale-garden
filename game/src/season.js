// Bloomvale season — the 10-day Spring calendar, its weather and its bonuses.
// The season is the choice: strawberry pays double on Days 8-10, pumpkin pays
// best planted by Day 6. The calendar on screen shows every day's weather.

import { SEASON_DAYS, WEATHER, WEATHER_LABEL, WEATHER_ICON } from './config.js';

/** Weather for a day number (1-based). */
export function weatherForDay(day) {
  return WEATHER[Math.max(0, Math.min(SEASON_DAYS - 1, day - 1))];
}

export function weatherLabel(day) {
  return WEATHER_LABEL[weatherForDay(day)];
}

export function weatherIcon(day) {
  return WEATHER_ICON[weatherForDay(day)];
}

/** One calendar row: every day with its weather, today highlighted. */
export function calendarDays(today) {
  const days = [];
  for (let d = 1; d <= SEASON_DAYS; d++) {
    days.push({ day: d, weather: weatherForDay(d), icon: weatherIcon(d), isToday: d === today });
  }
  return days;
}

/** The season-bonus note printed on the calendar itself. */
export function seasonBonusNote(day) {
  if (day >= 8) return 'Strawberries pay double now!';
  if (day <= 6) return 'Pumpkins planted by Day 6 pay a bonus.';
  return 'Spring ends Day 10 — reach 120 coins!';
}

/** Is the season over after this day? */
export function seasonOver(day) {
  return day >= SEASON_DAYS;
}
