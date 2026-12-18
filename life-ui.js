import { PLAN_MONTHS, PLAN_TYPES, PLAN_UNTIL_RETIREMENT, isPlanAvailable } from './month-plan.js';
import { careerMetric } from './career-kpi.js';
import { STUDENT_PRESETS } from './life-finance.js';
import { homeLifeLabel } from './home-life-ui.js';

export const lifeLabels = {
  lifeIntro: ['พ่อแม่ให้เงินตั้งตัว ฿10,000 คุณย้ายเข้าห้องพัดลมในบางรักตอนอายุ 21 ปี ลองสมัครงานหรือเปิดกิจการ แล้วตัดสินใจว่าคุณอยากมีชีวิตแบบไหนก่อนเกษียณ', 'Your parents give you ฿10,000 to get started. At 21 you move into a fan room in Bang Rak. Apply for a job or open a business and decide what sort of life you want before retirement.', '21 岁的你带着父母给的 ฿10,000 搬进挽叻的风扇房。去求职或创业，决定退休之前想过怎样的生活。'],
  lifeDifficulty: ['ระดับความยากปรับค่าอาหารและการพักฟื้น ค่าเช่าห้องพัดลม ฿2,500 ต่อเดือน และเงินตั้งตัวจากพ่อแม่ ฿10,000', 'Difficulty adjusts food costs and recovery. The fan room costs ฿2,500 per month. Your family gives you ฿10,000 upfront.', '难度影响餐费和恢复速度。风扇房月租 ฿2,500，父母提供 ฿10,000 启动金。'],
  originGuide: ['เลือกเรื่องราวและทักษะติดตัว เงินตั้งต้นจากพ่อแม่เท่ากันทุกภูมิหลัง', 'Choose your story and starting skills. Family startup money is the same for every background.', '选择背景故事与起始技能。所有背景的家人启动金相同。'],
  debtSetup: ['เงื่อนไขหนี้เริ่มเกม', 'Starting debt settings', '开局债务设置'],
  debtPreset_none: ['เริ่มไม่มีหนี้กู้เรียน', 'No student loan', '无助学贷款'],
  debtPreset_starter: ['กู้เรียน {cost} · 5 ปี', 'Student loan {cost} · 5 years', '助学贷款 {cost} · 5 年'],
  debtPreset_extended: ['กู้เรียน {cost} · 8 ปี', 'Student loan {cost} · 8 years', '助学贷款 {cost} · 8 年'],
  presetStudentNote: ['เลือกภาระเริ่มต้นหรือกรอกยอดเอง เกมทยอยตัดเงินต้นตามตารางเดือน', 'Pick a starting loan or enter your own. Principal is repaid on the monthly schedule.', '选择开局贷款或自定金额。本金按月度计划偿还。'],
  studentPrincipal: ['ยอดเงินกู้เรียน', 'Student loan principal', '助学贷款本金'],
  studentYears: ['ระยะผ่อนกู้เรียน (ปี)', 'Student loan term (years)', '助学贷款期限（年）'],
  studentPayment: ['ค่างวดกู้เรียนต่อเดือน', 'Monthly student installment', '助学贷款月供'],
  studentFirst: ['งวดแรก {money} · ค่างวดแต่ละเดือนคลาดได้ 1 บาทจากการปัดเศษ', 'First installment {money} · rounding can vary installments by ฿1', '首期 {money} · 四舍五入可使每期相差 ฿1'],
  studentMonthsLeft: ['เหลือในตารางผ่อน {count} เดือน', '{count} scheduled months left', '原还款计划剩余 {count} 个月'],
  defaultLimit: ['เกณฑ์หนี้บริโภค', 'Consumer debt threshold', '消费债务阈值'],
  defaultGraceDays: ['วันให้แก้หนี้', 'Days to resolve debt', '债务处理宽限天数'],
  debtBounds: ['ช่วง {min}–{max}', 'Range {min}–{max}', '范围 {min}–{max}'],
  debtAdjusted: ['{field} ใช้ค่า {value}', '{field} set to {value}.', '{field}已设为 {value}。'],
  defaultExplanation: ['เมื่อหนี้ค้างถึงเงื่อนไข ให้เวลาแก้ {days} วัน', 'Eligible overdue debt has a {days}-day grace period.', '逾期债务达到预警条件后，宽限 {days} 天。'],
  monthReport: ['สรุปบัญชีประจำเดือน', 'Monthly statement', '月度账单'],
  beginMonth: ['เริ่มเดือนใหม่', 'Start the new month', '开始下个月'],
  lastMonth: ['ดูสรุปเดือนล่าสุด', 'Latest statement', '最近一期账单'],
  monthIncome: ['รายได้เดือนนี้', 'Income this month', '本月收入'],
  monthExpenses: ['จ่ายจริงเดือนนี้', 'Paid this month', '本月实际支出'],
  monthNetChange: ['เงินสุทธิเพิ่มหรือลด', 'Change in net funds', '净资金变动'],
  paymentRatio: ['จ่าย {paid} จาก {due}', 'Paid {paid} of {due}', '已付 {paid}，应付 {due}'],
  monthPlans: ['วางแผนล่วงหน้า', 'Advance with a plan', '按计划推进'],
  planRules: ['เกมทำตามแผนรายวันและปิดบัญชีตามปกติ งานหลักอยู่ช่วงห้าวันแรกของแต่ละสัปดาห์ เกมหยุดเมื่อมีเรื่องให้ตัดสินใจหรือมีคำเตือนสำคัญ', 'The game follows your daily plan and closes the books normally. Core work falls on the first five days of each week. It pauses for decisions and important warnings.', '游戏按日计划结算。主要工作安排在每周前五天，遇到剧情选择或重要预警时会暂停。'],
  planType: ['แผนจัดเวลา', 'Schedule', '时间安排'],
  planMonths: ['เดินเวลาไปถึง', 'Advance for', '推进时长'],
  planMonthCount: ['{count} เดือน', '{count} months', '{count} 个月'],
  planOneMonth: ['1 เดือน', '1 month', '1 个月'],
  planYear: ['1 ปี', '1 year', '1 年'],
  planFiveYears: ['5 ปี', '5 years', '5 年'],
  planRetirement: ['จนถึงวัยเกษียณ', 'Until retirement', '推进至退休'],
  planLongHint: ['เลือกจนถึงวัยเกษียณเพื่อเดินตามแผนถึงอายุ 50 ปี บัญชียังคิดทุกเดือน เกมจะพักให้ตัดสินใจเมื่อมีเหตุการณ์สำคัญ', 'Choose Until retirement to follow this plan to age 50. Accounts still settle monthly, and important decisions pause the plan.', '选择推进至退休，按计划模拟至 50 岁。每月照常结算，遇到重要决定会暂停。'],
  planPromotionStop: ['แผนพักเพราะถึงเกณฑ์สัมภาษณ์เลื่อนตำแหน่ง เปิดเมนูงานเพื่อสัมภาษณ์หรือเดินแผนเดิมต่อ', 'The plan paused because you qualified for a promotion interview. Open Work to interview, or resume your plan.', '已达到晋升面谈条件，计划暂停。可在工作菜单面谈，或继续原计划。'],
  planStart: ['เดินเวลาตามแผน', 'Run the plan', '运行计划'],
  planStop: ['หยุดหลังวันปัจจุบัน', 'Stop after today', '今天结束后停止'],
  planProgress: ['ผ่าน {days} วัน · ทำงานหารายได้ {activities} ครั้ง', '{days} days · {activities} paid activities', '{days} 天 · 完成 {activities} 次有偿活动'],
  planJob: ['งานประจำ', 'Regular job', '全职工作'],
  planBusiness: ['ทำธุรกิจ', 'Run the business', '经营生意'],
  planFreelance: ['รับงานฟรีแลนซ์', 'Freelance', '自由职业'],
  planJobBusiness: ['งานประจำ + ธุรกิจวันหยุด', 'Job + weekend business', '全职 + 周末经营'],
  planJobFreelance: ['งานประจำ + ฟรีแลนซ์วันหยุด', 'Job + weekend gigs', '全职 + 周末接单'],
  planPersonal: ['พักและฝึกทักษะ โดยไม่มีรายได้', 'Rest and train, with no income', '休息与学习，无收入'],
  planBlocked: ['จัดแผนช่วงนี้ไม่ได้ เปิดบทสนทนาหรือรอให้งานปัจจุบันเสร็จก่อน', 'A plan cannot start now. Resolve the conversation or finish the current activity.', '现在无法启动计划。请先完成对话或正在进行的活动。'],
  household: ['ห้องเช่าและเงินกู้', 'Household and loans', '房租与借款'],
  electricity: ['ค่าไฟห้องเช่า', 'Room electricity', '房间电费'],
  electricityAccrued: ['ค่าไฟสะสมเดือนนี้', 'Electricity accrued this month', '本月已累计电费'],
  nextMonthlyBill: ['ปิดบิลวันเล่นที่ {day}', 'Monthly bill closes on game day {day}', '房租账单将在游戏第 {day} 天结算'],
  ordinaryRent: ['ค่าเช่าห้องพัดลม', 'Fan-room rent', '风扇房月租'],
  educationDebt: ['ยอดกู้เรียนคงเหลือ', 'Student balance', '助学贷款余额'],
  creditBalance: ['ยอดบัตรเครดิต', 'Credit card balance', '信用卡余额'],
  creditMinimum: ['ขั้นต่ำบัตรปัจจุบัน', 'Current credit minimum', '本期最低还款额'],
  creditDueDay: ['กำหนดชำระบัตร', 'Card due date', '信用卡还款日'],
  gameDay: ['วันเล่นที่ {day}', 'Game day {day}', '游戏第 {day} 天'],
  creditLimit: ['วงเงินบัตร', 'Credit limit', '信用额度'],
  creditRate: ['ดอกเบี้ยบัตรต่อเดือน {rate}%', 'Monthly credit interest {rate}%', '信用卡月利率 {rate}%'],
  arrears: ['ค่าครองชีพค้างชำระ', 'Overdue living costs', '逾期生活账单'],
  creditPastDue: ['บัตรเครดิตค้างชำระ', 'Overdue credit payment', '信用卡逾期额'],
  studentPastDue: ['งวดกู้เรียนค้าง', 'Overdue student installment', '逾期助学贷款'],
  defaultWarning: ['หนังสือทวงหนี้ · แก้ก่อนวันเล่นที่ {day}', 'Debt notice · cure before game day {day}', '债务通知 · 请在游戏第 {day} 天前处理'],
  riskAmount: ['หนี้บริโภค {debt} จากเกณฑ์ {limit}', 'Consumer debt {debt} against a {limit} threshold', '消费债务 {debt}，门槛 {limit}'],
  openMoney: ['เปิดบัญชีเพื่อจัดการหนี้', 'Open Money to manage debt', '打开财务处理债务'],
  familyAllowance: ['เงินเดือนจากครอบครัว', 'Family allowance', '家庭津贴'],
  familyRemaining: ['{amount} ต่อเดือน · เหลือ {count} งวด', '{amount} per month · {count} payments left', '每月 {amount} · 剩 {count} 期'],
  generation: ['รุ่นที่ {number}', 'Generation {number}', '第 {number} 代'],
  timeline: ['แผนชีวิต', 'Life timeline', '人生时间线'],
  timeline21: ['21 ปี · เริ่มงาน หาเงินค่าเช่า และเลือกทางทำมาหากิน', '21 · Establish yourself, pay the rent and pick your path', '21 岁 · 起步、交房租并选择谋生路线'],
  timeline39: ['39 ปี · เริ่มมีคู่และวางแผนเลี้ยงลูกหรือดูแลเด็กในครอบครัว', '39 · Build a partnership and plan to raise a child or care for a young relative', '39 岁 · 建立伴侣关系，计划养育孩子或照顾家中晚辈'],
  timeline50: ['50 ปี · ปิดรอบการงานและคิดคะแนนเกษียณ', '50 · Close your working life and calculate your retirement score', '50 岁 · 结束工作生涯并结算退休评分'],
  timeline60: ['60 ปี · ส่งทายาทวัย 21 เข้าทำงาน', '60 · See your 21-year-old successor into working life', '60 岁 · 送 21 岁的继承人走入职场'],
  relationshipTitle: ['บ้านที่มีอีกคน', 'A home for two', '两个人的家'],
  retireTitle: ['วันเกษียณ', 'Retirement day', '退休日'],
  retireNow: ['เกษียณและคำนวณคะแนน', 'Retire and calculate score', '退休并计算评分'],
  retiredTitle: ['สมุดชีวิตวัยเกษียณ', 'Your retirement record', '退休人生记录'],
  bankruptcyTitle: ['ล้มละลายและสิ้นสุดชีวิตการงาน', 'Bankruptcy ends the working run', '破产并结束工作生涯'],
  finishAge: ['สรุปเมื่ออายุ {age} ปี', 'Scored at age {age}', '{age} 岁时结算'],
  scoreTitle: ['คะแนนชีวิต', 'Life score', '人生评分'],
  scoreAssets: ['ความมั่นคงทางการเงิน', 'Financial security', '财务稳定'],
  scoreSolvency: ['ความสามารถชำระหนี้', 'Solvency', '偿债能力'],
  scoreSkill: ['ทักษะ', 'Skills', '技能'],
  scoreWork: ['ผลงานงานประจำ ฟรีแลนซ์ และกิจการ', 'Career, freelance and business output', '任职、零工与经营成果'],
  scoreWellbeing: ['คุณภาพชีวิต', 'Wellbeing', '生活质量'],
  scoreCommunity: ['ชื่อเสียงและคนรอบตัว', 'Reputation and relationships', '声望与关系'],
  epilogue: ['อ่านบทส่งท้ายถึงอายุ 60', 'Read your epilogue to age 60', '阅读到 60 岁的尾声'],
  successorTitle: ['วันที่ทายาทออกไปทำงาน', 'The successor’s first workday', '继承人的第一个工作日'],
  successorName: ['ชื่อทายาทวัย 21', 'Your 21-year-old successor’s name', '21 岁继承人的名字'],
  successorConfirm: ['เริ่มเป็นทายาทในเซฟนี้', 'Play the successor in this save', '在此存档以继承人开始'],
  successorPrompt: ['เซฟนี้จะเดินเรื่องต่อเป็นรุ่นทายาท คุณยังเปิดดูผลของรุ่นก่อนหน้าได้', 'This save continues as the next generation. Its earlier results remain available.', '此存档将继续下一代的故事，仍可查看上一代成绩。'],
  ancestors: ['บันทึกรุ่นก่อน', 'Earlier generations', '前代记录'],
  retireBody: ['คุณอายุ 50 ปีแล้ว ปิดสมุดรอบการงานเพื่อบันทึกคะแนน จากนั้นไปอ่านบทส่งท้ายของครอบครัว', 'You are 50. Close this chapter to preserve your final score, then read your family’s epilogue.', '你已经 50 岁。在结算最终得分后，阅读家庭故事的尾声。'],
  recoveryFromLoss: ['กลับหน้าแรกเพื่อเริ่มชีวิตใหม่', 'Return to the title to start another life', '返回标题，开始新生活'],
  bankruptcySummary: ['บัญชีหนี้เลยกำหนดแก้ไขแล้ว กิจการและการจ้างงานของรอบนี้สิ้นสุดลง คุณเปิดดูผลได้จากช่องเซฟเดิม', 'The deadline to bring your debts current passed. Employment and business close for this life. Its results remain in this slot.', '债务已过补救期限。本轮任职和经营均已结束，结果仍可在此存档位查看。'],
  preparation: ['เตรียมรับตำแหน่งและทำผลงาน', 'Prepare and build a track record', '准备入职并积累业绩'],
  monthsHistory: ['สรุปย้อนหลัง', 'Previous statements', '往期账单'],
  resignTitle: ['ลาออกจากงานประจำ', 'Resign from your job', '辞去全职工作'],
  resignExplain: ['ตำแหน่งและรายได้ประจำสิ้นสุดลงวันนี้ ประวัติกะและผลงานจะอยู่ในแฟ้มสำหรับสัมภาษณ์ครั้งต่อไป', 'Your position and regular income end today. Your shifts and performance stay on file for future interviews.', '今天起当前职位和固定收入结束。班次和绩效记录会保留供下一次面试参考。'],
  careerHistory: ['ประวัติการทำงาน', 'Career record', '工作履历'],
  currentEmployment: ['ที่ทำงานปัจจุบัน', 'Current employment', '当前任职'],
  careerPerformance: ['ผลงาน {percent}% · ประเมิน {months} เดือน', '{percent}% performance · {months} reviewed months', '绩效 {percent}% · 已评估 {months} 个月'],
  careerUnreviewed: ['ยังไม่มีกะสำหรับประเมินผลงาน', 'No shifts to review yet', '暂无可评估班次'],
  dashboard: ['ภาพรวม', 'Dashboard', '总览'],
  more: ['เมนู', 'Menu', '菜单'],
  places: ['สถานที่', 'Places', '地点'],
  room: ['ห้อง 304', 'Room 304', '304 室'],
  hospital: ['โรงพยาบาล', 'Hospital', '医院'],
  wellness: ['สุขภาพ', 'Health', '健康'],
  healthGood: ['อาการปกติ', 'Feeling well', '状态正常'],
  healthStrain: ['เริ่มล้าสะสม ควรแบ่งเวลาพัก', 'Strain is building. Make time for rest.', '疲劳正在累积，请安排休息。'],
  healthSick: ['อยู่ระหว่างพักรักษา · เหลือ {days} วัน', 'Recovering · {days} days left', '休养中 · 剩余 {days} 天'],
  healthAlertTitle: ['วันนี้ร่างกายไม่ไหว', 'You are feeling unwell', '今天身体不舒服'],
  healthAlertBody: ['เช้านี้คุณตื่นมาไม่สบาย หลังจากฝืนทำงานหลายวัน วันนี้พักที่ห้องหรือไปโรงพยาบาลได้ แจ้งลาป่วยเพื่อให้นายจ้างทราบ', 'You wake up unwell after several demanding days. Rest in your room or visit the hospital today, and let your employer know.', '忙了好几天后，你早上醒来身体不适。今天可以在房间休息或去医院，并告知雇主。'],
  healthRecovery: ['พักหรือตรวจรักษาเพื่อให้ฟื้นตัว กิจกรรมหารายได้จะเปิดอีกครั้งเมื่อหายป่วย', 'Rest or visit the clinic to recover. Paid activities return when you are well.', '通过休息或就诊恢复。康复后可重新参加有偿活动。'],
  healthAcknowledge: ['รับทราบและดูทางเลือก', 'Review recovery options', '了解恢复选项'],
  healthStrainValue: ['ความล้าสะสม', 'Accumulated strain', '累积疲劳'],
  fatigueLow: ['ล้าต่ำ', 'Low fatigue', '疲劳较低'],
  fatigueMedium: ['เริ่มล้า', 'Moderate fatigue', '中度疲劳'],
  fatigueHigh: ['ล้ามาก', 'High fatigue', '高度疲劳'],
  attendanceDue: ['วันนี้มีกะประจำ · ขาดงานสะสม {misses}/3', 'Shift due today · {misses}/3 unexcused absences', '今日有班 · 无故缺勤 {misses}/3 次'],
  attendanceOff: ['วันนี้ไม่มีกะบังคับ · ขาดงานสะสม {misses}/3', 'No required shift today · {misses}/3 unexcused absences', '今日无必上班次 · 无故缺勤 {misses}/3 次'],
  attendanceDone: ['เข้ากะวันนี้แล้ว · ขาดงานสะสม {misses}/3', 'Shift completed · {misses}/3 unexcused absences', '今日班次已完成 · 无故缺勤 {misses}/3 次'],
  attendanceExcused: ['แจ้งลาวันนี้แล้ว · ขาดงานสะสม {misses}/3', 'Leave recorded · {misses}/3 unexcused absences', '今日已请假 · 无故缺勤 {misses}/3 次'],
  attendanceLeaveLeft: ['วันลาเหลือ {count} วัน', '{count} leave days left', '剩余 {count} 天休假'],
  attendanceRules: ['นับ 5 วันทำงานแรกของสัปดาห์ ขาดครั้งที่ 1 รับคำเตือน ครั้งที่ 2 ได้ใบเตือน และครั้งที่ 3 พ้นตำแหน่ง ทำกะตามกำหนด 5 ครั้งเพื่อลดยอดขาดสะสม 1 ครั้ง', 'The first five days are scheduled. One absence prompts a reminder, two a written warning and three a dismissal. Five scheduled shifts clear one absence.', '每周前五天排班。缺勤一次提醒，两次书面警告，三次解雇。完成五个排定班次可抵销一次缺勤。'],
  scheduleStatus: ['ตารางงาน', 'Schedule', '排班'],
  weatherEffects: ['ผลจากสภาพอากาศ', 'Weather effects', '天气影响'],
  currentWeather: ['สภาพอากาศตอนนี้', 'Current conditions', '当前天气'],
  weatherClear: ['งานและการฟื้นพลังใช้ค่าตามปกติ', 'Work and overnight recovery run at their usual rates.', '工作和夜间恢复按正常数值结算。'],
  weatherExposure: ['กิจกรรมกลางแจ้งใช้พลังเพิ่ม {energy} งานส่งของของกิจการอาจได้รายรับลดลง {money}', 'Outdoor activities cost {energy} more energy. An outdoor business order may earn {money} less.', '户外活动多消耗 {energy} 点体力，户外生意订单可能少赚 {money}。'],
  weatherPower: ['งานประจำที่พึ่งไฟทำ KPI ได้น้อยลง กิจการในร่มรายรับลด ชุดทำงานงดโบนัสฟรีแลนซ์ ถ้ายังดับตอนกลางคืนจะฟื้นพลังน้อยลง', 'Power-dependent shifts yield less KPI, indoor orders earn less and work kits lose their gig bonus. An outage at night reduces recovery.', '依赖电力的岗位 KPI 下降，室内订单收入减少，工作设备暂停零工加成。夜间停电时恢复量也会降低。'],
  skillProgression: ['ฝึกได้ +2 จนมีทักษะ 8 จากนั้นได้ +1 ต่อครั้ง', 'Practice gives +2 up to skill 8, then +1 per session.', '练习在技能 8 前加 2，此后每次加 1。'],
  lockedScene: ['สถานที่นี้จะเปิดเมื่อมีงานหรือกิจการที่เกี่ยวข้อง', 'This location opens when you take its job or venture.', '入职或开业后解锁对应地点。'],
  lockedShift: ['เข้ากะ · ปลดล็อกเมื่อรับตำแหน่ง', 'Shift · unlocks when hired', '上班 · 入职后解锁'],
  lockedOrders: ['รับออร์เดอร์ · ปลดล็อกเมื่อเปิดกิจการ', 'Orders · unlock after opening', '接单 · 开业后解锁'],
  roomContents: ['ของในห้องพัก', 'Room inventory', '房间物品'],
  gearFan: ['พัดลมตั้งพื้น', 'Standing fan', '落地风扇'],
  gearKit: ['ชุดโต๊ะทำงาน', 'Desk setup', '工作设备'],
  gearFridge: ['ตู้เย็น', 'Refrigerator', '冰箱'],
  gearWasher: ['เครื่องซักผ้า', 'Washing machine', '洗衣机'],
  gearKettle: ['กาต้มน้ำ', 'Electric kettle', '电水壶'],
  gearLamp: ['โคมไฟอ่านหนังสือ', 'Reading lamp', '阅读灯'],
  gearMattress: ['ฟูกนอนใหม่', 'New mattress', '新床垫'],
  gearBackup: ['แบตเตอรี่สำรอง', 'Backup battery', '备用电池'],
  gearComfort: ['วันพักกับครอบครัว', 'Day out with family', '家庭休闲日'],
  Leisure: ['กิจกรรมหลังเลิกงาน', 'Things to do', '休闲活动'],
  leisureHint: ['เลือกตามวัน เวลา และสภาพอากาศ กิจกรรมหนึ่งครั้งใช้หนึ่งช่องในตาราง', 'Choose around your schedule and the weather. Each activity uses one daily slot.', '根据时间表与天气选择。每项活动使用一个日程格。'],
  shopCash: ['จ่ายสด', 'Pay cash', '付现金'],
  shopCard: ['ใช้บัตร', 'Use card', '刷卡'],
  shopOwned: ['อยู่ในห้อง 304 แล้ว', 'Already in Room 304', '已放入 304 室'],
  shopHint: ['เครื่องใช้ทยอยเปิดขายตามช่วงเวลาและประสบการณ์ ทำกะ จ็อบ หรือออร์เดอร์เพื่อให้ร้านเสนอของชิ้นใหญ่', 'Larger purchases unlock as time passes and you complete shifts, gigs or orders.', '大件商品会随日期、班次、零工或订单进度开放。'],
  weatherPowerBackup: ['งานที่พึ่งไฟยังทำ KPI ได้น้อยลง และกิจการในร่มรายรับลด', 'Power-dependent shifts still yield less KPI, and indoor orders earn less.', '依赖电力的岗位 KPI 仍下降，室内订单收入仍减少。'],
  backupOnline: ['แบตเตอรี่สำรองจ่ายไฟให้โคมไฟ กาต้มน้ำ และชุดทำงานอยู่', 'The backup battery is powering the lamp, kettle and work kit.', '备用电池正为台灯、电水壶和工作设备供电。'],

  setupLiving: ['ค่าอยู่พื้นฐานต่อเดือน {money}', 'Baseline monthly living costs {money}', '每月基本生活费 {money}'],
  setupBudget: ['รวมงวดแรก {cost} · เทียบค่าจ้างสุทธิ {income} จากตัวอย่างงานเริ่มต้น 22 กะ', 'First month with loan {cost} · benchmark {income} take-home from 22 entry-level shifts', '含首期贷款的月支出 {cost} · 入门岗位 22 班到手工资参考 {income}'],
  setupBudgetTight: ['งบตึงกว่าค่าจ้างตัวอย่าง ลองเทียบระยะผ่อนก่อนยืนยัน', 'This budget exceeds the example wages. Compare repayment terms before starting.', '预算超过示例工资，开局前可对比不同还款期限。'],
  staffWageForecast: ['ค่าจ้างทีมที่คาดไว้ก่อนสิ้นเดือน', 'Expected staff wages through month-end', '截至月底预计团队工资'],
  forecastTotal: ['บิลที่ต้องกันไว้ถึงสิ้นเดือน', 'Bills to reserve through month-end', '截至月末应预留账单'],
  forecastCash: ['เงินสดหลังกันบิล หากไม่มีรายได้เพิ่ม', 'Cash after bills with no new income', '暂无新收入时预留账单后的余额'],
  salaryNet: ['รับสุทธิ {money} ต่อกะ', 'Take home {money} per shift', '每班到手 {money}'],
  overheadWeekly: ['ค่าเดินกิจการ {money} ต่อสัปดาห์', 'Operating costs {money} per week', '每周经营开支 {money}'],
  operatingFloat: ['เงินสดที่ต้องมี {money}', 'Cash required {money}', '所需现金 {money}'],
  startupMargin: ['เหลือ {money} ต่อรอบก่อนค่าเดินกิจการ', '{money} contribution per order before overhead', '每单在固定经营开支前剩 {money}'],
  cardPaidMonth: ['ชำระบัตรเดือนนี้', 'Card payments this month', '本月信用卡还款'],
  nextCardMinimum: ['ขั้นต่ำใบแจ้งยอดใหม่', 'Next statement minimum', '下一期账单最低还款额'],
  studentNextPayment: ['ยอดกู้เรียนที่จะหัก รวมงวดค้าง', 'Next student debit including arrears', '下次助学贷款扣款，含逾期'],
  planCardDue: ['แผนหยุดก่อนครบกำหนดบัตร เปิดบัญชีเพื่อตรวจยอดและชำระได้', 'The plan paused before a card payment is due. Open Money to review or pay it.', '计划在银行卡账单到期前暂停，请打开财务查看或还款。'],
  planStudentDue: ['แผนหยุดเมื่อมีงวดกู้เรียนค้าง เปิดบัญชีเพื่อเลือกชำระหรือเดินแผนต่อ', 'The plan paused when a student payment became overdue. Open Money to pay or continue the plan.', '计划在助学贷款逾期时暂停，可去财务还款或继续计划。'],
  planHealthStop: ['แผนหยุดเมื่อมีเรื่องสุขภาพหรือการเข้ากะ เปิดภาพรวมเพื่อดูสถานะก่อนเดินต่อ', 'The plan paused for health or attendance. Open Dashboard to review before continuing.', '因健康或考勤事项暂停，可先在总览查看情况。'],
};

