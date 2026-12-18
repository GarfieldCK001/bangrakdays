export const origins = [
  {
    id: "local",
    title: ["คนคุ้นซอย", "A Familiar Face", "街坊熟人"],
    description: [
      "คุณเคยช่วยยกของที่ตลาดช่วงปิดเทอม พอกลับมาบางรัก แม่ค้าแถวนี้ยังเรียกชื่อคุณได้",
      "You used to carry crates at the market on school breaks. After all this time, the vendors still know your name.",
      "上学时，你放假常来市场帮忙搬货。隔了这么久回来，摊主们还叫得出你的名字。",
    ],
    perk: ["มีคนรู้จักในย่าน", "Known around the neighborhood", "街坊认得你"],
    cash: 1200, energy: 90, morale: 75, skill: 1, reputation: 2, debt: 0,
  },
  {
    id: "freelancer",
    title: ["คนมีฝีมือติดตัว", "A Portfolio in Your Bag", "作品在手"],
    description: [
      "คุณหอบคอมเครื่องเก่ากับแฟ้มผลงานมาด้วย ฝีมือพร้อมแล้ว เหลือหาลูกค้าที่ไว้ใจคุณ",
      "You brought your old laptop and a portfolio. You have the skills. Now you need clients who'll trust you.",
      "你带来了旧电脑和作品集。本事已经有了，接下来要找愿意信任你的客户。",
    ],
    perk: ["เริ่มด้วยทักษะสูง", "Higher starting skill", "起始技能较高"],
    cash: 900, energy: 85, morale: 72, skill: 3, reputation: 1, debt: 0,
  },
  {
    id: "borrower",
    title: ["นักวางแผนมือใหม่", "A First Budget", "第一次做预算"],
    description: [
      "พี่สาวให้สมุดบัญชีเป็นของขวัญวันเรียนจบ คุณจดค่าเช่ากับค่าไฟลงไปก่อนคิดว่าจะรับงานอะไร",
      "Your sister gave you a ledger at graduation. You write down the rent and electricity before deciding what work to take.",
      "毕业时姐姐送你一本账本。你先记下房租和电费，再考虑做什么工作。",
    ],
    perk: ["คุ้นกับการจัดงบรายวัน", "Used to keeping a budget", "习惯记录日常预算"],
    cash: 2400, energy: 80, morale: 65, skill: 2, reputation: 0, debt: 0,
  },
];

const speakers = {
  aunt: ["{cast_aunt}", "{cast_aunt}", "{cast_aunt}"],
  designer: ["{cast_designer}", "{cast_designer}", "{cast_designer}"],
  coordinator: ["{cast_coordinator}", "{cast_coordinator}", "{cast_coordinator}"],
};

export const barks = {
  aunt: [
    ["กุญแจห้องเก็บไว้ดี ๆ นะ ป้าทำสำรองไว้อันเดียว",
      "Keep that room key somewhere safe. I only made one spare.",
      "房间钥匙收好啊，我就配了一把备用的。"],
    ["ถ้าร้านยังไม่เปิด เรียกป้าจากหน้าต่างครัวได้เลย",
      "If the shop's still shut, call me through the kitchen window.",
      "小店还没开门的话，到厨房窗边喊我就行。"],
    ["วันนี้เหนื่อยก็นั่งก่อน เดี๋ยวป้าตักข้าวให้",
      "If you're tired, sit for a bit. I'll get you some rice.",
      "累了就先坐会儿，我给你盛碗饭。"],
  ],
  designer: [
    ["งานแรกของเราน่ะ แก้ราคาในเมนูไปสามรอบก่อนรู้ว่าใส่ผิดร้าน",
      "For my first gig, I revised the menu prices three times before I realized I had the wrong restaurant.",
      "我第一次接活，菜单价格改了三遍，才发现弄错店了。"],
    ["พกสมุดเล่มเล็กไว้สิ เวลาลูกค้าถามอะไรจะได้จดทัน",
      "Carry a little notebook. It helps when a client asks something you want to remember.",
      "随身带个小本子吧。客户问起什么，你就能随手记下来。"],
    ["ถ้าจะส่งงานคืนนี้ ขอดูไฟล์รอบสุดท้ายหลังได้กินข้าวก่อน",
      "If you're sending work tonight, give it one last look after dinner.",
      "今晚要交稿的话，吃过晚饭再最后看一遍。"],
  ],
  coordinator: [
    ["ถ้ามาช่วยเก็บตลาด ฝากดูด้วยนะว่าไม่มีใครลืมกล่องทอนเงิน",
      "If you help pack up the market, check no one left their cash box behind.",
      "收摊时帮忙看一眼，别让谁把零钱盒落下了。"],
    ["โต๊ะริมทางเดินคนเห็นเยอะ แต่พอฝนมาก็ต้องเก็บของก่อนเพื่อน",
      "A table by the aisle gets good foot traffic. It's also the first one you have to pack up when it rains.",
      "靠过道的摊位人看得多。下雨时，最先得收的也是那张桌子。"],
    ["คนขายแถวนี้จำได้ว่าใครเคยช่วยเขาเก็บแผงตอนฝนตก",
      "The vendors here remember who helped them pack up in the rain.",
      "这儿的摊主都记得，下雨时谁来搭过把手。"],
  ],
};

