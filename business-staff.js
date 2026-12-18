const tr = (th, en, zh) => [th, en, zh];
const WEEK = 7;
const MAX_COUNT = 1_000_000_000;
const INITIAL_ORDERS = 4;

function candidate(id, name, role, wage, outfit, specialties, effect, prompt, options, best, reply, minLevel = 1) {
  return { id, name, role, wage, outfit, specialties, effect, prompt, options, best, reply, minLevel };
}

export const STAFF_CANDIDATES = [
  candidate('popeye', tr('ป๊อปอาย','Popeye','波派'), tr('ดูแลสต็อก','Inventory keeper','库存管理员'), 245,
    {shirt:'#5b9476',cloth:'#3a5d58',trim:'#f0bf59'}, ['grocery','farm','coffee'], {supply:18,energy:2,matchedSupply:8},
    tr('ถ้าของล็อตเก่ายังขายไม่หมด แต่ล็อตใหม่เพิ่งมาส่ง จะจัดชั้นยังไงดี?', 'A fresh delivery arrived before last week’s stock sold. How would you set up the shelves?', '上周的货还没卖完，新货又到了，你会怎么理货？'),
    [tr('เอาของใหม่วางหน้าไว้ก่อน จะได้ดูเต็ม','Put the new items in front so the shelf looks full.','新货放前面，让货架看起来更满。'), tr('ตรวจวันหมดอายุแล้วจัดของเก่าที่ขายได้ให้อยู่ด้านหน้า','Check dates and move sellable older items to the front.','检查保质期，把仍可出售的旧货摆在前面。'), tr('แยกเก็บไว้แล้วนับใหม่สิ้นสัปดาห์','Store it separately and count again at the end of the week.','分开存放，等周末再盘点。')], 1,
    tr('แบบนั้นลดของเสียได้จริง ฉันจะจดของที่ต้องขายก่อนให้ด้วย','That saves waste. I can make a list of what to sell first.','这样能少浪费。我还可以列张优先销售清单。')),
  candidate('odd', tr('อ๊อด','Odd','奥德'), tr('วางเส้นทางและส่งของ','Delivery planner','配送路线规划员'), 265,
    {shirt:'#d28d3c',cloth:'#56526b',trim:'#ffe298'}, ['delivery','farm','grocery'], {revenue:11,energy:4,matchedEnergy:2,weather:20},
    tr('ฝนหนักทำให้ทางลัดน้ำท่วม มีสามบ้านรอของพร้อมกัน คุณจะบอกลูกค้ายังไง?', 'Rain flooded our shortcut and three customers are waiting. What do we tell them?', '大雨淹了近路，三位顾客都在等货。你会怎么跟他们说？'),
    [tr('จัดเส้นทางปลอดภัยใหม่ แล้วแจ้งเวลาจริงกับทุกบ้าน','Find a safe route and send each customer a realistic ETA.','改走安全路线，并通知每位顾客实际到达时间。'), tr('รับปากว่ายังมาตรงเวลา เพราะลูกค้าจะได้สบายใจ','Promise to arrive on time to reassure everyone.','先保证准时，让顾客安心。'), tr('ส่งข้อความรวมว่าทุกอย่างเลื่อนเป็นพรุ่งนี้','Send a blanket message moving everything to tomorrow.','群发通知，把所有订单推到明天。')], 0,
    tr('ดีเลย ฉันรู้ทางที่น้ำไม่ท่วมและจะแจ้งทุกบ้านก่อนออก','Good. I know a dry route and can message everyone before leaving.','好，我知道一条没积水的路，出发前可以通知大家。')),
  candidate('garfield', tr('กาฟิวส์','Garfield','嘉菲'), tr('สื่อสารกับลูกค้า','Customer and social lead','客户与社媒专员'), 295,
    {shirt:'#bf6d72',cloth:'#4d4a70',trim:'#efd297'}, ['fashion','coffee','agency'], {revenue:28,matchedRevenue:13,customers:1},
    tr('โพสต์ร้านมีคนถามเยอะ แต่ยอดจองยังเงียบ คุณอยากลองแก้อะไรอย่างแรก?', 'Our post has plenty of questions and very few bookings. What do you want to test first?', '社媒帖子很多人问，但几乎没人预约。你想先试着改什么？'),
    [tr('เพิ่มโพสต์อีกเท่าตัวโดยใช้ข้อความเดิม','Double the number of posts with the same message.','用原文把发帖量加倍。'), tr('ลดราคาทุกสินค้าให้คนสนใจ','Cut the price of everything to spark interest.','所有商品降价吸引关注。'), tr('ระบุราคา เวลารับของ และวิธีจอง แล้ววัดยอดจริง','Show prices, pickup times and booking steps, then measure bookings.','写清价格、取货时间和下单步骤，再看实际订单。')], 2,
    tr('แบบนี้รู้ว่าใต้โพสต์ติดตรงไหน ฉันจะช่วยเก็บตัวเลขตอนปิดร้าน','That tells us where they get stuck. I’ll count conversions at closing.','这样能看出顾客卡在哪里，我会在打烊时统计。')),
  candidate('tiw', tr('ทิว','Tiw','提乌'), tr('เตรียมงานและจัดคิว','Production prep','备料与排单'), 290,
    {shirt:'#56a09c',cloth:'#304b74',trim:'#e5b665'}, ['food','coffee','farm'], {supply:9,revenue:12,energy:4,matchedEnergy:2},
    tr('ของจะต้องออกพร้อมกันหลายชุด คุณอยากให้เตรียมอะไรก่อน?', 'Several batches are due together. What would you have us prepare first?', '几批订单同时到期，你要我们先准备什么？'),
    [tr('ทำให้ครบทีละชุดตั้งแต่หยิบของจนบรรจุ','Finish each batch from picking to packing before starting another.','每批从取货到打包全部做完，再做下一批。'), tr('แบ่งวัตถุดิบและจัดลำดับตามเวลาที่ของต้องออก','Portion supplies and queue orders by their due times.','先分好材料，再按出货时间排单。'), tr('ให้ทุกคนเริ่มจากงานที่ทำถนัดโดยยังไม่สรุปคิว','Let everyone start with whichever task they like.','让大家先做擅长的活，暂不定队列。')], 1,
    tr('งั้นฉันทำเช็กลิสต์เตรียมของ จะได้ส่งตรงเวลาแม้มีงานแทรก','I’ll make a prep list so interruptions don’t push us off schedule.','我来列备料清单，临时插单也能按时交。')),
  candidate('frame', tr('เฟรม','Frame','弗雷姆'), tr('ออกแบบและคุมคุณภาพ','Design and quality lead','设计与质量负责人'), 280,
    {shirt:'#8e7ab9',cloth:'#515472',trim:'#f0bc81'}, ['jewelry','fashion','beauty','agency'], {revenue:25,matchedRevenue:15},
    tr('ลูกค้าขอให้แก้ชิ้นงานหลายจุดก่อนส่ง วันนี้จะจัดการอย่างไร?', 'The client asked for several tweaks right before delivery. What’s the plan today?', '客户在交付前提出多处修改，今天该怎么安排？'),
    [tr('ยืนยันขอบเขตที่สำคัญและส่งตัวอย่างให้ตกลงก่อนทำจริง','Confirm the key changes and approve a sample before producing the rest.','确认关键修改，先让客户看样，再做下一步。'), tr('ทำทุกอย่างตามที่จำได้แล้วค่อยส่งทั้งชุด','Make every change from memory and deliver the whole batch.','凭记忆改完全部，再一次交付。'), tr('เปลี่ยนแค่สีหลักแล้วหวังว่าลูกค้าจะเข้าใจ','Change only the main color and hope the client understands.','只改主色，希望客户能理解。')], 0,
    tr('ตกลง ฉันจะจดสเป็กฉบับสุดท้ายไว้กับออร์เดอร์แต่ละใบ','Agreed. I’ll attach the approved specs to each order.','同意，我会把最终规格附在每张订单上。')),
  candidate('fah', tr('พี่ฟ้า','P’Fah','法姐'), tr('ประสานงานและคุมหน้าร้าน','Front-of-house coordinator','门店协调员'), 345,
    {shirt:'#4f89b8',cloth:'#394c73',trim:'#f6daba'}, ['coffee','food','beauty','property'], {revenue:17,matchedRevenue:8,energy:3,customers:1,backup:14},
    tr('ไฟดับตอนร้านคนแน่น มีคนรอจ่ายเงิน คุณจะจัดหน้าร้านยังไง?', 'The power went out with a line at checkout. How do you run the floor?', '店里排队结账时突然停电，你会怎么维持秩序？'),
    [tr('รับทุกออร์เดอร์ต่อเหมือนเดิมแล้วค่อยคิดเงินทีหลัง','Keep taking every order and charge people later.','照常接单，等恢复电力再收费。'), tr('ให้ทุกคนรอเงียบ ๆ จนกว่าไฟจะมา','Ask everyone to wait silently until power returns.','让所有人安静等来电。'), tr('แยกคิวที่ทำต่อได้ ใช้ใบจด และแจ้งเวลารอใหม่','Separate orders we can complete, switch to paper and give a new wait estimate.','区分可继续的订单，切换手工记录并告知新的等候时间。')], 2,
    tr('เยี่ยม แบบนี้ทีมยังรู้ว่าใครต้องได้อะไร แม้เครื่องใช้ไม่ได้','Good. The team stays clear on every order even without the registers.','好，即使收银机停用，团队也能弄清每笔单。'), 2),
  candidate('ta', tr('ต้า','Ta','塔'), tr('จัดซื้อและคุมต้นทุน','Purchasing analyst','采购分析员'), 305,
    {shirt:'#a38655',cloth:'#394b5e',trim:'#efd1a0'}, ['food','grocery','jewelry','property'], {supply:20,matchedSupply:10,energy:2},
    tr('ซัพพลายเออร์ให้ราคาลดถ้าซื้อยกลัง แต่ต้องจ่ายทันที ควรคิดจากอะไร?', 'A supplier offers a bulk discount if we pay today. How would you decide?', '供应商提议现款整箱买可打折，你会怎么判断？'),
    [tr('ดูต้นทุนต่อชิ้น ยอดใช้จริง และเงินที่เหลือก่อนถึงวันจ่ายบิล','Compare unit cost, actual demand and cash left before bills come due.','比较单件成本、实际用量和缴费前剩余现金。'), tr('ซื้อทันทีหากส่วนลดเกินสิบเปอร์เซ็นต์','Buy immediately if the discount exceeds 10%.','只要折扣超过一成就买。'), tr('รอจนของเก่าหมดแล้วค่อยถามราคาอีกที','Wait for stock to run out before asking again.','等旧货卖光了再问价。')], 0,
    tr('ฉันจะช่วยแยกยอดจองออกจากของเผื่อ จะได้กันเงินทัน','I’ll separate committed orders from spare stock so we keep cash on hand.','我会把已预订的量和备用库存分开，留住周转金。')),
  candidate('com', tr('คอม','Com','康姆'), tr('ระบบร้านและแผนสำรอง','Systems technician','门店系统技术员'), 315,
    {shirt:'#446d8b',cloth:'#3c465d',trim:'#88d1b8'}, ['agency','beauty','coffee','property'], {revenue:16,matchedRevenue:12,energy:2,backup:26},
    tr('เครื่องรับออร์เดอร์หยุดทำงาน เจ้าของต้องทำอะไรเป็นอย่างแรก?', 'The ordering terminal stopped. What should the owner do first?', '接单终端突然停机，店主应该先做什么？'),
    [tr('เปิดปิดเครื่องหลายครั้งก่อนค่อยเช็กออร์เดอร์','Keep restarting the terminal before checking any orders.','反复重启，最后再查订单。'), tr('เก็บรายการค้างไว้ในสมุดสำรอง แล้วแจ้งทีมสลับระบบ','Copy pending orders to the fallback log and tell the team to switch.','把待处理订单记进备用簿，再通知团队切换。'), tr('ลบคิวเก่าแล้วขอให้ลูกค้าสั่งใหม่ทั้งหมด','Clear the queue and ask all customers to place a new order.','清空旧队列，请所有顾客重新下单。')], 1,
    tr('ใช่ เก็บงานที่รับแล้วให้ครบก่อน ฉันค่อยไล่เช็กระบบทีละจุด','Exactly. Keep the open orders safe first, and I’ll trace the problem.','没错，先保住已有订单，我再逐项排查系统。'), 2),
];

