import { PROVINCES, FAMILY_ODDS, economyFor } from './birth-regions.js';
import { EDUCATION_SCHOOLS, EDUCATION_COLLEGES, EDUCATION_FIELDS, TRANSFERS, MASTER, DOCTOR, studyRoute, educationQuote, degreeBand } from './education-path.js';
import { careerCatalog } from './catalogs.js';
import { INTERVIEWS } from './interview-content.js';

export const startPathLabels = {
  startMode: ['ช่วงชีวิตเริ่มต้น', 'Starting point', '人生起点'],
  startModeBasic: ['เริ่มทำงาน อายุ 21', 'Start at 21', '21 岁开始工作'],
  startModeBasicNote: ['เข้าสู่ชีวิตการทำงานทันที ค่าเริ่มต้นคือบางรัก กรุงเทพฯ', 'Go straight into working life. The default location is Bang Rak, Bangkok.', '直接进入职场，默认地点为曼谷挽叻。'],
  startModeEducation: ['เส้นทางเรียนต่อ อายุ 15', 'Education path from age 15', '15 岁升学路线'],
  startModeEducationNote: ['เลือกโรงเรียนและสาขา เริ่มงานหลัง ปวส. หรือเรียนต่อได้ถึงปริญญาเอก', 'Choose a school and field. Start work after a diploma or study up to a doctorate.', '选择学校和专业。可在取得高级职业文凭后工作，也可继续攻读至博士。'],
  startBirth: ['จังหวัดเกิด', 'Birth province', '出生府份'],
  startRandomBirth: ['สุ่มจาก 77 จังหวัด', 'Random among 77 provinces', '从 77 个府级行政区中随机'],
  startRerollBirth: ['สุ่มจังหวัดอีกครั้ง', 'Roll birthplace again', '重新随机出生地'],
  startWork: ['พื้นที่ทำงาน', 'Work location', '工作地点'],
  startBangkok: ['กรุงเทพฯ', 'Bangkok', '曼谷'],
  startHomeProvince: ['จังหวัดเกิด', 'Birth province', '出生府份'],
  startFamily: ['ฐานะครอบครัว', 'Family circumstances', '家庭经济状况'],
  startFamilyRandom: ['สุ่มฐานะ', 'Random', '随机家境'],
  startFamilyReroll: ['สุ่มฐานะอีกครั้ง', 'Roll again', '重新随机家境'],
  startFamilyEffect: ['ฐานะมีผลต่อเงินตั้งต้น เงินช่วยค่าเรียน และทุนการศึกษา', 'Your choice affects starting funds, family contributions and scholarships.', '家境会影响启动资金、家庭助学金及奖学金。'],
  startCash: ['ทุนตั้งต้น', 'Starting funds', '启动资金'],
  startChance: ['{name} {percent}%', '{name} {percent}%', '{name} {percent}%'],
  startResolved: ['เกิดที่{province} · ฐานะ{family}', 'Born in {province} · {family}', '出生地 {province} · 家境 {family}'],
  startAreaBangkok: ['ฐานเงินเดือนและค่าครองชีพ 100% ในเกม', '100% base wages and living costs.', '游戏中工资和生活费基准为 100%。'],
  startAreaProvince: ['เงินเดือน {wage}% · ค่าครองชีพ {living}% ของกรุงเทพฯ', 'Wages {wage}% · Living costs {living}% of Bangkok.', '工资为曼谷的 {wage}% · 生活费为 {living}%。'],
  educationTitle: ['เส้นทางเรียนต่อ', 'Education path', '升学路线'],
  educationStart: ['ไปเลือกโรงเรียน', 'Choose your school', '选择学校'],
  educationProgress: ['ช่วงที่ {step} จาก {total} · อายุ {age}', 'Stage {step} of {total} · Age {age}', '第 {step} / {total} 阶段 · {age} 岁'],
  educationSecondary: ['เลือกโรงเรียนมัธยม', 'Choose secondary school', '选择中学'],
  educationSecondaryCopy: ['ครอบครัวกำลังคุยกันเรื่องเรียนต่อ คุณอยากใช้ช่วงมัธยมไปกับอะไร', 'Your family is making plans for the next school years. What would you like to focus on?', '家人正在商量下一阶段的升学计划。你想把中学几年用来发展什么？'],
  educationCollege: ['สมัครเรียนต่อและเลือกสาขา', 'Choose a qualification and field', '选择学历和专业'],
  educationCollegeCopy: ['เลือกวุฒิกับสาขาตามงานที่สนใจ สาขาที่ตรงกันเพิ่มคะแนนสัมภาษณ์ตอนเริ่มทำงาน', 'Pick a qualification and subject that suit your goals. A related field adds interview points when you start working.', '根据职业目标选择学历和专业。专业匹配时，入职面试可以获得加分。'],
  educationField: ['สาขาที่เรียน', 'Field of study', '所学专业'],
  degreePay: ['ค่าจ้างตรงสาย +{matched}% · ต่างสาย +{other}%', 'Pay in your field +{matched}% · Other fields +{other}%', '对口薪资 +{matched}% · 跨专业 +{other}%'],
  degreeFast: ['สมัครระดับ 2 ในสายได้ทันทีเมื่อทักษะถึง ต้องผ่านสัมภาษณ์ 6/6', 'Apply directly for rank 2 in your field with enough skill and 6/6 in the interview.', '技能达标且面试获得 6/6 分，可直接申请对口二级岗位。'],
  degreeWait: ['สมัครระดับ 2 ตรงสายเมื่อทำงานครบ {shifts} กะและทักษะถึง', 'Apply for rank 2 in your field after {shifts} shifts and meeting the skill requirement.', '累计工作 {shifts} 班且技能达标后可申请对口二级岗位。'],
  educationMatchedJobs: ['อาชีพที่ตรงสาขา', 'Related jobs', '匹配岗位'],
  educationTransfer: ['จบ ปวส. แล้ว ไปทางไหนดี', 'What comes after your diploma?', '取得高级职业文凭后怎么选？'],
  educationTransferCopy: ['เริ่มงานหลังฝึกงาน หรือเทียบโอนหน่วยกิตไปเรียนปริญญาตรีในสาขาเดิม', 'Start work after your internship or transfer credits toward a bachelor’s in your field.', '实习结束后可就业，也可转学分攻读同专业本科。'],
  educationMaster: ['จบปริญญาตรีแล้ว เรียนต่อไหม', 'What comes after your bachelor’s?', '本科毕业后继续深造吗？'],
  educationMasterCopy: ['เริ่มหางานได้เลย หรือทำโครงงานเฉพาะทางระดับปริญญาโทเพื่อเพิ่มทักษะและเปิดทางไปปริญญาเอก', 'Enter the job market or complete a specialist master’s project and unlock doctoral study.', '可以直接就业，或攻读硕士，通过专业项目提升技能并解锁博士课程。'],
  educationDoctor: ['จบปริญญาโทแล้ว สนใจทำวิจัยไหม', 'Ready for doctoral research?', '硕士毕业后想继续做研究吗？'],
  educationDoctorCopy: ['เลือกใช้วุฒิโทสมัครงาน หรือใช้เวลาอีก 3 ปีทำวิจัยในสาขาเดิม เกษียณตอนอายุ 50 ปีทั้งสองทาง', 'Start work or spend three years researching your field. Both paths retire at 50.', '现在工作，或继续在同一专业研究三年。两条路线都在 50 岁退休。'],
  educationStop: ['เริ่มงานด้วยวุฒินี้', 'Work with this qualification', '以当前学历就业'],
  educationInternship: ['ฝึกงาน 1 ปี เริ่มงานอายุ 21 โดยไม่มีค่าเรียนเพิ่ม', 'Intern for one year, then start work at 21 with no extra tuition.', '实习一年后于 21 岁就业，无需额外学费。'],
  educationNoExtra: ['ไม่เสียค่าเรียนเพิ่ม', 'No extra tuition', '无需额外学费'],
  educationExtra: ['อีก {years} ปี · +{cost} · ทักษะ +{skill} · ความน่าเชื่อถือ +{rep}', '{years} more years · +{cost} · Skill +{skill} · Reputation +{rep}', '再读 {years} 年 · +{cost} · 技能 +{skill} · 声望 +{rep}'],
  educationWorkAge: ['อายุเริ่มงาน', 'Age at first job', '就业年龄'],
  educationFunding: ['จัดค่าเรียนหลังตอบรับ', 'Arrange funding after enrollment', '入学后安排学费'],
  educationFundingCopy: ['เมื่อมีที่เรียนแล้ว คุณสามารถยื่นกู้เพื่อจ่ายค่าเรียนส่วนที่ยังขาด หรือรับงานพิเศษระหว่างเรียนเพื่อเก็บเงินจ่ายได้', 'Once enrolled, apply for a loan for eligible tuition or cover the gap with part-time work while you study.', '确认入学后，可申请贷款支付符合条件的学费，也可以在读书期间做兼职补足。'],
  educationLoanOption: ['ยื่นกู้ค่าเรียนหลังตอบรับเข้าเรียน', 'Apply for a student loan after enrollment', '入学后申请助学贷款'],
  educationLoanClear: ['ค่าเรียนได้รับการสนับสนุนครบแล้ว', 'The full tuition cost is covered.', '学费已获得全额资助。'],
  educationLoanLimit: ['วงเงินกู้ที่ใช้ได้ {amount}', 'Eligible loan amount {amount}', '可贷款额度 {amount}'],
  educationLoanYears: ['ระยะผ่อนหลังเริ่มทำงาน', 'Repayment term after entering work', '工作后的还款期限'],
  educationYearsValue: ['{years} ปี', '{years} years', '{years} 年'],
  educationLoanCopy: ['เงินกู้ใช้จ่ายค่าเรียน ทักษะและคะแนนสัมภาษณ์ได้จากเส้นทางที่เรียน', 'The loan pays for education. Skills and interview points come from what you study.', '贷款用于学费。技能和面试加分来自所学路线。'],
  educationReview: ['เรียนจบแล้ว', 'Graduation', '毕业'],
  educationReviewCopy: ['ดูสิ่งที่ได้จากการเรียนและยอดที่ต้องชำระก่อนเริ่มชีวิตการทำงาน', 'Review what you earned and owe before starting working life.', '开始工作前，确认升学获得的能力和应还债务。'],
  educationTuition: ['ค่าเรียนรวมในเกม', 'Total tuition in-game', '游戏内学费总额'],
  educationFamilyPaid: ['ครอบครัวช่วยจ่ายค่าเรียน', 'Family tuition support', '家庭学费资助'],
  educationScholarship: ['ทุนการศึกษา', 'Scholarship', '奖学金'],
  educationOwnCost: ['ส่วนที่จ่ายด้วยงานพิเศษระหว่างเรียน', 'Covered by part-time work while studying', '靠在读期间的兼职支付'],
  educationPrincipal: ['หนี้กู้เรียนเริ่มต้น', 'Starting student debt', '初始助学债务'],
  educationMonthly: ['ค่างวดต่อเดือนโดยประมาณ', 'Estimated monthly installment', '预计每月还款'],
  educationSkill: ['ทักษะเริ่มต้นเพิ่ม', 'Extra starting skill', '起始技能加成'],
  educationPortfolio: ['ความน่าเชื่อถือเริ่มต้นเพิ่ม', 'Extra starting reputation', '起始声望加成'],
  educationMatch: ['เพิ่มสัมภาษณ์งานตรงสาขา', 'Related interview bonus', '匹配面试加分'],
  educationMatchValue: ['+{points} คะแนน · {percent}% ของคะแนนเต็ม', '+{points} point · {percent}% of the maximum score', '+{points} 分 · 占满分的 {percent}%'],
  educationPortfolioTradeoff: ['งานพิเศษใช้เวลาเตรียมผลงานไป {points} คะแนน', 'Part-time work costs {points} point(s) of portfolio preparation.', '兼职占用了准备作品的时间，作品加成减少 {points} 分。'],
  educationNext: ['ไปต่อ', 'Continue', '继续'],
  educationEnroll: ['ตอบรับเข้าเรียน', 'Accept the offer', '确认入学'],
  educationFinish: ['เริ่มชีวิตการทำงาน', 'Start working life', '开始工作'],
  startPractice: ['ฝึกสมัครงาน', 'Practice applying', '练习求职'],
  startPracticeTitle: ['บทฝึกสมัครงานและสัมภาษณ์', 'Job application and interview practice', '求职及面试练习'],
  startPracticeLead: ['เลือกอาชีพแล้วลองตอบสถานการณ์จากสายงานนั้น การฝึกไม่ใช้เวลาในเกมและทำซ้ำได้', 'Pick a job and try its workplace scenarios. Practice takes no game time and can be repeated.', '选择岗位并尝试回答相应的职场情景。练习不消耗游戏时间，可重复尝试。'],
  startPracticeJob: ['สายงานที่ต้องการฝึก', 'Job to practice', '练习岗位'],
  startPracticePrep: ['ก่อนกดสมัครงาน', 'Before applying', '申请岗位前'],
  startPracticeSteps: [
    'เปิดเมนูงานหรือตลาดงาน เลือกตำแหน่ง ดูเกณฑ์และคำแนะนำ แล้วค่อยเริ่มสัมภาษณ์ หากผ่านจึงกดยืนยันสมัครจริง',
    'Open Work or the job market, choose a role, and review its requirements and advice. Interview first and confirm the application after passing.',
    '从工作菜单或招聘市场选择岗位，查看条件和建议。先参加面试，通过后再确认正式申请。',
  ],
  startPracticeHint: ['สิ่งที่ควรเตรียม', 'What to prepare', '需要准备的事项'],
  startPracticeBegin: ['เริ่มซ้อมสัมภาษณ์', 'Start practice interview', '开始模拟面试'],
  startPracticeRound: ['คำถาม {round} จาก {total}', 'Question {round} of {total}', '第 {round} / {total} 题'],
  startPracticePrevious: ['ผลคำตอบก่อนหน้า', 'Feedback on your previous answer', '上一题反馈'],
  startPracticeResult: ['ผลการฝึก {score}/{max} คะแนน', 'Practice score {score}/{max}', '练习得分 {score}/{max}'],
  startPracticeTryAgain: ['ฝึกใหม่', 'Practice again', '再次练习'],
  startPracticePoints: ['ได้ {points} คะแนน', '{points} points earned', '获得 {points} 分'],
};

