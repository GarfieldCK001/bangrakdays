const tr = (th, en, zh) => [th, en, zh];

// These are fictional tuition totals used by the education route.
export const EDUCATION_SCHOOLS = [
  {
    id: 'public', cost: 9_000, skill: 0, portfolio: 1,
    name: tr('มัธยมรัฐบาล', 'Public secondary school', '公立高中'),
    description: tr('เน้นพื้นฐานและงานกลุ่ม ค่าเรียนต่ำสุด', 'Build fundamentals and teamwork at the lowest tuition.', '以最低学费学习基础知识并积累团队经验。'),
  },
  {
    id: 'private', cost: 24_000, skill: 1, portfolio: 1,
    name: tr('มัธยมเอกชน', 'Private secondary school', '私立高中'),
    description: tr('ฝึกงานโครงงานและการนำเสนอ มีค่าเรียนสูงกว่า', 'Practice projects and presentations with higher tuition.', '练习项目与演示，学费较高。'),
  },
  {
    id: 'vocational', cost: 12_000, skill: 1, portfolio: 2,
    name: tr('สายอาชีพ (ปวช.)', 'Vocational certificate', '初级职业教育'),
    description: tr('ฝึกงานช่างหรือบริการและเก็บชิ้นงานตั้งแต่ช่วงมัธยม', 'Practice trade or service work and start building a portfolio.', '在高中阶段学习技术或服务，并开始积累作品。'),
  },
];

export const EDUCATION_COLLEGES = [
  {
    id: 'public-university', cost: 36_000, skill: 2, portfolio: 2,
    name: tr('ปริญญาตรี มหาวิทยาลัยรัฐ', 'Public university · Bachelor’s', '公立大学本科'),
    description: tr('เรียนเฉพาะทางและทำโครงงานในงบปานกลาง', 'Specialize and complete projects on a mid-range budget.', '以中等预算学习专业并完成项目。'),
  },
  {
    id: 'private-university', cost: 66_000, skill: 3, portfolio: 2,
    name: tr('ปริญญาตรี มหาวิทยาลัยเอกชน', 'Private university · Bachelor’s', '私立大学本科'),
    description: tr('มีวิชาเฉพาะทางเพิ่ม ค่าเรียนสูงกว่ามหาวิทยาลัยรัฐ', 'Take more specialist classes at a higher cost.', '提供更多专业课程，学费较高。'),
  },
  {
    id: 'higher-vocational', cost: 27_000, skill: 2, portfolio: 3,
    name: tr('สายอาชีพต่อเนื่อง (ปวส.)', 'Higher vocational diploma', '高级职业文凭'),
    description: tr('ทำชิ้นงานและฝึกงานกับสถานประกอบการ ค่าเรียนต่ำสุดในช่วงนี้', 'Build projects and work experience at the lowest tuition in this stage.', '通过实作和实习积累经验，本阶段学费最低。'),
  },
];

export const TRANSFERS = [
  { id: 'public-university', name: EDUCATION_COLLEGES[0].name, cost: 18_000, skill: 1, portfolio: 1, years: 2 },
  { id: 'private-university', name: EDUCATION_COLLEGES[1].name, cost: 33_000, skill: 2, portfolio: 1, years: 2 },
];
export const MASTER = {
  id: 'master', name: tr('ปริญญาโท', 'Master’s degree', '硕士'), cost: 42_000, skill: 2, portfolio: 1, years: 2,
};
export const DOCTOR = {
  id: 'doctor', name: tr('ปริญญาเอก', 'Doctorate', '博士'), cost: 72_000, skill: 3, portfolio: 1, years: 3,
};