const termsQuestion = {
  prompt: tr('ถ้าออร์เดอร์สัปดาห์หน้าเบาลง คุณจะนัดตารางงานกันอย่างไร?', 'If next week is quieter, how should we arrange the schedule?', '如果下周订单较少，该怎么安排班表？'),
  options: [
    tr('คุยตารางและงานที่รับผิดชอบก่อนต่อสัญญา','Discuss the schedule and responsibilities before renewal.','续约前谈好班表和责任。'),
    tr('รับปากให้ทำงานเต็มเวลา แล้วค่อยปรับเมื่อบิลมา','Promise full-time work and adjust once bills arrive.','先承诺全职，等账单来了再改。'),
    tr('รอให้เห็นยอดจริงแล้วค่อยแจ้งในวันเริ่มงาน','Wait until the shift starts to give an update.','开工当天再通知。'),
  ],
  best: 0,
};

const byId = new Map(STAFF_CANDIDATES.map(row => [row.id, row]));
const uint = (value, limit = MAX_COUNT) => Number.isSafeInteger(value) ? Math.max(0, Math.min(limit, value)) : 0;
const matches = (profile, id) => profile.specialties.some(key => id === 'business-' + key);

export const staffText = {
  title: tr('ทีมงานร้าน','Business team','经营团队'),
  open: tr('จ้างและจัดทีม','Hire and manage team','招聘与团队管理'),
  locked: tr('เปิดกิจการและส่งงาน 4 ออร์เดอร์เพื่อเปิดรับสมัคร','Open a business and fill 4 orders to start hiring.','开业并完成 4 单后解锁招聘。'),
  requireLevel: tr('ต้องมีกิจการระดับ {level}','Requires business level {level}.','需要经营等级 {level}。'),
  busy: tr('รอกิจกรรมปัจจุบันให้เสร็จหรือจัดการเหตุการณ์ก่อน','Finish the current activity or resolve the pending event first.','请先完成当前活动或解决待办事件。'),
  full: tr('ทีมเต็มตามระดับกิจการ','All places at this business level are filled.','本经营等级的团队名额已满。'),
  reserve: tr('ต้องมีเงินสดอย่างน้อย {cash} รวมค่าจ้างและเงินหมุน','Keep at least {cash} in cash for pay and working reserves.','工资和周转金至少需要 {cash} 现金。'),
  overview: tr('ทีม {staff}/{slots} · ค่าจ้าง {wages} ต่อ 7 วัน','Team {staff}/{slots} · {wages} in wages per 7 days','团队 {staff}/{slots} · 每 7 天工资 {wages}'),
  schedule: tr('จ่ายค่าจ้างล่วงหน้า 7 วัน ให้ทีมช่วยลดต้นทุนและพลังที่ใช้ หรือมอบหมายออร์เดอร์ได้หนึ่งครั้งต่อวันจากโควตาของร้าน','Pay for 7 days up front. Staff improve order costs and effort, or can handle one supervised order per day within the shop limit.','预付 7 天工资。员工可降低成本和体力消耗，也可每天代办一单，占用店铺配额。'),
  renewal: tr('สัญญาต่อได้เมื่อเหลือเงินพอสำหรับบิลและทุนหมุน','Contracts renew when you can still cover bills and working capital.','支付账单并留足周转金后才可续约。'),
  terms: tr('{wage} ต่อ 7 วัน','{wage} per 7 days','每 7 天 {wage}'),
  matched: tr('ตรงสายกับร้านนี้','Well suited to this business','适合本店'),
  candidate: tr('ผู้สมัคร','Applicants','应聘者'),
  noTeam: tr('ยังไม่มีทีมงาน','No employees yet','暂无员工'),
  roster: tr('พนักงานที่ทำงานอยู่','Active team','在岗团队'),
  interview: tr('สัมภาษณ์','Interview','面试'),
  continue: tr('สัมภาษณ์ต่อ','Resume interview','继续面试'),
  interviewTitle: tr('สัมภาษณ์ {name}','Interview with {name}','面试 {name}'),
  question: tr('คำถาม {round}/2','Question {round}/2','问题 {round}/2'),
  failed: tr('ยังตกลงกันไม่ได้ ลองคุยใหม่ได้ตั้งแต่วันพรุ่งนี้','You didn’t agree on the role. You can interview again tomorrow.','暂未达成共识，明天可以再面试。'),
  score: tr('ตกลงกันได้ {score}/2','Agreement {score}/2','共识 {score}/2'),
  pass: tr('พร้อมเริ่มงานถ้าคุณยืนยันสัญญา','Ready to start when you confirm the contract.','确认合同后即可开始工作。'),
  hire: tr('จ้างและจ่ายสัปดาห์แรก','Hire and pay first week','聘用并支付首周工资'),
  hired: tr('{name} เริ่มงานแล้ว','{name} joined the team.','{name} 已加入团队。'),
  expires: tr('สิ้นสุดสัปดาห์นี้ {date}','Paid through {date}','工资已付至 {date}'),
  autoOn: tr('ต่อสัญญาอัตโนมัติ','Auto-renew on','自动续约已开启'),
  renewalPaused: tr('พักการต่อสัญญาบางคนเพื่อกันเงินค่าบิลและทุนหมุน','Some contracts paused so you can cover bills and working capital.','为预留账单和周转金，部分合同暂缓续约。'),
  autoOff: tr('พักการต่อสัญญา','Auto-renew off','自动续约已暂停'),
  back: tr('กลับไปที่ทีม','Back to team','返回团队'),
  supply: tr('วัตถุดิบลด {value}','Supplies {value} cheaper','材料成本减少 {value}'),
  revenue: tr('รายรับเพิ่ม {value}','Revenue +{value}','收入 +{value}'),
  energy: tr('ประหยัดพลัง {value}','Save {value} energy','节省 {value} 体力'),
  weather: tr('ลดผลเสียจากฝนสูงสุด {value}','Rain loss reduced up to {value}','雨天损失最多减少 {value}'),
  backup: tr('ลดผลเสียจากไฟดับสูงสุด {value}','Outage loss reduced up to {value}','停电损失最多减少 {value}'),
  customers: tr('ลูกค้าเพิ่ม {value}','Customers +{value}','顾客 +{value}'),
  delegate: tr('มอบหมายออร์เดอร์ให้ทีม','Delegate an order','委派一笔订单'),
  delegateDetail: tr('คุมงาน 75 นาที รับสุทธิ {cash} ใช้วัตถุดิบ {supply} นับในโควตาร้านและมอบหมายได้วันละครั้ง','Supervise for 75 min. Net {cash}, supplies {supply}. Uses shop capacity, once per day.','监督 75 分钟。净收入 {cash}、材料 {supply}。占店铺配额，每天一次。'),
  delegateUsed: tr('วันนี้มอบหมายงานให้ทีมแล้ว','You already delegated an order today.','今天已委派一单。'),
  assisted: tr('ทีมช่วยสุทธิ +{cash} และประหยัดพลัง {energy}','Staff improved net by {cash} and saved {energy} energy.','团队增加净收入 {cash}，节省 {energy} 体力。'),
  payroll: tr('ค่าจ้างทีม','Staff wages','团队工资'),
  paid: tr('จ่ายค่าจ้างล่วงหน้า {cash}','Prepaid team wages {cash}','已预付团队工资 {cash}'),
  paidReason: tr('ต่อสัญญา {names}','Renewed contracts for {names}','续约员工：{names}'),
  expired: tr('สิ้นสุดสัญญา {names}','Contracts ended for {names}','合同已到期：{names}'),
  unfunded: tr('พักสัญญา {names} เพราะต้องกันเงินค่าบิลและทุนหมุน','Paused contracts for {names} to keep bills and reserves covered.','为预留账单和周转金，暂停 {names} 的合同。'),
  closeNote: tr('เมื่อปิดกิจการ สัญญาทีมสิ้นสุดและค่าจ้างที่จ่ายแล้วครอบคลุมตามสัญญาเดิม','Closing ends active staff contracts. Prepaid wages stay with the team.','停业会终止在岗合同，已预付工资归员工。'),
};

