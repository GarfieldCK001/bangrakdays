import { dailyActivity } from './daily-activities.js';

export const DAY_MINUTES = 1080;
const PERIOD_MINUTES = 360;
const MINUTES_PER_REAL_SECOND = 12;
export const CLOCK_RATES = Object.freeze([1, 2, 4, 8, 12, 24]);
export const FAST_CLOCK_RATE = 8;
const DURATIONS = {
  'work-shift': 480,
  'business-order': 165,
  'business-delegate': 75,
  'business-upgrade': 60,
  learn: 90,
  rest: 100,
  'health-rest': 105,
  'health-clinic': 120,
  community: 65,
};

export function actionMinutes(id, slots) {
  if (!slots) return 0;
  if (DURATIONS[id]) return DURATIONS[id];
  const routine = dailyActivity(id);
  if (routine) return routine.minutes;
  if (id.startsWith('job-')) return 35;
  if (id.startsWith('business-')) return 100;
  if (id.startsWith('gig-')) return 150;
  return 30;
}

export function activityProgress(run) {
  const { activity, clockMinute } = run;
  if (!activity) return 0;
  const oldDuration = activity.id === 'work-shift' ? 150
    : activity.id === 'business-order' ? 90
    : activity.id.startsWith('gig-') ? 75 : actionMinutes(activity.id, 1);
  const started = activity.started ?? Math.max(0, activity.until - oldDuration);
  return Math.max(0, Math.min(1, (clockMinute - started) / Math.max(1, activity.until - started)));
}

export function nowHour(run) {
  return 6 + (run.clockMinute ?? 0) / 60;
}

export class GameClock {
  constructor() {
    this.remainder = 0;
    this.lastSample = null;
  }

  resetSample() {
    this.lastSample = null;
    this.remainder = 0;
  }

  sample(now, sim, speed, lang) {
    const delta = this.lastSample === null ? 0 : Math.max(0, Math.min(750, now - this.lastSample));
    this.lastSample = now;
    if (!sim || !CLOCK_RATES.includes(speed) || sim.lifecyclePaused || sim.healthStatus?.symptomsPending || sim.currentEvent || sim.saveState === 'conflict') {
      this.remainder = 0;
      return [];
    }
    this.remainder += delta * speed * MINUTES_PER_REAL_SECOND / 1000;
    const minutes = Math.floor(this.remainder);
    this.remainder -= minutes;
    return this.advance(sim, minutes, lang, { holdAfterActivity: speed >= FAST_CLOCK_RATE });
  }

  canSchedule(run, duration) {
    return !run.activity && (run.clockMinute ?? 0) + duration < DAY_MINUTES;
  }

  canSleep(sim) {
    return Boolean(sim?.run.prologueSeen && !sim.run.activity && sim.run.clockMinute < DAY_MINUTES &&
      !sim.lifecyclePaused && !sim.healthStatus.symptomsPending && !sim.currentEvent && sim.saveState !== 'conflict');
  }

  sleepUntilTomorrow(sim, lang) {
    if (!this.canSleep(sim) || !sim.checkSave()) return [];
    this.resetSample();
    return this.advance(sim, DAY_MINUTES - sim.run.clockMinute, lang);
  }

  schedule(sim, action, lang) {
    if (!action?.available || sim.lifecyclePaused || sim.saveState === 'conflict') return null;
    const duration = actionMinutes(action.id, action.slotCost);
    if (!this.canSchedule(sim.run, duration)) return null;
    if (sim.healthStatus?.symptomsPending) {
      if (!['health-rest','health-clinic'].includes(action.id) || !sim.acknowledgeSymptoms()) return null;
    }
    if (!duration) return sim.takeAction(action.id, lang);
    const started = sim.run.clockMinute;
    sim.run.activity = { id: action.id, started, until: started + duration, conditions: sim.conditions, terms: 2 };
    sim.checkpoint();
    return { ok: true, scheduled: true };
  }

  advance(sim, minutes, lang, { holdAfterActivity = false } = {}) {
    const events = [];
    const run = sim.run;
    let remaining = minutes;
    while (remaining > 0 && !sim.lifecyclePaused && !sim.healthStatus?.symptomsPending && !sim.currentEvent && sim.saveState !== 'conflict') {
      const boundary = (run.clockSlot + 1) * PERIOD_MINUTES;
      const until = run.activity?.until ?? Infinity;
      const distance = Math.min(remaining, boundary - run.clockMinute, Math.max(0, until - run.clockMinute));
      run.clockMinute += distance;
      remaining -= distance;

      const finishedActivity = run.activity && run.clockMinute >= until;
      if (finishedActivity) {
        const { id, started, conditions, terms } = run.activity;
        const cashBefore = run.cash;
        run.activity = null;
        const result = sim.takeAction(id, lang, conditions, { legacy: !Number.isInteger(started), previousTerms: terms !== 2 });
        if (!result.ok) sim.checkpoint();
        events.push({ kind: 'activity', id, result, cashDelta: run.cash - cashBefore });
      }
      if (run.clockMinute >= boundary) {
        const day = run.day;
        const result = sim.tick(lang);
        if (!result.ok) break;
        events.push({ kind: run.day === day ? 'period' : 'day', result });
        if (result.financeDistress || result.healthDistress || result.staffDistress) break;
      }
      if (finishedActivity && holdAfterActivity) break;
    }
    return events;
  }
}