function selectField(field, label, options, selected, ui, attribute = 'data-start-field') {
  const { esc } = ui;
  const id = 'start-field-' + field;
  return '<label class="start-path-field" for="' + id + '"><span>' + esc(label) + '</span><select id="' + id + '" ' +
    attribute + '="' + field + '">' + options.map(([id, title]) =>
      '<option value="' + esc(id) + '"' + (id === selected ? ' selected' : '') + '>' + esc(title) + '</option>',
    ).join('') + '</select></label>';
}

function cardFields(name, items, selected, ui) {
  const { esc } = ui;
  return '<div class="start-path-options">' + items.map(({ id, title, note }) =>
    '<label class="start-path-option"><input id="start-option-' + name + '-' + id +
    '" name="start-option-' + name + '" type="radio" value="' + id + '" data-start-field="' + name + '"' +
    (id === selected ? ' checked' : '') + '><span><strong>' + esc(title) + '</strong>' +
    (note ? '<small>' + esc(note) + '</small>' : '') + '</span></label>',
  ).join('') + '</div>';
}

export function createStartDraft() {
  return {
    mode: 'basic',
    familyId: 'random',
    provinceId: 'bangkok',
    workRegion: 'bangkok',
    schoolId: EDUCATION_SCHOOLS[0].id,
    collegeId: EDUCATION_COLLEGES[0].id,
    fieldId: EDUCATION_FIELDS[0].id,
    transferId: 'none', masterId: 'none', doctorId: 'none',
    loanEnabled: false,
    loanYears: 5,
  };
}