export function restoreStaff(raw, run) {
  const value = raw && typeof raw === 'object' ? raw : {};
  const team = [];
  const interviews = {};
  if (run.businessId && !run.finished && !run.retirement) {
    for (const row of Array.isArray(value.team) ? value.team.slice(0, 3) : []) {
      if (!byId.has(row?.id) || team.some(staff => staff.id === row.id)) continue;
      if (!Number.isInteger(row.through) || row.through < run.day || row.through >= run.day + WEEK) continue;
      if (byId.get(row.id).minLevel > run.businessLevel || team.length >= run.businessLevel) continue;
      team.push({id:row.id,through:row.through,auto:row.auto === true});
    }
    for (const id of byId.keys()) {
      const row = value.interviews?.[id];
      if (!Number.isInteger(row?.day) || row.day < 1 || row.day > run.day ||
          !Array.isArray(row.answers) || row.answers.length > 2 ||
          !row.answers.every(answer => Number.isInteger(answer) && answer >= 0 && answer < 3)) continue;
      interviews[id] = {day:row.day,answers:row.answers.slice()};
    }
  }
  return {team,interviews,hires:uint(value.hires),delegated:uint(value.delegated),lastDelegatedDay:uint(value.lastDelegatedDay,run.day)};
}

export function clearStaff(run) {
  run.staffing.team = [];
  run.staffing.interviews = {};
  run.staffing.lastDelegatedDay = 0;
}

