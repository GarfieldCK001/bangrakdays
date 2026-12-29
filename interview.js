import { careerCatalog, businessCatalog, difficulties } from './catalogs.js';
import { businessCapitalTarget } from './business-economy.js';
import { financeSummary } from './life-finance.js';
import { INTERVIEWS } from './interview-content.js';
import { hiringEstimate, stableHiringRoll } from './career-ledger.js';
import { economyFor } from './birth-regions.js';
import { careerTerms, educationInterviewBonus } from './education-path.js';

const jobPrep = {
  'job-logistics': ['energy', 55],
  'job-store': ['morale', 65],
  'job-kitchen': ['energy', 65],
  'job-jewelry': ['reputation', 3],
  'job-fashion': ['skill', 4],
  'job-beauty': ['morale', 70],
  'job-beverage': ['skill', 6],
  'job-farm': ['energy', 70],
  'job-agency': ['gigs', 2, 6],
  'job-holding': ['shifts', 3, 6],
};
const businessPrep = {
  'business-delivery': ['energy', 60],
  'business-grocery': ['cash', 2100],
  'business-food': ['skill', 4],
  'business-jewelry': ['reputation', 4],
  'business-fashion': ['gigs', 2, 6],
  'business-beauty': ['reputation', 5, 6],
  'business-coffee': ['morale', 70],
  'business-farm': ['energy', 65],
  'business-agency': ['skill', 6, 6],
  'business-property': ['reserve', 3200, 6],
};
const criteriaLabels = {
  day: ['วันเปิดรับ', 'Opens on day', '开放日期'],
  skill: ['ทักษะ', 'Skill', '技能'],
  cash: ['เงินสด', 'Cash', '现金'],
  reserve: ['เงินสุทธิ', 'Net funds', '净资金'],
  energy: ['พลัง', 'Energy', '体力'],
  morale: ['ความสุข', 'Happiness', '幸福感'],
  reputation: ['ชื่อเสียง', 'Reputation', '声望'],
  gigs: ['งานฟรีแลนซ์ที่ทำสำเร็จ', 'Gigs completed', '已完成零工'],
  shifts: ['กะงานที่ทำสำเร็จ', 'Shifts completed', '已完成班次'],
};
const profiles = new Map(
  [['career', careerCatalog, jobPrep], ['business', businessCatalog, businessPrep]]
    .flatMap(([kind, rows, preparation]) => rows.map(catalog => {
      const [metric, target, passing = 5] = preparation[catalog.id];
      const required = kind === 'career'
        ? [['skill', catalog.skill], ['energy', 5]]
        : [['day', 3], ['skill', 2], ['reputation', 2], ['cash', catalog.cost], ['energy', 14]];
      return [catalog.id, {
        kind, catalog, content: INTERVIEWS[catalog.id], required, preparation: [metric, target], passing,
      }];
    })),
);

export function interviewProfile(id) {
  return profiles.get(id);
}

function stat(run, key) {
  return key === 'reserve' ? run.cash + run.savings + run.fundValue - financeSummary(run).totalDebt : run[key];
}

export function interviewRequirements(profile, run, rank = 1) {
  const rows = profile.required.map(entry => [...entry, true]);
  if (profile.kind === 'career' && rank === 2) {
    const terms = careerTerms(run, profile.catalog);
    rows.find(row => row[0] === 'skill')[1] = terms.requiredSkill;
    if (terms.requiredShifts) rows.push(['shifts', terms.requiredShifts, true]);
  } else {
    rows.push([...profile.preparation, false]);
  }
  return rows.map(([metric, threshold, required]) => {
    const rate = (difficulties.find(row => row.id === run.difficultyId)?.bills ?? 1) * economyFor(run.background).businessRate;
    const target = metric === 'cash' && required && profile.kind === 'business'
      ? businessCapitalTarget(profile.catalog.cost, profile.catalog, 1, rate) : threshold;
    const current = stat(run, metric);
    const unit = metric === 'cash' || metric === 'reserve' ? 'cash'
      : metric === 'energy' || metric === 'morale' ? 'percent' : 'points';
    return { label: criteriaLabels[metric], unit, current, target, required, met: current >= target };
  });
}

export function interviewPassScore(profile, run, rank = 1) {
  if (profile.kind === 'career' && rank === 2) return interviewScoreMax(profile);
  const [metric, target] = profile.preparation;
  return profile.passing - Number(stat(run, metric) >= target);
}

export function interviewScore(profile, record) {
  if (!record || record.legacy) return null;
  const points = record.answers.reduce((score, choice, index) => score + profile.content.rounds[index].choices[choice].points, 0);
  return Math.min(interviewScoreMax(profile), points + (record.educationBonus ?? 0));
}

export function interviewScoreMax(profile) {
  return profile.content.rounds.reduce((score, round) => score + Math.max(...round.choices.map(choice => choice.points)), 0);
}

