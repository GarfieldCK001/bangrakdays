import { growthStory, growthStoryId } from './growth-events.js';

const tr = (th, en, zh) => [th, en, zh];
export const PROMOTION_SHIFTS = [24, 85];
const PROMOTION_SKILL = [4, 8];
const RETRY_DAYS = 7;
const PASS_SCORE = 3;

export const promotionText = {
  title: tr('สัมภาษณ์เลื่อนตำแหน่ง', 'Promotion interview', '晋升面试'),
  target: tr('ตำแหน่งถัดไป · {role}', 'Next role · {role}', '下一职位 · {role}'),
  requirements: tr('กะสะสม {shifts}/{requiredShifts} · ทักษะ {skill}/{requiredSkill} · KPI {current}/{target}',
    'Career shifts {shifts}/{requiredShifts} · Skill {skill}/{requiredSkill} · KPI {current}/{target}',
    '累计班次 {shifts}/{requiredShifts} · 技能 {skill}/{requiredSkill} · KPI {current}/{target}'),
  invitation: tr('ผ่านเกณฑ์แล้ว นัดสัมภาษณ์กับหัวหน้าจากเมนูงานได้', 'You qualify. Open Work to interview with your supervisor.', '已达到资格，可在工作菜单里和主管面试。'),
  waiting: tr('ถึงเป้า KPI ของรอบประเมิน พร้อมจำนวนกะและทักษะ เพื่อเปิดสัมภาษณ์',
    'Meet the KPI for the review period and the shift and skill requirements to open the interview.',
    '在考核周期内达到 KPI、班次和技能要求后可报名面试。'),
  retry: tr('นัดประเมินใหม่ได้ในอีก {days} วัน วันและ KPI ที่ผ่านเกณฑ์บันทึกไว้แล้ว',
    'Interview again in {days} days. Your eligibility record is saved.', '还需 {days} 天可再面试，达标记录已保留。'),
  busy: tr('รอให้กิจกรรมหรือเหตุการณ์ปัจจุบันจบก่อนสัมภาษณ์', 'Finish the active activity or event before interviewing.', '请先完成当前活动或事件。'),
  sick: tr('พักฟื้นก่อนกลับมาสัมภาษณ์', 'Recover before taking the interview.', '请先休养再来面试。'),
  round: tr('คำถาม {round}/2 · ผ่านเมื่อได้อย่างน้อย 3 จาก 4 คะแนน', 'Question {round}/2 · Pass with at least 3 of 4 points', '问题 {round}/2 · 4 分中至少获 3 分通过'),
  assessmentQuestion: tr('ถ้าเจอสถานการณ์นี้ในบทบาทใหม่ คุณจะทำอย่างไร', 'How would you handle this in your new role?', '在新岗位上，你会怎么处理？'),
  closeQuestion: tr('วันรุ่งขึ้น คุณจะทำอย่างไรให้ทีมรับช่วงงานต่อได้', 'What would you do tomorrow so the team can continue the work?', '第二天你会怎么做，让团队接着推进？'),
  leadershipQuestion: tr('หากต้องขยายวิธีนี้ให้หลายทีมใช้ คุณจะเริ่มอย่างไร', 'How would you roll this out across multiple teams?', '要让几个团队采用这个办法，你会从哪里着手？'),
  failed: tr('ผลสัมภาษณ์ {score}/4 ลองใหม่ได้หลัง 7 วัน', 'Interview score {score}/4. Try again in seven days.', '面试得分 {score}/4，七天后可再试。'),
  passed: tr('ผลสัมภาษณ์ {score}/4 ได้เลื่อนขึ้นเป็น{role}', 'Interview score {score}/4. Promoted to {role}.', '面试得分 {score}/4，晋升为{role}。'),
  low: tr('เดินงานต่อไปก่อนแล้วค่อยกลับมาดูเรื่องนี้', 'Carry on and leave this for later.', '先照常进行，把问题留到以后。'),
};

