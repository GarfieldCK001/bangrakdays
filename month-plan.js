import { DAY_MINUTES, GameClock, actionMinutes } from './clock.js';
import { financeSummary } from './life-finance.js';
import { LAST_DAY, MONTHS_PER_YEAR, RETIREMENT_AGE, STARTING_AGE } from './life-cycle.js';

export const PLAN_UNTIL_RETIREMENT = 'retirement';
export const PLAN_MONTHS = [1, 3, 12, 60, PLAN_UNTIL_RETIREMENT];
export const PLAN_TYPES = ['job', 'business', 'freelance', 'job-business', 'job-freelance', 'personal'];

const monthIndex = calendar => (calendar.year - 1) * MONTHS_PER_YEAR + calendar.month - 1;
const waitForPaint = () => new Promise(resolve => setTimeout(resolve, 0));
const CARD_REMINDER_DAYS = 2;
const PAINT_INTERVAL_MS = 24;

function cardDueSoon(finance, day) {
  return finance.creditMinimum > 0
    && finance.creditDueDay >= day
    && finance.creditDueDay - day <= CARD_REMINDER_DAYS;
}

export function isPlanAvailable(plan, sim) {
  return PLAN_TYPES.includes(plan) && (!plan.startsWith('job') || Boolean(sim.job))
    && (!plan.endsWith('business') || Boolean(sim.business));
}

function actionsFor(plan, day) {
  const weekday = (day - 1) % 7 < 5;
  const weekEnd = (day - 1) % 7 === 5;
  if (plan === 'job') return weekday ? ['work-shift'] : weekEnd ? ['learn'] : [];
  if (plan === 'business') return weekday ? ['business-order', 'business-order'] : weekEnd ? ['learn'] : [];
  if (plan === 'freelance') return weekday ? ['gig'] : weekEnd ? ['learn'] : [];
  if (plan === 'job-business') return weekday ? ['work-shift'] : weekEnd ? ['business-order'] : [];
  if (plan === 'job-freelance') return weekday ? ['work-shift'] : weekEnd ? ['gig'] : [];
  return weekEnd ? ['learn'] : [];
}

function activityRow(rows, id) {
  if (id !== 'gig') return rows.find(action => action.id === id);
  return rows.filter(action => action.id.startsWith('gig-') && action.available)
    .sort((first, second) => second.cashDelta - first.cashDelta)[0];
}

function bookAndFinish(clock, sim, action, lang) {
  if (!action || !clock.schedule(sim, action, lang)?.scheduled) return false;
  const changes = clock.advance(sim, actionMinutes(action.id, action.slotCost), lang);
  return changes.some(change => change.kind === 'activity' && change.result.ok);
}

export async function runMonthPlan(sim, { plan, months, lang = 'th', signal, onProgress = () => {} }) {
  const activeDay = sim.run.day;
  const start = monthIndex(sim.calendar);
  const retirementMonth = (RETIREMENT_AGE - (sim.run.education?.startAge ?? STARTING_AGE)) * MONTHS_PER_YEAR;
  const target = months === PLAN_UNTIL_RETIREMENT ? retirementMonth : start + months;
  const openingPromotion = Boolean(sim.promotionReady);
  let nextPaint = performance.now() + PAINT_INTERVAL_MS;
  const clock = new GameClock();
  let completedDays = 0;
  let paidActivities = 0;
  let finance = financeSummary(sim.run);
  const openingStudentPastDue = finance.studentPastDue;

  if (!isPlanAvailable(plan, sim) || !PLAN_MONTHS.includes(months)
    || !sim.run.prologueSeen || sim.run.activity || sim.currentEvent || sim.lifecyclePaused
    || finance.warningDay || sim.healthStatus?.symptomsPending) {
    return { reason: 'unavailable', completedDays, paidActivities, completedMonths: 0 };
  }

  let reason = 'complete';
  while (monthIndex(sim.calendar) < target) {
    if (signal?.aborted || !sim.checkSave()) {
      reason = signal?.aborted ? 'cancelled' : 'conflict';
      break;
    }
    if (sim.currentEvent || sim.lifecyclePaused) {
      reason = 'decision';
      break;
    }
    const day = sim.run.day;
    if (cardDueSoon(finance, day)) {
      reason = 'card-due';
      break;
    }
    const schedule = sim.healthStatus?.sickDays ? ['health-rest'] : actionsFor(plan, day);
    for (const id of schedule) {
      if (id === 'learn' && sim.run.skill >= 8) continue;
      if (sim.run.energy < 44 && id !== 'learn' && id !== 'health-rest') {
        bookAndFinish(clock, sim, activityRow(sim.actions(lang), 'rest'), lang);
      }
      const action = activityRow(sim.actions(lang), id);
      if (bookAndFinish(clock, sim, action, lang) && !['learn','health-rest'].includes(id)) paidActivities++;
    }
    const changes = clock.advance(sim, DAY_MINUTES - sim.run.clockMinute, lang);
    if (sim.run.day === day) {
      reason = sim.saveState === 'conflict' ? 'conflict' : 'decision';
      break;
    }
    completedDays++;
    const month = sim.monthSummary;
    finance = financeSummary(sim.run);
    if (finance.warningDay || sim.lifeStage !== 'adult' || sim.relationshipDue || sim.currentEvent
      || sim.pendingMotherLetter || sim.pendingPetIllness || sim.pendingCourt || sim.pendingWorkEthics) {
      reason = 'decision';
      break;
    }
    if (changes.some(change=>change.result.healthDistress)) {
      reason = 'health';
      break;
    }
    if (changes.some(change=>change.result.staffDistress)) {
      reason = 'staff';
      break;
    }
    if (finance.studentPastDue > openingStudentPastDue) {
      reason = 'student-due';
      break;
    }
    if (cardDueSoon(finance, sim.run.day)) {
      reason = 'card-due';
      break;
    }
    if (!openingPromotion && sim.promotionReady) {
      reason = 'promotion';
      break;
    }
    const currentMonth = monthIndex(sim.calendar);
    if (month && currentMonth < target) sim.acknowledgeMonth();
    if (performance.now() >= nextPaint) {
      onProgress({ completedDays, paidActivities, completedMonths: currentMonth - start });
      await waitForPaint();
      nextPaint = performance.now() + PAINT_INTERVAL_MS;
    }
    if (sim.run.day > activeDay + (target - start + 1) * LAST_DAY) {
      reason = 'unavailable';
      break;
    }
  }

  const result = { reason, completedDays, paidActivities, completedMonths: monthIndex(sim.calendar) - start };
  onProgress(result);
  return result;
}
