const tr = (th, en, zh) => [th, en, zh];

const aunt = tr('{cast_aunt}', '{cast_aunt}', '{cast_aunt}');
const designer = tr('{cast_designer}', '{cast_designer}', '{cast_designer}');
const coordinator = tr('{cast_coordinator}', '{cast_coordinator}', '{cast_coordinator}');

function choice(title, detail, result, effects = {}) {
  return { title, detail, result, cash: 0, energy: 0, morale: 0, skill: 0, reputation: 0, ...effects };
}

export const MILESTONES = [
  {
    id: 'milestone_low_energy', day: 3, npc: 'aunt', speaker: aunt,
    when: run => run.energy <= 38,
    title: tr('เช้าที่กุญแจหล่น', 'The Morning You Drop Your Keys', '掉了钥匙的早晨'),
    body: tr(
      'คุณทำกุญแจหล่นหน้าเตาร้านอรุณ {cast_aunt}คีบขึ้นมาให้แล้ววางน้ำอุ่นข้างจาน “นั่งก่อนก็ได้ วันนี้ในสมุดแน่นแค่ไหนล่ะ?”',
      'You drop your keys in front of Arun’s stove. {cast_aunt} picks them up and sets warm water beside your plate. “Sit down for a bit. How full is that notebook of yours today?”',
      '你在阿伦店的灶台前掉了钥匙。{cast_aunt}帮你捡起来，又在盘子旁放了一杯温水。“先坐会儿。你今天的本子排得有多满啊？”',
    ),
    choices: [
      choice(tr('กินช้า ๆ แล้วจัดตารางใหม่', 'Eat slowly and rearrange the day', '慢慢吃，重新安排今天'),
        tr('กันเวลาให้ตัวเองก่อนเปิดสมุดงาน', 'Give yourself a little time before opening the work diary.', '先给自己留一点时间，再打开工作本。'),
        tr('พอข้าวอุ่นลง คุณก็เห็นช่องว่างในตารางที่เมื่อเช้ามองข้ามไป', 'As the rice cools, you spot an opening in the schedule you missed this morning.', '饭慢慢凉下来时，你发现今天其实还能腾出一点空档。'),
        { energy: 15, morale: 4 }),
      choice(tr('ซื้อมื้อเช้าแล้วนั่งกินกับป้า', 'Buy breakfast and eat with {cast_aunt}', '买份早餐，和{cast_aunt}一起吃'),
        tr('ใช้เงิน 45 บาทและพักคุยก่อนเริ่มวัน', 'Spend ฿45 and talk before the day begins.', '花 ฿45，开工前坐下来聊几句。'),
        tr('{cast_aunt}เล่าเรื่องวันที่ร้านเพิ่งเปิด คุณเก็บถุงกลับบ้านพร้อมรอยยิ้ม', '{cast_aunt} tells you about the shop’s first day. You carry the bag upstairs with a smile.', '{cast_aunt}说起店铺开张那天的事。你笑着拎袋子上了楼。'),
        { cash: -45, energy: 9, morale: 8 }),
      choice(tr('ขอน้ำแล้วขึ้นไปพักครู่หนึ่ง', 'Take the water and rest upstairs', '喝点水，上楼歇一会儿'),
        tr('มีช่วงเงียบ ๆ ให้ตั้งหลักก่อนออกไป', 'Take a quiet moment before going out.', '出门前安静一会儿，缓一缓。'),
        tr('คุณวางกุญแจในชามใบเดิมและนั่งริมหน้าต่างจนหายใจได้เต็มปอด', 'You put the keys back in their bowl and sit by the window until you can breathe easy.', '你把钥匙放回那只碗里，在窗边坐到呼吸平稳。'),
        { energy: 10, morale: 3 }),
    ],
  },
  {
    id: 'milestone_first_shift', day: 2, npc: 'aunt', speaker: aunt,
    when: run => run.shifts > 0,
    title: tr('ชื่อบนตารางกะ', 'A Name on the Rota', '排班表上的名字'),
    body: tr(
      '{cast_aunt}เห็นคุณพับกระดาษตารางกะใส่กระเป๋า “ตอนป้าทำงานกะแรก ป้าพับใบเสร็จไว้ในเล่มสูตรข้าวต้ม เธออยากจำอะไรจากเมื่อวาน?”',
      '{cast_aunt} sees you fold the shift schedule into your pocket. “After my first shift I tucked the receipt into my congee book. What do you want to remember from yesterday?”',
      '{cast_aunt}见你把排班表叠好放进口袋。“我上完第一班，把小票夹在粥谱里。昨天有什么事，你想记下来？”',
    ),
    choices: [
      choice(tr('เล่าถึงคนที่ช่วยสอนงาน', 'Tell her about the person who showed you the ropes', '说说带你上手的同事'),
        tr('จำรายละเอียดเล็ก ๆ ที่จะช่วยคนต่อไป', 'Remember the small details that will help the next person.', '记住那些以后能帮到别人的小细节。'),
        tr('พอเล่าออกมา คุณนึกได้ว่าคนที่สอนยังช่วยจัดของให้ตอนกะจบด้วย พรุ่งนี้จะขอบคุณเขา', 'Saying it out loud reminds you they stayed to help tidy after the shift. You’ll thank them tomorrow.', '说出来才想起，那位同事下班后还留下帮你收拾。明天记得谢谢人家。'),
        { morale: 4, reputation: 1 }),
      choice(tr('ทำเช็กลิสต์จากกะแรก', 'Make a first-shift checklist', '把第一班的工序写成清单'),
        tr('ใช้แรงอีกนิดเพื่อถอดสิ่งที่ได้เรียนรู้', 'Spend a little energy to distill what you learned.', '花一点体力，把学到的东西梳理下来。'),
        tr('จดได้สามข้อ ข้อแรกคือเช็กของให้เสร็จก่อนเก็บผ้ากันเปื้อน', 'You write three lines. The first is to check everything before putting the apron away.', '你记下三条，第一条是收围裙前把东西检查一遍。'),
        { energy: -6, skill: 1 }),
      choice(tr('เก็บตารางไว้เป็นที่ระลึก', 'Keep the rota as a keepsake', '留下排班表做纪念'),
        tr('ใช้เวลาสั้น ๆ ให้ความสำเร็จครั้งแรก', 'Take a small moment to mark the first step.', '留一点时间纪念这一步。'),
        tr('คุณพับกระดาษให้พอดีกับช่องสมุด เขียนวันที่ไว้ตรงมุมที่ป้าชี้', 'You fold the paper to fit your notebook and write the date on the corner she points to.', '你把纸叠到能放进本子里，在{cast_aunt}指的角上写下日期。'),
        { morale: 3 }),
    ],
  },
  {
    id: 'milestone_first_gig', day: 2, npc: 'designer', speaker: designer,
    when: run => run.gigs > 0,
    title: tr('ใบเสร็จใบแรกของตัวเอง', 'Your First Receipt', '属于自己的第一张收据'),
    body: tr(
      '{cast_designer}ยื่นซองกระดาษให้ตอนเจอกันหน้าร้านตัวอย่าง “เก็บใบเสร็จงานแรกไว้สิ วันหนึ่งเอาออกมาดูแล้วจะเห็นว่าตัวเองเก่งขึ้นแค่ไหน”',
      '{cast_designer} hands you a paper envelope outside the sample shop. “Keep your first receipt. Later you’ll look at it and see how far you’ve come.”',
      '{cast_designer}在样品店门口递给你一个纸信封。“第一份工作的收据留着吧。以后拿出来，就能看出自己走了多远。”',
    ),
    choices: [
      choice(tr('ถาม{cast_designer}ว่าควรจดต้นทุนอะไรบ้าง', 'Ask {cast_designer} what costs to track', '问{cast_designer}该记哪些成本'),
        tr('จดเวลางานและค่าเดินทางจริง เพิ่มทักษะ', 'Record actual time and travel costs to build skill.', '记下实际工时和路费，提升技能。'),
        tr('คุณเขียนเวลาเดินทางไว้ข้างตัวเลขค่าจ้าง ใบเสร็จใบเล็กบอกอะไรได้มากกว่าที่คิด', 'You write the travel time next to the fee. That little receipt tells you more than you expected.', '你在工钱旁边记下路上花的时间。小小一张收据，原来能看出不少东西。'),
        { energy: -6, skill: 1 }),
      choice(tr('ขอให้{cast_designer}แนะนำตัวกับร้านข้าง ๆ', 'Ask {cast_designer} to introduce you next door', '请{cast_designer}帮你认识隔壁店主'),
        tr('ใช้แรงคุยกับร้านที่อาจจ้างงานถัดไป', 'Spend some energy meeting a potential client.', '花点体力去认识一个潜在客户。'),
        tr('ร้านข้าง ๆ ฝากนามบัตรไว้ในซอง คุณเขียนบนซองว่าให้ทักวันพุธ', 'The shop next door slips a card into the envelope. You write “call Wednesday” on the flap.', '隔壁店主往信封里塞了一张名片。你在封口写下“周三问候”。'),
        { energy: -7, reputation: 2 }),
      choice(tr('เก็บซองแล้วเดินกลับกับ{cast_designer}', 'Pocket the envelope and walk with {cast_designer}', '收好信封，和{cast_designer}一起走回去'),
        tr('หาเวลาคุยกันระหว่างทางกลับ', 'Make time to catch up on the walk home.', '在回去的路上聊一聊。'),
        tr('ระหว่างข้ามถนน {cast_designer}ชี้ร้านน้ำเต้าหู้ที่เพิ่งเปิดและชวนแวะวันหน้า', 'Crossing the street, {cast_designer} points out a new soy-milk shop and suggests stopping there next time.', '过马路时，{cast_designer}指给你看一家新开的豆浆店，说下次去尝尝。'),
        { morale: 3 }),
    ],
  },
  {
    id: 'milestone_first_order', day: 4, npc: 'coordinator', speaker: coordinator,
    when: run => run.orders > 0,
    title: tr('สมุดส่งของมีลายเซ็นแล้ว', 'A Signature in the Order Book', '订单本上的第一笔签名'),
    body: tr(
      '{cast_coordinator}เห็นลายเซ็นลูกค้าคนแรกในสมุดคุณ แล้วเปิดสมุดสมัยเขาเริ่มจัดตลาดให้ดู “หน้าแรกของพี่เลอะน้ำฝนจนหมึกไหล เธอจะเก็บหน้าแรกของตัวเองแบบไหน?”',
      '{cast_coordinator} spots the first customer signature in your order book and shows you his old market notebook. “Rain blurred the first page of mine. What are you keeping from yours?”',
      '{cast_coordinator}看见订单本上的第一笔客户签名，给你看他刚开始管市场时的本子。“我的第一页被雨打湿，墨都晕开了。你想把自己的第一页怎么留下来？”',
    ),
    choices: [
      choice(tr('เขียนสรุปเวลาและต้นทุนออร์เดอร์', 'Summarize the order’s time and costs', '记下这单的耗时和成本'),
        tr('เรียนรู้จากรอบแรกก่อนรับงานรอบต่อไป', 'Turn the first run into a lesson for the next one.', '接下一单前，从这一单学点东西。'),
        tr('คุณเจอขั้นตอนหนึ่งที่ทำซ้ำ เลยขีดเส้นไว้ว่าให้เตรียมของชิ้นนั้นตั้งแต่ก่อนเปิดร้าน', 'You spot a repeated step and underline a note to prepare that item before opening.', '你发现有一步重复做了两次，就画线提醒自己下回开门前把东西备好。'),
        { energy: -7, skill: 1 }),
      choice(tr('แบ่งงบเล็กน้อยทำป้ายขอบคุณ', 'Spend a little on a thank-you card', '花一点钱做张感谢卡'),
        tr('ใช้เงิน 55 บาทสร้างความประทับใจให้ลูกค้าแรก', 'Spend ฿55 on a small gesture for your first customer.', '花 ฿55，给第一位顾客留一个小小的心意。'),
        tr('{cast_coordinator}ช่วยประทับตราร้านลงมุมกระดาษ ลูกค้าเอาป้ายไปหนีบไว้ที่ชั้นหน้าเคาน์เตอร์', '{cast_coordinator} stamps the corner. Your customer clips the card to the shelf above the counter.', '{cast_coordinator}帮你在角上盖了章。顾客把卡片夹在柜台上方的架子上。'),
        { cash: -55, reputation: 2, morale: 3 }),
      choice(tr('เก็บหน้าแรกแล้วพักมื้อเช้า', 'Save the first page and sit down to breakfast', '把第一页收好，坐下来吃早饭'),
        tr('ฉลองด้วยมื้อเช้าสงบ ๆ ในย่าน', 'Celebrate over a quiet breakfast in the neighborhood.', '在街坊安静地吃顿早餐，当作庆祝。'),
        tr('คุณคั่นหน้าสมุดด้วยห่อไม้จิ้มฟัน เผื่อวันไหนอยากพลิกกลับมาอ่าน', 'You bookmark the page with a toothpick wrapper for the day you want to read it again.', '你拿牙签的纸套夹住这一页，留着哪天再翻回来看看。'),
        { morale: 4 }),
    ],
  },
  {
    id: 'milestone_first_promotion', day: 8, npc: 'designer', speaker: designer,
    when: run => run.workLevel >= 2,
    title: tr('ป้ายชื่อใหม่ใบเล็ก', 'A Small New Name Badge', '一块小小的新工牌'),
    body: tr(
      '{cast_designer}เห็นป้ายชื่อใหม่บนเสื้อคุณที่โต๊ะข้าว “ตอนคนเริ่มถามเราว่าควรทำยังไง เราแอบกลัวเหมือนกัน เธออยากลองรับผิดชอบอย่างแรกเรื่องอะไร?”',
      '{cast_designer} notices the new badge on your shirt over lunch. “When people first started asking me what to do, I was nervous too. What’s the first responsibility you want to take on?”',
      '吃午饭时，{cast_designer}看到了你衣服上的新工牌。“刚有人来问我该怎么做时，我也紧张。你想先承担哪件事？”',
    ),
    choices: [
      choice(tr('พาคนใหม่ดูงานช่วงแรกของกะ', 'Walk a new teammate through the opening', '带新同事过一遍开工流程'),
        tr('แบ่งแรงสอนในแบบที่คุณเคยได้รับมา', 'Give some energy back by showing someone the ropes.', '花点体力，把以前别人教你的东西传下去。'),
        tr('เด็กใหม่ถามซ้ำตอนเก็บของ คุณเลยหยิบเช็กลิสต์ขึ้นมาเขียนฉบับที่อ่านง่ายกว่าเดิม', 'The new hire asks again at closing. You pull out your checklist and rewrite it more clearly.', '收工时新同事又问了一遍，你拿出自己的清单，改得更清楚了一些。'),
        { energy: -8, reputation: 2 }),
      choice(tr('ขอคำแนะนำเรื่องจัดลำดับงาน', 'Ask for advice on setting priorities', '请教怎么给事情排轻重'),
        tr('ทบทวนงานกับ{cast_designer}ก่อนปรับตาราง', 'Review the work with {cast_designer} before changing your schedule.', '先和{cast_designer}梳理工作，再调整计划。'),
        tr('{cast_designer}วงกลมสิ่งที่มีเส้นตายแล้วขีดเส้นใต้สิ่งที่กระทบคนทั้งร้าน คุณเอากระดาษแผ่นนั้นติดข้างโต๊ะ', '{cast_designer} circles what has a deadline and underlines what affects the whole shop. You pin the sheet beside your desk.', '{cast_designer}圈出有截止时间的事，又划出会影响全店的事。你把那张纸贴在桌边。'),
        { energy: -5, skill: 1, morale: 2 }),
      choice(tr('วางป้ายไว้แล้วกินข้าวกับ{cast_designer}ต่อ', 'Set the badge aside and finish lunch', '先放下工牌，把午饭吃完'),
        tr('พักสั้น ๆ ก่อนกลับเข้ากะถัดไป', 'Take a short breather before the next shift.', '回去上下一班前，先歇口气。'),
        tr('คุณวางป้ายลงข้างแก้วน้ำ แล้วนึกถึงวันที่เพิ่งกล้าเดินเข้าไปถามว่ารับคนเพิ่มไหม', 'You set the badge by your glass and remember the day you worked up the nerve to ask if they were hiring.', '你把工牌放在水杯旁，想起自己当初鼓起勇气去问招不招人的那一天。'),
        { energy: 7, morale: 3 }),
    ],
  },
  {
    id: 'milestone_first_birthday', day: 361, npc: 'aunt', speaker: aunt,
    when: run => run.day >= 361,
    title: tr('ข้าวต้มวันเกิด', 'Birthday Congee', '生日这天的一碗粥'),
    body: tr(
      '{cast_aunt}วางข้าวต้มอีกชามบนโต๊ะเดิม “ผ่านมาปีหนึ่งตรงห้องนี้แล้วนะ จำวันแรกที่มาถึงได้ไหม อยากฝากอะไรไว้ให้ตัวเองปีหน้า?”',
      '{cast_aunt} sets another bowl of congee on the usual table. “A whole year in that room now. Remember the day you arrived? What would you leave for yourself next year?”',
      '{cast_aunt}又端了一碗粥，放在老位置。“住这间房满一年了。还记得刚来的那天吗？你想给明年的自己留点什么？”',
    ),
    choices: [
      choice(tr('เขียนจดหมายถึงตัวเองแล้วเก็บไว้ในห้อง', 'Write yourself a letter and leave it upstairs', '给自己写封信，留在楼上的房间'),
        tr('จดเรื่องที่อยากจำจากปีแรก', 'Write down what you want to remember from the first year.', '写下第一年里自己想记住的事。'),
        tr('คุณเขียนเสร็จแล้ววางซองไว้หลังกุญแจสำรอง มุมซองมีคราบข้าวต้มรูปเสี้ยวจันทร์', 'You finish the letter and tuck it behind the spare key. A crescent of congee stains one corner.', '你写完把信塞在备用钥匙后面，信封的一角沾了道月牙形的粥痕。'),
        { morale: 8 }),
      choice(tr('ซื้อปาท่องโก๋แบ่งคนในซอย', 'Buy fried dough to share around the lane', '买油条送给巷子里的街坊'),
        tr('ใช้เงิน 60 บาทชวนคนคุ้นหน้ามากินด้วยกัน', 'Spend ฿60 so a few familiar faces can join you.', '花 ฿60，请几个熟面孔过来一起吃。'),
        tr('{cast_coordinator}เอาน้ำชามาเพิ่ม {cast_designer}เขียนวันที่ไว้หลังถุงกระดาษ โต๊ะที่เคยนั่งคนเดียววันนี้มีเก้าอี้เพิ่ม', '{cast_coordinator} brings tea. {cast_designer} writes the date on the paper bag. There are more chairs at the table today.', '{cast_coordinator}多拿了茶，{cast_designer}在纸袋背面写下日期。今天这张桌子又添了几把椅子。'),
        { cash: -60, reputation: 2, morale: 7 }),
      choice(tr('รับชามแล้วขอเริ่มเช้าช้าหน่อย', 'Take the bowl and give the morning time', '接下这碗粥，让早晨慢一点'),
        tr('เก็บแรงก่อนเริ่มปีถัดไป', 'Rest a little at the start of the next year.', '新一年的开头，先歇一会儿。'),
        tr('คุณกินจนหมดชามขณะแดดค่อย ๆ เลื่อนไปตามพื้นกระเบื้องเช่นทุกวัน', 'You finish the bowl as sunlight moves across the tiles, the way it does every morning.', '你慢慢喝完这碗粥。阳光像往常一样，在地砖上缓缓挪动。'),
        { energy: 12, morale: 4 }),
    ],
  },
];