export function updateStartDraft(draft, field, value) {
  switch (field) {
    case 'familyId':
      if (value !== 'random' && !FAMILY_ODDS.some(row => row.id === value)) return draft;
      return { ...draft, familyId: value };
    case 'mode':
      return ['basic', 'education'].includes(value) ? { ...draft, mode: value } : draft;
    case 'provinceId':
      if (value !== 'random' && !PROVINCES.some(row => row.id === value)) return draft;
      return { ...draft, provinceId: value, workRegion: value === 'bangkok' ? 'bangkok' : draft.workRegion };
    case 'workRegion':
      if (!['province', 'bangkok'].includes(value) || (value === 'province' && draft.provinceId === 'bangkok')) return draft;
      return { ...draft, workRegion: value };
    case 'schoolId':
      return EDUCATION_SCHOOLS.some(row => row.id === value) ? { ...draft, schoolId: value } : draft;
    case 'collegeId':
      if (value === draft.collegeId || !EDUCATION_COLLEGES.some(row => row.id === value)) return draft;
      return { ...draft, collegeId: value, transferId: 'none', masterId: 'none', doctorId: 'none' };
    case 'transferId':
      if (!studyRoute(draft).diploma || (value !== 'none' && !TRANSFERS.some(row => row.id === value))) return draft;
      return { ...draft, transferId: value, masterId: 'none', doctorId: 'none' };
    case 'masterId':
      if (!studyRoute(draft).bachelor || !['none', MASTER.id].includes(value)) return draft;
      return { ...draft, masterId: value, doctorId: 'none' };
    case 'doctorId':
      if (!studyRoute(draft).master || !['none', DOCTOR.id].includes(value)) return draft;
      return { ...draft, doctorId: value };
    case 'fieldId':
      return EDUCATION_FIELDS.some(row => row.id === value) ? { ...draft, fieldId: value } : draft;
    case 'loanEnabled':
      return { ...draft, loanEnabled: value === true || value === 'true' };
    case 'loanYears': {
      const years = Number(value);
      return Number.isInteger(years) && years >= 1 && years <= 15 ? { ...draft, loanYears: years } : draft;
    }
    default:
      return draft;
  }
}

