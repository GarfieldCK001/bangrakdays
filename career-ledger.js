import { careerCatalog } from './catalogs.js';
import { careerMetric } from './career-kpi.js';

const companies = new Set(careerCatalog.map(job => job.id));
const HISTORY_LIMIT = 24;
const periodOf = day => Math.floor((day - 1) / 30);
const whole = (value, min, max) => Number.isSafeInteger(value) && value >= min && value <= max;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const quotaPercent = (current, target) => whole(current, 0, 5000) && whole(target, 1, 5000)
  ? clamp(Math.round(current * 100 / target), 0, 100)
  : null;

function freshStint(jobId, startedDay) {
  return { jobId, startedDay, reviewedMonths: 0, totalKpiPercent: 0, lastReviewedPeriod: -1 };
}

function clearCompanyInterviews(run) {
  if (!run.interviews) return;
  for (const id of companies) delete run.interviews[id];
}

export function restoreCareerLedger(run) {
  const source = run.careerLedger;
  const history = [];
  if (Array.isArray(source?.history)) {
    for (const row of source.history.slice(-HISTORY_LIMIT)) {
      if (!row || !companies.has(row.jobId) || !whole(row.rank, 1, 3)
        || !whole(row.startedDay, 1, run.day) || !whole(row.endedDay, row.startedDay, run.day)
        || !whole(row.shifts, 0, row.endedDay - row.startedDay + 1)
        || !whole(row.reviewedMonths, 0, periodOf(row.endedDay) - periodOf(row.startedDay) + 1)
        || row.kpiPercent !== null && !whole(row.kpiPercent, 0, 100)) continue;
      const { jobId, rank, startedDay, endedDay, shifts, kpiPercent, reviewedMonths } = row;
      history.push({ jobId, rank, startedDay, endedDay, shifts, kpiPercent, reviewedMonths });
    }
  }

  let current = null;
  if (companies.has(run.jobId)) {
    const row = source?.current;
    const startedDay = row?.jobId === run.jobId && whole(row.startedDay, 1, run.day)
      ? row.startedDay
      : Math.max(1, run.day - (run.jobShifts || 0));
    current = freshStint(run.jobId, startedDay);
    if (row?.jobId === run.jobId && whole(row.reviewedMonths, 0, periodOf(run.day) - periodOf(startedDay) + 1)
      && whole(row.totalKpiPercent, 0, row.reviewedMonths * 100)
      && whole(row.lastReviewedPeriod, -1, periodOf(run.day))
      && (row.reviewedMonths === 0 ? row.lastReviewedPeriod === -1 : row.lastReviewedPeriod >= periodOf(startedDay))) {
      current = { ...current, reviewedMonths: row.reviewedMonths, totalKpiPercent: row.totalKpiPercent,
        lastReviewedPeriod: row.lastReviewedPeriod };
    }
  }
  return { current, history };
}

function ledgerFor(run) {
  return run.careerLedger ??= restoreCareerLedger(run);
}

export function beginCareer(run, jobId) {
  const ledger = ledgerFor(run);
  if (!companies.has(jobId)) return;
  ledger.current = freshStint(jobId, run.day);
  clearCompanyInterviews(run);
}

export function recordCareerReview(run, current, target) {
  const stint = ledgerFor(run).current;
  const period = periodOf(run.day);
  const percent = quotaPercent(current, target);
  if (!stint || stint.jobId !== run.jobId || stint.lastReviewedPeriod >= period || percent === null) return;
  stint.reviewedMonths += 1;
  stint.totalKpiPercent += percent;
  stint.lastReviewedPeriod = period;
}

function currentCareer(run, current, target) {
  if (!companies.has(run.jobId)) return null;
  const ledger = ledgerFor(run);
  const stint = ledger.current ?? freshStint(run.jobId, Math.max(1, run.day - (run.jobShifts || 0)));
  const partial = current > 0 && stint.lastReviewedPeriod < periodOf(run.day) ? quotaPercent(current, target) : null;
  const reviews = stint.reviewedMonths + Number(partial !== null);
  return {
    jobId: run.jobId, rank: run.workLevel,
    startedDay: stint.startedDay, endedDay: run.day, shifts: run.jobShifts,
    kpiPercent: reviews ? Math.round((stint.totalKpiPercent + (partial ?? 0)) / reviews) : null,
    reviewedMonths: stint.reviewedMonths,
  };
}

export function leaveCareer(run, current = 0, target = 0) {
  const row = currentCareer(run, current, target);
  if (!row) return null;
  const ledger = ledgerFor(run);
  ledger.current = null;
  ledger.history = [...ledger.history.slice(-(HISTORY_LIMIT - 1)), row];
  return row;
}

export function hiringEstimate(run, jobId) {
  const row = run.jobKpi?.[run.jobId];
  const rank = row?.reviewRank ?? run.workLevel;
  const current = currentCareer(run, row?.current ?? 0, careerMetric(run.jobId)?.targets[rank - 1] ?? 0);
  const previous = current?.shifts ? current : (run.careerLedger?.history.at(-1) ?? current);
  if (!companies.has(jobId) || !previous) return null;
  const performance = Math.round((previous.kpiPercent ?? 0) * .4);
  const experience = Math.min(previous.shifts, 12);
  const seniority = (previous.rank - 1) * 4;
  const returning = previous.jobId === jobId ? 5 : 0;
  return { previous, base: clamp(35 + performance + experience + seniority + returning, 25, 95) };
}

export function stableHiringRoll(run, jobId) {
  let value = Math.imul(run.marketSeed ^ run.day, 0x45d9f3b);
  for (const character of jobId) value = Math.imul(value ^ character.charCodeAt(0), 16777619);
  value ^= value >>> 16;
  return ((value >>> 0) % 100) + 1;
}