// A diploma can lead to graduate studies only through a completed bachelor’s.
export function studyRoute({ schoolId, collegeId, transferId, masterId, doctorId }) {
  const school = byId(EDUCATION_SCHOOLS, schoolId) ?? EDUCATION_SCHOOLS[0];
  const college = byId(EDUCATION_COLLEGES, collegeId) ?? EDUCATION_COLLEGES[0];
  const diploma = college.id === 'higher-vocational';
  const transfer = diploma ? byId(TRANSFERS, transferId) : undefined;
  const bachelor = diploma ? transfer : college;
  const master = bachelor && masterId === MASTER.id ? MASTER : undefined;
  const doctor = master && doctorId === DOCTOR.id ? DOCTOR : undefined;
  const courses = [school, college, transfer, master, doctor].filter(Boolean);
  // Keep the original work entry age for existing diploma and direct degree saves.
  const bachelorAge = transfer ? 20 + transfer.years : 21;
  const startAge = bachelorAge + (master?.years ?? 0) + (doctor?.years ?? 0);
  return { school, college, diploma, transfer, bachelor, master, doctor, courses, bachelorAge, startAge };
}

export const EDUCATION_FIELDS = [
  {
    id: 'commerce', jobs: ['job-store', 'job-beauty'],
    name: tr('การค้าและบริการลูกค้า', 'Retail and customer service', '零售与客户服务'),
    description: tr('ฝึกจัดสต็อก ดูแลหน้าร้าน และสอบถามความต้องการลูกค้า', 'Practice stock control, store operations, and identifying customer needs.', '练习库存管理、门店运营和了解顾客需求。'),
  },
  {
    id: 'logistics', jobs: ['job-logistics', 'job-beverage'],
    name: tr('โลจิสติกส์และควบคุมคุณภาพ', 'Logistics and quality control', '物流与质量管理'),
    description: tr('ฝึกวางแผนส่งของ ติดตามล็อต และควบคุมคุณภาพงาน', 'Practice routing deliveries, tracing batches, and checking quality.', '练习安排配送、追踪批次和质量检查。'),
  },
  {
    id: 'hospitality', jobs: ['job-kitchen'],
    name: tr('อาหารและการบริการ', 'Food and hospitality', '餐饮与接待'),
    description: tr('ฝึกจัดงานหน้าร้าน ดูแลความสะอาด และจัดการออร์เดอร์', 'Practice service, hygiene, and coordinating orders.', '练习餐饮服务、卫生管理和订单协调。'),
  },
  {
    id: 'creative', jobs: ['job-fashion', 'job-jewelry', 'job-agency'],
    name: tr('ศิลปะและการออกแบบ', 'Art and design', '艺术与设计'),
    description: tr('ฝึกออกแบบ จัดแสดงสินค้า และนำเสนอผลงาน', 'Practice design, product displays, and presenting your work.', '练习设计、商品陈列和作品展示。'),
  },
  {
    id: 'agriculture', jobs: ['job-farm'],
    name: tr('เกษตรและสิ่งแวดล้อม', 'Agriculture and environment', '农业与环境'),
    description: tr('ฝึกดูแลพืช วางแผนเก็บเกี่ยว และจดบันทึกผลผลิต', 'Practice crop care, harvest planning, and keeping yield records.', '练习作物养护、收获规划和产量记录。'),
  },
  {
    id: 'management', jobs: ['job-holding'],
    name: tr('บริหารธุรกิจและโครงการ', 'Business and project management', '商业与项目管理'),
    description: tr('ฝึกคุมงบ ประสานงานทีม และจัดลำดับงานโครงการ', 'Practice budgeting, team coordination, and project priorities.', '练习预算、团队协调与项目排序。'),
  },
];

const EDUCATION_SUPPORT = {
  low: { family: 12_000, scholarship: 18_000 },
  middle: { family: 27_000, scholarship: 6_000 },
  high: { family: 52_000, scholarship: 0 },
};
const MATCH_BONUS = 1;
const WORK_PORTFOLIO_THRESHOLD = 18_000;

function byId(rows, id) {
  return rows.find(row => row.id === id);
}

function repaymentYears(input) {
  const years = typeof input === 'string' || typeof input === 'number' ? Number(input) : NaN;
  return Number.isInteger(years) && years > 0 ? Math.min(years, 15) : 5;
}