function areaNote(background, draft, ui) {
  const { t, n } = ui;
  const workRegion = background ? background.workRegion : draft.workRegion;
  if (workRegion !== 'province') return t('startAreaBangkok');
  const { wageRate, livingRate } = economyFor(background ?? { workRegion });
  return t('startAreaProvince', { wage: n(Math.round(wageRate * 100)), living: n(Math.round(livingRate * 100)) });
}

export function setupStartBody(draft, ui, background = null) {
  const { t, esc, loc, n, cash, button } = ui;
  const workChoices = [['bangkok', t('startBangkok')]];
  if (draft.provinceId !== 'bangkok') workChoices.push(['province', t('startHomeProvince')]);
  const actualProvince = PROVINCES.find(row => row.id === background?.provinceId);
  const family = FAMILY_ODDS.find(row => row.id === background?.familyId);
  const randomFamily = draft.familyId === 'random';
  const familyCards = FAMILY_ODDS.map(row => ({
    id: row.id,
    title: randomFamily ? t('startChance', { name: loc(row.name), percent: n(row.chance) }) : loc(row.name),
    note: cash(row.cash),
  }));
  return '<section class="start-path-panel" aria-labelledby="start-mode-heading"><fieldset class="start-path-fieldset"><legend id="start-mode-heading">' +
    esc(t('startMode')) + '</legend>' + cardFields('mode', [
      { id: 'basic', title: t('startModeBasic'), note: t('startModeBasicNote') },
      { id: 'education', title: t('startModeEducation'), note: t('startModeEducationNote') },
    ], draft.mode, ui) + '</fieldset>' +
    '<div class="start-path-grid">' +
    selectField('provinceId', t('startBirth'), [
      ['random', t('startRandomBirth')],
      ...PROVINCES.map(row => [row.id, loc(row.name)]),
    ], draft.provinceId, ui) +
    selectField('workRegion', t('startWork'), workChoices, draft.workRegion, ui) + '</div>' +
    '<p class="start-path-note">' + esc(areaNote(background, draft, ui)) + '</p>' +
    (draft.provinceId === 'random' ? button(t('startRerollBirth'), 'start-roll') : '') +
    '<fieldset class="start-path-fieldset family-picker"><legend>' + esc(t('startFamily')) + '</legend>' +
    cardFields('familyId', [{ id: 'random', title: t('startFamilyRandom') }, ...familyCards], draft.familyId, ui) +
    '</fieldset>' +
    (draft.mode === 'education' ? '<p class="start-path-note">' + esc(t('startFamilyEffect')) + '</p>' : '') +
    '<div class="start-path-status">' +
    (actualProvince && family ? '<div class="start-path-preview" aria-live="polite"><strong>' +
      esc(t('startResolved', { province: loc(actualProvince.name), family: loc(family.name) })) +
      '</strong><small>' + esc(t('startCash')) + ' ' + esc(cash(family.cash)) + '</small></div>' : '') +
    (randomFamily ? button(t('startFamilyReroll'), 'family-roll') : '') + '</div></section>';
}