export function staffMatches(profile, businessId) {
  return matches(profile,businessId);
}

export function staffStats(profile, businessId) {
  const { effect } = profile;
  const fit = matches(profile,businessId);
  return {
    supply:(effect.supply ?? 0) + (fit ? effect.matchedSupply ?? 0 : 0),
    revenue:(effect.revenue ?? 0) + (fit ? effect.matchedRevenue ?? 0 : 0),
    energy:(effect.energy ?? 0) + (fit ? effect.matchedEnergy ?? 0 : 0),
    weather:effect.weather ?? 0, backup:effect.backup ?? 0, customers:effect.customers ?? 0,
  };
}

export function staffRoster(run) {
  return (run.staffing?.team ?? []).filter(row => row.through >= run.day)
    .map(row => ({ ...row, profile:byId.get(row.id) }));
}

export function staffOrderEffects(run, business, { supply, rainLoss, outageLoss }) {
  const parts = staffRoster(run).map(({profile}) => staffStats(profile,business.id));
  const total = key => parts.reduce((sum,row) => sum + row[key], 0);
  const discount = Math.min(Math.floor(supply / 2), total('supply'));
  const revenue = Math.min(65, total('revenue')) + Math.min(rainLoss,total('weather')) + Math.min(outageLoss,total('backup'));
  return {discount,revenue,energy:Math.min(10,total('energy')),customers:Math.min(3,total('customers'))};
}