function choice(title, detail, result, effects = {}) {
  return {
    title, detail, result,
    cash: 0, energy: 0, morale: 0, skill: 0, reputation: 0,
    ...effects,
  };
}

export const events = [
  {
    day: 1, id: "room_key", npc: "aunt", speaker: speakers.aunt,
    title: ["กุญแจห้อง 304", "The Key to Room 304", "304号房的钥匙"],
    body: [
      "{cast_aunt}วางกุญแจข้างถุงข้าวเหนียวหน้าร้านอรุณ “เหนื่อยจากย้ายของไหม เช้านี้ที่ตลาดคนเยอะ ถ้าอยากเดินดูงาน ป้าชี้ทางให้ได้”",
      "{cast_aunt} sets the key beside a bag of sticky rice outside Arun's. “Tired from the move? The market's busy this morning. I can point you toward some work if you like.”",
      "{cast_aunt}把钥匙放在阿伦小店门前的一袋糯米饭旁。“搬家累了吧？今天早上市场挺热闹。想找活儿的话，我可以给你指个路。”",
    ],
    choices: [
      choice(
        ["ช่วยป้าจัดของหน้าร้าน", "Help set up the shop", "帮{cast_aunt}摆货"],
        ["ทำความรู้จักร้านค้าแถวบ้าน", "Meet the neighboring vendors", "认识附近的摊主"],
        [
          "ระหว่างยกลัง {cast_aunt}พาคุณไปทักร้านขายผักกับคนส่งของ พอเสร็จงาน ทุกคนเรียกชื่อคุณถูกแล้ว",
          "Between crates, {cast_aunt} introduces you to the produce sellers and delivery riders. By the time you're done, they know your name.",
          "搬箱子的间隙，{cast_aunt}把你介绍给了菜摊摊主和送货员。忙完时，大家已经叫得出你的名字。",
        ],
        { energy: -8, reputation: 2 },
      ),
      choice(
        ["ขอนั่งกินข้าวกับป้า", "Sit down for breakfast", "留下来吃早饭"],
        ["พักหลังขนของและฟังเรื่องคนในซอย", "Rest and catch up on the neighborhood", "歇歇脚，听听街坊的近况"],
        [
          "{cast_aunt}แบ่งไข่ต้มให้หนึ่งฟอง คุณกินข้าวมื้อแรกในบางรักโดยที่ยังมีคนนั่งเป็นเพื่อน",
          "{cast_aunt} gives you a boiled egg. You eat your first meal back in Bang Rak with someone to sit beside you.",
          "{cast_aunt}分给你一个水煮蛋。你在挽叻吃的第一顿饭，有人陪着。",
        ],
        { energy: 8, morale: 6 },
      ),
      choice(
        ["ขอเบอร์ร้านที่รับคนช่วย", "Ask who needs a hand", "打听哪儿缺人"],
        ["รับส่งของรอบเช้าและเก็บค่าจ้าง", "Take a morning delivery for pay", "接一趟早班送货，挣点工钱"],
        [
          "ร้านข้างตลาดให้คุณเดินส่งกล่องสองเที่ยว พอกลับถึงห้องก็มีเงินค่าอาหารมื้อแรกจากงานของตัวเอง",
          "A market shop pays you to carry boxes on two rounds. By the time you get home, you've earned enough for a meal.",
          "市场边的小店请你跑两趟送箱子。回到房间时，你已经靠自己赚到了一顿饭钱。",
        ],
        { cash: 140, energy: -9 },
      ),
    ],
  },
  {
    day: 5, id: "rainproof", npc: "designer", speaker: speakers.designer,
    title: ["ฝนใต้กันสาด", "Under the Awning", "雨中的遮阳棚"],
    body: [
      "ฝนลงเม็ดตอนร้านค้ากำลังเก็บแผง {cast_designer}ยื่นถุงพลาสติกให้คลุมกระเป๋า “ร้านข้าวต้มอยากเปลี่ยนเมนู คืนนี้มาช่วยเราจัดรูปกับราคาไหม”",
      "Rain falls as the stalls close. {cast_designer} gives you a bag to cover your things. “The congee shop wants a new menu. Want to help me lay out the photos and prices tonight?”",
      "摊主们正收摊，雨就下来了。{cast_designer}递给你一个塑料袋罩住背包。“粥铺想换菜单。今晚来帮我排一下照片和价目表？”",
    ],
    choices: [
      choice(
        ["ลองจัดหน้าเมนูกับ{cast_designer}", "Work on the menu with {cast_designer}", "和{cast_designer}一起排菜单"],
        ["อยู่ต่อเพื่อฝึกทำงานจริง", "Stay and practice on a real job", "留下来做一次实战练习"],
        [
          "เมนูเสร็จตอนฝนหยุด {cast_designer}ให้คุณเก็บไฟล์ใส่แฟ้มผลงาน และชี้ให้ดูว่าราคาอ่านง่ายขึ้นตรงไหน",
          "You finish just as the rain stops. {cast_designer} lets you keep the file for your portfolio and shows you why the prices read better now.",
          "菜单刚做好，雨就停了。{cast_designer}让你把文件留进作品集，还指给你看价目排得更清楚的地方。",
        ],
        { energy: -12, skill: 1 },
      ),
      choice(
        ["รับค่าจ้างขนของหลบฝน", "Move stock out of the rain", "帮摊主搬货避雨"],
        ["เก็บเงินทันทีจากงานหน้าร้าน", "Do a quick paid job for a vendor", "当场结钱的一份短工"],
        [
          "เจ้าของร้านจ่ายค่าจ้างหลังคุณขนกระสอบเข้าที่แห้ง ถึงห้องแล้วรองเท้ายังชื้นอยู่",
          "The shop owner pays you for carrying sacks inside. Your shoes are still damp when you get home.",
          "你把麻袋搬进干燥处，店主当场付了工钱。回到房间，鞋子还潮着。",
        ],
        { cash: 220, energy: -15 },
      ),
      choice(
        ["กลับห้องไปตากเสื้อ", "Go home and dry off", "回屋晾衣服"],
        ["พักให้พร้อมสำหรับวันพรุ่งนี้", "Get some rest for tomorrow", "歇一歇，为明天养精神"],
        [
          "คุณตากเสื้อข้างหน้าต่างและฟังเสียงฝนจากห้องตัวเอง คราวนี้เข้านอนก่อนเสียงรถเที่ยวสุดท้าย",
          "You hang your shirt by the window and listen to the rain from your room. For once, you're in bed before the last bus goes by.",
          "你把衣服晾在窗边，在屋里听雨。这一次，末班车还没开过，你就躺下了。",
        ],
        { energy: 12, morale: 3 },
      ),
    ],
  },
  {
    day: 12, id: "neighbor_order", npc: "aunt", speaker: speakers.aunt,
    title: ["ครัวหลังร้านขอแรง", "A Favor from the Kitchen", "后厨来求助"],
    body: [
      "ร้านอรุณกำลังแพ็กข้าวกล่องให้กองถ่าย {cast_aunt}โทรมาเพราะยังไม่มีคนส่งรอบเที่ยง “ป้ามีงบจ้าง ถ้ายุ่งอยู่ช่วยหาเบอร์คนส่งให้ก็ได้”",
      "Arun's is packing meals for a film crew. {cast_aunt} calls because she's short a lunchtime rider. “I can pay. If you're busy, a rider's number would do.”",
      "阿伦小店在给剧组打包盒饭。中午的单还没人送，{cast_aunt}打电话来：“我能付工钱。你要是忙，帮我找个送货员的号码也行。”",
    ],
    choices: [
      choice(
        ["รับส่งข้าวกล่องเอง", "Deliver the meals yourself", "自己去送盒饭"],
        ["รับค่าจ้างเต็มและช่วยให้ทันเที่ยง", "Get the full fee and make the lunch deadline", "赶上午饭时间，拿全额工钱"],
        [
          "ข้าวกล่องถึงกองถ่ายก่อนพัก {cast_aunt}เขียนเบอร์คุณไว้หลังสมุดออร์เดอร์ เผื่อมีงานรอบหน้า",
          "The meals reach the crew before their break. {cast_aunt} writes your number in her order book for next time.",
          "盒饭在剧组休息前送到了。{cast_aunt}把你的号码记在订单本里，留着下次用。",
        ],
        { cash: 280, energy: -16, reputation: 1 },
      ),
      choice(
        ["ประสานคนส่งให้ป้า", "Find an available rider", "帮忙联系送货员"],
        ["แบ่งงานให้คนที่ว่างและรักษาแรงตัวเอง", "Pass the job to a rider and save your energy", "把活儿分给有空的人，自己留点体力"],
        [
          "คนส่งแถวตลาดรับงานทัน {cast_aunt}เลี้ยงข้าวและเก็บเบอร์คนส่งไว้ใช้คราวหน้าด้วย",
          "A market rider takes the job in time. {cast_aunt} treats you to lunch and keeps the rider's number handy.",
          "市场附近的送货员及时接了单。{cast_aunt}请你吃饭，又把那人的号码存了下来。",
        ],
        { energy: -4, morale: 4, reputation: 2 },
      ),
      choice(
        ["ขอใช้ช่วงเที่ยงพัก", "Keep lunch free", "把午休留给自己"],
        ["เก็บแรงและแจ้งป้าตั้งแต่ต้น", "Let {cast_aunt} know early and take a break", "早点跟{cast_aunt}说明，留点时间歇息"],
        [
          "{cast_aunt}โทรหาคนช่วยอีกคน ส่วนคุณได้กินมื้อเที่ยงช้า ๆ ที่ห้องก่อนเริ่มงานของตัวเอง",
          "{cast_aunt} calls another helper. You get to take your time over lunch before starting your own work.",
          "{cast_aunt}又打给了另一个帮手。你在房里慢慢吃完午饭，再开始自己的活儿。",
        ],
        { energy: 10, morale: 4 },
      ),
    ],
  },
  {
    day: 19, id: "night_market", npc: "coordinator", speaker: speakers.coordinator,
    title: ["พื้นที่หนึ่งโต๊ะ", "Room for One Table", "一张空桌"],
    body: [
      "{cast_coordinator}ติดผังตลาดเย็นไว้ที่ประตู มีโต๊ะว่างข้างทางเดิน เอาตัวอย่างงานมาวางก็ได้ หรือช่วยจัดพื้นที่แล้วรับค่าจ้างตอนเก็บแผง",
      "{cast_coordinator} posts the evening market layout by the door. One table by the aisle is free. You can put out samples or get paid to help with the setup.",
      "{cast_coordinator}把夜市摊位图贴在门边。过道旁还有张空桌，你可以带样品来摆，也可以帮忙布置，收摊时领工钱。",
    ],
    choices: [
      choice(
        ["จ่ายค่าวัสดุทำโต๊ะตัวอย่าง", "Pay for a sample display", "花钱布置样品摊"],
        ["ให้คนเดินตลาดลองจับงานของคุณ", "Let shoppers get a look at your work", "让逛夜市的人看看你的作品"],
        [
          "คนแวะคุยกับคุณมากกว่าที่คิด {cast_coordinator}ถ่ายชื่อกับผลงานของคุณไว้ลงเพจตลาด",
          "More people stop to talk than you expected. {cast_coordinator} snaps a photo of your sign and samples for the market's page.",
          "停下来和你聊天的人比想象中多。{cast_coordinator}把招牌和样品拍了下来，准备发到夜市主页。",
        ],
        { cash: -220, energy: -10, reputation: 3, morale: 4 },
      ),
      choice(
        ["ช่วย{cast_coordinator}จัดพื้นที่", "Help {cast_coordinator} set up", "帮{cast_coordinator}布置场地"],
        ["รับค่าจัดโต๊ะและพบคนขาย", "Earn a setup fee and meet vendors", "挣一笔布置费，也认识几个摊主"],
        [
          "คุณช่วยเฝ้าทางเข้าแล้วเก็บโต๊ะกับ{cast_coordinator} ก่อนกลับเขาฝากเบอร์ไว้เผื่อคุณอยากขายของรอบหน้า",
          "You watch the entrance and help pack away tables. {cast_coordinator} leaves you a number in case you want to sell at the next market.",
          "你帮忙照看入口，收摊时又一起搬桌子。临走前{cast_coordinator}留了号码，说下次想来摆摊可以找他。",
        ],
        { cash: 240, energy: -13, reputation: 1 },
      ),
      choice(
        ["นั่งฟังคนขายเล่า", "Listen to the vendors", "坐下来听摊主聊聊"],
        ["เก็บคำถามของลูกค้ามาคิดต่อ", "Take notes on what customers ask for", "记下顾客常问的问题"],
        [
          "คุณจดคำถามที่ได้ยินจนเต็มสมุดหนึ่งหน้า {cast_designer}ช่วยเลือกว่าจะลองตอบข้อไหนในงานถัดไป",
          "You fill a page with questions you hear at the stalls. {cast_designer} helps you pick one to tackle in your next project.",
          "你记下了满满一页在摊前听到的问题。{cast_designer}和你一起挑了一个，准备下次做东西时试着解决。",
        ],
        { skill: 1 },
      ),
    ],
  },
  {
    day: 26, id: "month_two", npc: "aunt", speaker: speakers.aunt,
    title: ["ข้าวต้มก่อนเปิดร้าน", "Congee Before Opening", "开店前的一碗粥"],
    body: [
      "{cast_aunt}ชวนกินข้าวต้มก่อนร้านเปิด “วันแรกที่เอากุญแจไปยังเกร็งอยู่เลย อีกไม่กี่วันก็อยู่ครบเดือนแล้ว” เธอเลื่อนสมุดจดมาให้ แล้วถามว่าคุณอยากทำอะไรก่อนสิ้นเดือน",
      "{cast_aunt} invites you for congee before opening. “You barely said a word when you picked up the key. It's been nearly a month.” She slides over a notebook and asks what you want to do before the month ends.",
      "开店前，{cast_aunt}招呼你来喝粥。“第一天来拿钥匙时，你紧张得都不怎么说话。转眼快一个月了。”她把本子推过来，问你月底前最想先做什么。",
    ],
    choices: [
      choice(
        ["รับส่งของรอบสุดท้าย", "Take one more delivery", "再跑一趟送货"],
        ["เติมเงินก่อนค่าเช่ารอบถัดไป", "Put aside more money for rent", "再攒一点下次的房租"],
        [
          "คุณส่งของเสร็จก่อนร้านเปิดอีกวัน พอกลับมาก็ขีดรายรับก้อนเล็ก ๆ ลงในสมุดด้วยมือตัวเอง",
          "You finish a delivery before the shop opens. Back at home, you write the small payment into your notebook.",
          "你赶在开店前又送完一单。回到房间，你亲手把这笔不多的收入记进了本子。",
        ],
        { cash: 330, energy: -16 },
      ),
      choice(
        ["ติดประกาศงานที่อยากรับ", "Post a notice for your work", "贴一张接活告示"],
        ["ให้คนในย่านรู้ว่าจะติดต่อคุณเรื่องอะไร", "Let the neighborhood know what you can do", "告诉街坊，有什么活儿可以来找你"],
        [
          "เพิ่งติดประกาศก็มีคนมาถามว่าคิดราคาอย่างไร คราวนี้คุณตอบได้โดยไม่ต้องเปิดสมุด",
          "Someone asks your rate as soon as the notice goes up. This time you can answer without opening your notebook.",
          "告示刚贴出去就有人来问价。这一次，你不用翻本子也能答上来。",
        ],
        { energy: -8, reputation: 2, skill: 1 },
      ),
      choice(
        ["กินข้าวต้มให้หมดก่อน", "Finish breakfast first", "先把粥喝完"],
        ["ให้ตัวเองมีเช้าที่ว่างสักครั้ง", "Give yourself a slow morning", "留一个不赶时间的早晨给自己"],
        [
          "คุณนั่งคุยจนข้าวต้มหมดชาม แล้วค่อยเดินกลับขึ้นห้อง เดือนนี้ยังมีเวลาให้เลือกอีก",
          "You talk until the bowl is empty and head upstairs. There are still a few days left to make your choices.",
          "你聊到一碗粥喝完，才慢慢上楼。这个月还剩几天，来得及再做决定。",
        ],
        { energy: 12, morale: 7 },
      ),
    ],
  },
  {
    day: 1441, id: "midlife_25", npc: "designer", speaker: speakers.designer,
    title: ["โต๊ะเรียนหลังร้าน","The Desk After Closing","打烊后的书桌"],
    body: ["{cast_designer}เอาใบสมัครคอร์สเย็นมาให้ ร้านค้าในซอยอยากมีคนที่ทำบัญชีและคุยกับลูกค้าได้ในคนเดียว คุณอยากลงทุนกับอะไรในอีกห้าปีข้างหน้า?","{cast_designer} brings you an evening class form. Shops in the soi need people who can handle their books and talk to customers. What do you want to invest in for the next five years?","{cast_designer}带来夜课报名表。巷里的商铺需要既懂账目又能接待顾客的人。接下来的五年，你想投资在哪方面？"],
    choices: [
      choice(
        ["ลงเรียนคอร์สเย็น","Enroll in the class","报名上夜课"],
        ["จ่ายค่าเรียน ฿600 และสละแรงช่วงเย็น","Spend ฿600 and some evening energy","支付 ฿600，拿出一些晚间精力"],
        ["คุณกลับบ้านพร้อมสมุดแน่นไปด้วยสูตรกับคำถามที่อยากลองใช้พรุ่งนี้","You take home a notebook full of formulas and questions to try tomorrow.","你带回一本写满公式和待验证问题的手记。"],
        {"cash":-600,"energy":-12,"skill":2},
      ),
      choice(
        ["ขอไปช่วยร้านข้าง ๆ","Shadow a nearby shop","去隔壁店帮忙"],
        ["ใช้เวลาอยู่กับคนที่ทำงานจริง","Spend time learning from the people doing the work","跟真正做这行的人学一会儿"],
        ["เจ้าของร้านสอนวิธีคุยกับลูกค้าประจำ แล้วฝากให้คุณมาช่วยอีกครั้ง","The owner shows you how to talk to regulars and asks you to come back.","店主教你怎么招呼熟客，还邀请你下次再来。"],
        {"energy":-8,"skill":1,"reputation":2},
      ),
      choice(
        ["กลับไปทบทวนงบ","Review your budget first","先回去看看预算"],
        ["กันเวลาให้ตัวเองและเก็บเงินไว้","Save money and give yourself some time","先把钱留下，也给自己一点时间"],
        ["คุณเขียนคำถามไว้สามข้อ คราวนี้รู้แล้วว่าต้องการเรียนอะไร","You write down three questions. Now you know what you want to learn.","你写下三个问题，这次弄清楚了自己想学什么。"],
        {"morale":5},
      ),
    ],
  },
  {
    day: 3241, id: "midlife_30", npc: "coordinator", speaker: speakers.coordinator,
    title: ["ตลาดช่วงฝนแรก","The Market in the First Rains","第一场雨里的市场"],
    body: ["{cast_coordinator}ต้องย้ายโต๊ะให้คนเดินในวันฝนตก ลูกค้าประจำบางคนติดงานและมาไม่ได้ เขาอยากรู้ว่าคุณจะช่วยพาย่านนี้ผ่านเดือนที่ยอดขายเงียบได้อย่างไร","{cast_coordinator} has to move stalls so people can get through in the rain. Some regulars are stuck at work. He asks how you would help the soi through a quiet month.","下雨时{cast_coordinator}得挪开摊位，让人能走过去。有些熟客忙于工作来不了。他问你，怎样帮巷里的店熬过冷清的一个月。"],
    choices: [
      choice(
        ["รวบรวมรายการสินค้าที่คนสั่งได้","Compile an order list","整理可预订的商品清单"],
        ["ใช้แรงรวบรวมข้อมูลร้านและทางส่งของ","Spend energy collecting shop and delivery details","花些体力整理店铺和配送信息"],
        ["วันนี้มีคนสั่งของจากร้านที่เขาไม่เคยเดินถึงมาก่อน","Someone places an order with a stall they had never reached before.","有人向以前从没走到的摊位下了订单。"],
        {"energy":-12,"skill":1,"reputation":3},
      ),
      choice(
        ["ลงเงินช่วยทำจุดรอของ","Help pay for a pickup spot","出钱帮忙搭取货点"],
        ["ช่วยออก ฿450 ให้มีจุดรับสินค้าที่แห้ง","Pitch in ฿450 for a dry pickup spot","出 ฿450 搭个干燥的取货点"],
        ["คนที่เลิกงานดึกแวะรับของได้ในที่ไม่ต้องยืนตากฝน","People on late shifts can collect orders without standing in the rain.","下晚班的人可以不用淋雨就把东西取走。"],
        {"cash":-450,"reputation":4,"morale":3},
      ),
      choice(
        ["ฟังคนขายก่อนตัดสินใจ","Listen to the vendors first","先听听摊主怎么说"],
        ["คุยหน้าร้านโดยไม่ต้องลงทุน","Talk at the stalls without spending money","去摊前聊聊，先不花钱"],
        ["บางร้านขาดคนช่วยห่อมากกว่าขาดลูกค้า คุณจดเรื่องนี้ไว้","Several shops need hands to pack orders more than they need customers. You make a note.","几家店更缺人打包，而不是缺客人。你记了下来。"],
        {"morale":4,"reputation":1},
      ),
    ],
  },
  {
    day: 5041, id: "midlife_35", npc: "aunt", speaker: speakers.aunt,
    title: ["มื้อเย็นที่เกือบไม่ได้กิน","The Dinner You Nearly Missed","差点错过的晚饭"],
    body: ["คุณกลับถึงซอยช้ากว่าที่นัด {cast_aunt}ปิดหม้อข้าวต้มไว้ให้ “ช่วงนี้มีเรื่องอะไรที่อยู่ในตารางจนเราเอาออกไม่เป็นแล้วหรือเปล่า?”","You get back to the soi later than planned. {cast_aunt} kept the congee covered for you. “Is there something in your schedule you no longer know how to take out?”","你比约定的时间更晚回到巷子。{cast_aunt}给你留了盖着的粥。“最近的日程里，有什么事是你已经不知道该怎么放手了吗？”"],
    choices: [
      choice(
        ["ช่วยป้าล้างจานและกินข้าวด้วยกัน","Wash up and have dinner together","帮{cast_aunt}洗碗，再一起吃饭"],
        ["พักจากการวางแผนและอยู่ด้วยกันสักมื้อ","Put the schedule aside for one meal","先把日程放下，好好吃顿饭"],
        ["ฝนข้างนอกเบาลงก่อนคุณเปิดสมุดงานอีกครั้ง","The rain lets up before you open your work notebook again.","等你再次打开工作手记，窗外的雨已经小了。"],
        {"energy":9,"morale":10},
      ),
      choice(
        ["ชดเชยคนที่รับงานแทน","Pay the person who covered for you","补偿帮你顶班的人"],
        ["แบ่ง ฿500 ให้คนที่ช่วยวันยุ่ง","Give ฿500 to the person who helped on a busy day","拿出 ฿500 给忙碌时帮忙的人"],
        ["อีกฝ่ายส่งข้อความกลับมาว่าคราวหน้าบอกก่อน เขาจะได้วางแผนด้วย","They text back: tell me next time so I can plan too.","对方发消息说，下次提前讲，我也好安排。"],
        {"cash":-500,"reputation":3,"morale":6},
      ),
      choice(
        ["จดสิ่งที่จะส่งต่อให้คนอื่นทำ","Write down what another person can take on","写下可以交给别人做的事"],
        ["ทบทวนขั้นตอนงานที่ทำคนเดียวมานาน","Review the steps you have been doing alone","梳理长期独自完成的工作步骤"],
        ["คุณเขียนขั้นตอนแรกลงไป เป็นครั้งแรกที่ตารางพรุ่งนี้มีช่องว่างก่อนมื้อเย็น","You write the first step down. For once tomorrow has a space before dinner.","你写下第一步。明天吃饭前，日程终于有了空档。"],
        {"energy":-8,"skill":1,"morale":4},
      ),
    ],
  },
  {
    day: 8641, id: "midlife_45", npc: "designer", speaker: speakers.designer,
    title: ["คนที่มาขอสมุดของคุณ","The Person Asking for Your Notebook","来借你手记的人"],
    body: ["เด็กจบใหม่มาถาม{cast_designer}ว่าควรรับงานแรกยังไง {cast_designer}หันมาทางคุณ “ช่วยเล่าว่าวันแรกของคุณเป็นยังไงได้ไหม?”","A new graduate asks {cast_designer} how to take on a first job. {cast_designer} turns to you. “Could you tell them what your first day was like?”","一位毕业生问{cast_designer}该怎么接第一份活。{cast_designer}转向你：“能不能讲讲你的第一天？”"],
    choices: [
      choice(
        ["แชร์บทเรียนจากงานแรก","Share a lesson from your first job","分享第一份工作的教训"],
        ["สละแรงอธิบายสิ่งที่อยากรู้ตอนอายุ 21","Spend energy explaining what you wish you had known at 21","花点体力讲讲 21 岁时希望有人告诉你的事"],
        ["เขาจดคำถามเรื่องค่าใช้จ่ายเป็นข้อแรก คุณนึกถึงสมุดเล่มแรกของตัวเอง","They put a question about costs first. It reminds you of your own first notebook.","对方先记下关于成本的问题。你想起自己的第一本手记。"],
        {"energy":-10,"reputation":3,"morale":5},
      ),
      choice(
        ["ช่วยออกค่าอุปกรณ์เริ่มงาน","Help fund starter equipment","补贴起步所需的工具"],
        ["กันเงิน ฿850 ให้เขาซื้อของจำเป็น","Set aside ฿850 for essentials","留出 ฿850 购买必需品"],
        ["ทั้งสองคนตกลงว่าจะกลับมาคุยกันอีกครั้งหลังงานแรกเสร็จ","You agree to meet again after their first job is done.","你们约好，第一份工作做完再见面聊。"],
        {"cash":-850,"reputation":4,"morale":5},
      ),
      choice(
        ["ชวนกินข้าวก่อนคุยเรื่องงาน","Invite them for a meal before talking shop","聊工作前先请对方吃饭"],
        ["แบ่งเวลาให้เขาตั้งหลักในซอยใหม่","Give them time to settle into the new soi","给对方时间在新巷子先安顿下来"],
        ["คุณรับฟังเขาเล่าก่อน บางคำถามที่เคยคิดว่ามีคำตอบเดียวกลับมีทางอื่น","You listen first. Some questions you thought had one answer have other paths.","你先听对方说。一些你曾以为只有一个答案的问题，其实还有别的路。"],
        {"morale":7},
      ),
    ],
  },
];

