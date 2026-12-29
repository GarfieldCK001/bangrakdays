import { careerMetric } from './career-kpi.js';
import { startingLivingCosts } from './life-finance.js';

export const STARTING_AGE = 21;
export const HOUSEHOLD_AGE = 39;
export const RETIREMENT_AGE = 50;
export const SUCCESSION_AGE = 60;
export const LAST_DAY = 30;
export const MONTHS_PER_YEAR = 12;
const DAYS_PER_YEAR = LAST_DAY * MONTHS_PER_YEAR;
const MAX_MONTH_HISTORY = 24;
const MAX_ANCESTORS = 8;
const BASE_MONTHLY_ESSENTIALS = startingLivingCosts();
const RETIREMENT_BUDGET_TARGET = 10_000 * 25 * MONTHS_PER_YEAR;
const WORK_SCORE_TARGET = 4_200;
const MAX_FAMILY_ALLOWANCE = 2_500;
const endingIds = ['shop', 'freelance', 'job', 'reserve', 'restart'];
const receiptKeys = ['payroll','commute','businessReceipts','businessCosts','freelanceReceipts','freelanceCosts'];
const monthKeys = [
  ...receiptKeys,
  'year', 'month', 'age', 'day', 'cash', 'netWorth', 'debt', 'energy', 'morale', 'skill', 'reputation',
  'income', 'expenses', 'allowance', 'netChange', 'shifts', 'gigs', 'orders',
  'studentDue', 'studentPaid', 'cardDue', 'cardPaid',
];
const scoreCaps = { wealth: 30, solvency: 15, skill: 15, reputation: 15, wellbeing: 10, work: 15 };
const terminalKeys = ['age', 'day', 'cash', 'netWorth', 'debt', 'energy', 'morale', 'skill', 'reputation', 'shifts', 'gigs', 'orders'];
const trackingKeys = [...receiptKeys,'openingWorth', 'income', 'expenses', 'allowance', 'shifts', 'gigs', 'orders', 'studentPaid', 'cardPaid'];

function number(value, min = 0, max = 1_000_000_000_000) {
  return Number.isSafeInteger(value) ? Math.min(max, Math.max(min, value)) : 0;
}

function fields(raw, keys) {
  return Object.fromEntries(keys.map(key => [key, number(raw?.[key], key === 'netWorth' || key === 'netChange' || key === 'openingWorth' ? -1_000_000_000_000 : 0)]));
}

function monthlyReviews(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 10).flatMap(row => {
    const profile = careerMetric(row?.id);
    return profile && profile.targets.includes(row.target)
      ? [{ id: row.id, current: number(row.current, 0, 5000), target: row.target }]
      : [];
  });
}

export function dayAtAge(age, startAge = STARTING_AGE) {
  return (age - startAge) * DAYS_PER_YEAR + 1;
}

export function calendarFor(totalDay, startAge = STARTING_AGE) {
  const completedYears = Math.floor((totalDay - 1) / DAYS_PER_YEAR);
  return {
    day: (totalDay - 1) % LAST_DAY + 1,
    month: Math.floor((totalDay - 1) / LAST_DAY) % MONTHS_PER_YEAR + 1,
    year: completedYears + 1,
    totalDay,
    age: startAge + completedYears,
  };
}

export function createLife(netWorth = 0) {
  return { monthHistory: [], monthPending: false, monthProgress: { ...fields(null, trackingKeys), openingWorth: netWorth } };
}

export function createLineage() {
  return { generation: 1, relationship: null, parent: null, ancestors: [] };
}

function restoreParent(raw, safeName) {
  if (!raw || typeof raw.name !== 'string' || !endingIds.includes(raw.endingId)) return null;
  return {
    name: safeName(raw.name),
    age: number(raw.age, STARTING_AGE),
    endingId: raw.endingId,
    score: number(raw.score, 0, 100),
    allowance: number(raw.allowance, 0, 2500),
    remainingPayments: number(raw.remainingPayments, 0, 12),
  };
}

export function restoreLineage(raw, safeName) {
  const parent = restoreParent(raw?.parent, safeName);
  if (!parent) return { ...createLineage(), relationship: ['partner', 'family'].includes(raw?.relationship) ? raw.relationship : null };
  const ancestors = Array.isArray(raw.ancestors)
    ? raw.ancestors.slice(-MAX_ANCESTORS).map(item => restoreParent(item, safeName)).filter(Boolean)
    : [];
  return {
    generation: Math.max(2, number(raw.generation, 2, 100_000)),
    relationship: ['partner', 'family'].includes(raw.relationship) ? raw.relationship : null,
    parent, ancestors,
  };
}