export function staffWageForecast(run, monthEnd) {
  return staffRoster(run).reduce((sum,{through,auto,profile}) => sum +
    (auto && through <= monthEnd ? (1 + Math.floor((monthEnd - through) / WEEK)) * profile.wage : 0),0);
}

export function staffOperatingReserve(business, weeklyOverhead, dailyFood) {
  return Math.max(0,weeklyOverhead) + 2 * (business?.supply ?? 0) + 7 * dailyFood;
}

export function settleStaff(run, reserve, canRenew) {
  let paid = 0;
  const renewed = [], expired = [], unfunded = [];
  run.staffing.team = staffRoster(run).filter(row => {
    if (row.through > run.day) return true;
    if (!row.auto) expired.push(row.profile);
    else if (!canRenew || run.cash - paid < reserve + row.profile.wage) unfunded.push(row.profile);
    else {
      row.through += WEEK;
      paid += row.profile.wage;
      renewed.push(row.profile);
      return true;
    }
    return false;
  }).map(({id,through,auto})=>({id,through,auto}));
  run.cash -= paid;
  return {paid,renewed,expired,unfunded};
}

function interviewScore(profile, interview) {
  if (!interview) return 0;
  return Number(interview.answers[0] === profile.best) + Number(interview.answers[1] === termsQuestion.best);
}