export function educationSteps(draft) {
  const route = studyRoute(draft);
  const steps = [{ age: 15, title: 'educationSecondary' }, { age: 18, title: 'educationCollege' }];
  if (route.diploma) steps.push({ age: 20, title: 'educationTransfer', field: 'transferId', options: TRANSFERS });
  if (route.bachelor) steps.push({ age: route.bachelorAge, title: 'educationMaster', field: 'masterId', options: [MASTER] });
  if (route.master) steps.push({ age: route.bachelorAge + MASTER.years, title: 'educationDoctor', field: 'doctorId', options: [DOCTOR] });
  return [...steps, { age: route.startAge, title: 'educationFunding' }, { age: route.startAge, title: 'educationReview' }];
}

export function educationSummary(quote, { loc, esc }) {
  const route = studyRoute(quote).courses.map(row => loc(row.name)).join(' → ');
  const field = EDUCATION_FIELDS.find(row => row.id === quote.fieldId);
  return '<p class="start-path-note"><strong>' + esc(route) + '</strong> · ' + esc(loc(field.name)) + '</p>';
}

function educationOptions(rows, ui) {
  return rows.map(row => ({
    id: row.id, title: ui.loc(row.name),
    note: ui.loc(row.description) + ' · ' + ui.cash(row.cost),
  }));
}