export function restoreLife(raw, day, netWorth, startAge) {
  const life = createLife(netWorth);
  if (!raw || typeof raw !== 'object') return life;
  if (Array.isArray(raw.monthHistory)) {
    const dates = new Map();
    for (const item of raw.monthHistory.slice(-MAX_MONTH_HISTORY)) {
      if (!Number.isSafeInteger(item?.day) || item.day < LAST_DAY || item.day >= day || item.day % LAST_DAY !== 0) continue;
      const date = calendarFor(item.day, startAge);
      dates.set(item.day, { ...fields(item, monthKeys), year: date.year, month: date.month, age: date.age, kpis: monthlyReviews(item.kpis) });
    }
    life.monthHistory = Array.from(dates.values()).sort((first, next) => first.day - next.day);
  }
  life.monthPending = raw.monthPending === true && life.monthHistory.at(-1)?.day === day - 1;
  if (raw.monthProgress && typeof raw.monthProgress === 'object') life.monthProgress = fields(raw.monthProgress, trackingKeys);
  return life;
}

export function restoreRetirement(raw, run, netWorth, debt, fromOldArchive = false) {
  if (fromOldArchive && endingIds.includes(run.endingId)) {
    return {
      ...retirementSnapshot(run, netWorth, debt, 'legacy-archive'),
      age: calendarFor(run.day, run.education?.startAge).age + 1, endingId: run.endingId,
    };
  }
  if (!raw || !['retirement', 'bankruptcy', 'fraud', 'legacy-archive'].includes(raw.reason) || !endingIds.includes(raw.endingId)
    || !Number.isSafeInteger(raw.day) || raw.day < 1 || raw.day > run.day
    || raw.reason === 'retirement' && raw.day < dayAtAge(RETIREMENT_AGE, run.education?.startAge)
    || raw.reason !== 'retirement' && !run.finished) return null;
  const components = Object.fromEntries(Object.entries(scoreCaps).map(([key, cap]) => [key, number(raw.components?.[key], 0, cap)]));
  const snapshot = {
    ...fields(raw, terminalKeys),
    reason: raw.reason,
    age: calendarFor(raw.day, run.education?.startAge).age + Number(raw.reason === 'legacy-archive'),
    endingId: raw.endingId,
    components,
    score: Object.values(components).reduce((sum, value) => sum + value, 0),
  };
  snapshot.allowance = snapshot.reason === 'retirement'
    ? Number.isSafeInteger(raw.allowance) ? number(raw.allowance, 0, MAX_FAMILY_ALLOWANCE) : legacyAllowance(snapshot)
    : 0;
  return snapshot;
}

export function lifeStageFor(run) {
  if (run.finished) return ['bankruptcy','fraud'].includes(run.retirement?.reason) ? 'game-over' : 'archived';
  if (run.retirement) return run.day >= dayAtAge(SUCCESSION_AGE, run.education?.startAge) ? 'succession-ready' : 'retired';
  return run.day >= dayAtAge(RETIREMENT_AGE, run.education?.startAge) ? 'retirement-ready' : 'adult';
}

export function relationshipDueFor(run) {
  return !run.finished && !run.retirement && !run.lineage.relationship && run.day >= dayAtAge(HOUSEHOLD_AGE, run.education?.startAge);
}

export function closeLifeMonth(run, netWorth, debt, minimums = {}) {
  const date = calendarFor(run.day, run.education?.startAge);
  const { openingWorth, ...progress } = run.life.monthProgress;
  const { cash, energy, morale, skill, reputation } = run;
  const summary = {
    year: date.year, month: date.month, age: date.age, day: run.day,
    cash, netWorth, debt, energy, morale, skill, reputation,
    ...progress, netChange: netWorth - openingWorth,
    studentDue: minimums.studentDue ?? 0, cardDue: minimums.cardDue ?? 0, kpis: monthlyReviews(minimums.kpis),
  };
  run.life.monthHistory.push(summary);
  if (run.life.monthHistory.length > MAX_MONTH_HISTORY) run.life.monthHistory.shift();
  run.life.monthPending = true;
  run.life.monthProgress = { ...fields(null, trackingKeys), openingWorth: netWorth };
  return summary;
}

