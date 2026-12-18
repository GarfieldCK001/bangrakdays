const tr = (th, en, zh) => [th, en, zh];
const split = line => line.split('|');

const competitors = {
  'job-logistics': 'ศูนย์ส่งด่วนพระนคร|Phra Nakhon Express|帕那空速递',
  'job-store': 'เครือร้านมุมเมือง|City Corner Stores|城角连锁',
  'job-kitchen': 'โต๊ะริมคลองกรุ๊ป|Canalside Table Group|水岸餐饮集团',
  'job-jewelry': 'บ้านอัญมณีธารา|Thara Gem House|塔拉珠宝工坊',
  'job-fashion': 'เครือแฟชั่นแก้วเมือง|Kaew Mueang Fashion|凯孟时装集团',
  'job-beauty': 'เครือเคาน์เตอร์บัวคราม|Indigo Lotus Counters|靛莲美妆连锁',
  'job-beverage': 'โรงงานนทีดื่มดี|Nathi Drinks Plant|纳提饮品厂',
  'job-farm': 'ฟาร์มเขียวกรุง|Green City Farms|绿城农业',
  'job-agency': 'แสงเมืองครีเอทีฟ|Citylight Creative|城光创意',
  'job-holding': 'สยามลานเมืองพร็อพเพอร์ตี้|Siam Courtyard Properties|暹罗庭院地产',
  'business-delivery': 'รถส่งของปากตรอก|Lane-Head Couriers|巷口配送',
  'business-grocery': 'แผงของชำป้าลำไย|Auntie Lamyai’s Grocery|兰雅阿姨杂货摊',
  'business-food': 'ครัวปิ่นโตตรงข้าม|Pinto Kitchen Across the Road|对面的饭盒厨房',
  'business-jewelry': 'โต๊ะช่างดาวเงิน|Silver Star Repairs|银星维修台',
  'business-fashion': 'ห้องเสื้อนกกระจอก|Sparrow Atelier|麻雀服装工作间',
  'business-beauty': 'ร้านงานหอมใบเตย|Pandan Scent Workshop|班兰香坊',
  'business-coffee': 'รถกาแฟฟ้าเช้า|Morning Sky Coffee Cart|晨空咖啡车',
  'business-farm': 'แปลงผักริมรั้ว|Fence-Side Produce|篱边菜圃',
  'business-agency': 'โต๊ะออกแบบกระดาษฟ้า|Bluepaper Design Desk|蓝纸设计桌',
  'business-property': 'สำนักงานกุญแจแดง|Red Key Property Desk|红钥匙房产服务',
};

export const rivalText = {
  employer: tr('บริษัทคู่แข่ง', 'Competing employer', '竞争公司'),
  venture: tr('กิจการคู่แข่งในย่าน', 'Neighborhood business rival', '街区商家竞争对手'),
  unlockJob: tr('เปิดหลังทำงานในบริษัทนี้ 8 กะ', 'Opens after 8 shifts at this employer.', '在本公司完成 8 个班次后开放。'),
  unlockBusiness: tr('เปิดหลังร้านนี้ส่งครบ 6 ออร์เดอร์', 'Opens after this business completes 6 orders.', '本店完成 6 笔订单后开放。'),
  impactJob: tr('การแข่งขันมีผลต่อ KPI ต่อกะ {delta}', 'Competition affects KPI per shift by {delta}.', '竞争影响每班 KPI {delta}。'),
  impactBusiness: tr('การแข่งขันมีผลต่อส่วนต่างต่อออร์เดอร์ {delta}', 'Competition affects contribution per order by {delta}.', '竞争影响每单贡献 {delta}。'),
  status: tr('รอบนี้จัดการแล้ว · เริ่มเลือกใหม่ได้อีก {days} วัน', 'Response recorded. Next choice in {days} days.', '本轮已应对，{days} 天后可再次选择。'),
  rules: tr('เลือกตอบสนองได้หนึ่งครั้งต่อรอบเดือน ผลมีอายุ 14 วัน โอกาสถูกจับตรวจแสดงก่อนตัดสินใจ',
    'Choose one response per month. Effects last 14 days. Detection odds are shown up front.',
    '每月可选一次对策，效果持续 14 天。被调查的概率会提前显示。'),
  standardJob: tr('ทำแผนยกระดับผลงาน', 'Fund a performance plan', '投资绩效改进计划'),
  standardBusiness: tr('ปรับบริการและแจ้งลูกค้า', 'Improve service and brief customers', '优化服务并告知顾客'),
  prankLight: tr('ป่วนเบา', 'Minor prank', '小恶作剧'),
  prankHeavy: tr('ป่วนหนัก', 'Major prank', '大恶作剧'),
  unclean: tr('ในเกมถูกตรวจพบ {risk}% หากถูกจับ จะเสียชื่อเสียงและอาจจ่ายค่าปรับสูงสุด {fine}',
    'In-game detection chance: {risk}%. If caught, lose reputation and pay up to {fine} in penalties.',
    '游戏内被发现概率为 {risk}%；若被发现，将损失声望并支付最多 {fine} 的处罚。'),
  fair: tr('รับมือได้แน่นอน ผลดีเล็กน้อยต่อกะหรือออร์เดอร์ ผลอยู่ 14 วัน',
    'A reliable response with a small shift or order benefit for 14 days.', '稳定应对，在 14 天内小幅改善班次或订单。'),
  busy: tr('จัดการหลังจบกิจกรรมหรือเหตุการณ์ปัจจุบัน', 'Wait until the current activity or event ends.', '请等当前活动或事件结束。'),
  poor: tr('เงินสดไม่พอ', 'Not enough cash.', '现金不足。'),
  fairResult: tr('ทีมใช้แผนปรับงานแล้ว ผลดีมีให้เห็นในรอบถัดไป',
    'The team adopted the plan. The next shifts or orders will reflect the improvement.', '团队已采用方案，接下来的班次或订单会反映改善。'),
  trickResult: tr('คู่แข่งเสียจังหวะชั่วคราว แต่เงินที่จ่ายไปไม่ได้คืน', 'The rival loses momentum briefly. The payment is spent.', '竞争对手暂时失去优势，已付费用不会返还。'),
  caughtResult: tr('ถูกตรวจพบ เรื่องส่งผลต่อชื่อเสียงและกำลังใจ จ่ายค่าปรับจริง {fine}',
    'Detected. Your reputation and morale took a hit. Actual penalty paid: {fine}.', '被发现，声望与心情受损，实付处罚 {fine}。'),
};

