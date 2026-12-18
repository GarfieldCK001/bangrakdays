// Health and attendance use fictional gameplay rules and five scheduled weekdays in each seven-day week.
export const APPROVED_LEAVE_PER_MONTH = 2;
export const REAPPLY_DELAY = 7;
export const ATTENDANCE_RECOVERY_SHIFTS = 5;
export const CLINIC_FEE = 150;
export const SICK_ENERGY_COST = 8;
export const STRAIN_WARNING = 5;
const ILLNESS_THRESHOLD = 8;
const MAX_STRAIN = 10;
const ILLNESS_DAYS = 3;
const MAX_ILLNESS_DAYS = 6;
const DAYS_PER_MONTH = 30;

const event = (title, body) => ({ title, body });
export const HEALTH_NOTICES = {
  stress: event(
    ['เริ่มล้าสะสม', 'Fatigue Is Building', '疲劳正在累积'],
    ['พักให้เต็มช่วงก่อนรับงานเพิ่ม เช้าวันถัดไปจะเริ่มด้วยแรงที่เหลือจากวันนี้', 'Set aside a proper rest before taking on more work. Tomorrow starts with what you have left today.', '接新活前安排一段完整的休息。明天的状态取决于今天还剩多少体力。'],
  ),
  symptoms: event(
    ['ตื่นมาไม่ค่อยสบาย', 'Waking Up Unwell', '醒来时有些不舒服'],
    ['{cast_aunt}เตรียมน้ำไว้ให้ คุณเลือกพักที่ห้องหรือเข้าคลินิกในย่านได้ วันนี้พักงานไว้ก่อน', '{cast_aunt} leaves you some water. You can rest in your room or visit the neighborhood clinic. Take the day off paid work.', '{cast_aunt}给你留了水。你可以在房间休息，或去街坊诊所。今天先暂停有偿工作。'],
  ),
  recovered: event(
    ['เช้าที่เริ่มมีแรง', 'A Better Morning', '今天早晨好多了'],
    ['เช้านี้อาการดีขึ้น เปิดสมุดงานแล้วเลือกจังหวะของวันนี้ได้ตามปกติ', 'You feel well again and can plan today at your usual pace.', '今天已经恢复，可以按平时的节奏安排工作。'],
  ),
  warning: event(
    ['หัวหน้าทักเรื่องขาดงาน', 'Attendance Reminder', '出勤提醒'],
    ['คุณขาดกะวันที่ต้องทำงานโดยไม่มีวันลาที่อนุมัติ ขาดอีกครั้งจะได้รับใบเตือน', 'You missed a scheduled workday without approved leave. The next unexcused absence will be a written warning.', '你在应出勤的工作日未经批准缺勤。再次无故缺勤将收到书面警告。'],
  ),
  written: event(
    ['ได้รับใบเตือนเรื่องขาดงาน', 'Written Attendance Warning', '出勤书面警告'],
    ['นี่เป็นการขาดงานที่ยังไม่ชดเชยครั้งที่สอง ขาดอีกครั้งจะสิ้นสุดการจ้าง เข้ากะตามกำหนด 5 ครั้งเพื่อลดการขาดสะสม 1 ครั้ง', 'This is your second outstanding unexcused absence. One more will end this job. Complete five scheduled shifts to clear one absence.', '这是第二次尚未抵销的无故缺勤。再缺勤一次将被解雇。完成五个应出勤班次可抵销一次缺勤。'],
  ),
  dismissed: event(
    ['สิ้นสุดการจ้าง', 'Dismissed from Work', '因缺勤被解雇'],
    ['ที่ทำงานยุติสัญญาหลังขาดกะที่ยังไม่ชดเชยครบสามครั้ง งานจ็อบและกิจการยังหาเงินได้ สมัครที่เดิมได้อีกเมื่อครบเจ็ดวัน', 'Your employer ends the contract after three outstanding unexcused absences. Gigs and business can still provide income. You can reapply here in seven days.', '累计三次未抵销的无故缺勤后，雇主终止了合同。你仍可通过零工或经营赚钱。七天后可重新应聘这家单位。'],
  ),
};