export function staffView(run, reserve, candidateId = '', busy = false) {
  const team = staffRoster(run);
  const locked = !run.businessId || run.businessOrders < INITIAL_ORDERS;
  const slots = run.businessLevel;
  const candidates = STAFF_CANDIDATES.map(profile => {
    const hired = team.some(row => row.id === profile.id);
    const history = run.staffing.interviews[profile.id];
    const answered = history?.answers.length ?? 0;
    const score = interviewScore(profile,history);
    const passed = answered === 2 && score === 2;
    const retry = answered === 2 && !passed && history.day >= run.day;
    const levelLock = slots < profile.minLevel;
    const eligible = !busy && !locked && !levelLock && !hired && !retry;
    const need = reserve + profile.wage;
    return {profile,hired,answered,score,passed,retry,levelLock,eligible,need,
      canHire:eligible && passed && team.length < slots && run.cash >= need,
      question:answered === 1 ? termsQuestion : profile,
    };
  });
  return {team,slots,locked,busy,candidates,selected:candidates.find(row => row.profile.id === candidateId),
    wages:team.reduce((sum,row)=>sum+row.profile.wage,0)};
}

export function changeStaff(run, view, command, answer) {
  const selected = view.selected;
  if (!selected || view.busy) return {ok:false,message:staffText.busy};
  const id = selected.profile.id;
  const state = run.staffing;
  const profile = selected.profile;
  if (command === 'renew') {
    const member = state.team.find(row => row.id === id);
    if (!member) return {ok:false,message:staffText.busy};
    member.auto = !member.auto;
    return {ok:true,changed:true,message:member.auto ? staffText.autoOn : staffText.autoOff};
  }
  if (!selected.eligible) return {ok:false,message:selected.retry ? staffText.failed : staffText.busy};
  if (command === 'answer' && !selected.passed && Number.isInteger(answer) && answer >= 0 && answer < 3) {
    if (!selected.answered || selected.answered >= 2) state.interviews[id] = {day:run.day,answers:[]};
    const interview = state.interviews[id];
    interview.day = run.day;
    interview.answers.push(answer);
    const passed = interview.answers.length === 2 && interviewScore(profile,interview) === 2;
    return {ok:true,changed:true,passed,message:interview.answers.length === 1 && answer === profile.best ? profile.reply : undefined};
  }
  if (command !== 'hire' || !selected.canHire) return {ok:false,message:staffText.busy};
  run.cash -= profile.wage;
  state.team.push({id,through:run.day + WEEK - 1,auto:true});
  state.hires = uint(state.hires + 1);
  return {ok:true,changed:true,paid:profile.wage,profile,message:staffText.hired};
}

const staffLooks = {
  popeye: { kind:'aunt', hair:'crop', hairColor:'#3e3940', glasses:false },
  odd: { kind:'apprentice', hair:'hat' },
  garfield: { kind:'designer', hair:'bob', glasses:false },
  tiw: { kind:'coworker', hair:'crop' },
  frame: { kind:'supervisor', hair:'fringe', glasses:true },
  fah: { kind:'specialist', hair:'bun', glasses:false },
  ta: { kind:'coordinator', hair:'sweep', glasses:false },
  com: { kind:'designer', hair:'crop', glasses:true },
};
export function staffCandidate(id) { return byId.get(id); }
export function staffLook(id) {
  const profile = byId.get(id);
  const look = staffLooks[id];
  if (!profile || !look) return null;
  const {kind,...features} = look;
  return {kind,uniform:{...profile.outfit,...features}};
}
