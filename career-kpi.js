function metric(label, targets, perShift, focus, divisor, disruption) {
  return { label, targets, perShift, focus, divisor, disruption };
}

const profiles = {
  'job-logistics': metric(['พัสดุที่ตรวจและส่งถูกเส้นทาง', 'Parcels verified and routed', '核验并正确分流的包裹'], [120, 260, 450], [15, 20, 28], 'energy', 14, 'outdoor'),
  'job-store': metric(['รายการสต็อกที่ตรวจตรง', 'Stock items reconciled', '核对准确的库存项目'], [42, 96, 165], [4, 7, 10], 'morale', 19, 'power'),
  'job-kitchen': metric(['จานที่เสิร์ฟครบตามออร์เดอร์', 'Dishes served to order', '按单完整出餐的菜品'], [72, 155, 260], [8, 11, 17], 'energy', 23, 'power'),
  'job-jewelry': metric(['ชิ้นงานที่ตรวจสภาพและลงบันทึก', 'Pieces inspected and logged', '完成检验并登记的饰品'], [28, 62, 110], [2, 4, 6], 'skill', 2, 'power'),
  'job-fashion': metric(['ชุดจัดแสดงที่ตรวจไซซ์และสต็อก', 'Displays checked for size and stock', '完成尺码与库存核查的陈列套装'], [35, 78, 135], [3, 5, 8], 'skill', 2, 'power'),
  'job-beauty': metric(['เคสลูกค้าที่ให้คำแนะนำครบ', 'Completed customer consultations', '已完成的顾客咨询'], [48, 110, 180], [4, 7, 10], 'morale', 17, 'power'),
  'job-beverage': metric(['ล็อตเครื่องดื่มที่ผ่านการตรวจ', 'Beverage batches cleared by QC', '质检通过的饮料批次'], [56, 126, 210], [6, 9, 13], 'skill', 2, 'power'),
  'job-farm': metric(['ถาดผักที่คัดและพร้อมส่ง', 'Produce trays graded for dispatch', '分级合格待发的蔬菜托盘'], [86, 180, 310], [10, 15, 21], 'energy', 17, 'outdoor'),
  'job-agency': metric(['บรีฟงานที่ตรวจและส่งมอบ', 'Creative briefs reviewed and delivered', '审核并交付的创意简报'], [24, 52, 90], [2, 3, 5], 'skill', 3, 'power'),
  'job-holding': metric(['หมุดหมายโครงการที่ตรวจปิดงาน', 'Project milestones reviewed and closed', '审核并结项的项目里程碑'], [18, 44, 78], [2, 3, 5], 'reputation', 4, 'power'),
};

export function careerMetric(id) {
  return Object.hasOwn(profiles, id) ? profiles[id] : null;
}

export function careerShiftOutput(id, rank, run, { weather, blackout }) {
  const profile = careerMetric(id);
  const index = rank - 1;
  const focus = Math.floor(run[profile.focus] / profile.divisor);
  let penalty = 0;
  if (profile.disruption === 'outdoor') penalty = weather === 'storm' ? 4 : weather === 'rain' ? 2 : 0;
  if (profile.disruption === 'power' && blackout) penalty = 2;
  return Math.max(1, profile.perShift[index] + focus - penalty);
}

export function restoreCareerKpi(raw, period) {
  const records = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return records;
  for (const id of Object.keys(profiles)) {
    if (!Object.hasOwn(raw, id)) continue;
    const row = raw[id];
    if (row?.period !== period || ![1, 2, 3].includes(row.rank)
      || !Number.isInteger(row.current) || row.current < 1 || row.current > 5000
      || !Number.isInteger(row.lastGain) || row.lastGain < 1 || row.lastGain > row.current) continue;
    const reviewRank = [1, 2, 3].includes(row.reviewRank) ? row.reviewRank : row.rank;
    records[id] = { period, rank: row.rank, reviewRank, current: row.current, lastGain: row.lastGain };
  }
  return records;
}
