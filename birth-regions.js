// Province-level names follow the Ministry of Commerce and UN/LOCODE lists.
// Chinese names use the Embassy of China in Thailand's vocabulary and common short forms.
// https://mpdc.moc.go.th/en/province
// https://unlocode.unece.org/directory/subdivisions/?country=TH
// https://th.china-embassy.gov.cn/zlglqt/
const provinceNames = [
  ['bangkok', 'กรุงเทพมหานคร', 'Bangkok', '曼谷'],
  ['krabi', 'กระบี่', 'Krabi', '甲米府'],
  ['kanchanaburi', 'กาญจนบุรี', 'Kanchanaburi', '北碧府'],
  ['kalasin', 'กาฬสินธุ์', 'Kalasin', '加拉信府'],
  ['kamphaeng-phet', 'กำแพงเพชร', 'Kamphaeng Phet', '甘烹碧府'],
  ['khon-kaen', 'ขอนแก่น', 'Khon Kaen', '孔敬府'],
  ['chanthaburi', 'จันทบุรี', 'Chanthaburi', '尖竹汶府'],
  ['chachoengsao', 'ฉะเชิงเทรา', 'Chachoengsao', '差春骚府'],
  ['chon-buri', 'ชลบุรี', 'Chon Buri', '春武里府'],
  ['chai-nat', 'ชัยนาท', 'Chai Nat', '猜纳府'],
  ['chaiyaphum', 'ชัยภูมิ', 'Chaiyaphum', '猜也奔府'],
  ['chumphon', 'ชุมพร', 'Chumphon', '春蓬府'],
  ['chiang-rai', 'เชียงราย', 'Chiang Rai', '清莱府'],
  ['chiang-mai', 'เชียงใหม่', 'Chiang Mai', '清迈府'],
  ['trang', 'ตรัง', 'Trang', '董里府'],
  ['trat', 'ตราด', 'Trat', '达叻府'],
  ['tak', 'ตาก', 'Tak', '达府'],
  ['nakhon-nayok', 'นครนายก', 'Nakhon Nayok', '那空那育府'],
  ['nakhon-pathom', 'นครปฐม', 'Nakhon Pathom', '佛统府'],
  ['nakhon-phanom', 'นครพนม', 'Nakhon Phanom', '那空帕侬府'],
  ['nakhon-ratchasima', 'นครราชสีมา', 'Nakhon Ratchasima', '呵叻府'],
  ['nakhon-si-thammarat', 'นครศรีธรรมราช', 'Nakhon Si Thammarat', '洛坤府'],
  ['nakhon-sawan', 'นครสวรรค์', 'Nakhon Sawan', '北揽坡府'],
  ['nonthaburi', 'นนทบุรี', 'Nonthaburi', '暖武里府'],
  ['narathiwat', 'นราธิวาส', 'Narathiwat', '陶公府'],
  ['nan', 'น่าน', 'Nan', '难府'],
  ['bueng-kan', 'บึงกาฬ', 'Bueng Kan', '汶干府'],
  ['buri-ram', 'บุรีรัมย์', 'Buri Ram', '武里南府'],
  ['pathum-thani', 'ปทุมธานี', 'Pathum Thani', '巴吞他尼府'],
  ['prachuap-khiri-khan', 'ประจวบคีรีขันธ์', 'Prachuap Khiri Khan', '巴蜀府'],
  ['prachin-buri', 'ปราจีนบุรี', 'Prachin Buri', '巴真府'],
  ['pattani', 'ปัตตานี', 'Pattani', '北大年府'],
  ['phra-nakhon-si-ayutthaya', 'พระนครศรีอยุธยา', 'Phra Nakhon Si Ayutthaya', '大城府'],
  ['phayao', 'พะเยา', 'Phayao', '帕夭府'],
  ['phang-nga', 'พังงา', 'Phang Nga', '攀牙府'],
  ['phatthalung', 'พัทลุง', 'Phatthalung', '博他伦府'],
  ['phichit', 'พิจิตร', 'Phichit', '披集府'],
  ['phitsanulok', 'พิษณุโลก', 'Phitsanulok', '彭世洛府'],
  ['phetchaburi', 'เพชรบุรี', 'Phetchaburi', '碧武里府'],
  ['phetchabun', 'เพชรบูรณ์', 'Phetchabun', '碧差汶府'],
  ['phrae', 'แพร่', 'Phrae', '帕府'],
  ['phuket', 'ภูเก็ต', 'Phuket', '普吉府'],
  ['maha-sarakham', 'มหาสารคาม', 'Maha Sarakham', '马哈沙拉堪府'],
  ['mukdahan', 'มุกดาหาร', 'Mukdahan', '穆达汉府'],
  ['mae-hong-son', 'แม่ฮ่องสอน', 'Mae Hong Son', '夜丰颂府'],
  ['yasothon', 'ยโสธร', 'Yasothon', '益梭通府'],
  ['yala', 'ยะลา', 'Yala', '也拉府'],
  ['roi-et', 'ร้อยเอ็ด', 'Roi Et', '黎逸府'],
  ['ranong', 'ระนอง', 'Ranong', '拉廊府'],
  ['rayong', 'ระยอง', 'Rayong', '罗勇府'],
  ['ratchaburi', 'ราชบุรี', 'Ratchaburi', '叻武里府'],
  ['lopburi', 'ลพบุรี', 'Lopburi', '华富里府'],
  ['lampang', 'ลำปาง', 'Lampang', '南邦府'],
  ['lamphun', 'ลำพูน', 'Lamphun', '南奔府'],
  ['loei', 'เลย', 'Loei', '黎府'],
  ['si-sa-ket', 'ศรีสะเกษ', 'Si Sa Ket', '四色菊府'],
  ['sakon-nakhon', 'สกลนคร', 'Sakon Nakhon', '沙功那空府'],
  ['songkhla', 'สงขลา', 'Songkhla', '宋卡府'],
  ['satun', 'สตูล', 'Satun', '沙敦府'],
  ['samut-prakan', 'สมุทรปราการ', 'Samut Prakan', '北榄府'],
  ['samut-songkhram', 'สมุทรสงคราม', 'Samut Songkhram', '夜功府'],
  ['samut-sakhon', 'สมุทรสาคร', 'Samut Sakhon', '龙仔厝府'],
  ['sa-kaeo', 'สระแก้ว', 'Sa Kaeo', '沙缴府'],
  ['saraburi', 'สระบุรี', 'Saraburi', '沙拉武里府'],
  ['sing-buri', 'สิงห์บุรี', 'Sing Buri', '信武里府'],
  ['sukhothai', 'สุโขทัย', 'Sukhothai', '素可泰府'],
  ['suphan-buri', 'สุพรรณบุรี', 'Suphan Buri', '素攀武里府'],
  ['surat-thani', 'สุราษฎร์ธานี', 'Surat Thani', '素叻他尼府'],
  ['surin', 'สุรินทร์', 'Surin', '素林府'],
  ['nong-khai', 'หนองคาย', 'Nong Khai', '廊开府'],
  ['nong-bua-lamphu', 'หนองบัวลำภู', 'Nong Bua Lamphu', '侬布兰普府'],
  ['ang-thong', 'อ่างทอง', 'Ang Thong', '红统府'],
  ['amnat-charoen', 'อำนาจเจริญ', 'Amnat Charoen', '安那乍能府'],
  ['udon-thani', 'อุดรธานี', 'Udon Thani', '乌隆府'],
  ['uttaradit', 'อุตรดิตถ์', 'Uttaradit', '程逸府'],
  ['uthai-thani', 'อุทัยธานี', 'Uthai Thani', '乌泰他尼府'],
  ['ubon-ratchathani', 'อุบลราชธานี', 'Ubon Ratchathani', '乌汶府'],
];