const actionLabels = {
  job: 'planJob', business: 'planBusiness', freelance: 'planFreelance',
  'job-business': 'planJobBusiness', 'job-freelance': 'planJobFreelance', personal: 'planPersonal',
};

export function lifeForm(setup, config, ui, budget) {
  const { t, esc, n, cash, button } = ui;
  const numberField = key => {
    const {min,max} = config[key];
    const id = 'setup-'+key;
    return '<label for="'+id+'"><span>'+esc(t(key))+'</span><input type="text" inputmode="numeric" autocomplete="off" data-life-field="'+key+
      '" id="'+id+'" form="origin-form" aria-describedby="'+id+'-range" value="'+setup[key]+'">'+
      '<small class="inline-note" id="'+id+'-range">'+esc(t('debtBounds',{min:n(min),max:n(max)}))+'</small></label>';
  };
  return '<section class="onboarding-options life-setup"><h2 class="setup-origin-title">'+esc(t('debtSetup'))+'</h2>'+
    '<p class="inline-note">'+esc(t('presetStudentNote'))+'</p><div class="popup-shortcuts debt-presets">'+
    STUDENT_PRESETS.map(preset=>button(t('debtPreset_'+preset.id,{cost:cash(preset.studentPrincipal)}),
      'debt-preset','secondary','data-val="'+preset.id+'"')).join('')+'</div>'+
    '<div class="life-fields">'+Object.keys(config).map(numberField).join('')+'</div>'+
    '<p class="inline-note" id="setup-adjustment" role="status"></p>'+
    '<p class="inline-note"><strong>'+esc(t('studentPayment'))+'</strong> <output id="setup-installment">'+
    cash(setup.studentPayment)+'</output></p><p class="inline-note" id="setup-first">'+
    esc(t('studentFirst',{money:cash(setup.studentFirstPayment)}))+'</p><div id="setup-budget">'+
    setupBudgetBody(setup,budget,ui)+'</div><p class="inline-note" id="setup-default-note">'+
    esc(t('defaultExplanation',{days:n(setup.defaultGraceDays)}))+'</p></section>';
}