function counter(value, limit, fallback = 0) {
  return Number.isSafeInteger(value) ? Math.min(limit, Math.max(0, value)) : fallback;
}

function freshEmployment(joinedDay) {
  return { joinedDay, strikes: 0, goodShifts: 0, missed: 0, dismissedDay: 0 };
}

export function isWorkday(day) {
  return ((day - 1) % 7) < 5;
}

export function createLifeHealth(run = {}) {
  const day = run.day ?? 1;
  const employment = run.jobId ? { [run.jobId]: freshEmployment(day) } : {};
  return {
    strain: 0, sickDays: 0, symptomsPending: false, episodeDay: 0, clinicDay: 0, restDay: 0,
    wetDay: 0, wetSeverity: 0, lastSettledDay: day - 1,
    employment, leavePeriod: Math.floor((day - 1) / DAYS_PER_MONTH),
    approvedDay: 0, leaveUsed: 0,
    lastDismissedDay: 0, lastDismissedJob: '',
  };
}

export function restoreLifeHealth(raw, run) {
  const health = createLifeHealth(run);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return health;
  const day = run.day;
  health.strain = counter(raw.strain, MAX_STRAIN);
  health.episodeDay = counter(raw.episodeDay, day);
  health.sickDays = health.episodeDay ? counter(raw.sickDays, ILLNESS_DAYS) : 0;
  health.symptomsPending = Boolean(health.sickDays && raw.symptomsPending === true);
  health.clinicDay = health.episodeDay ? counter(raw.clinicDay, day) : 0;
  health.restDay = counter(raw.restDay, day);
  health.wetDay = counter(raw.wetDay, day);
  health.wetSeverity = health.wetDay === day ? counter(raw.wetSeverity, 2) : 0;
  health.lastSettledDay = raw.lastSettledDay === day ? day : day - 1;

  const jobs = raw.employment;
  if (jobs && typeof jobs === 'object' && !Array.isArray(jobs)) {
    const entries = Object.entries(jobs).filter(([id, row]) => /^job-[a-z]{1,20}$/.test(id) && row && typeof row === 'object');
    for (const [id, row] of entries.slice(0, 12)) {
      const joinedDay = Math.max(1, counter(row.joinedDay, day, day));
      health.employment[id] = {
        ...freshEmployment(joinedDay),
        strikes: counter(row.strikes, 3),
        goodShifts: counter(row.goodShifts, ATTENDANCE_RECOVERY_SHIFTS - 1),
        missed: counter(row.missed, day),
        dismissedDay: counter(row.dismissedDay, day),
      };
    }
  }
  const period = Math.floor((day - 1) / DAYS_PER_MONTH);
  if (raw.leavePeriod === period) {
    health.leavePeriod = period;
    health.leaveUsed = counter(raw.leaveUsed, APPROVED_LEAVE_PER_MONTH);
    health.approvedDay = counter(raw.approvedDay, day) === day ? day : 0;
  }
  health.lastDismissedDay = counter(raw.lastDismissedDay, day);
  if (health.lastDismissedDay && Object.hasOwn(health.employment, raw.lastDismissedJob)) {
    health.lastDismissedJob = raw.lastDismissedJob;
  } else {
    health.lastDismissedDay = 0;
  }
  return health;
}

export function canReapply(run, jobId) {
  const last = run.health?.employment[jobId]?.dismissedDay ?? 0;
  return last && run.day < last + REAPPLY_DELAY ? last + REAPPLY_DELAY : 0;
}