export const PROVINCES = Object.freeze(
  provinceNames.map(([id, ...name]) => Object.freeze({ id, name: Object.freeze(name) }))
);

export const FAMILY_ODDS = Object.freeze([
  { id: 'low', chance: 30, cash: 8_000, name: ['ยากจน', 'Low income', '低收入'] },
  { id: 'middle', chance: 55, cash: 10_000, name: ['ปานกลาง', 'Middle income', '中等收入'] },
  { id: 'high', chance: 15, cash: 13_500, name: ['ร่ำรวย', 'Wealthy', '富裕'] },
].map(({ name, ...family }) => Object.freeze({ ...family, name: Object.freeze(name) })));

const capitalEconomy = Object.freeze({ wageRate: 1, livingRate: 1, businessRate: 1, commuteRate: 1 });
const provinceEconomy = Object.freeze({ wageRate: .88, livingRate: .80, businessRate: .92, commuteRate: .78 });
const provinceById = new Map(PROVINCES.map(province => [province.id, province]));
const familyIds = new Set(FAMILY_ODDS.map(family => family.id));
const languageIndex = { th: 0, en: 1, zh: 2 };

function normalizeWorkRegion(provinceId, workRegion) {
  return workRegion === 'province' && provinceId !== 'bangkok' ? 'province' : 'bangkok';
}

export function provinceName(id, lang = 'th') {
  const name = provinceById.get(id)?.name;
  return name?.[languageIndex[lang] ?? 0] ?? '';
}

export function workRegionName(background, lang = 'th') {
  const workplace = economyFor(background) === provinceEconomy ? background.provinceId : 'bangkok';
  return provinceName(workplace, lang);
}

function drawFamily(random) {
  const roll = random() * 100;
  let threshold = 0;
  for (const entry of FAMILY_ODDS) {
    threshold += entry.chance;
    if (roll < threshold) return entry.id;
  }
  return FAMILY_ODDS.at(-1).id;
}

export function resolveBackground({ provinceId = 'random', workRegion = 'bangkok', familyId = 'random' } = {}, random = Math.random) {
  const birthplace = provinceById.get(provinceId)
    ?? PROVINCES[Math.floor(random() * PROVINCES.length)];
  return {
    provinceId: birthplace.id,
    familyId: familyIds.has(familyId) ? familyId : drawFamily(random),
    workRegion: normalizeWorkRegion(birthplace.id, workRegion),
  };
}

export function restoreBackground(raw) {
  if (!provinceById.has(raw?.provinceId)) return null;
  return {
    provinceId: raw.provinceId,
    familyId: familyIds.has(raw.familyId) ? raw.familyId : 'middle',
    workRegion: normalizeWorkRegion(raw.provinceId, raw.workRegion),
  };
}

export function economyFor(background) {
  return background?.workRegion === 'province' && provinceById.has(background.provinceId)
    && background.provinceId !== 'bangkok' ? provinceEconomy : capitalEconomy;
}