const followUp = [
  [
    { score: 2, title: tr('จดผู้รับผิดชอบ เกณฑ์ตรวจ และเวลาทบทวนให้ชัด', 'Document owners, checks and a time to review.', '明确负责人、检查标准和复盘时间。') },
    { score: 1, title: tr('คุยกับทีมในกะถัดไปและตอบข้อสงสัยระหว่างทำ', 'Brief the next shift and answer questions as they arise.', '向下一班说明，遇到疑问随时解答。') },
    { score: 0, title: tr('รอให้เกิดปัญหาอีกครั้งแล้วค่อยส่งต่องาน', 'Wait for another incident before handing it over.', '等下次出问题再做交接。') },
  ],
  [
    { score: 2, title: tr('ทดลองกับทีมเล็ก วัดผล แล้วค่อยขยายเมื่อได้ข้อมูล', 'Pilot with a small team, measure results, then expand.', '先由小团队试行，测量结果再推广。') },
    { score: 1, title: tr('ใช้กับทีมที่พร้อมก่อน แล้วเปิดให้ทีมอื่นขอความช่วยเหลือ', 'Start with ready teams and give the others a way to ask for help.', '先让准备好的团队使用，并为其他团队提供求助渠道。') },
    { score: 0, title: tr('สั่งใช้พร้อมกันทุกทีมและเลื่อนการตรวจผลไปก่อน', 'Roll it out everywhere and postpone checking the results.', '让所有团队同步使用，把验证结果推迟。') },
  ],
];

export function addGrowthStory(run, track, level) {
  const id = growthStoryId(track, level);
  const ledger = run.growth;
  if (growthStory(id) && !ledger.completed.includes(id) && !ledger.pending.includes(id)) ledger.pending.push(id);
}

function matchesCurrent(run, story) {
  return story.location === 'job'
    ? story.track === run.jobId && story.level <= run.workLevel
    : story.track === run.businessId && story.level <= run.businessLevel;
}

export function restoreGrowth(raw, run, seedActive = false) {
  const valid = ids => Array.isArray(ids) ? [...new Set(ids.slice(0, 60).filter(id => growthStory(id)))] : [];
  const completed = valid(raw?.completed);
  const pending = valid(raw?.pending).filter(id => !completed.includes(id) && matchesCurrent(run, growthStory(id)));
  const record = raw?.promotion;
  let promotion = null;
  if (run.jobId && (run.workLevel === 1 || run.workLevel === 2) && record?.track === run.jobId
    && record.rank === run.workLevel && Number.isInteger(record.qualifiedDay) && record.qualifiedDay > 0
    && record.qualifiedDay <= run.day) {
    const retryDay = Number.isInteger(record.retryDay) && record.retryDay <= run.day + RETRY_DAYS
      ? Math.max(0, record.retryDay) : 0;
    const answers = Array.isArray(record.answers) && record.answers.length <= 1
      && record.answers.every(score => [0, 1, 2].includes(score)) ? record.answers : [];
    promotion = { track: record.track, rank: record.rank, qualifiedDay: record.qualifiedDay, retryDay, answers };
  }
  const baseline = raw?.promotionBaseline;
  const promotionBaseline = baseline?.track === run.jobId && baseline.rank === run.workLevel &&
    Number.isInteger(baseline.period) && baseline.period >= 0 && baseline.period <= Math.floor((run.day - 1) / 30) &&
    Number.isInteger(baseline.current) && baseline.current >= 0 && baseline.current <= 5000 ? baseline : null;
  if (!raw && seedActive && !run.finished && !run.activity) {
    const levels = [[run.jobId, run.workLevel], [run.businessId, run.businessLevel]];
    for (const [track, level] of levels) {
      const id = growthStoryId(track, level);
      if (growthStory(id)) pending.push(id);
    }
  }
  return { completed, pending, promotion, promotionBaseline };
}