export const endings = {
  shop: {
    title: ["ไฟดวงแรกหน้าร้าน", "A Light in Your Own Shop", "自家店门前的第一盏灯"],
    body: [
      "คุณส่งออร์เดอร์ไปหลายรอบและยังมีทุนเหลือเตรียมของ {cast_aunt}ตอกตะปูให้หนึ่งตัว พรุ่งนี้เช้าคุณจะลงมาแขวนป้ายที่เขียนชื่อกิจการของตัวเอง",
      "You've fulfilled several orders and still have enough to buy supplies for the next round. {cast_aunt} hammers in a nail. Tomorrow morning, you'll hang your own sign on it.",
      "你已经交付了好几轮订单，手头还有钱备下一批货。{cast_aunt}帮你钉好了一枚钉子。明早，你会下来挂上写着自己店名的招牌。",
    ],
  },
  freelance: {
    title: ["คนโทรมาขอคิว", "When Can We Book You?", "有人来约你的档期"],
    body: [
      "แฟ้มผลงานเดือนแรกมีงานจริงอยู่หลายชิ้น {cast_designer}ส่งเบอร์คุณให้ลูกค้าคนหนึ่ง พอเขาโทรมา คุณเปิดตารางงานก่อนตอบว่าว่างเมื่อไหร่",
      "Your first month's portfolio is full of paid work. {cast_designer} passes your number to a client. When they call, you have to check your calendar before saying when you're free.",
      "第一个月的作品集里已经有了好几件正式交付的活儿。{cast_designer}把你的号码给了一位客户。电话打来，你得先看看排期，才能告诉对方哪天有空。",
    ],
  },
  job: {
    title: ["ตารางกะที่มีชื่อคุณ", "Your Name on the Rota", "排班表上有了你的名字"],
    body: [
      "หัวหน้าฝากให้คุณพาพนักงานใหม่เดินดูร้าน เย็นวันนั้นคุณขึ้นห้องพร้อมแผนค่าใช้จ่ายของเดือนถัดไปที่เขียนเสร็จแล้ว",
      "Your manager asks you to show a new hire around. That evening, you head upstairs with next month's expenses already written out.",
      "主管请你带新同事熟悉店里的工作。那天晚上，你带着已经算好的下个月生活预算回到楼上。",
    ],
  },
  reserve: {
    title: ["มีเงินเผื่อไว้พรุ่งนี้", "Something Set Aside", "留给明天的一笔钱"],
    body: [
      "พอปิดบัญชีสิ้นเดือน คุณกันเงินค่าครองชีพไว้ได้อีกก้อน คุณเอาใบเสร็จออกจากหน้าต่างแล้ววางสมุดไว้ตรงที่แสงเช้าส่องถึง",
      "When you balance the books, there's enough left to put money aside for living expenses. You clear the receipts off the windowsill and set your notebook where the morning light reaches.",
      "月底算完账，你还能留出一笔生活费。你收走窗台上的收据，把本子放在清晨能照到阳光的地方。",
    ],
  },
  restart: {
    title: ["นัดคุยกันอีกเช้า", "Let's Talk Tomorrow", "明早再聊"],
    body: [
      "คุณวางสมุดลงข้างกุญแจตอนร้านใกล้ปิด ยังมีค่าใช้จ่ายที่ต้องจัดการและเรื่องงานที่ต้องคิดต่อ {cast_aunt}ชี้เก้าอี้ฝั่งหน้าต่าง “พรุ่งนี้ร้านเปิดหกโมง มาคุยกันก่อนก็ได้”",
      "You set your notebook beside the key as the shop closes. There are bills to sort out and work to think about. {cast_aunt} points to a chair by the window. “I open at six. Come talk it over.”",
      "打烊前，你把本子放在钥匙旁。账单还得处理，工作也要再想想。{cast_aunt}指了指窗边的椅子：“明早六点开门，过来聊聊吧。”",
    ],
  },
};

export function getEnding(run) {
  let id = "restart";
  if (run.businessLevel >= 1 && (run.businessOrders ?? run.orders) >= 5 && run.reserve >= 1800) id = "shop";
  else if (run.gigs >= 5 && run.skill >= 5) id = "freelance";
  else if (run.shifts >= 10 && run.reserve >= 1800) id = "job";
  else if (run.reserve >= 1800) id = "reserve";
  return { id, ...endings[id] };
}