export function beginAttendance(run, jobId) {
  run.health ??= createLifeHealth(run);
  if (!/^job-[a-z]{1,20}$/.test(jobId) || canReapply(run, jobId)) return false;
  const records = run.health.employment;
  const previous = records[jobId];
  records[jobId] = {
    ...freshEmployment(run.day),
    strikes: previous?.dismissedDay ? 0 : previous?.strikes ?? 0,
    missed: previous?.missed ?? 0,
  };
  run.health.approvedDay = 0;
  return true;
}

function dutyRecord(run, health) {
  return run.jobId && health.employment[run.jobId];
}

function isScheduled(run, health) {
  const row = dutyRecord(run, health);
  return Boolean(row && run.day > row.joinedDay && isWorkday(run.day));
}

function leaveStatus(run, health) {
  const period = Math.floor((run.day - 1) / DAYS_PER_MONTH);
  const approved = health.leavePeriod === period && health.approvedDay === run.day;
  const used = health.leavePeriod === period ? health.leaveUsed : 0;
  return { approved, period, used, remaining: Math.max(0, APPROVED_LEAVE_PER_MONTH - used - Number(approved)) };
}

export function healthSummary(run) {
  const health = run.health ?? createLifeHealth(run);
  const row = dutyRecord(run, health);
  const { approved, remaining } = leaveStatus(run, health);
  const onDutyToday = isScheduled(run, health);
  let nextWorkday = row ? Math.max(row.joinedDay + 1, run.day + Number(run.shiftToday || approved)) : 0;
  while (nextWorkday && !isWorkday(nextWorkday)) nextWorkday++;
  const clinicAvailable = Boolean(health.sickDays && !health.clinicDay && !run.finished);
  return {
    sickDays: health.sickDays,
    symptomsPending: health.symptomsPending,
    strain: health.strain,
    strained: health.strain >= STRAIN_WARNING,
    sickEnergy: health.sickDays ? SICK_ENERGY_COST : 0,
    clinicCost: clinicAvailable ? Math.min(CLINIC_FEE, Math.max(0, run.cash)) : 0,
    clinicAvailable,
    leaveAvailable: onDutyToday && !run.shiftToday && !approved && remaining > 0 && !run.finished,
    leaveApproved: approved,
    leaveRemaining: remaining,
    onDutyToday,
    nextWorkday,
    absences: row?.missed ?? 0,
    strikes: row?.strikes ?? 0,
    goodShifts: row?.goodShifts ?? 0,
    lastDismissedDay: health.lastDismissedDay,
    lastDismissedJob: health.lastDismissedJob,
  };
}

export function requestLeave(run) {
  if (!healthSummary(run).leaveAvailable) return false;
  const { period, used } = leaveStatus(run, run.health);
  run.health.leavePeriod = period;
  run.health.leaveUsed = used;
  run.health.approvedDay = run.day;
  return true;
}

export function acknowledgeSymptoms(run) {
  if (!run.health?.symptomsPending) return false;
  run.health.symptomsPending = false;
  return true;
}

export function visitClinic(run, { cashHandled = false, quotedAmount } = {}) {
  const quote = healthSummary(run);
  if (!quote.clinicAvailable) return { ok: false, cost: 0 };
  const paid = cashHandled ? counter(quotedAmount, CLINIC_FEE) : quote.clinicCost;
  if (!cashHandled) run.cash -= paid;
  run.health.clinicDay = run.day;
  run.health.symptomsPending = false;
  run.health.strain = Math.max(0, run.health.strain - 3);
  run.energy = Math.min(100, run.energy + 12);
  run.morale = Math.min(100, run.morale + 3);
  return { ok: true, cost: paid };
}

export function trackHealthAction(run, id, { weather, exposed = false } = {}) {
  run.health ??= createLifeHealth(run);
  const health = run.health;
  if (id === 'rest') {
    health.restDay = run.day;
    health.symptomsPending = false;
  }
  const paid = id === 'work-shift' || id === 'business-order' || id.startsWith('gig-');
  if (!paid || !exposed) return;
  const severity = weather === 'storm' ? 2 : weather === 'rain' ? 1 : 0;
  if (!severity) return;
  health.wetSeverity = health.wetDay === run.day ? Math.max(health.wetSeverity, severity) : severity;
  health.wetDay = run.day;
}