export function setupBudgetBody(setup, budget, ui) {
  const { t, esc, cash } = ui;
  const total = budget.living + setup.studentFirstPayment;
  return '<p class="inline-note">'+esc(t('setupLiving',{money:cash(budget.living)}))+' · '+
    esc(t('setupBudget',{cost:cash(total),income:cash(budget.income)}))+'</p>'+
    (total>budget.income?'<p class="life-warning">'+esc(t('setupBudgetTight'))+'</p>':'');
}

export function metrics(rows, ui) {
  const { esc } = ui;
  return '<dl class="life-metrics">'+rows.map(([label,value])=>
    '<div><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl>';
}

export function financePanel(finance, allowance, forecast, ui) {
  const { t, esc, n, cash } = ui;
  const warning = finance.warningDay
    ? '<article class="life-warning" role="status"><strong>'+esc(t('defaultWarning',{day:n(finance.defaultDay)}))+
      '</strong><p>'+esc(t('riskAmount',{debt:cash(finance.consumerDebt),limit:cash(finance.defaultLimit)}))+'</p></article>' : '';
  const rows = [
    [homeLifeLabel(ui,'rentBill'),cash(finance.monthlyRent)],
    [t('electricity'),cash(finance.monthlyElectricity)],
    [t('electricityAccrued'),cash(finance.electricityAccrued)],
    [t('educationDebt'),cash(finance.studentBalance)],
    [t('studentPayment'),cash(finance.studentPayment)],
    [t('creditBalance'),cash(finance.creditBalance)],
    [t('creditMinimum'),cash(finance.creditMinimum)],
    [t('creditLimit'),cash(finance.creditLimit)],
    [t('arrears'),cash(finance.arrears)],
    [t('forecastTotal'),cash(forecast.total)],
    [t('forecastCash'),cash(forecast.afterBills)],
  ];
  if(forecast.payroll)rows.push([t('staffWageForecast'),cash(forecast.payroll)]);
  for(const [key,label] of [['housing','homeBill'],['petFood','petBill'],['car','carBill']]){
    if(forecast[key])rows.push([homeLifeLabel(ui,label),cash(forecast[key])]);
  }
  if(finance.creditDueDay)rows.push([t('creditDueDay'),t('gameDay',{day:n(finance.creditDueDay)})]);
  if(finance.studentPastDue){
    rows.push([t('studentPastDue'),cash(finance.studentPastDue)]);
    rows.push([t('studentNextPayment'),cash(finance.studentNextPayment)]);
  }
  if(finance.creditPastDue)rows.push([t('creditPastDue'),cash(finance.creditPastDue)]);
  if(allowance?.remainingPayments)rows.push([t('familyAllowance'),
    t('familyRemaining',{amount:cash(allowance.allowance),count:n(allowance.remainingPayments)})]);
  return '<section class="life-account"><h3>'+esc(t('household'))+'</h3>'+warning+metrics(rows,ui)+
    '<p class="inline-note">'+esc(t('nextMonthlyBill',{day:n(finance.nextMonthlyBillDay)}))+' · '+
    esc(t('creditRate',{rate:n(finance.creditRate*100)}))+
    (finance.studentBalance?' · '+esc(t('studentMonthsLeft',{count:n(finance.studentMonthsRemaining)})):'')+'</p></section>';
}

export function planBody(sim, options, ui) {
  const { t, esc, n, button } = ui;
  const choices = PLAN_TYPES.filter(plan=>isPlanAvailable(plan,sim));
  if(options.running){
    return '<p class="inline-note" id="plan-progress" role="status">'+esc(t('planProgress',options.progress))+'</p>'+
      button(t('planStop'),'plan-stop');
  }
  const durationLabels = {1:'planOneMonth',12:'planYear',60:'planFiveYears',[PLAN_UNTIL_RETIREMENT]:'planRetirement'};
  return '<p class="inline-note">'+esc(t('planRules'))+'</p><p class="inline-note">'+esc(t('planLongHint'))+'</p>'+
    '<form id="month-plan-form" class="life-plan-form">'+
    '<label><span>'+esc(t('planType'))+'</span><select name="plan">'+choices.map(plan=>
      '<option value="'+plan+'" '+(plan===options.type?'selected':'')+'>'+esc(t(actionLabels[plan]))+'</option>').join('')+'</select></label>'+
    '<label><span>'+esc(t('planMonths'))+'</span><select name="months">'+PLAN_MONTHS.map(months=>
      '<option value="'+months+'" '+(months===options.months?'selected':'')+'>'+esc(t(durationLabels[months]??'planMonthCount',{count:n(months)}))+'</option>').join('')+'</select></label>'+
    '<button type="submit" class="btn primary">'+esc(t('planStart'))+'</button></form>';
}

export function timelineBody(ui) {
  const {t,esc}=ui;
  return '<ol class="life-timeline">'+[21,39,50,60].map(age=>'<li>'+esc(t('timeline'+age))+'</li>').join('')+'</ol>';
}

export function monthlyBody(month, history, pending, finance, ui) {
  const { t, esc, n, cash, button, loc } = ui;
  if(!month)return '<p>'+esc(t('empty'))+'</p>';
  const rows = [
    [t('monthIncome'),cash(month.income)],
    [t('familyAllowance'),cash(month.allowance)],
    [t('monthExpenses'),cash(month.expenses)],
    [t('cash'),cash(month.cash)],
    [t('reserve'),cash(month.netWorth)],
    [t('monthNetChange'),cash(month.netChange)],
    [t('debt'),cash(month.debt)],
    [t('shifts'),n(month.shifts)],
    [t('gigs'),n(month.gigs)],
    [t('orders'),n(month.orders)],
  ];
  if(month.studentDue||month.studentPaid)rows.push([t('studentPayment'),
    t('paymentRatio',{paid:cash(month.studentPaid),due:cash(month.studentDue)})]);
  if(month.cardPaid)rows.push([t('cardPaidMonth'),cash(month.cardPaid)]);
  if(month.cardDue)rows.push([t('nextCardMinimum'),cash(month.cardDue)]);
  const date = t('calendar',{year:n(month.year),month:n(month.month),day:'30'});
  const previous = (history??[]).filter(row=>row.day!==month.day).slice(-11).reverse();
  const reviews = (month.kpis??[]).map(row=>[loc(careerMetric(row.id).label),n(row.current)+' / '+n(row.target)]);
  return '<section class="guided-panel"><strong>'+esc(date)+' · '+esc(t('age',{years:n(month.age)}))+'</strong>'+
    metrics(rows,ui)+(finance.warningDay?'<p class="life-warning">'+esc(t('defaultWarning',{day:n(finance.defaultDay)}))+'</p>':'')+
    (reviews.length?'<h3>'+esc(t('kpiMonthly'))+'</h3>'+metrics(reviews,ui):'')+
    (previous.length?'<details><summary>'+esc(t('monthsHistory'))+'</summary><div class="life-history">'+
      previous.map(row=>'<div><span>'+esc(t('calendar',{year:n(row.year),month:n(row.month),day:'30'}))+'</span><strong>'+
      cash(row.netChange)+'</strong></div>').join('')+'</div></details>':'')+
    (pending?button(t('beginMonth'),'month-ack','primary'):'')+'</section>';
}

const scoreLabels = {
  wealth: 'scoreAssets', solvency: 'scoreSolvency', skill: 'scoreSkill', reputation: 'scoreCommunity',
  wellbeing: 'scoreWellbeing', work: 'scoreWork',
};

export function retirementMetrics(result, ui) {
  const { t, n, cash } = ui;
  return metrics([
    [t('scoreTitle'),n(result.score)+' / 100'],
    [t('reserve'),cash(result.netWorth)],
    [t('debt'),cash(result.debt)],
    ...Object.entries(result.components??{}).map(([key,value])=>[t(scoreLabels[key]),'+'+n(value)]),
  ],ui);
}