export function prepareHiring(run, id) {
  const estimate = hiringEstimate(run, id);
  if (!estimate) return {};
  const { kpiPercent, shifts, rank } = estimate.previous;
  return { hiringBase: estimate.base, hiringRoll: stableHiringRoll(run, id), hiringDetails: { kpiPercent, shifts, rank } };
}

export function evaluateInterview(profile, record) {
  const score = interviewScore(profile, record);
  if (!record) return { accepted: false, qualifies: false, score, hiringChance: null };
  if (record.legacy) return { accepted: true, qualifies: true, score, hiringChance: null };
  const complete = record.answers.length === profile.content.rounds.length;
  const qualifies = complete && score >= record.passScore;
  const hiringChance = Number.isInteger(record.hiringBase)
    ? Math.min(95, record.hiringBase + Math.max(0, score - record.passScore) * 8)
    : null;
  const accepted = qualifies && (hiringChance === null || record.hiringRoll <= hiringChance);
  return { accepted, qualifies, score, hiringChance };
}

const hiringCopy = {
  base: ['โอกาสเบื้องต้น {chance}%', 'Starting hiring chance {chance}%', '初始录用概率 {chance}%'],
  final: ['โอกาสหลังสัมภาษณ์ {chance}%', 'Hiring chance after interview {chance}%', '面试后录用概率 {chance}%'],
  detail: ['ผลงานที่ผ่านมาคิดที่ KPI {kpi}% · {shifts} กะ · ระดับ {rank}', 'Past performance uses {kpi}% KPI · {shifts} shifts · rank {rank}', '过往绩效依据 KPI {kpi}% · {shifts} 个班次 · 职级 {rank}'],
  unreviewed: ['ประวัติยังไม่มีผล KPI ที่บันทึกไว้ · {shifts} กะ · ระดับ {rank}', 'No KPI review has been recorded yet · {shifts} shifts · rank {rank}', '暂无 KPI 考核记录 · {shifts} 个班次 · 职级 {rank}'],
  bonus: ['คะแนนเหนือเกณฑ์เพิ่มโอกาสข้อละ 8 จุดเปอร์เซ็นต์ สูงสุด 95%', 'Each point above the pass mark adds 8 percentage points, up to 95%.', '每高出及格分一分，概率增加 8 个百分点，最高为 95%。'],
  selected: ['ผลคัดเลือก {roll} จาก 100 · ได้ข้อเสนอ', 'Selection roll {roll} out of 100 · Offer received', '录用判定 {roll}/100 · 获得录用邀请'],
  notSelected: ['ผลคัดเลือก {roll} จาก 100 · รอบนี้ยังไม่ได้ข้อเสนอ', 'Selection roll {roll} out of 100 · No offer this round', '录用判定 {roll}/100 · 本轮未获录用邀请'],
};

function hiringWords(lang, row, values = {}) {
  const index = lang === 'en' ? 1 : lang === 'zh' ? 2 : 0;
  return row[index].replace(/\{(\w+)\}/g, (token, key) => String(values[key] ?? token));
}

export function interviewHiringView(profile, record, run, lang = 'th') {
  if (profile.kind !== 'career') return null;
  const estimate = hiringEstimate(run, profile.catalog.id);
  if (!estimate || record?.legacy) return null;
  const result = evaluateInterview(profile, record);
  const finished = record?.answers.length === profile.content.rounds.length;
  const chance = finished && result.hiringChance !== null
    ? result.hiringChance
    : record?.hiringBase ?? estimate.base;
  const previous = record?.hiringDetails ?? estimate.previous;
  const outcome = result.qualifies && result.hiringChance !== null
    ? hiringWords(lang, result.accepted ? hiringCopy.selected : hiringCopy.notSelected, { roll: record.hiringRoll })
    : '';
  return {
    base: record?.hiringBase ?? estimate.base, chance, roll: outcome ? record.hiringRoll : null,
    label: hiringWords(lang, finished && result.hiringChance !== null ? hiringCopy.final : hiringCopy.base, { chance }),
    detail: hiringWords(lang, previous.kpiPercent === null ? hiringCopy.unreviewed : hiringCopy.detail, {
      kpi: previous.kpiPercent, shifts: previous.shifts, rank: previous.rank,
    }),
    bonus: hiringWords(lang, hiringCopy.bonus), outcome,
  };
}

export function hasInterviewApproval(run, id) {
  const profile = interviewProfile(id);
  return Boolean(profile && evaluateInterview(profile, run.interviews?.[id]).accepted);
}

