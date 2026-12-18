function perk(id, stat, amount, title, description) {
  return { id, stat, amount, title, description };
}

const perks = {
  shop: perk('market-stock', 'cash', 200,
    ['ทุนจากหน้าร้าน', 'Stock Money', '店铺本钱'],
    ['เริ่มด้วยเงินสดเพิ่ม ฿200', 'Start with ฿200 more cash.', '开局额外获得 ฿200 现金。']),
  freelance: perk('portfolio-notes', 'skill', 1,
    ['บันทึกจากแฟ้มงาน', 'Portfolio Notes', '作品集笔记'],
    ['เริ่มด้วยทักษะเพิ่ม 1', 'Start with 1 more skill.', '开局额外获得 1 点技能。']),
  job: perk('local-reference', 'reputation', 1,
    ['คนแถวนี้รับรอง', 'A Local Reference', '街坊推荐'],
    ['เริ่มด้วยชื่อเสียงเพิ่ม 1', 'Start with 1 more reputation.', '开局额外获得 1 点声望。']),
  reserve: perk('saved-envelope', 'cash', 250,
    ['ซองเงินเก็บ', 'The Savings Envelope', '攒下的信封'],
    ['เริ่มด้วยเงินสดเพิ่ม ฿250', 'Start with ฿250 more cash.', '开局额外获得 ฿250 现金。']),
  restart: perk('morning-encouragement', 'morale', 10,
    ['กำลังใจยามเช้า', 'Morning Encouragement', '清晨的打气'],
    ['เริ่มด้วยความสุขเพิ่ม 10', 'Start with 10 more morale.', '开局额外获得 10 点心情。']),
};

export function legacyPerk(endingId) {
  return Object.hasOwn(perks, endingId) ? perks[endingId] : null;
}