export function nextGrowthStory(run) {
  return run.growth.pending.map(growthStory).find(story => story && matchesCurrent(run, story)) ?? null;
}

export function finishGrowthStory(run, id) {
  const { completed, pending } = run.growth;
  if (!completed.includes(id)) completed.push(id);
  run.growth.pending = pending.filter(key => key !== id);
}

export function clearPromotion(run) {
  run.growth.promotion = null;
  run.growth.promotionBaseline = null;
  run.growth.pending = run.growth.pending.filter(id => growthStory(id)?.location !== 'job');
}

export function promotionGoals(run, kpi) {
  const index = run.workLevel - 1;
  const baseline = run.growth.promotionBaseline;
  const adjusted = baseline?.track === run.jobId && baseline.rank === run.workLevel && baseline.period === kpi.period;
  return {
    shifts: run.jobShifts, requiredShifts: PROMOTION_SHIFTS[index], skill: run.skill,
    requiredSkill: PROMOTION_SKILL[index], current: Math.max(0, kpi.current - (adjusted ? baseline.current : 0)),
    target: kpi.promotionTarget,
  };
}

export function refreshPromotion(run, kpi) {
  if (!run.jobId || !kpi || (run.workLevel !== 1 && run.workLevel !== 2) || run.growth.promotion) return;
  const goal = promotionGoals(run, kpi);
  if (goal.shifts >= goal.requiredShifts && goal.skill >= goal.requiredSkill && goal.current >= goal.target) {
    run.growth.promotion = { track: run.jobId, rank: run.workLevel, qualifiedDay: run.day, retryDay: 0, answers: [] };
  }
}

function orderedOptions(options, track, rank, round) {
  // Every sector gets a stable choice order across devices, language changes and reloads.
  const offset = (Array.from(track).reduce((sum, char) => sum + char.charCodeAt(0), 0) + rank + round) % options.length;
  return [...options.slice(offset), ...options.slice(0, offset)];
}

export function promotionInterview(run, job, kpi, blocked = '') {
  if (!job || run.workLevel < 1 || run.workLevel >= 3) return null;
  const record = run.growth.promotion;
  const ready = record?.track === job.id && record.rank === run.workLevel;
  const retry = ready ? Math.max(0, record.retryDay - run.day) : 0;
  const round = ready ? record.answers.length + 1 : 1;
  const example = growthStory(growthStoryId(job.id, run.workLevel + 1));
  const options = round === 1 ? [
    { score: 2, title: example.choices[0].title },
    { score: 1, title: example.choices[1].title },
    { score: 0, title: promotionText.low },
  ] : followUp[run.workLevel - 1];
  return {
    role: job.titles[run.workLevel], ready, retry, blocked, goals: promotionGoals(run, kpi), round,
    available: ready && !retry && !blocked,
    question: round === 1 ? promotionText.assessmentQuestion
      : run.workLevel === 1 ? promotionText.closeQuestion : promotionText.leadershipQuestion,
    body: round === 1 ? example.body : null,
    options: orderedOptions(options, job.id, run.workLevel, round),
  };
}

export function gradePromotion(run, view, answer, kpi) {
  if (!view?.available || !Number.isInteger(answer) || !view.options[answer]) return null;
  const record = run.growth.promotion;
  record.answers.push(view.options[answer].score);
  if (record.answers.length < 2) return { pending: true };
  const score = record.answers.reduce((sum, rating) => sum + rating, 0);
  if (score < PASS_SCORE) {
    record.answers = [];
    record.retryDay = run.day + RETRY_DAYS;
    return { score, passed: false };
  }
  run.workLevel += 1;
  run.growth.promotion = null;
  run.growth.promotionBaseline = { track: run.jobId, rank: run.workLevel, period: kpi.period, current: kpi.current };
  addGrowthStory(run, run.jobId, run.workLevel);
  return { score, passed: true };
}