function fieldJobs(field, ui) {
  const { t, loc, esc } = ui;
  const jobs = careerCatalog.filter(row => (field?.jobs ?? []).includes(row.id));
  if (!jobs.length) return '';
  return '<p class="start-path-note"><strong>' + esc(t('educationMatchedJobs')) + '</strong> ' +
    jobs.map(job => esc(loc(job.place))).join(' · ') + '</p>';
}

function degreeOutlook(quote, { t, n, esc }) {
  const band = degreeBand(quote);
  return '<p class="start-path-note"><strong>' +
    esc(t('degreePay', { matched: n(band.matched), other: n(band.other) })) +
    '</strong><br>' + esc(band.shifts ? t('degreeWait', { shifts: n(band.shifts) }) : t('degreeFast')) + '</p>';
}

function educationFacts(quote, ui, showResults) {
  const { t, n, cash, esc } = ui;
  const { totalCost, familySupport, scholarship, ownCost, principal, monthlyPayment, skillBonus, portfolioBonus, matchBonus } = quote;
  const matchPercent = Math.round(matchBonus / 6 * 1000) / 10;
  const rows = [
    ['educationWorkAge', t('educationYearsValue', { years: n(quote.startAge) })],
    ['startCash', cash(FAMILY_ODDS.find(row => row.id === quote.familyId).cash)],
    ['educationTuition', cash(totalCost)],
    ['educationFamilyPaid', cash(familySupport)],
    ...(scholarship ? [['educationScholarship', cash(scholarship)]] : []),
    ['educationOwnCost', cash(ownCost)],
    ['educationPrincipal', cash(principal)],
    ...(principal > 0 ? [['educationMonthly', cash(monthlyPayment)]] : []),
    ...(showResults ? [
      ['educationSkill', '+' + n(skillBonus)],
      ['educationPortfolio', '+' + n(portfolioBonus)],
      ['educationMatch', t('educationMatchValue', { points: n(matchBonus), percent: n(matchPercent) })],
    ] : []),
  ];
  return '<dl class="start-path-facts">' + rows.map(([key, value]) =>
    '<div><dt>' + esc(t(key)) + '</dt><dd>' + esc(value) + '</dd></div>',
  ).join('') + '</dl>';
}