export function trackLifeCash(run, delta, actionId = '') {
  const progress = run.life.monthProgress;
  if (delta > 0) progress.income += delta;
  if (delta < 0) progress.expenses -= delta;
  if (actionId === 'work-shift') progress.shifts += 1;
  if (actionId.startsWith('gig-')) progress.gigs += 1;
  if (actionId === 'business-order') progress.orders += 1;
}

export function collectAllowance(run) {
  const parent = run.lineage.parent;
  if (!parent?.remainingPayments || !parent.allowance) return 0;
  parent.remainingPayments -= 1;
  run.cash += parent.allowance;
  run.life.monthProgress.allowance += parent.allowance;
  trackLifeCash(run, parent.allowance);
  return parent.allowance;
}

export function retirementSnapshot(run, netWorth, debt, reason = 'retirement') {
  const { day, cash, energy, morale, skill, reputation, shifts, gigs, orders } = run;
  const positiveWorth = Math.max(0, netWorth);
  const reserveMonths = positiveWorth / BASE_MONTHLY_ESSENTIALS;
  const liquidAssets = cash + run.savings + run.fundValue;
  const debtFactor = Math.max(0, 1 - debt / Math.max(MONTHS_PER_YEAR * BASE_MONTHLY_ESSENTIALS, liquidAssets));
  const liquidity = Math.min(1, liquidAssets / (3 * BASE_MONTHLY_ESSENTIALS));
  const recent = run.life?.monthHistory?.slice(-MONTHS_PER_YEAR) ?? [];
  const wellbeing = recent.length ? recent.reduce((sum, month) => sum + month.energy + month.morale, 0) / recent.length : energy + morale;
  const workEquivalent = shifts + gigs + 0.6 * orders;
  const components = {
    wealth: Math.round(8 * Math.min(1, reserveMonths / 24) + 22 * Math.min(1, positiveWorth / RETIREMENT_BUDGET_TARGET)),
    solvency: Math.round(10 * debtFactor + 5 * liquidity),
    skill: Math.round(skill / 20 * scoreCaps.skill),
    reputation: Math.round(reputation / 20 * scoreCaps.reputation),
    wellbeing: Math.round(wellbeing / 200 * scoreCaps.wellbeing),
    work: Math.round(Math.min(1, workEquivalent / WORK_SCORE_TARGET) * scoreCaps.work),
  };
  const score = Object.values(components).reduce((sum, value) => sum + value, 0);
  const routes = [{ id: 'shop', activity: orders }, { id: 'freelance', activity: gigs }, { id: 'job', activity: shifts }];
  routes.sort((first, next) => next.activity - first.activity);
  const endingId = ['bankruptcy','fraud'].includes(reason) ? 'restart'
    : routes[0].activity >= 30 ? routes[0].id : netWorth >= 10_000 ? 'reserve' : 'restart';
  const monthlyGift = Math.floor((positiveWorth * 0.04 / MONTHS_PER_YEAR) / 50) * 50;
  const allowance = reason === 'retirement' && score >= 35
    ? Math.min(MAX_FAMILY_ALLOWANCE, monthlyGift, Math.floor(score / 5) * 125) : 0;
  return {
    reason, day, age: calendarFor(day, run.education?.startAge).age, endingId, score, components, allowance,
    cash, netWorth, debt, energy, morale, skill, reputation, shifts, gigs, orders,
  };
}

function legacyAllowance(terminal) {
  return terminal?.reason === 'retirement' && terminal.netWorth > 0 && terminal.score >= 35
    ? Math.min(MAX_FAMILY_ALLOWANCE, Math.floor(terminal.netWorth / 1200) * 50, Math.floor(terminal.score / 5) * 125)
    : 0;
}

export function retirementAllowance(terminal) {
  if (terminal?.reason !== 'retirement') return 0;
  return terminal.allowance ?? legacyAllowance(terminal);
}

export function successorLineage(run) {
  const terminal = run.retirement;
  const allowance = retirementAllowance(terminal);
  const parent = {
    name: run.name, age: calendarFor(run.day, run.education?.startAge).age, endingId: terminal.endingId, score: terminal.score,
    allowance, remainingPayments: allowance ? 12 : 0,
  };
  return {
    generation: run.lineage.generation + 1, relationship: null, parent,
    ancestors: [...run.lineage.ancestors, { ...parent, remainingPayments: 0 }].slice(-MAX_ANCESTORS),
  };
}