export function restoreInterviewRecords(records, run) {
  const restored = {};
  if (!records || typeof records !== 'object' || Array.isArray(records)) return restored;
  for (const [id, profile] of profiles) {
    if (!Object.hasOwn(records, id)) continue;
    const record = records[id];
    if (!record || typeof record !== 'object') continue;
    if (record.legacy === true) {
      restored[id] = { legacy: true };
      continue;
    }
    const rank = record.rank ?? 1;
    if (rank !== 1 && (rank !== 2 || profile.kind !== 'career' || !careerTerms(run, profile.catalog).seniorEligible)) continue;
    const validScores = rank === 2 ? [interviewScoreMax(profile)] : [profile.passing - 1, profile.passing];
    const rounds = profile.content.rounds;
    if (!Array.isArray(record.answers) || record.answers.length > rounds.length
      || !record.answers.every((choice, index) => Number.isInteger(choice) && choice >= 0
        && choice < rounds[index].choices.length)
      || !validScores.includes(record.passScore)
      || !Number.isSafeInteger(record.retryAt) || record.retryAt < 0 || record.retryAt > run.day + 1) continue;
    const hasHiring = record.hiringBase !== undefined || record.hiringRoll !== undefined;
    if (hasHiring && (profile.kind !== 'career'
      || !Number.isInteger(record.hiringBase) || record.hiringBase < 25 || record.hiringBase > 95
      || !Number.isInteger(record.hiringRoll) || record.hiringRoll < 1 || record.hiringRoll > 100)) continue;
    const clean = { rank, answers: record.answers, passScore: record.passScore, retryAt: record.retryAt,
      ...(hasHiring ? { hiringBase: record.hiringBase, hiringRoll: record.hiringRoll } : {}) };
    if (record.educationBonus === educationInterviewBonus(run.education,id) && record.educationBonus > 0) {
      clean.educationBonus = record.educationBonus;
    }
    const details = record.hiringDetails;
    if (hasHiring && details && [1, 2, 3].includes(details.rank)
      && Number.isSafeInteger(details.shifts) && details.shifts >= 0 && details.shifts <= run.day
      && (details.kpiPercent === null || Number.isInteger(details.kpiPercent) && details.kpiPercent >= 0 && details.kpiPercent <= 100)) {
      const { kpiPercent, shifts, rank } = details;
      clean.hiringDetails = { kpiPercent, shifts, rank };
    }
    const failed = clean.answers.length === rounds.length && !evaluateInterview(profile, clean).accepted;
    if (failed !== (clean.retryAt > 0)) continue;
    restored[id] = clean;
  }
  return restored;
}

export const interviewText = {
  rankLocked: ['ยังขาดทักษะหรือประสบการณ์สำหรับระดับ 2', 'More skill or experience needed for rank 2.', '技能或经验尚未达到二级要求。'],
  required: ['ต้องผ่านการสัมภาษณ์ก่อนดำเนินการ', 'Pass the interview before taking this action.', '请先通过面试再继续。'],
  busy: ['รอให้กิจกรรมที่กำลังทำเสร็จก่อน', 'Finish your current activity first.', '请先完成当前活动。'],
  alreadyJob: ['คุณทำงานที่นี่อยู่แล้ว', 'You already work here.', '你已经在这里工作了。'],
  hiringFail: ['คะแนนสัมภาษณ์ถึงเกณฑ์ รอบนี้บริษัทเลือกผู้สมัครคนอื่น กลับมาลองได้วันถัดไปในเกม', 'Your interview score meets the mark. The company chose another applicant this round. Try again tomorrow in the game.', '面试分数已达标。本轮公司选择了其他申请人。可在游戏内次日重试。'],
  alreadyBusiness: ['ปิดกิจการปัจจุบันก่อนเริ่มกิจการอื่น', 'Close your current business before starting another.', '请先关闭当前生意，再开办其他生意。'],
  cooldown: ['กลับมาลองใหม่ได้พรุ่งนี้ในเกม', 'You can try again tomorrow in the game.', '可在游戏内明天再次尝试。'],
  noSession: ['เปิดบทสัมภาษณ์เพื่อเริ่มตอบ', 'Start the interview before answering.', '请先开始面试再作答。'],
  pass: ['ผ่านการสัมภาษณ์ เมื่อพร้อมแล้วให้ยืนยันในกระดาน', 'Interview passed. Confirm on the board when you are ready.', '面试通过。准备好后，在看板上确认。'],
  fail: ['ยังไม่ผ่าน ลองทบทวนคำแนะนำและกลับมาใหม่ในวันถัดไป', 'Review the feedback and try again tomorrow in the game.', '请回顾反馈，于游戏内次日重试。'],
  careerResult: ['ผลสัมภาษณ์งาน · {name}', 'Job interview · {name}', '求职面试 · {name}'],
  businessResult: ['ผลเสนอแผนกิจการ · {name}', 'Business pitch · {name}', '创业提案 · {name}'],
  score: ['ได้ {score}/{max} คะแนน ต้องการ {pass}', 'Score {score}/{max}. Required: {pass}.', '得分 {score}/{max}，通过需 {pass} 分。'],
};
