// The ID order follows the original Unity career/business sectors. Wages and
// costs use this game's daily economy; localized titles also name the locations.
const tr = (th, en, zh) => [th, en, zh];
export const SHIFT_COMMUTE = 30;

function career(id, place, titles, wages, fatigue, skill = 1, exposed = false) {
  return { id: 'job-' + id, place, titles, wages, cost: fatigue, skill, exposed };
}

export const careerCatalog = [
  career('logistics', tr('ศูนย์พัสดุ', 'parcel depot', '包裹配送站'), [
    tr('พนักงานคัดแยก', 'parcel sorter', '分拣员'),
    tr('หัวหน้ากะ', 'shift supervisor', '班组主管'),
    tr('ผู้จัดการศูนย์กระจายสินค้า', 'distribution manager', '配送中心经理'),
  ], [360, 470, 620], 25, 1, true),
  career('store', tr('ร้านสะดวกซื้อ', 'convenience store', '便利店'), [
    tr('พนักงานสาขา', 'store assistant', '店员'),
    tr('ผู้ช่วยผู้จัดการสาขา', 'assistant manager', '副店长'),
    tr('ผู้จัดการเขตพื้นที่', 'area manager', '区域经理'),
  ], [350, 430, 560], 22),
  career('kitchen', tr('ร้านอาหาร', 'restaurant', '餐馆'), [
    tr('พนักงานบริการ', 'server', '服务员'),
    tr('กัปตันร้าน', 'floor supervisor', '领班'),
    tr('ผู้จัดการสาขา', 'restaurant manager', '店长'),
  ], [380, 490, 590], 27),
  career('jewelry', tr('ร้านเครื่องประดับ', 'jewelry shop', '珠宝店'), [
    tr('พนักงานขายเครื่องประดับ', 'jewelry sales associate', '珠宝销售员'),
    tr('ผู้เชี่ยวชาญอัญมณี', 'gem specialist', '宝石鉴定专员'),
    tr('ผู้จัดการแบรนด์เครื่องประดับ', 'jewelry brand manager', '珠宝品牌经理'),
  ], [380, 515, 690], 18, 3),
  career('fashion', tr('ร้านแฟชั่น', 'fashion store', '时装店'), [
    tr('พนักงานจัดสินค้า', 'merchandiser', '陈列助理'),
    tr('นักออกแบบการจัดแสดง', 'visual merchandiser', '视觉陈列师'),
    tr('ผู้จัดการร้านเรือธง', 'flagship manager', '旗舰店经理'),
  ], [370, 500, 650], 22, 2),
  career('beauty', tr('เคาน์เตอร์เครื่องสำอาง', 'beauty counter', '美妆专柜'), [
    tr('ที่ปรึกษาความงาม', 'beauty advisor', '美妆顾问'),
    tr('ผู้จัดการเคาน์เตอร์', 'counter manager', '柜台经理'),
    tr('หัวหน้าฝ่ายขายภูมิภาค', 'regional sales lead', '区域销售主管'),
  ], [390, 530, 700], 19, 3),
  career('beverage', tr('โรงงานเครื่องดื่ม', 'beverage plant', '饮料厂'), [
    tr('ธุรการโรงงาน', 'plant administrator', '工厂行政专员'),
    tr('หัวหน้าฝ่ายปฏิบัติการ', 'operations lead', '运营主管'),
    tr('ผู้อำนวยการโรงงาน', 'plant director', '厂长'),
  ], [415, 570, 730], 23, 4),
  career('farm', tr('สวนผักในเมือง', 'urban farm', '城市农场'), [
    tr('ผู้ช่วยฟาร์มในเมือง', 'urban farm hand', '城市农场助理'),
    tr('หัวหน้าเรือนเพาะปลูก', 'greenhouse supervisor', '温室主管'),
    tr('ผู้จัดการเครือข่ายฟาร์ม', 'farm network manager', '农场网络经理'),
  ], [375, 505, 665], 26, 1, true),
  career('agency', tr('สตูดิโอโฆษณา', 'creative studio', '创意工作室'), [
    tr('ครีเอทีฟฝึกหัด', 'junior creative', '初级创意专员'),
    tr('อาร์ตไดเรกเตอร์', 'art director', '美术指导'),
    tr('ผู้อำนวยการฝ่ายสร้างสรรค์', 'creative director', '创意总监'),
  ], [440, 630, 825], 26, 5),
  career('holding', tr('บริษัทบริหารอสังหาฯ', 'property company', '地产公司'), [
    tr('ผู้จัดการฝึกหัด', 'management trainee', '管理培训生'),
    tr('หัวหน้าโครงการ', 'project lead', '项目主管'),
    tr('ประธานเจ้าหน้าที่บริหาร', 'chief executive', '首席执行官'),
  ], [470, 675, 900], 28, 6),
];