export function educationPathBody(draft, background, stage, ui) {
  const { t, esc, loc, n, cash, button } = ui;
  const educationStages = educationSteps(draft);
  const step = educationStages[stage] ?? educationStages[0];
  const quote = educationQuote({ ...draft, familyId: background?.familyId });
  const review = step.title === 'educationReview';
  const field = EDUCATION_FIELDS.find(row => row.id === draft.fieldId);
  const loanAvailable = quote.eligibleLoan > 0;
  const funding = '<div class="start-path-subpanel">' +
    (loanAvailable ?
      '<label class="start-path-check"><input type="checkbox" data-start-field="loanEnabled"' +
      (quote.loanEnabled ? ' checked' : '') + '><span>' + esc(t('educationLoanOption')) + '</span></label><p class="start-path-note">' +
      esc(t('educationLoanLimit', { amount: cash(quote.eligibleLoan) })) + '</p>' :
      '<p class="start-path-note">' + esc(t('educationLoanClear')) + '</p>') +
    (quote.loanEnabled ? selectField('loanYears', t('educationLoanYears'),
      Array.from({ length: 15 }, (_, i) => [i + 1, t('educationYearsValue', { years: n(i + 1) })]), quote.loanYears, ui) : '') +
    '<p class="start-path-note">' + esc(t('educationLoanCopy')) + '</p></div>';
  let body;
  if (stage === 0) {
    body = '<fieldset class="start-path-fieldset" aria-label="' + esc(t(step.title)) + '">' +
      cardFields('schoolId', educationOptions(EDUCATION_SCHOOLS, ui), draft.schoolId, ui) + '</fieldset>';
  } else if (stage === 1) {
    body = '<fieldset class="start-path-fieldset" aria-label="' + esc(t(step.title)) + '">' +
      cardFields('collegeId', educationOptions(EDUCATION_COLLEGES, ui), draft.collegeId, ui) + '</fieldset>' +
      selectField('fieldId', t('educationField'), EDUCATION_FIELDS.map(row => [row.id, loc(row.name)]), draft.fieldId, ui) +
      fieldJobs(field, ui);
  } else if (step.field) {
    const choices = [{ id: 'none', title: t('educationStop'), note: t(step.field === 'transferId' ? 'educationInternship' : 'educationNoExtra') },
      ...step.options.map(row => ({
        id: row.id, title: loc(row.name),
        note: t('educationExtra', { years: n(row.years), cost: cash(row.cost), skill: n(row.skill), rep: n(row.portfolio) }),
      }))];
    body = cardFields(step.field, choices, draft[step.field], ui) +
      '<div class="start-path-subpanel" aria-live="polite">' + educationSummary(quote, ui) +
      '<strong>' + esc(t('educationTuition') + ' ' + cash(quote.totalCost) + ' · ' +
        t('educationWorkAge') + ' ' + n(quote.startAge)) + '</strong>' + degreeOutlook(quote, ui) + '</div>';
  } else {
    body = educationSummary(quote, ui) + (review ? fieldJobs(field, ui) + degreeOutlook(quote, ui) : funding) + educationFacts(quote, ui, review) +
      (quote.opportunityCost ? '<p class="start-path-note">' +
        esc(t('educationPortfolioTradeoff', { points: n(quote.opportunityCost) })) + '</p>' : '');
  }
  const nextLabel = review ? 'educationFinish' : 'educationNext';
  return '<section class="start-path-panel start-path-education" aria-labelledby="education-step-heading">' +
    '<p class="eyebrow" aria-live="polite">' + esc(t('educationProgress', { step: n(stage + 1), total: n(educationStages.length), age: n(step.age) })) + '</p>' +
    '<progress class="start-path-progress" max="' + educationStages.length + '" value="' + (stage + 1) +
    '" aria-label="' + esc(t('educationTitle')) + '"></progress><h2 id="education-step-heading" tabindex="-1">' + esc(t(step.title)) +
    '</h2><p class="start-path-note">' + esc(t(step.title + 'Copy')) + '</p>' + body +
    '<div class="start-path-actions">' + button(t('back'), 'education-back') +
    button(t(nextLabel), review ? 'education-finish' : 'education-continue', 'primary') +
    '</div></section>';
}