const treatments = {
  job: { fair: { price: 70, gain: 1 } },
  business: { fair: { price: 155, gain: 12 }, light: { price: 270, gain: 32, risk: 35, fine: 380 }, heavy: { price: 480, gain: 56, risk: 60, fine: 700 } },
};
const DAYS = 30;
const EFFECT_DAYS = 14;
const period = day => Math.floor((day - 1) / DAYS);
const kinds = ['job', 'business'];
const outcomes = ['fair', 'won', 'caught'];

export function restoreRivals(raw, run) {
  const records = {};
  for (const [id, track] of Object.entries(raw ?? {})) {
    const kind = id.startsWith('job-') ? 'job' : 'business';
    if (!Object.hasOwn(competitors, id) || !Number.isInteger(track?.day) || track.day < 1 || track.day > run.day
      || !Object.hasOwn(treatments[kind], track.strategy) || !outcomes.includes(track.outcome)
      || (track.strategy === 'fair') !== (track.outcome === 'fair')) continue;
    records[id] = { day: track.day, strategy: track.strategy, outcome: track.outcome };
  }
  return records;
}

function opponent(run, kind) {
  return kind === 'job' ? run.jobId : run.businessId;
}
function isOpen(run, kind) {
  return kind === 'job' ? run.jobShifts >= 8 : run.businessOrders >= 6;
}
function individualSeed(run, track, day) {
  let hash = (run.marketSeed ^ Math.imul(period(day) + 1, 0x9e3779b9)) >>> 0;
  for (const char of track) hash = Math.imul(hash ^ char.charCodeAt(0), 0x45d9f3b) >>> 0;
  hash ^= hash >>> 16;
  return hash >>> 0;
}
function nominalPressure(run, kind, track) {
  const swing = individualSeed(run, track, run.day) % 3;
  return kind === 'job' ? 1 + swing : 10 + swing * 7;
}

export function rivalImpact(run, kind) {
  if (!kinds.includes(kind) || !isOpen(run, kind)) return 0;
  const track = opponent(run, kind);
  if (!Object.hasOwn(competitors, track)) return 0;
  const record = run.rivals?.[track];
  const pressure = nominalPressure(run, kind, track);
  if (!record || run.day >= record.day + EFFECT_DAYS) return -pressure;
  if (record.outcome === 'caught') return -pressure - (kind === 'job' ? 1 : 6);
  return treatments[kind][record.strategy].gain;
}

export function rivalView(run, kind, busy = false) {
  if (!kinds.includes(kind)) return null;
  const track = opponent(run, kind);
  if (!Object.hasOwn(competitors, track)) return null;
  const record = run.rivals?.[track];
  const locked = !isOpen(run, kind);
  const active = record && period(record.day) === period(run.day);
  return {
    kind, name: split(competitors[track]), locked, busy, impact: rivalImpact(run, kind),
    days: active ? DAYS - (run.day - 1) % DAYS : 0,
    offers: Object.entries(treatments[kind]).map(([strategy,offer]) => {
      return {
        ...offer, strategy,
        available: !locked && !busy && !active && run.cash >= offer.price,
      };
    }),
  };
}

export function resolveRival(run, kind, strategy, view) {
  const offer = view?.offers.find(row => row.strategy === strategy);
  if (!offer?.available) return null;
  const track = opponent(run, kind);
  const caught = Boolean(offer.risk) && individualSeed(run, track, run.day) % 100 < offer.risk;
  const outcome = strategy === 'fair' ? 'fair' : caught ? 'caught' : 'won';
  run.cash -= offer.price;
  let fine = 0;
  if (caught) {
    fine = Math.min(run.cash, offer.fine);
    run.cash -= fine;
    const heavy = strategy === 'heavy';
    run.reputation = Math.max(0, run.reputation - (heavy ? 3 : 2));
    run.morale = Math.max(0, run.morale - (heavy ? 10 : 6));
  }
  run.rivals[track] = { day: run.day, strategy, outcome };
  return {
    outcome, fine, cost: offer.price + fine,
    result: outcome === 'fair' ? rivalText.fairResult : caught ? rivalText.caughtResult : rivalText.trickResult,
  };
}