function business(id, titles, order, detail, cost, overhead, supply, pay, exposed = false) {
  return { id: 'business-' + id, title: titles[0], titles, order, detail, cost, overhead, supply, pay, exposed };
}

export const businessCatalog = [
  business('delivery', [
    tr('บริการส่งของในย่าน', 'local parcel service', '社区配送服务'),
    tr('จุดรับส่งพัสดุ', 'parcel franchise', '快递加盟点'),
    tr('ศูนย์กระจายพัสดุ', 'delivery hub', '配送中心'),
  ], tr('รับรอบส่งของ', 'Take a delivery round', '接一轮配送单'),
  tr('เริ่มจากเส้นทางสั้นและลูกค้าประจำในซอย', 'Start with a short route and regular clients in the lane.', '从熟悉的短路线和巷子里的固定客户做起。'), 1620, 80, 40, 230, true),
  business('grocery', [
    tr('แผงของชำ', 'grocery stall', '杂货摊'),
    tr('มินิมาร์ตชุมชน', 'neighborhood minimart', '社区便利店'),
    tr('ศูนย์กระจายของชำ', 'grocery distribution center', '杂货配送中心'),
  ], tr('จัดตะกร้าของชำ', 'Pack a grocery batch', '打包一批杂货'),
  tr('คุมสต็อกของใช้ประจำวัน ขายให้ลูกค้าแถวตลาด', 'Manage everyday stock for market customers.', '管理日用品库存，服务市场附近的顾客。'), 1900, 95, 75, 300),
  business('food', [
    tr('ร้านข้าวกล่อง', 'lunch-box shop', '便当店'),
    tr('ครัวกลาง', 'shared kitchen', '中央厨房'),
    tr('เครือร้านอาหาร', 'restaurant chain', '连锁餐饮店'),
  ], tr('ส่งข้าวกล่องรอบตลาด', 'Deliver lunch boxes', '配送便当'),
  tr('เริ่มจากเมนูเดียว ขายเป็นรอบให้คนทำงานแถวตลาด', 'Start with one dish and sell lunch to market workers.', '从一道菜做起，给市场附近的上班族供应午餐。'), 1800, 120, 60, 280),
  business('jewelry', [
    tr('โต๊ะซ่อมเครื่องประดับ', 'jewelry workbench', '珠宝维修工作台'),
    tr('ร้านเครื่องประดับ', 'jewelry boutique', '珠宝精品店'),
    tr('โชว์รูมส่งออก', 'export showroom', '珠宝出口展厅'),
  ], tr('ซ่อมและปรับขนาด', 'Repair and resize jewelry', '维修和改尺寸'),
  tr('รับงานวัดขนาด ขัด และซ่อมเครื่องประดับ', 'Take sizing, polishing, and jewelry repair commissions.', '承接测量、抛光与珠宝维修。'), 2170, 85, 90, 345),
  business('fashion', [
    tr('ไลฟ์เสื้อผ้าจากที่บ้าน', 'home fashion livestream', '居家服装直播间'),
    tr('สตูดิโอตัดเย็บ', 'fashion atelier', '服装工作坊'),
    tr('ร้านแฟชั่นเรือธง', 'fashion flagship', '服装旗舰店'),
  ], tr('แพ็กออร์เดอร์เสื้อผ้า', 'Pack clothing orders', '打包服装订单'),
  tr('ถ่ายภาพ ลองขนาด และส่งเสื้อผ้าตามออร์เดอร์', 'Shoot samples, check sizing, and ship clothing orders.', '拍样衣、核对尺寸并发货。'), 2200, 120, 100, 365),
  business('beauty', [
    tr('เวิร์กช็อปสบู่', 'soap workshop', '手工皂工作坊'),
    tr('แล็บสกินแคร์', 'skincare lab', '护肤研发室'),
    tr('ตัวแทนจำหน่ายเครื่องสำอาง', 'cosmetics distributor', '化妆品经销中心'),
  ], tr('แพ็กสินค้าเพื่อจำหน่าย', 'Pack a skincare batch', '包装一批护肤品'),
  tr('วางฉลาก ติดเลขล็อต และแพ็กสินค้าหน้าร้าน', 'Label, track, and pack finished products for shops.', '贴标签、记录批次，再打包交给店铺。'), 2370, 125, 105, 385),
  business('coffee', [
    tr('รถเข็นกาแฟ', 'coffee cart', '咖啡推车'),
    tr('คาเฟ่และโรงคั่ว', 'café and roastery', '咖啡店与烘焙坊'),
    tr('แบรนด์เครื่องดื่มบรรจุขวด', 'bottled drinks brand', '瓶装饮品品牌'),
  ], tr('เปิดรอบขายกาแฟ', 'Serve a round of drinks', '供应一轮饮品'),
  tr('เริ่มชงกาแฟให้คนในซอย แล้วพัฒนาสูตรพร้อมขยายร้าน', 'Serve the lane first, then grow your shop and menu.', '先给巷子里的顾客做咖啡，再逐步扩充店面和菜单。'), 2120, 125, 90, 350, true),
  business('farm', [
    tr('แปลงผักในเมือง', 'urban produce plot', '城市菜圃'),
    tr('เรือนปลูกของสหกรณ์', 'co-op greenhouse', '合作社温室'),
    tr('เครือข่ายฟาร์มในเมือง', 'urban farm network', '城市农业网络'),
  ], tr('เก็บผักใส่ตะกร้า', 'Harvest a produce basket', '采收一篮蔬菜'),
  tr('ปลูกผักใกล้ตลาดแล้วเก็บส่งเมื่อมียอดสั่ง', 'Grow greens near the market and harvest against orders.', '在市场附近种菜，按订单采收。'), 2050, 90, 50, 305, true),
  business('agency', [
    tr('โต๊ะรับงานออกแบบ', 'freelance design desk', '自由设计工位'),
    tr('สตูดิโอออกแบบ', 'boutique design studio', '精品设计工作室'),
    tr('ที่ปรึกษาด้านการออกแบบ', 'design consultancy', '设计咨询公司'),
  ], tr('ส่งงานออกแบบให้ลูกค้า', 'Deliver a design project', '交付一项设计'),
  tr('รับบรีฟ ทำแบบร่าง และส่งงานให้ร้านในชุมชน', 'Take briefs, draft designs, and deliver to local shops.', '接收需求、做设计草稿并交付给社区商店。'), 2250, 88, 70, 360),
  business('property', [
    tr('โต๊ะนายหน้าในย่าน', 'neighborhood broker desk', '社区房产中介工位'),
    tr('สำนักงานบริการอสังหาฯ', 'property services office', '地产服务办公室'),
    tr('กลุ่มลงทุนอสังหาฯ', 'property investment group', '地产投资集团'),
  ], tr('พาลูกค้าดูห้อง', 'Show a property', '带客户看房'),
  tr('นัดดูห้อง ตรวจเอกสาร และติดตามหลังการชม', 'Arrange viewings, handle paperwork, and follow up.', '预约看房、整理文件并跟进客户。'), 2500, 120, 110, 415, true),
];

export const difficulties = [
  { id: 'relaxed', title: tr('สบาย ๆ', 'Relaxed', '轻松'), description: tr('ค่าอาหารและค่าดำเนินกิจการลดประมาณ 20% ฟื้นพลังเพิ่ม 6', 'Food and business overhead about 20% lower. Recover 6 more energy.', '餐费和经营开支约少 20%，多恢复 6 点体力。'), bills: .8, recovery: 6 },
  { id: 'standard', title: tr('มาตรฐาน', 'Standard', '标准'), description: tr('ค่าอาหาร ค่าเดินกิจการ และการพักฟื้นตามปกติ', 'Standard food, business overhead and recovery.', '标准餐费、经营开支和恢复速度。'), bills: 1, recovery: 0 },
  { id: 'challenge', title: tr('ท้าทาย', 'Challenge', '挑战'), description: tr('ค่าอาหารและค่าดำเนินกิจการเพิ่มประมาณ 25% ฟื้นพลังลด 5', 'Food and business overhead about 25% higher. Recover 5 less energy.', '餐费和经营开支约多 25%，少恢复 5 点体力。'), bills: 1.25, recovery: -5 },
];