function settleAttendance(run, health) {
  if (!isScheduled(run, health)) return { attendance: '', excused: '', dismissed: false };
  const row = dutyRecord(run, health);
  if (run.shiftToday) {
    health.approvedDay = 0;
    if (row.strikes > 0) {
      row.goodShifts += 1;
      if (row.goodShifts >= ATTENDANCE_RECOVERY_SHIFTS) {
        row.strikes -= 1;
        row.goodShifts = 0;
      }
    }
    return { attendance: 'present', excused: '', dismissed: false };
  }

  const { approved, period, used } = leaveStatus(run, health);
  health.approvedDay = 0;
  const medical = health.clinicDay && run.day <= health.clinicDay + 1;
  const rested = health.sickDays > 0 && health.restDay === run.day && !run.paidToday;
  if (medical || rested || approved) {
    const excused = medical ? 'medical' : rested ? 'rest' : 'approved';
    if (excused === 'approved') {
      health.leavePeriod = period;
      health.leaveUsed = used + 1;
    }
    return { attendance: 'excused', excused, dismissed: false };
  }

  row.missed += 1;
  row.strikes = Math.min(3, row.strikes + 1);
  row.goodShifts = 0;
  if (row.strikes === 3) {
    row.dismissedDay = health.lastDismissedDay = run.day;
    health.lastDismissedJob = run.jobId;
    return { attendance: 'dismissed', excused: '', dismissed: true };
  }
  return { attendance: row.strikes === 2 ? 'written' : 'warning', excused: '', dismissed: false };
}

export function settleHealthDay(run, { energy = run.energy } = {}) {
  run.health ??= createLifeHealth(run);
  const health = run.health;
  const result = { symptom: false, stressWarning: false, recovered: false, attendance: '', excused: '', dismissed: false };
  if (run.finished || health.lastSettledDay >= run.day) return result;
  health.lastSettledDay = run.day;
  Object.assign(result, settleAttendance(run, health));
  const before = health.strain;
  const paid = run.paidToday ?? 0;
  const rested = health.restDay === run.day;
  const wet = health.wetDay === run.day ? health.wetSeverity : 0;
  const exhaustion = energy < 26 ? 2 : Number(energy < 44);
  const workload = paid >= 3 ? 2 : Number(paid >= 2);
  const recovery = rested ? 4 : paid <= 1 && energy >= 44 ? 2 : Number(!paid);
  const dailyStrain = Math.min(3, exhaustion + workload + wet - recovery);
  health.strain = Math.max(0, Math.min(MAX_STRAIN, before + dailyStrain));
  result.stressWarning = !health.sickDays && before < STRAIN_WARNING && health.strain >= STRAIN_WARNING;

  if (health.sickDays) {
    const treatment = health.clinicDay === run.day ? 2 : Number(rested || !paid || (run.day - health.episodeDay) % 2 === 1);
    health.sickDays = Math.max(0, health.sickDays - treatment);
    if (run.day - health.episodeDay + 1 >= MAX_ILLNESS_DAYS) health.sickDays = 0;
    if (!health.sickDays) {
      result.recovered = true;
      health.strain = Math.min(health.strain, STRAIN_WARNING - 1);
      health.symptomsPending = false;
    }
  } else if (health.strain >= ILLNESS_THRESHOLD) {
    health.episodeDay = run.day + 1;
    health.sickDays = ILLNESS_DAYS;
    health.clinicDay = 0;
    health.symptomsPending = true;
    health.strain = STRAIN_WARNING - 1;
    result.stressWarning = false;
    result.symptom = true;
  }
  return result;
}
