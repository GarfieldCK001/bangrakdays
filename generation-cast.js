const residents = [
  {
    aunt: { name: ['ป้าสาย', 'Auntie Sai', '赛姨'] },
    designer: { name: ['นิด', 'Nid', '妮德'] },
    coordinator: { name: ['พี่เก่ง', 'Keng', '阿庚'] },
    partner: { name: ['มีนา', 'Mina', '米娜'] },
  },
  {
    aunt: { name: ['ป้าบัว', 'Auntie Bua', '莲姨'], uniform: { hair:'bob', hairColor:'#45333c', shirt:'#5b9181', trim:'#cce8a8', cloth:'#39665d' } },
    designer: { name: ['ลิน', 'Lin', '小琳'], uniform: { hair:'bob', hairColor:'#333146', shirt:'#6897b0', trim:'#c1e9e5', cloth:'#4c6f8d', glasses:false } },
    coordinator: { name: ['พี่นนท์', 'Non', '阿农'], uniform: { hair:'sweep', hairColor:'#48312d', shirt:'#bc865b', trim:'#f9d58b', cloth:'#7d524c', glasses:false } },
    partner: { name: ['ธารา', 'Tara', '塔拉'] },
  },
  {
    aunt: { name: ['ป้ามะลิ', 'Auntie Mali', '茉莉姨'], uniform: { hair:'bun', hairColor:'#423847', shirt:'#8580a7', trim:'#e9c2e7', cloth:'#655788' } },
    designer: { name: ['เมษา', 'Maysa', '美莎'], uniform: { hair:'sweep', hairColor:'#674342', shirt:'#de9469', trim:'#ffdea8', cloth:'#995e60', glasses:false } },
    coordinator: { name: ['พี่ชาญ', 'Chan', '阿昌'], uniform: { hair:'hat', hairColor:'#374759', shirt:'#76a677', trim:'#d0e6bb', cloth:'#527a75', glasses:true } },
    partner: { name: ['วาดดาว', 'Waddao', '星画'] },
  },
  {
    aunt: { name: ['ป้าอ้อย', 'Auntie Oi', '阿荔姨'], uniform: { hair:'crop', hairColor:'#664541', shirt:'#d0968a', trim:'#ffe4bd', cloth:'#766084', glasses:true } },
    designer: { name: ['ขิม', 'Khim', '金姆'], uniform: { hair:'fringe', hairColor:'#464b64', shirt:'#83a76b', trim:'#dce3aa', cloth:'#45667b', glasses:false } },
    coordinator: { name: ['พี่ภพ', 'Phop', '阿珀'], uniform: { hair:'crop', hairColor:'#473749', shirt:'#a06d88', trim:'#efc5ba', cloth:'#67495d', glasses:false } },
    partner: { name: ['พิมพ์', 'Pim', '皮姆'] },
  },
];

export function districtResident(generation, role) {
  const index = generation >= 2 ? 1 + (generation - 2) % (residents.length - 1) : 0;
  const cast = residents[index];
  return Object.hasOwn(cast, role) ? cast[role] : undefined;
}

export function castLines(generation, lines) {
  return lines.map((line, locale) => line.replace(/\{cast_(aunt|designer|coordinator|partner)\}/g,
    (_, role) => districtResident(generation, role).name[locale]));
}