export function createInterviewPractice() {
  return { jobId: 'job-store', started: false, answers: [] };
}

export function applyInterviewPractice(practice, command, value) {
  const content = INTERVIEWS[practice.jobId];
  switch (command) {
    case 'practice-select':
      return careerCatalog.some(row => row.id === value) ? { ...createInterviewPractice(), jobId: value } : practice;
    case 'practice-start':
      return { ...practice, started: true, answers: [] };
    case 'practice-reset':
      return { ...practice, started: false, answers: [] };
    case 'practice-answer': {
      const question = content.rounds[practice.answers.length];
      const index = Number(value);
      if (!practice.started || !Number.isInteger(index) || !question?.choices[index]) return practice;
      return { ...practice, answers: [...practice.answers, index] };
    }
    default:
      return practice;
  }
}

export function interviewPracticeBody(practice, ui) {
  const { t, esc, loc, n, button } = ui;
  const content = INTERVIEWS[practice.jobId];
  const round = content.rounds[practice.answers.length];
  if (!practice.started) {
    return '<section class="start-path-practice"><p>' + esc(t('startPracticeLead')) + '</p>' +
      selectField('jobId', t('startPracticeJob'), careerCatalog.map(job => [job.id, loc(job.titles[0])]), practice.jobId, ui, 'data-practice-field') +
      '<aside class="start-path-subpanel"><strong>' + esc(t('startPracticePrep')) + '</strong><p>' + esc(t('startPracticeSteps')) +
      '</p></aside><aside class="start-path-subpanel"><strong>' + esc(t('startPracticeHint')) + '</strong><p>' +
      esc(loc(content.hint)) + '</p></aside>' + button(t('startPracticeBegin'), 'practice-start', 'primary') + '</section>';
  }
  if (round) {
    const index = practice.answers.length;
    const previous = index ? content.rounds[index - 1].choices[practice.answers[index - 1]] : null;
    const answers = round.choices.map((choice, id) => '<button type="button" class="choice" data-do="practice-answer" data-val="' +
      id + '">' + esc(loc(choice.text)) + '</button>').join('');
    return '<section class="start-path-practice"><div class="interview-round"><small>' +
      esc(t('startPracticeRound', { round: n(index + 1), total: n(content.rounds.length) })) +
      '</small><h3 id="practice-question" tabindex="-1">' + esc(loc(round.prompt)) + '</h3></div>' +
      (previous ? '<aside class="start-path-subpanel" role="status"><strong>' + esc(t('startPracticePrevious')) +
        '</strong><p>' + esc(loc(previous.feedback)) + '</p></aside>' : '') +
      '<div class="dialog-actions">' + answers + '</div>' + button(t('startPracticeTryAgain'), 'practice-reset') + '</section>';
  }

  const chosen = practice.answers.map((id, roundIndex) => content.rounds[roundIndex].choices[id]);
  const score = chosen.reduce((sum, choice) => sum + choice.points, 0);
  const max = content.rounds.reduce((sum, question) => sum + Math.max(...question.choices.map(choice => choice.points)), 0);
  return '<section class="start-path-practice"><div class="start-path-subpanel"><h3 id="practice-question" tabindex="-1">' +
    esc(t('startPracticeResult', { score: n(score), max: n(max) })) + '</h3></div><ol class="start-path-practice-feedback">' +
    chosen.map(choice => '<li><strong>' + esc(loc(choice.text)) + '</strong><small>' +
      esc(t('startPracticePoints', { points: n(choice.points) })) + '</small><p>' + esc(loc(choice.feedback)) + '</p></li>').join('') +
    '</ol>' + button(t('startPracticeTryAgain'), 'practice-reset', 'primary') + '</section>';
}