export function educationQuote(input = {}) {
  const { fieldId, loanEnabled, loanYears, familyId } = input;
  const { school, college, transfer, master, doctor, courses, startAge } = studyRoute(input);
  const sum = key => courses.reduce((total, course) => total + course[key], 0);
  const field = byId(EDUCATION_FIELDS, fieldId) ?? EDUCATION_FIELDS[0];
  const family = Object.hasOwn(EDUCATION_SUPPORT, familyId) ? familyId : 'middle';
  const funding = EDUCATION_SUPPORT[family];
  const totalCost = sum('cost');
  const familySupport = Math.min(totalCost, funding.family);
  const scholarship = Math.min(totalCost - familySupport, funding.scholarship);
  const remaining = totalCost - familySupport - scholarship;
  const eligibleLoan = Math.min(totalCost - school.cost, remaining);
  const principal = loanEnabled === true ? eligibleLoan : 0;
  const ownCost = remaining - principal;
  const opportunityCost = Number(ownCost >= WORK_PORTFOLIO_THRESHOLD)
    + Number(Boolean(master) && ownCost >= 60_000)
    + Number(Boolean(doctor) && ownCost >= 120_000);
  const years = repaymentYears(loanYears);
  return {
    schoolId: school.id, collegeId: college.id, fieldId: field.id, familyId: family,
    transferId: transfer?.id ?? 'none', masterId: master?.id ?? 'none', doctorId: doctor?.id ?? 'none', startAge,
    loanEnabled: principal > 0, loanYears: years, eligibleLoan,
    totalCost, familySupport, scholarship, principal, ownCost, opportunityCost,
    monthlyPayment: Math.ceil(principal / (years * 12)),
    skillBonus: sum('skill'),
    portfolioBonus: sum('portfolio') - opportunityCost,
    matchBonus: MATCH_BONUS,
    eligibleJobs: [...field.jobs],
  };
}

export function restoreEducation(raw, familyId = raw?.familyId) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)
    || !byId(EDUCATION_SCHOOLS, raw.schoolId)
    || !byId(EDUCATION_COLLEGES, raw.collegeId)
    || !byId(EDUCATION_FIELDS, raw.fieldId)) return null;
  return educationQuote({
    schoolId: raw.schoolId, collegeId: raw.collegeId, fieldId: raw.fieldId,
    transferId: raw.transferId, masterId: raw.masterId, doctorId: raw.doctorId,
    loanEnabled: raw.loanEnabled, loanYears: raw.loanYears, familyId,
  });
}

export function educationInterviewBonus(education, jobId) {
  const field = byId(EDUCATION_FIELDS, education?.fieldId);
  return field?.jobs.includes(jobId) ? MATCH_BONUS : 0;
}

// Fictional pay bands. Use only the highest completed qualification, once.
const PAY_BANDS = {
  basic:    { matched: 0,  other: 0, shifts: 24 },
  diploma:  { matched: 5,  other: 2, shifts: 18 },
  bachelor: { matched: 12, other: 4, shifts: 12 },
  master:   { matched: 25, other: 6, shifts: 0 },
  doctor:   { matched: 40, other: 8, shifts: 0 },
};

export function degreeBand(education) {
  if (!education) return PAY_BANDS.basic;
  const { doctor, master, bachelor } = studyRoute(education);
  if (doctor) return PAY_BANDS.doctor;
  if (master) return PAY_BANDS.master;
  return bachelor ? PAY_BANDS.bachelor : PAY_BANDS.diploma;
}

export function careerTerms(run, job) {
  const band = degreeBand(run.education);
  const related = educationInterviewBonus(run.education, job.id) > 0;
  const percent = related ? band.matched : band.other;
  const requiredShifts = related ? band.shifts : PAY_BANDS.basic.shifts;
  const requiredSkill = Math.max(4, job.skill + 1);
  const seniorEligible = run.skill >= requiredSkill && run.shifts >= requiredShifts;
  return { related, percent, requiredShifts, requiredSkill, seniorEligible };
}
