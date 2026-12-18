export const PROLOGUES = {
  local: {
    title: ['กลับซอยเดิมพร้อมกุญแจดอกใหม่','An old street, a new key','老巷子，新钥匙'],
    body: [
      'กลิ่นข้าวเหนียวหน้าตลาดพาคุณกลับไปถึงหน้าร้อนที่เคยช่วยยกของที่นี่ได้ทันที แม่ค้าคนหนึ่งยังเรียกชื่อคุณถูก คุณกลับมาบางรักเพื่อดูว่าคนที่เคยช่วยเขาปิดแผง จะหาเลี้ยงตัวเองในซอยนี้ได้ไหม\n\nห้อง 304 ยังมืดอยู่ {cast_aunt}รออยู่ข้างล่างพร้อมกุญแจและข้าวเช้า',
      'The smell of sticky rice takes you back to the summers you spent carrying crates here. One vendor still remembers your name. You have come back to see if the kid who helped close the stalls can earn a living on this street.\n\nRoom 304 is still dark. {cast_aunt} is downstairs with a key and breakfast.',
      '市场门口的糯米香让你想起那些帮忙搬货的暑假。有位摊主还记得你的名字。你回到挽叻，想看看当年帮忙收摊的孩子，如今能不能在这条巷子里养活自己。\n\n304号房还没开灯。{cast_aunt}带着钥匙和早饭在楼下等你。'
    ],
  },
  freelancer: {
    title: ['งานชิ้นแรกที่มีชื่อคุณ','The first job with your name on it','署上你名字的第一份委托'],
    body: [
      'ข้าวของในกระเป๋ามีไม่มาก ที่หนักที่สุดคือคอมเก่ากับแฟ้มงานที่คุณทำให้คนอื่นมาหลายปี คราวนี้อยากให้ลูกค้าสักคนจำชื่อคุณได้จากงานของคุณเอง\n\nคุณปิดคอมก่อนแบตหมด แล้วลงไปรับกุญแจห้อง 304 จาก{cast_aunt}',
      'You travelled light. The heaviest things are an old laptop and the portfolio you spent years building for other people. This time you want a client to remember your name for work that is yours.\n\nYou shut the laptop before the battery dies and head downstairs to collect the key to Room 304.',
      '你带的东西不多，最重的是旧电脑，还有这些年替别人做项目攒下的作品集。这一次，你想让客户因为你自己的作品记住你的名字。\n\n你赶在电脑没电前合上盖子，下楼找{cast_aunt}拿304号房的钥匙。'
    ],
  },
  borrower: {
    title: ['สมุดบัญชีเล่มแรก','Your first ledger','第一本账本'],
    body: [
      'ข้อความจากพี่สาวมาถึงก่อนรถขนของเลี้ยวเข้าซอย “ค่อย ๆ ตั้งตัว อย่าลืมหาอะไรกิน” คุณเปิดสมุดบัญชีที่เธอให้เป็นของขวัญวันเรียนจบ แล้วจดเงิน ฿10,000 ที่พ่อแม่ฝากมา\n\nบรรทัดถัดไปเขียนว่าค่าเช่าห้องพัดลมเดือนละ ฿2,500 เช้านี้ต้องลงไปพบ{cast_aunt}ที่ร้านอรุณก่อน',
      'Your sister texts before the moving truck turns into the soi. “Take it one day at a time. Remember to eat.” In your graduation-gift ledger you write down the ฿10,000 from your parents.\n\nThe next line is ฿2,500 a month for the fan room. This morning, {cast_aunt} is waiting at Arun’s.',
      '搬家车拐进小巷前，姐姐发来消息：“慢慢安顿，记得吃饭。”你翻开她送的毕业礼物账本，记下父母给的 ฿10,000。\n\n下一行是风扇房月租 ฿2,500。今天早上，{cast_aunt}在阿伦小店等你。',
    ],
  },
};

export const LEGACY_NOTES = {
  shop: [
    'ในลิ้นชักมีสมุดบัญชีของ {name} เปิดค้างไว้ที่หน้าซึ่งเขียนว่า “แยกทุนร้านก่อนค่อยคิดกำไร”',
    'The drawer holds {name}’s old ledger. A page is marked “Set aside shop capital before you count profit.”',
    '抽屉里放着{name}留下的账本，翻开的那一页写着：“先留足店里的周转金，再算利润。”'
  ],
  freelance: [
    'คุณเจอแฟ้มของ {name} ใต้โต๊ะ มีบรีฟงานตัวอย่างหนึ่งใบและคำถามที่ควรถามก่อนรับงาน',
    'Under the desk is {name}’s old folder, with one sample brief and the questions to ask before taking a job.',
    '桌下是{name}留下的文件夹，里面有一张委托示例，以及接活前该问的问题。'
  ],
  job: [
    '{cast_aunt}ส่งกระดาษที่ {name} เขียนฝากไว้ให้คุณ เป็นชื่อคนที่รับฟังได้และร้านที่ยอมสอนงานให้คนใหม่',
    '{cast_aunt} hands you a note from {name}, with the names of people who listen and shops that teach beginners.',
    '{cast_aunt}把{name}留下的便条递给你，上面记着愿意倾听的人，以及肯教新手做事的店铺。'
  ],
  reserve: [
    'ซองจาก {name} มีเงินสำรองก้อนเล็กและกระดาษอีกใบ “กันเงินกินข้าวกับค่าเช่าไว้ก่อน”',
    'An envelope from {name} holds a small reserve and a slip of paper. “Keep food and rent money aside first.”',
    '来自{name}的信封里有一小笔备用金和一张纸条：“先把吃饭和房租的钱留出来。”'
  ],
  restart: [
    'บนขอบหน้าต่างมีข้อความของ {name} จดไว้บรรทัดเดียว “ถ้าเหนื่อย ให้กินข้าวก่อนค่อยตัดสินใจ”',
    'On the windowsill is a line left by {name}. “When you’re tired, eat before you decide.”',
    '窗台上留着{name}写的一行字：“累的时候，先吃饭，再做决定。”'
  ],
};
