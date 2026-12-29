import {districtResident} from './generation-cast.js';
import {assetUrl} from './asset.js';
import {drawPerson} from './people.js';
import {staffLook,staffRoster} from './business-staff.js';
import {dailyActivity} from './daily-activities.js';

export const MAP_W = 416, MAP_H = 288;
const FLOOR = '#ae8567';
const OUTLINE = '#28333a';
const X0 = 210, Y0 = 82;
const npcStarts = [[3, 5], [9, 5], [11, 7], [6, 11], [1, 9]];
const kinds = ['aunt', 'designer', 'coordinator', 'customer', 'customer'];
const spots = {
  'work-shift':[3,3], 'job-store':[3,3], 'job-kitchen':[3,3],
  'gig-delivery':[11,8], 'gig-catering':[5,3], 'gig-barista':[3,3],
  learn:[9,3], rest:[1,7], community:[11,7], 'business-order':[7,4],
  'life-walk':[12,10], 'life-market':[10,8], 'life-workshop':[8,4],
  'business-food':[7,4], 'business-delivery':[8,5], 'business-upgrade':[8,5],
  'save-deposit':[10,6], 'save-withdraw':[10,6], 'fund-buy':[10,6], 'fund-sell':[10,6], repay:[10,6]
};
const stroll = [
  [[3,5],[5,4],[2,6],[4,7]], [[9,5],[8,6],[10,3],[8,3]],
  [[11,7],[10,9],[12,6],[12,8]], [[6,11],[2,10],[10,10],[13,10]],
  [[1,9],[4,10],[7,8],[5,8]]
];
const colors = ['#acd9f9', '#a4dcd2', '#e9cef1'];
const blocked = new Set(['11,2','12,2','13,2','11,3','12,3','13,3']);
const objects = [];

function xy(u,v,z=0) {return [X0 + (u-v)*11, Y0 + (u+v)*5.5-z];}
function rect(c,x,y,w,h,color) {
  c.fillStyle=color;
  c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
}
function poly(c, points, color) {
  c.fillStyle=color;
  c.beginPath();
  for(let i=0;i<points.length;i++) {
    const [x,y]=points[i];
    if(i===0)c.moveTo(Math.round(x),Math.round(y));
    else c.lineTo(Math.round(x),Math.round(y));
  }
  c.closePath();c.fill();
}
function ground(c,u,v,w,h,color,z=0){
  poly(c,[xy(u,v,z),xy(u+w,v,z),xy(u+w,v+h,z),xy(u,v+h,z)],color);
}
function block(c,u,v,w,d,h,top,left,right,z=0) {
  poly(c,[xy(u,v+d,z+h),xy(u+w,v+d,z+h),xy(u+w,v+d,z),xy(u,v+d,z)],left);
  poly(c,[xy(u+w,v,z+h),xy(u+w,v+d,z+h),xy(u+w,v+d,z),xy(u+w,v,z)],right);
  ground(c,u,v,w,d,top,z+h);
}
function stripe(c,u,v,w,d,h,color){
  ground(c,u,v,w,d,color,h);
}
function orderObject(u,v,draw,blocks = true) {
  objects.push({u,v,draw});
  if(blocks) blocked.add(u+','+v);
}
function tree(c,u,v,variant=0) {
  const [x,y]=xy(u+.5,v+.5);
  ground(c,u-.1,v-.1,1.2,1.2,'#547165');
  rect(c,x-2,y-24,4,24,'#624e41');
  rect(c,x,y-23,2,20,'#a5805b');
  const p=variant?['#395f59','#5d886b','#90af73']:['#355d49','#508465','#84ac6b'];
  for(let i=0;i<5;i++){
    let a=[[-12,-35,23,16],[-9,-43,16,16],[-14,-31,28,8],[-12,-38,13,9],[2,-36,12,10]][i];
    rect(c,x+a[0],y+a[1],a[2],a[3],p[i%3]);
  }
  rect(c,x-7,y-41,9,3,'#aac081');
  rect(c,x+4,y-32,7,2,'#b9c489');
  rect(c,x-9,y-30,4,2,'#91aa74');
}
function pot(c,u,v){
  const [x,y]=xy(u+.5,v+.55);
  rect(c,x-3,y-5,6,5,'#a85845');rect(c,x-4,y-7,8,2,'#d5885d');
  rect(c,x-1,y-13,2,7,'#3b6959');rect(c,x-4,y-13,4,3,'#638d60');rect(c,x+1,y-16,4,4,'#9caa6c');
}
function display(c,u,v,mode){
  const top = mode==='food'?'#edbc7a':'#a9c7a8';
  block(c,u+.08,v+.08,.86,.76,9,top,'#93664d','#665252');
  const [x,y]=xy(u+.5,v+.45,10);
  if(mode==='food'){
    for(let i=0;i<3;i++){
      rect(c,x-5+i*4,y-4+i%2,3,4,['#bd684a','#e0825e','#d69451'][i]);
      rect(c,x-5+i*4,y-4+i%2,2,1,'#f4ddac');
    }
  }else{
    rect(c,x-4,y-6,9,6,'#43535c');
    rect(c,x-3,y-5,7,4,'#a2cabb');rect(c,x-6,y+1,14,2,'#565964');
  }
}
function tallShelf(c,u,v,accent) {
  block(c,u+.06,v+.17,.92,.78,24,'#ca9a62','#9a654c','#695352');
  const [x,y]=xy(u+.55,v+.93);
  for(let i=0;i<3;i++){
    rect(c,x-5,y-20+i*6,9,4,'#594840');
    for(let j=0;j<3;j++)rect(c,x-5+j*3,y-20+i*6,2,3,[accent,'#e6c291','#9db5aa'][(i+j)%3]);
  }
}
function table(c,u,v) {
  for(const [a,b] of [[.15,.15],[.7,.15],[.15,.7],[.7,.7]])block(c,u+a,v+b,.17,.17,7,'#c39167','#8c604e','#75534a');
  block(c,u+.06,v+.08,.93,.82,3,'#edd1a0','#ab7958','#805846',8);
  const [x,y]=xy(u+.53,v+.45,12);
  rect(c,x-3,y-1,6,2,'#758c77');rect(c,x+1,y-3,3,2,'#ffecd0');
}
function chair(c,u,v){
  block(c,u+.26,v+.2,.56,.61,6,'#c98a62','#805b56','#725358');
  block(c,u+.26,v+.2,.12,.55,7,'#a85e52','#895450','#664a4b',6);
}
function kiosk(c,u,v){
  const [x,y]=xy(u+.59,v+.42);
  block(c,u+.08,v+.08,1.05,.92,11,'#f4c990','#97604d','#774c49');
  for(const d of [-9,8])rect(c,x+d,y-23,2,16,'#4b5457');
  poly(c,[[x-13,y-23],[x+1,y-29],[x+13,y-22],[x,y-15]],'#f0a573');
  poly(c,[[x-13,y-23],[x,y-15],[x,y-12],[x-13,y-20]],'#be5849');
  poly(c,[[x,y-15],[x+13,y-22],[x+13,y-19],[x,y-12]],'#dc7455');
  rect(c,x-3,y-22,4,2,'#f6d391');rect(c,x+4,y-24,4,2,'#f8d391');
}
function lamp(c,u,v){
  const [x,y]=xy(u+.5,v+.5);
  rect(c,x-1,y-29,2,29,'#384b53');
  rect(c,x-4,y-29,8,2,'#384b53');
  rect(c,x-3,y-27,6,3,'#ffdc8a');
  rect(c,x-3,y-3,6,3,'#59616a');
}

orderObject(1,2,c=>tallShelf(c,1,2,'#99b69c'));
orderObject(1,3,c=>tallShelf(c,1,3,'#d58e66'));
orderObject(2,2,c=>display(c,2,2,'food'));
orderObject(3,2,c=>display(c,3,2,'food'));
orderObject(4,2,c=>display(c,4,2,'food'));
orderObject(4,3,c=>kiosk(c,4,3));
orderObject(5,1,c=>pot(c,5,1));
orderObject(2,4,c=>table(c,2,4));
orderObject(2,5,c=>chair(c,2,5));
orderObject(1,6,c=>block(c,1.12,6.12,.72,.78,6,'#a4b99c','#636f62','#52665c'));
orderObject(5,6,c=>table(c,5,6));
orderObject(6,6,c=>chair(c,6,6));
orderObject(7,2,c=>tallShelf(c,7,2,'#89a6aa'));
orderObject(8,2,c=>display(c,8,2,'desk'));
orderObject(9,2,c=>display(c,9,2,'desk'));
orderObject(10,2,c=>tallShelf(c,10,2,'#ba7866'));
orderObject(9,4,c=>chair(c,9,4));
orderObject(10,4,c=>table(c,10,4));
orderObject(7,5,(c,s)=>{
  if(!s?.businessLevel){table(c,7,5);return;}
  if(s.businessId==='business-delivery'){
    block(c,7.09,5.08,1,.91,8,'#8dbbb0','#557e74','#436763');
    for(let i=0;i<3;i++){
      block(c,7.16+i*.23,5.17,.16,.36,5,'#eddeae','#b49469','#886b58',8);
    }
    const [x,y]=xy(7.75,5.87);
    rect(c,x-5,y-1,4,3,'#37424d');rect(c,x+4,y-1,4,3,'#37424d');
  }else kiosk(c,7,5);
  if(s.businessLevel>=2){
    const [x,y]=xy(7.59,5.42,29);
    rect(c,x+10,y-9,1,18,OUTLINE);rect(c,x+11,y-8,8,5,'#ee9f67');rect(c,x+11,y-3,5,2,'#c66e53');
  }
});
orderObject(10,7,c=>pot(c,10,7));
orderObject(0,7,c=>tree(c,0,7));
orderObject(11,4,c=>tree(c,11,4,1));
orderObject(13,5,c=>tree(c,13,5));
orderObject(12,9,c=>lamp(c,12,9));
orderObject(1,8,c=>lamp(c,1,8));
orderObject(0,10,c=>tree(c,0,10,1));
orderObject(3,8,c=>pot(c,3,8));
orderObject(8,8,c=>pot(c,8,8));
orderObject(12,11,c=>tree(c,12,11));

function sky(c,phase,title,skyline){
  const light=title?0:phase;
  const start=[[97,175,225],[83,166,222],[117,135,182],[39,63,98]][light];
  const end=[[219,243,250],[219,240,251],[234,168,152],[113,103,143]][light];
  for(let y=0;y<MAP_H;y+=4){
    const f=Math.min(1,y/153);
    rect(c,0,y,MAP_W,4,'rgb('+start.map((val,i)=>Math.round(val+(end[i]-val)*f)).join(',')+')');
  }
  const sunX=[330,343,352,79][light], sunY=[35,22,68,33][light];
  const radius=light===3?8:13;
  const shine=['#ffdd95','#fee0a0','#f7b27f','#c7d5d7'][light];
  rect(c,sunX-radius+4,sunY-radius,radius*2-8,radius*2,shine);
  rect(c,sunX-radius,sunY-radius+4,radius*2,radius*2-8,shine);
  if(light===3){
    rect(c,sunX,sunY-6,8,9,'#354e73');
    for(let i=0;i<18;i++)rect(c,(i*43+28)%MAP_W,13+(i*19)%57,1,1,'#e1cfab');
  }
  for(let i=0;i<35;i++){
    const x=i*13-10, h=10+(i*23%44), base=111+(i%3)*3;
    const tones=light===3?['#4e6577','#4f686f','#596a7d','#44616d']:['#7295ad','#82a2b7','#8eabc0','#60899e'];
    rect(c,x,base-h,12+(i%3)*4,h,tones[i%4]);
    if(i%5===0)rect(c,x+5,base-h-7,2,7,tones[3]);
    for(let a=3;a<12;a+=4)for(let b=5;b<h-5;b+=8)
      rect(c,x+a,base-h+b,2,3,light>=2?'#dbb783':'#c4deed');
  }
  if(skyline?.naturalWidth){
    c.globalAlpha=.22;
    for(const x of [0,108,216,324])c.drawImage(skyline,x,48,108,73);
    c.globalAlpha=1;
  }
  for(const [x,y,w] of [[26,33,37],[62,55,24],[292,19,26],[362,53,30]]){
    const cloud=['#f2f8fd','#e8f6fd','#e7b5ae','#6b7f99'][light];
    rect(c,x,y,w,2,cloud);rect(c,x+6,y-2,w-12,2,cloud);
  }
}
function wall(c){
  block(c,.67,.68,10.17,6.52,5,'#70584c','#756154','#554e4d',-6);
  for(let u=1;u<=10;u++)for(let v=1;v<=7;v++)
    ground(c,u-.15,v-.15,1,1,['#b98e68','#c39670','#c09a75','#b48b69'][(u+v*3)%4]);
  for(let u=1;u<=10;u++)for(let v=1;v<=7;v++){
    ground(c,u-.13,v-.13,.94,.95,(u+v)%2?'#c49974':FLOOR);
    if((u*7+v)%5===0)ground(c,u+.08,v+.43,.33,.1,'#a7785f');
  }
  for(const [u,v,w,h,a] of [[1.55,3.5,3.9,2.25,'#bd725b'],[7.25,3.35,2.9,2.0,'#7f9a88'],[4.62,6.19,2.6,.55,'#8d6557']]){
    ground(c,u,v,w,h,a);ground(c,u+.12,v+.12,w-.24,h-.24,a==='#bd725b'?'#d7a472':a==='#7f9a88'?'#aabe9b':'#bb896b');
  }
  for(let u=1;u<=10;u++){
    const a=u<6?['#ecd4a5','#dca578','#bd7d5e']:['#aac0a7','#82a295','#64877d'];
    block(c,u-.14,.62,1.03,.28,31,a[0],a[1],a[2]);
    block(c,u-.14,.60,1.03,.33,2,a[0],a[1],a[2],31);
    block(c,u-.14,.88,1.03,.12,2,a[0],a[2],a[2]);
    if(u%2===0){
      poly(c,[xy(u,.91,26),xy(u+.73,.91,26),xy(u+.73,.91,11),xy(u,.91,11)],'#425a63');
      poly(c,[xy(u+.07,.92,24),xy(u+.67,.92,24),xy(u+.67,.92,13),xy(u+.07,.92,13)],'#83a9ab');
      poly(c,[xy(u+.12,.93,24),xy(u+.22,.93,24),xy(u+.22,.93,13),xy(u+.12,.93,13)],'#b4c8b4');
      block(c,u-.03,.91,.78,.14,1,'#eed3a2','#93735c','#816657',10);
    }
  }
  for(let v=1;v<=7;v++){
    block(c,.66,v-.12,.28,1.02,20,'#e8bf8f','#c58e70','#a87769');
    block(c,.64,v-.12,.33,1.02,2,'#f1cba0','#be8f73','#a87769',20);
    if(v%2===1&&v<6){
      poly(c,[xy(.95,v,16),xy(.95,v+.74,16),xy(.95,v+.74,6),xy(.95,v,6)],'#45616a');
      poly(c,[xy(.96,v+.1,15),xy(.96,v+.65,15),xy(.96,v+.65,8),xy(.96,v+.1,8)],'#9bb9b4');
    }
  }
  const [x,y]=xy(3.55,.65,38);
  rect(c,x-21,y-9,43,12,OUTLINE);rect(c,x-20,y-8,41,10,'#bd6353');
  for(let i=0;i<6;i++){
    rect(c,x-15+i*5,y-5,3,4,'#ffdfa2');
    if(i%2===0)rect(c,x-15+i*5,y-3,2,3,'#bd6353');
  }
  const [a,b]=xy(8.4,.66,35);
  rect(c,a-13,b-6,26,8,'#3d5855');rect(c,a-12,b-5,24,6,'#91b4a0');
  rect(c,a-8,b-3,16,2,'#cce0b9');
}
function neighborhood(c,slot,title,skyline){
  sky(c,slot,title,skyline);
  rect(c,0,104,MAP_W,MAP_H-104,'#91afa4');
  for(let u=-16;u<24;u++){
    for(let v=0;v<20;v++){
      const [x,y]=xy(u+.2,v+.24);
      if(y<105||y>MAP_H||x<0||x>MAP_W)continue;
      if((u*9+v*11)%7===0){
        ground(c,u+.2,v+.24,.24,.11,'#6e927a');
        ground(c,u+.35,v+.48,.13,.15,'#a2b293');
      }
    }
  }
  ground(c,-23,7.5,60,9,'#8d9fad');
  ground(c,-23,9.2,60,4.1,'#5f7487');
  ground(c,-22,13.28,55,.18,'#b6c6ce');
  ground(c,-20,9.18,52,.16,'#d5e2e8');
  for(let i=-15;i<=23;i++){
    if(i%2===0)ground(c,i,11.1,.9,.1,'#f9da98');
    for(let v=7.7;v<9.1;v+=.45)ground(c,i,v,.97,.39,(i+Math.round(v*10))%2?'#c3cfd6':'#aebecb');
    for(let v=13.55;v<15.4;v+=.51)ground(c,i,v,.96,.43,(i+Math.round(v*10))%2?'#b1c2cd':'#a0b2c0');
  }
  for(let i=0;i<16;i++){
    ground(c,i+.13,1, .14,.15,'#b6b498');
    if(i%2===0)ground(c,i+.3,8.6,.2,.12,'#9d876c');
  }
  for(let i=0;i<6;i++)ground(c,11.7+i*.23,9.54,.11,2.28,'#c4d2d9');
  block(c,11.1,1.22,2.8,2.1,18,'#668e85','#9b9280','#647872');
  block(c,11.01,1.13,3.0,2.3,3,'#9bb3a1','#57706b','#506967',18);
  for(let i=0;i<3;i++){
    block(c,11.4+i*.65,3.28,.44,.13,7,'#b4c3a6','#5b7776','#56746e',6);
  }
  block(c,-4.8,3.11,3.3,2.15,15,'#8b9e83','#a7917b','#73867d');
  block(c,-4.95,2.95,3.63,2.46,4,'#b29978','#7c7f6b','#63746e',15);
  for(let i=0;i<3;i++)block(c,-4.7+i*.88,5.27,.57,.14,7,'#b3c0a3','#789397','#6c8791',3);
  tree(c,-1.3,4.7,1);
  tree(c,15.3,3.3,1);
  tree(c,14.9,5.1);
  tree(c,4.5,15.7,1);
  tree(c,6.5,15.7);
  tree(c,14.4,12.1);
  tree(c,-1.5,13.9,1);
  tree(c,2.7,15.1);
  kiosk(c,15,6.2);
  block(c,15.4,7,1.3,.82,7,'#efbe7e','#a97758','#7a6052');
  block(c,15.4,7,1.32,.83,2,'#e6a26c','#a46c58','#765953',7);
  garden(c,9,14.4);
  garden(c,-3,12.9);
}
function garden(c,u,v){
  block(c,u,v,.87,.88,3,'#688771','#9d886f','#706c5e');
  for(let i=0;i<3;i++){
    const [x,y]=xy(u+.22+i*.17,v+.44,3);
    rect(c,x,y-5,1,5,'#385e54');
    rect(c,x-1,y-7,3,2,i%2?'#f4ca73':'#dd8d78');
  }
}
const themes = {
  ochre:['#b9a17d','#c9b08a','#e1c597','#c09968','#776041','#df985a'],
  teal:['#8da6a0','#a2b8aa','#d7d6a3','#8cae9f','#547979','#89bcc0'],
  paprika:['#b58a71','#d3a384','#f0c79c','#cd9976','#825f66','#df815a'],
  plum:['#a4919b','#beaaa9','#e4c1b9','#b49aaf','#685a79','#e6a1c2'],
  sand:['#ae9e84','#cfc19b','#eadbb3','#c5ad8b','#857369','#c69c89'],
  lilac:['#9997ab','#ada9be','#ded3d3','#b6a2c0','#737488','#be9ab8'],
  pond:['#829e9c','#a3b6af','#bad1c1','#91b6ab','#517980','#7fbec2'],
  fern:['#879060','#a2a574','#d6d4a0','#a4b583','#627f68','#a5c475'],
  ink:['#8897a3','#a8b2b4','#d1cdb7','#93aab0','#557683','#5ba4b4'],
  brass:['#a39480','#bcb09a','#ebd5a6','#b4a286','#6a655b','#dba769'],
  slate:['#7d8da0','#96a9ad','#c1d2cd','#879fad','#536b80','#84a7c8'],
  rose:['#b3978b','#c7aaa1','#efcebc','#cbab9d','#8e6877','#d9989e'],
  clay:['#a5866d','#c3a485','#e5bb8d','#c89d7a','#7c5b56','#e6986b'],
  moss:['#898c63','#a5a777','#d3cd9a','#a4ac80','#6b805c','#b8bd6e'],
};

const venue = (theme, floor, facade, anchor, stations, service, seated = false) =>
  ({theme:themes[theme],floor,facade,anchor,stations,service,seated});

const workplaces = {
  'job-logistics': venue('ochre','factory','bay','belt',['parcel','rack'],'parcel'),
  'job-store': venue('teal','tile','awning','register',['grocery','rack'],'grocery'),
  'job-kitchen': venue('paprika','tile','awning','stove',['plate','table'],'plate'),
  'job-jewelry': venue('plum','wood','gallery','glass',['jewel','press'],'jewel',true),
  'job-fashion': venue('sand','wood','gallery','clothes',['catalog','cloth'],'cloth'),
  'job-beauty': venue('lilac','tile','gallery','vanity',['bottles','register'],'bottles'),
  'job-beverage': venue('pond','factory','bay','tank',['belt','bottles'],'bottles'),
  'job-farm': venue('fern','garden','greenhouse','greenhouse',['seed','produce'],'produce'),
  'job-agency': venue('ink','office','studio','pinboard',['monitor','catalog'],'monitor',true),
  'job-holding': venue('brass','office','office','tower',['monitor','meeting'],'meeting',true),
  'business-delivery': venue('slate','yard','bay','bike',['parcel','map'],'map'),
  'business-grocery': venue('moss','wood','awning','produce',['grocery','register'],'grocery'),
  'business-food': venue('clay','tile','awning','stall',['stove','plate'],'plate'),
  'business-jewelry': venue('brass','wood','gallery','press',['jewel','glass'],'jewel',true),
  'business-fashion': venue('rose','office','studio','sewing',['cloth','clothes'],'catalog',true),
  'business-beauty': venue('plum','tile','studio','soap',['bottles','vanity'],'bottles'),
  'business-coffee': venue('teal','wood','awning','coffee',['beans','table'],'coffee'),
  'business-farm': venue('moss','garden','market','seed',['produce','irrigation'],'produce'),
  'business-agency': venue('rose','office','studio','pinboard',['monitor','rack'],'meeting',true),
  'business-property': venue('slate','office','office','map',['monitor','model'],'meeting',true),
};

export function getWorldScene(run,location='auto',sceneId,level){
  const personal=sceneId==='room'||sceneId==='hospital'?sceneId:location;
  if(personal==='room'){
    const home=run?.homeLife?.home;
    return {family:'room',id: variants[home]?'room-'+home:'room',level:1};
  }
  if(personal==='hospital')return {family:'hospital',id:'hospital',level:1};
  const id=(sceneId&&workplaces[sceneId]) ? sceneId : location==='job' ? run?.jobId :
    location==='business' ? run?.businessId : location==='auto' ? run?.jobId||run?.businessId : null;
  const profile=workplaces[id];
  if(!profile)return {family:'home',id:'home',level:1};
  const family=id.startsWith('job-')?'job':'business';
  const rawLevel=level??(family==='job'?run?.workLevel:run?.businessLevel);
  return {family,id,level:Math.min(3,Math.max(1,Math.floor(rawLevel)||1))};
}

const interiors = {
  room: {
    u0:1,v0:1,width:11,depth:8,entry:[6,8],playerSpot:[5,4],theme:themes.lilac,
    colors:['#b4cfdf','#dcb48e','#e5c5a4','#e9e8f5','#c8c9e4','#758eb2','#7a80b2'],
    windows:[[2.2,3.9],[7.3,2.5]],
    furniture:[
      ['wardrobe',1,2,1,2],['bed',3,2,2,3],['plant',5,2,1,1],['desk',6,2,2,1],
      ['fan',8,2,1,1],['fridge',10,2,1,1],['washer',10,3,1,1],['shelf',10,4,1,1],
      ['sofa',2,6,2,1],['plant',2,7,1,1],['trunk',8,7,1,1],
    ],
  },
  hospital: {
    u0:0,v0:1,width:13,depth:9,entry:[8,8],playerSpot:[5,5],theme:themes.teal,
    colors:['#c0d8e2','#c9e4e6','#e4f2ef','#f3f9fb','#d1e5ed','#739eb6','#5f9da8'],
    windows:[[2.3,3],[8.0,3.1]],
    furniture:[
      ['wardrobe',1,2,1,2],['bed',3,2,2,3],['monitor',5,3,1,1],['curtain',6,2,1,2],
      ['clinicDesk',9,2,2,1],['plant',11,3,1,1],['shelf',11,5,1,1],
      ['sofa',2,7,3,1],['plant',1,7,1,1],['trunk',10,7,1,1],
    ],
  },
};
const variants = {
  rental: {
    u0:1,v0:1,width:12,depth:8,entry:[6,8],playerSpot:[6,4],theme:themes.teal,
    colors:['#b4d8e1','#c8c7b6','#d8d8cf','#ebf8f5','#d0e6e7','#739eb1','#579d9e'],
    windows:[[2.0,4.3],[7.4,4.1]],door:'8B',petPath:[[7,6],[9,6]],
    furniture:[
      ['wardrobe',1,2,1,2],['bed',2,2,2,3],['plant',4,3,1,1],['desk',5,2,2,1],
      ['fan',8,2,1,1],['fridge',11,2,1,1],['washer',11,3,1,1],['shelf',11,4,1,1],
      ['sofa',2,7,3,1],['plant',3,5,1,1],['trunk',10,7,1,1],['counter',9,3,2,1],
    ],
  },
  condo: {
    u0:0,v0:1,width:13,depth:9,entry:[6,8],playerSpot:[6,5],theme:themes.slate,
    colors:['#b7d4e2','#b9c7cd','#d0d9df','#eff5fc','#c9d7e8','#7089a4','#6f81ad'],
    windows:[[1.25,5.5],[8,4.25]],door:'12A',petPath:[[6,7],[9,7]],
    furniture:[
      ['wardrobe',0,2,2,1],['bed',2,2,3,3],['plant',5,2,1,1],['desk',7,2,2,1],
      ['fan',9,2,1,1],['fridge',11,2,1,1],['washer',12,3,1,1],['shelf',11,4,1,1],
      ['sofa',2,7,3,1],['plant',4,6,1,1],['trunk',10,7,1,1],['counter',9,4,2,1],['media',2,5,2,1],
    ],
  },
  house: {
    u0:0,v0:1,width:14,depth:10,entry:[7,9],playerSpot:[7,5],theme:themes.moss,
    colors:['#b5d9c2','#bd9d79','#d7b896','#f9efd9','#d9dcc3','#899b74','#879847'],
    windows:[[1.05,4.15],[7.35,5.1]],door:'88',garden:true,petPath:[[7,8],[10,8]],
    furniture:[
      ['wardrobe',0,2,2,1],['bed',2,2,3,3],['plant',5,2,1,1],['desk',7,2,2,1],
      ['fan',9,2,1,1],['fridge',12,2,1,1],['washer',13,3,1,1],['shelf',12,4,1,1],
      ['sofa',2,7,3,1],['trunk',10,7,1,1],['counter',9,4,2,1],['media',1,5,2,1],
      ['plant',11,9,1,1],['plant',12,9,1,1],['plant',13,9,1,1],
    ],
  },
};
const interiorSpriteNames=['room-fan','room-fridge','room-washer','room-kit','hospital-monitor'];

function interiorPlan(scene,assets){
  const room=variants[scene.id.slice(5)]??interiors[scene.family];
  const {u0,v0,width,depth,furniture}=room;
  const occupied=new Set();
  for(let u=0;u<=13;u++)for(let v=1;v<=11;v++){
    if(u<u0||u>=u0+width||v<v0||v>=v0+depth)occupied.add(u+','+v);
  }
  const objects=furniture.map(([kind,u,v,w,d])=>{
    for(let a=0;a<w;a++)for(let b=0;b<d;b++)occupied.add((u+a)+','+(v+b));
    return {u:u+(w-1)*.5,v:v+(d-1)*.6,
      draw:(c,run,t,blackout,reduced)=>interiorObject(c,assets,scene.family,kind,u,v,w,d,run,t,blackout,reduced)};
  });
  return {...room,objects,occupied,interior:scene.family,layout:{theme:room.theme,anchor:scene.family,seated:false}};
}

function indoorWindow(c,u,v,w,glass,trim){
  wallPanel(c,u-.14,v,w+.28,27,trim,13);
  wallPanel(c,u,v,w,23,glass,15);
  wallPanel(c,u+.13,v,w-.26,2,'#e9f5fd',33);
  for(let k=0;k<3;k++)wallPanel(c,u+w*k/2-.03,v,.09,21,trim,16);
  wallPanel(c,u,v,w,2,trim,24);
  block(c,u-.14,v,.28+w,.19,2,'#e3edf4',trim,trim,13);
}

function interior(c,plan,phase,weather,blackout){
  const {u0:u,v0:v,width:w,depth:d,colors:[backdrop,floor,alternate,wall,side,trim,accent],windows}=plan;
  const room=plan.interior==='room';
  const dark=phase===3;
  const skyColor=dark?'#233754':weather==='storm'?'#6e88a9':weather==='rain'?'#8cabc8':'#bcd9ed';
  rect(c,0,0,MAP_W,MAP_H,dark?'#314665':backdrop);
  for(let i=0;i<8;i++)rect(c,0,24+i*27,MAP_W,2,dark?'#354c6b':room?'#bbd4e3':'#cae0e8');
  ground(c,u-.45,v+.25,w+1,d+1,dark?'#233650':'#87a8b9',-11);
  block(c,u-.12,v-.12,w+.24,d+.24,6,trim,side,trim,-6);
  for(let a=0;a<w;a++)for(let b=0;b<d;b++){
    ground(c,u+a,v+b,1,1,room?((a+b*3)%4===0?alternate:floor):((a+b)%2?floor:alternate));
    if(room)ground(c,u+a+.07,v+b+.05,.84,.035,'#a7775a44');
  }
  const rug=room?'#a88cbb':'#83b8c3';
  ground(c,u+3.5,v+4.0,4.8,2.35,rug);
  ground(c,u+3.64,v+4.16,4.52,2.02,room?'#c7b1d4':'#b2d6d9');
  for(let i=0;i<4;i++)ground(c,u+3.8+i*1.1,v+4.3,.17,1.69,room?'#dfcfe8':'#c7e3e4');
  const height=room?51:55;
  poly(c,[xy(u,v,0),xy(u,v+d,0),xy(u,v+d,40),xy(u,v,height)],side);
  poly(c,[xy(u,v,0),xy(u,v+d,0),xy(u,v+d,5),xy(u,v,5)],trim);
  wallPanel(c,u,v,w,height,wall);
  wallPanel(c,u,v,w,5,trim);
  wallPanel(c,u,v,w,.8,side,height-3);
  block(c,u-.065,v-.08,w+.14,.14,2,trim,trim,trim,height-2);
  for(const [start,length] of windows)indoorWindow(c,start,v,length,skyColor,trim);
  const [doorX,doorY]=xy(room?9.1:7.25,v+.04,24);
  rect(c,doorX-9,doorY-5,18,11,trim);
  rect(c,doorX-8,doorY-4,16,9,room?'#f7efdb':'#f6fafd');
  if(room){
    c.font='bold 7px monospace';c.fillStyle='#3e577e';c.fillText(plan.door??'304',doorX-6,doorY+3);
  }else{
    rect(c,doorX-1,doorY-3,3,7,'#d56c77');rect(c,doorX-3,doorY-1,7,3,'#d56c77');
  }
  const [ledgeX,ledgeY]=xy(u+.16,v+4.8,18);
  rect(c,ledgeX-10,ledgeY-9,20,13,trim);
  rect(c,ledgeX-8,ledgeY-7,16,9,room?'#f7dca6':'#f2f8fa');
  for(let i=0;i<3;i++)rect(c,ledgeX-6,ledgeY-5+i*3,8+i,1,accent);
  ground(c,u+4.9,v+d-.56,2.1,.38,room?'#f5dab4':'#659ead');
  if(plan.garden){
    ground(c,u+w-3.2,v+d-1.8,3.2,1.65,'#86ab63');
    ground(c,u+w-3.1,v+d-1.6,3,.24,'#b9c173');
    for(let i=0;i<6;i++)ground(c,u+w-3.06+i*.48,v+d-.57,.23,.18,i%2?'#f1c36c':'#f6d3b7');
  }
  if(blackout&&room)ground(c,u,v,w,d,'#102c4747');
}

function propSprite(c,image,x,y,width,height,frame=0){
  if(!image?.naturalWidth)return false;
  c.drawImage(image,frame*width,0,width,height,Math.round(x-width/2),Math.round(y-height),width,height);
  return true;
}

function interiorObject(c,assets,place,kind,u,v,w,d,run,t,blackout,reduced){
  const clinic=place==='hospital';
  const colors=clinic?['#f1f9f8','#b1ced6','#6c96aa','#89bbbd','#edffff']:['#f3d6ae','#ae8a85','#7b6e82','#c9a2c0','#fcf0e1'];
  const [top,face,edge,cushion,light]=colors;
  const [x,y]=xy(u+w*.5,v+d*.53);
  const [bottomX,bottomY]=xy(u+w*.55,v+d*.89);
  const frame=reduced||blackout?0:Math.floor(t/140)%3;
  const owns=id=>Boolean(run?.gear?.includes(id));
  const body=(h=8)=>block(c,u+.08,v+.12,w-.16,d-.24,h,top,face,edge);
  if(kind==='plant'){pot(c,u,v);return;}
  if(kind==='bed'){
    block(c,u+.13,v+.24,w-.24,d-.36,8,top,edge,face);
    const upgraded=!clinic&&owns('mattress');
    block(c,u+.17,v+.30,w-.32,d-.47,upgraded?6:4,light,face,edge,8);
    block(c,u+.22,v+1.03,w-.43,d-1.27,3,upgraded?'#65b7b7':cushion,upgraded?'#467c89':face,edge,upgraded?14:12);
    block(c,u+.23,v+.41,w-.45,.48,3,'#fcfcf5',top,face,12);
    block(c,u+.09,v+.08,w-.19,.13,23,top,edge,edge);
    block(c,u+.09,v+d-.1,w-.19,.12,12,top,edge,edge);
    return;
  }
  if(kind==='sofa'){
    body(7);
    block(c,u+.14,v+.34,w-.28,d-.47,3,cushion,face,edge,7);
    block(c,u+.09,v+.10,w-.18,.21,13,cushion,face,edge);
    return;
  }
  if(kind==='curtain'){
    rect(c,x-1,y-33,2,33,'#7b9dad');
    rect(c,x-12,y-35,27,2,'#6a9cab');
    for(let i=0;i<5;i++)rect(c,x-11+i*5,y-33,4,24-i%2,['#bfe4dd','#99ccc9'][i%2]);
    return;
  }
  if(kind==='wardrobe'||kind==='shelf'){
    body(kind==='wardrobe'?29:19);
    if(kind==='wardrobe'){
      rect(c,bottomX-3,bottomY-18,2,4,light);rect(c,bottomX+1,bottomY-16,2,4,light);
    }else{
      for(let i=0;i<3;i++)rect(c,x-7+i*5,y-21+i,4,5,i===1?cushion:light);
      if(!clinic&&owns('kettle')){
        rect(c,x+1,y-36,7,2,edge);rect(c,x+3,y-34,8,9,'#276c71');
        rect(c,x+4,y-33,6,7,'#a6e2d6');rect(c,x+3,y-25,8,2,edge);
        rect(c,x+11,y-33,3,6,edge);rect(c,x+1,y-33,2,3,light);
      }
    }
    return;
  }
  if(kind==='desk'||kind==='clinicDesk'){
    body(8);
    if(kind==='desk'){
      if(!owns('kit')||!propSprite(c,assets['room-kit'],x-1,y-8,25,18)){
        rect(c,x-7,y-12,11,4,edge);rect(c,x-6,y-13,8,3,'#dae7ec');rect(c,x+6,y-10,3,2,'#b35c77');
      }
      if(owns('lamp')){
        const lit=!blackout||owns('backup');
        rect(c,x-13,y-12,9,2,edge);rect(c,x-10,y-24,2,12,'#466780');
        rect(c,x-14,y-27,11,5,lit?'#ffe29a':'#879ea9');rect(c,x-12,y-29,7,2,face);
        if(lit)rect(c,x-12,y-22,8,2,'#fff0bf');
      }
    }else{
      rect(c,x-6,y-18,11,8,'#47748a');rect(c,x-5,y-17,9,6,'#cfedf7');
      rect(c,x-2,y-11,3,4,edge);rect(c,x+5,y-9,5,2,light);
    }
    return;
  }
  if(kind==='counter'){
    body(11);
    rect(c,x-8,y-17,10,3,'#668191');rect(c,x-7,y-16,7,2,'#a9dbe2');
    rect(c,x+1,y-22,2,6,'#7095a3');rect(c,x+7,y-19,5,4,cushion);
    return;
  }
  if(kind==='media'){
    body(7);
    rect(c,x-8,y-26,17,11,'#334f5e');rect(c,x-6,y-24,13,7,blackout?'#40525c':'#849ab4');
    rect(c,x-2,y-15,4,4,edge);
    return;
  }
  if(kind==='fan'&&owns('fan')){
    if(propSprite(c,assets['room-fan'],x,y,18,24,frame))return;
    rect(c,x-1,y-12,2,10,edge);rect(c,x-5,y-2,10,2,edge);
    rect(c,x-6,y-22,12,9,edge);rect(c,x-5,y-21,10,7,'#a9dded');
    rect(c,x-(frame===1?3:1),y-19,frame===1?6:2,frame===1?2:4,'#4c7b9c');
    return;
  }
  if(kind==='fridge'&&owns('fridge')){
    if(propSprite(c,assets['room-fridge'],x,y,23,29))return;
    body(27);rect(c,x+2,y-18,2,5,edge);rect(c,x+2,y-9,2,5,edge);
    return;
  }
  if(kind==='washer'&&owns('washer')){
    if(propSprite(c,assets['room-washer'],x,y,24,25,frame))return;
    body(19);rect(c,x-5,y-12,10,8,edge);rect(c,x-3,y-10,6,4,'#81b6d2');
    return;
  }
  if(kind==='monitor'){
    if(propSprite(c,assets['hospital-monitor'],x,y,22,19,frame))return;
    rect(c,x-1,y-9,2,7,edge);rect(c,x-8,y-20,16,12,edge);rect(c,x-7,y-19,14,10,'#3d6977');
    rect(c,x-5,y-14,10,1,'#a6efb8');rect(c,x-1,y-17,2,5,'#a6efb8');
    return;
  }
  body(kind==='trunk'?7:6);
  if(kind==='trunk'){
    rect(c,bottomX-1,bottomY-5,3,3,edge);
    if(!clinic&&owns('backup')){
      rect(c,x-7,y-17,15,9,'#315567');rect(c,x-5,y-19,11,3,'#538290');
      rect(c,x-3,y-15,3,2,'#9fe397');rect(c,x+2,y-15,3,2,'#d9e7f0');
      if(blackout)rect(c,x-3,y-14,3,1,'#ddf0a1');
    }
  }
}

function bench(c,u,v,theme,top=theme[2],height=8){
  block(c,u+.06,v+.14,.87,.71,height,top,theme[3],theme[4]);
  const [x,y]=xy(u+.53,v+.53,height);
  rect(c,x-5,y,10,1,theme[4]);
  return [x,y-1];
}

function fixture(c,u,v,type,theme){
  const [, ,top, edge,ink,accent]=theme;
  if(type==='table'){table(c,u,v);return;}
  if(type==='rack'){tallShelf(c,u,v,accent);return;}
  if(type==='stall'){kiosk(c,u,v);return;}
  if(type==='plant'){pot(c,u,v);return;}
  const [x,y]=bench(c,u,v,theme,['seed','irrigation','produce'].includes(type)?theme[0]:top);
  switch(type){
    case 'parcel':
      for(const [a,b,h] of [[-6,-1,4],[.8,-2,7],[-2,1,3]]){
        rect(c,x+a,y+b-h,5,h,edge);rect(c,x+a+2,y+b-h,1,h,'#e3c980');
      }
      break;
    case 'belt':
      block(c,u+.07,v+.16,.85,.6,3,'#3c4e54','#536267',ink,9);
      for(let i=0;i<4;i++)ground(c,u+.13+i*.17,v+.16,.065,.6,accent,12);
      rect(c,x+1,y-7,5,4,'#cea66b');break;
    case 'grocery':
      for(let j=0;j<3;j++)for(let i=0;i<3;i++){
        rect(c,x-6+i*4,y-11+j*4,4,4,[accent,'#e1ad67','#a95558','#a5ae72'][(i+j)%4]);
        rect(c,x-6+i*4,y-11+j*4,1,2,top);
      }
      break;
    case 'register':
      rect(c,x-5,y-5,7,6,ink);rect(c,x-4,y-5,5,2,accent);
      rect(c,x+4,y-7,4,6,edge);rect(c,x+5,y-6,2,2,top);break;
    case 'stove':
      rect(c,x-7,y-4,14,5,'#56666b');
      for(const dx of [-5,1]){rect(c,x+dx,y-5,4,3,'#384954');rect(c,x+dx+1,y-6,2,1,accent);}
      rect(c,x-3,y-11,5,5,edge);rect(c,x-4,y-11,7,1,ink);break;
    case 'plate':
      for(const d of [-5,3]){
        rect(c,x+d,y-4,5,3,'#eee0be');rect(c,x+d+1,y-4,3,1,'#af7051');
      }
      rect(c,x,y-7,1,4,ink);break;
    case 'glass':
      rect(c,x-7,y-8,14,8,ink);rect(c,x-6,y-7,12,6,'#acc9c2');
      rect(c,x-4,y-3,2,2,accent);rect(c,x+3,y-5,2,2,'#f3e49c');break;
    case 'jewel':
      rect(c,x-7,y-5,14,4,ink);rect(c,x-5,y-4,10,2,edge);
      for(const d of [-4,0,4])rect(c,x+d,y-5-(d===0),2,2,'#f9d886');
      break;
    case 'press':
      rect(c,x-5,y-13,6,12,ink);rect(c,x,y-13,7,3,accent);
      rect(c,x+4,y-11,2,6,ink);rect(c,x+1,y-2,9,1,edge);break;
    case 'clothes':
      for(const dx of [-6,6])rect(c,x+dx,y-16,1,16,ink);
      rect(c,x-6,y-16,13,1,edge);
      for(const [i,color] of [accent,'#df805d','#7fabaa',top].entries())rect(c,x-5+i*3,y-15,3,9+i%2,color);
      break;
    case 'catalog':
      rect(c,x-7,y-6,14,5,ink);
      for(const d of [-5,1]){rect(c,x+d,y-5,5,3,top);rect(c,x+d+1,y-4,3,1,accent);}
      break;
    case 'cloth':
      for(const [i,color] of [accent,'#b46e79','#84a6a3'].entries()){
        rect(c,x-5+i*2,y-3-i*2,8,2,color);
      }
      break;
    case 'vanity':
      rect(c,x-6,y-15,9,12,ink);rect(c,x-5,y-14,7,10,'#bed4cc');
      rect(c,x+4,y-6,4,6,accent);rect(c,x-4,y-12,4,2,'#e3dacc');break;
    case 'bottles':
      for(const [i,color] of [accent,'#b08cbe','#e0b174','#90bfa9'].entries()){
        const h=3+i%2*2;
        rect(c,x-6+i*4,y-h,3,h,color);rect(c,x-5+i*4,y-h-2,1,2,ink);
      }
      break;
    case 'tank':
      block(c,u+.12,v+.19,.73,.59,15,'#a3b7b3','#7a99a1',ink,8);
      rect(c,x-3,y-18,6,3,accent);rect(c,x+4,y-14,2,9,edge);break;
    case 'greenhouse':
    case 'irrigation':
    case 'seed':
    case 'produce':
      for(let i=0;i<4;i++){
        const h=(i*2+6)%4+4;
        rect(c,x-6+i*4,y-h,2,h,'#457c63');
        rect(c,x-7+i*4,y-h,3,2,[accent,'#a0b86c','#7aac74','#cbb376'][i]);
        if(type==='produce')rect(c,x-6+i*4,y-3,3,2,'#d29a5a');
      }
      if(type==='irrigation')rect(c,x-7,y-3,13,1,'#a6d0cb');
      if(type==='greenhouse'){
        for(const dx of [-8,7])rect(c,x+dx,y-15,1,14,ink);
        rect(c,x-8,y-15,16,1,accent);
      }
      break;
    case 'monitor':
      rect(c,x-5,y-10,9,7,ink);rect(c,x-4,y-9,7,4,accent);
      rect(c,x-3,y-8,5,1,top);rect(c,x-1,y-3,2,2,ink);
      rect(c,x+3,y,5,1,top);break;
    case 'pinboard':
      rect(c,x-8,y-17,16,12,ink);rect(c,x-7,y-16,14,10,edge);
      for(const [i,color] of [top,accent,'#90bb9f'].entries()){
        rect(c,x-6+i*4,y-14+i%2*3,3,3,color);
      }
      break;
    case 'tower':
    case 'model':
      for(const [i,color] of [accent,ink,edge].entries()){
        const h=5+(i*7)%9;
        rect(c,x-6+i*4,y-h,4,h,color);rect(c,x-5+i*4,y-h+2,2,1,top);
      }
      break;
    case 'meeting':
    case 'map':
      rect(c,x-7,y-5,14,5,top);rect(c,x-6,y-4,12,1,accent);
      rect(c,x-5,y-2,8,1,edge);rect(c,x+3,y-4,2,4,ink);
      if(type==='map')rect(c,x-3,y-5,2,5,ink);break;
    case 'bike':
      rect(c,x-9,y+1,5,5,'#37464b');rect(c,x+5,y+1,5,5,'#37464b');
      rect(c,x-7,y,13,3,accent);rect(c,x-5,y-4,7,4,top);
      rect(c,x+6,y-5,1,6,ink);rect(c,x+4,y-5,4,1,top);break;
    case 'sewing':
      rect(c,x-6,y-10,11,2,ink);rect(c,x+3,y-9,3,7,edge);
      rect(c,x-6,y-8,2,4,ink);rect(c,x-7,y-2,9,2,accent);break;
    case 'soap':
      for(const d of [-5,0,5]){rect(c,x+d,y-4,4,4,accent);rect(c,x+d,y-5,3,2,top);}
      rect(c,x+1,y-9,3,3,edge);break;
    case 'beans':
      rect(c,x-6,y-5,12,4,edge);
      for(const dx of [-5,-2,1,4])rect(c,x+dx,y-7+Math.abs(dx)%2,2,3,'#785348');
      break;
    case 'coffee':
      rect(c,x-6,y-12,9,9,ink);rect(c,x-5,y-11,7,4,accent);
      rect(c,x+3,y-3,5,3,top);rect(c,x+3,y-5,4,1,edge);break;
  }
}

function workPlan(scene){
  const layout=workplaces[scene.id];
  const {level}=scene;
  const u0=3-level, v0=level===1?2:1, length=6+level*2, width=4+level;
  const coords = [[u0+2,v0+2],[u0+5,v0+2],[u0+3,v0+4],[u0+7,v0+4],[u0+9,v0+2]];
  const count=level===1?2:level===2?3:5;
  const stations=coords.slice(0,count).map(([u,v],i)=>({u,v,type:layout.stations[i%layout.stations.length]}));
  const entries=[
    {u:u0+1,v:v0+1,type:layout.anchor},
    {u:u0+length-2,v:v0+1,type:layout.service},
    {u:u0+1,v:v0+width-1,type:'plant'},
  ];
  if(level>=2){
    entries.push({u:u0+length-2,v:v0+width-1,type:level===3?'meeting':layout.service});
    entries.push({u:u0+6,v:v0+1,type:layout.anchor});
  }
  if(level===3)entries.push({u:u0+length-2,v:v0+4,type:layout.facade==='greenhouse'?'irrigation':'rack'});
  const objects=[];
  const occupied=new Set();
  for(const {u,v,type} of [...stations,...entries]){
    occupied.add(u+','+v);
    objects.push({u,v,draw:c=>fixture(c,u,v,type,layout.theme)});
  }
  const desks=stations.map(({u,v,type})=>{
    let seat=[u,v+1];
    if(occupied.has(seat.join(',')))seat=[u+1,v];
    if(occupied.has(seat.join(',')))seat=[u,v-1];
    return {seat,type};
  });
  return {layout,level,u0,v0,length,width,objects,occupied,desks,playerSpot:desks[0].seat,venueId:scene.id};
}

function wallPanel(c,u,v,w,height,color,z=0){
  poly(c,[xy(u,v,z+height),xy(u+w,v,z+height),xy(u+w,v,z),xy(u,v,z)],color);
}

function facadeFeature(c,plan,blackout){
  const {u0:u,v0:v,length:w,width:d,layout}=plan;
  const [,alternate,top,wall,ink,accent]=layout.theme;
  const front=v+.2;
  if(layout.facade==='bay'){
    const x=u+1.72;
    wallPanel(c,x,front,2.5,25,ink,0);
    wallPanel(c,x+.08,front+.02,2.34,23,'#586d73',1);
    for(let i=0;i<7;i++)wallPanel(c,x+.16,front+.05,2.16,.6,alternate,2+i*3);
    for(let i=0;i<7;i++)ground(c,x+.32*i,v+.25,.15,.73,i%2===0?'#e2b276':ink);
  }else if(layout.facade==='greenhouse'||layout.facade==='market'){
    for(let j=0;j<3;j++){
      const x=u+w-3.35+.88*j;
      if(layout.facade==='greenhouse'){
        block(c,x,v+.3,.08,2.4,1,'#e2dbc1','#85aa99',ink,25);
        block(c,x,v+2.65,.08,.08,25,'#b7d0ad','#879a76',ink);
      }else{
        block(c,x,v+.3,.8,1.06,2,j%2?top:accent,wall,ink,25);
      }
    }
    ground(c,u+1.1,v+d-1.7,w-2.2,.29,'#627758');
    for(let i=0;i<w-2;i++)ground(c,u+1.3+i,v+d-1.65,.62,.08,accent);
  }else if(layout.facade==='office'){
    const x=u+w-3.7;
    wallPanel(c,x,front,2.75,27,ink,8);
    wallPanel(c,x+.10,front+.03,2.55,25,blackout?'#547083':'#aec6c7',9);
    for(let i=0;i<3;i++)wallPanel(c,x+.69+i*.54,front+.05,.065,25,wall,9);
    for(let i=0;i<6;i++){
      wallPanel(c,x+.22+i*.35,front+.075,.27,3+i%3*3,i%2?'#678692':'#7b9ca5',9);
    }
  }else if(layout.facade==='studio'||layout.facade==='gallery'){
    const x=u+w-4;
    wallPanel(c,x,front,2.85,15,ink,13);
    wallPanel(c,x+.06,front+.02,2.73,13,top,14);
    for(let i=0;i<4;i++){
      const height=layout.facade==='gallery'?8:5+i%3*2;
      wallPanel(c,x+.22+i*.58,front+.05,.45,height,[accent,wall,'#7da3a4',alternate][i],16+i%2);
      wallPanel(c,x+.26+i*.58,front+.065,.31,.7,top,18+i%2);
    }
  }else if(layout.facade==='awning'){
    for(let i=0;i<7;i++){
      const x=u+w-3.4+i*.34;
      block(c,x,v+.25,.34,1.42,2,i%2?top:accent,wall,ink,28);
      block(c,x,v+1.64,.34,.10,4,i%2?top:accent,i%2?top:accent,ink,25);
    }
    block(c,u+w-3.36,v+1.65,.065,.065,25,wall,ink,ink);
    block(c,u+w-1.08,v+1.65,.065,.065,25,wall,ink,ink);
  }
}

function facility(c,plan,blackout){
  const {u0:u,v0:v,length:w,width:d,layout,level}=plan;
  const [floor,alternate,top,wall,ink,accent]=layout.theme;
  block(c,u-.1,v-.08,w+.1,d+.08,5,ink,wall,ink,-5);
  const floorColor=(i,j)=>((i+j)%2===0)?floor:alternate;
  for(let i=0;i<w;i++){
    for(let j=0;j<d;j++){
      ground(c,u+i,v+j,.98,.98,floorColor(i,j));
      if(layout.floor==='wood'){
        ground(c,u+i+.17,v+j+.08,.05,.84,wall);
        ground(c,u+i+.54,v+j+.06,.06,.83,floor);
      }else if(layout.floor==='office'&&(j===2||j===d-2)){
        ground(c,u+i+.04,v+j+.22,.91,.58,j===2?wall:accent);
        ground(c,u+i+.06,v+j+.24,.9,.055,ink);
      }else if(layout.floor==='garden'&&j%2===0){
        ground(c,u+i+.08,v+j+.08,.82,.82,'#9b805e');
        ground(c,u+i+.14,v+j+.18,.68,.11,'#685f51');
      }else if(layout.floor==='factory'||layout.floor==='yard'){
        if(j===d-1&&i%2===0)ground(c,u+i+.1,v+j+.15,.52,.12,'#e9be79');
        if(j===1)ground(c,u+i,v+j+.9,.95,.06,ink);
      }
    }
  }
  const backHeight=layout.facade==='bay'?35:layout.facade==='office'?44:layout.facade==='greenhouse'?27:35;
  for(let i=0;i<w;i++){
    const x=u+i;
    block(c,x-.03,v-.12,1.02,.26,backHeight,top,wall,ink);
    block(c,x-.04,v-.14,1.04,.3,2,top,ink,ink,backHeight);
    if(i===1||i===w-2||i%3===1){
      const tall=layout.facade==='gallery'||layout.facade==='office';
      const h=tall?24:layout.facade==='bay'?16:18;
      const z=tall?10:8;
      block(c,x+.01,v+.142,.83,.052,h,'#b3c9c2',ink,ink,z);
      block(c,x+.09,v+.19,.65,.034,h-2,top,blackout?'#4e6476':'#9fbec3',ink,z+1);
      block(c,x+.38,v+.224,.05,.02,h-1,top,wall,ink,z+1);
      block(c,x-.03,v+.224,.91,.14,1,top,wall,ink,z-1);
    }
    if(layout.facade==='awning'&&i>1&&i<w-1)
      block(c,x,v+.14,1.02,.6,2,i%2===0?accent:top,wall,ink,backHeight-4);
    if(layout.facade==='greenhouse')
      block(c,x+.04,v+.16,.06,.72,1,ink,top,wall,backHeight+.6);
  }
  for(let j=0;j<d;j++){
    const sideHeight=layout.facade==='bay'?19:layout.facade==='market'?12:23;
    const y=v+j;
    block(c,u-.08,y,.23,1.02,sideHeight,top,wall,ink);
    if(j%2===0)block(c,u+.15,y+.18,.05,.62,8,top,wall,accent,9);
  }
  facadeFeature(c,plan,blackout);
  if(level>=2){
    for(let i=0;i<2;i++){
      const x=u+w-3+i*.86;
      block(c,x,v+d-2.5,.12,1.3,11,top,wall,ink);
      block(c,x+.12,v+d-1.35,.85,.1,11,top,wall,ink);
    }
    ground(c,u+w-3,v+d-2.4,1.65,1.2,wall);
  }
  if(level===3){
    for(let i=0;i<w-2;i++){
      block(c,u+1+i,v+.3,1,.06,1,top,ink,ink,backHeight+5);
      if(i%3===0){
        block(c,u+1+i,v+.36,.1,.14,5,top,wall,ink,backHeight);
        block(c,u+1+i,v+.3,.48,.11,1,top,blackout?'#864d53':'#f4cc8d',ink,backHeight+4);
      }
    }
    ground(c,u+1,v+d-1.1,w-3,.62,wall);
    for(let i=0;i<w-3;i++)ground(c,u+1.28+i,v+d-1.03,.49,.09,accent);
  }
  const [x,y]=xy(u+w*.52,v-.06,backHeight+8);
  const signWidth=38+level*4;
  rect(c,x-signWidth/2,y-6,signWidth,12,OUTLINE);
  rect(c,x-signWidth/2+1,y-5,signWidth-2,10,blackout?ink:accent);
  for(let i=0;i<level;i++)rect(c,x+signWidth/2-6-i*4,y-2,2,4,top);
  const signColor=blackout?'#acb0b1':ink;
  const venueIndex=Object.keys(workplaces).indexOf(plan.venueId);
  const markerColors=['#a6e8ff','#f4d08b','#f4bac1','#b7edbf','#e2ccff'];
  const marker=blackout?ink:markerColors[venueIndex%markerColors.length]??top;
  rect(c,x-signWidth/2+3,y-3,5,5,marker);
  rect(c,x-signWidth/2+4,y-2,3,3,ink);
  if(plan.venueId.startsWith('business-')){
    ground(c,u+1,v+d+.10,Math.min(2+w*.12,3.5),.34,marker);
  }

  for(let row=0;row<3;row++){
    const seed=(layout.anchor.charCodeAt(row%layout.anchor.length)+layout.service.charCodeAt(row%layout.service.length))|1;
    for(let col=0;col<6;col++)if(seed>>col&1)rect(c,x-9+col*2,y-3+row*2,2,2,signColor);
  }
}

function thought(c,x,y,kind){
  rect(c,x-7,y-34,15,10,OUTLINE);
  rect(c,x-6,y-33,13,8,'#fff0d2');
  rect(c,x-1,y-24,3,2,OUTLINE);
  rect(c,x,y-24,1,1,'#fff0d2');
  const orange='#a9614f', blue='#587f8b', green='#537e69';
  if(kind==='power'){
    rect(c,x,y-32,2,3,orange);rect(c,x-2,y-30,5,1,orange);rect(c,x-1,y-29,2,3,orange);
  }else if(kind==='weather'){
    rect(c,x-4,y-31,8,2,blue);rect(c,x-3,y-32,5,2,blue);
    rect(c,x-2,y-28,1,2,blue);rect(c,x+1,y-28,1,2,blue);
  }else if(kind==='tired'){
    rect(c,x-3,y-31,6,1,blue);rect(c,x,y-30,2,1,blue);
    rect(c,x-2,y-29,2,1,blue);rect(c,x-3,y-28,6,1,blue);
  }else if(kind==='work'){
    rect(c,x-4,y-31,8,5,green);rect(c,x-2,y-30,4,1,'#fff0d2');rect(c,x-1,y-28,1,1,'#fff0d2');
  }else{
    for(const i of [-3,0,3])rect(c,x+i,y-30,2,2,orange);
  }
}

function playerMarker(c,x,y){
  const edge='#12392e', green='#63ed72';
  rect(c,x-3,y-40,7,5,edge);
  rect(c,x-6,y-36,13,3,edge);
  for(let step=1;step<=5;step++)rect(c,x-6+step,y-34+step,13-step*2,1,edge);
  rect(c,x-2,y-39,5,5,green);
  rect(c,x-4,y-35,9,2,green);
  for(let step=1;step<=4;step++)rect(c,x-4+step,y-34+step,9-step*2,1,green);
  rect(c,x-1,y-38,2,3,'#c5ff9c');
}

function weatherLayer(c,t,phase,weather,blackout,reduced){
  if(weather!=='clear')rect(c,0,0,MAP_W,MAP_H,weather==='cloudy'?'#354a5a24':'#343c5d36');
  if((weather==='rain'||weather==='storm')&&!reduced){
    const storm=weather==='storm';
    for(let i=0;i<(storm?83:53);i++){
      const x=(i*73+Math.floor(t/(storm?19:28)))%MAP_W;
      const y=(i*37+Math.floor(t/(storm?9:14)))%MAP_H;
      rect(c,x,y,1,storm?5:4,storm?'#c3d4e89e':'#c9e2dde0');
      if(storm||i%3===0)rect(c,x-1,y+3,1,3,'#cedae369');
      if(i%5===0&&y>210)rect(c,x-2,y+1,4,1,'#787fa6a7');
    }
    const strike=t%7400;
    if(storm&&strike>6150&&strike<6270){
      rect(c,0,0,MAP_W,MAP_H,'#ccd8fb23');
      const x=53+(Math.floor(t/7400)*71)%285;
      poly(c,[[x,0],[x+5,0],[x-3,19],[x+4,18],[x-12,40],[x-6,23],[x-11,24]],'#dfe3edaa');
    }
  }
  if(phase===3)rect(c,0,79,MAP_W,MAP_H-79,'#122c5140');
  if(blackout){
    rect(c,0,0,MAP_W,MAP_H,'#151b3e75');
    for(const [u,v] of [[2,1],[7,1],[11,2]]){
      const [x,y]=xy(u+.5,v+.25,15);
      rect(c,x-5,y-3,12,8,'#c955441d');
      rect(c,x-2,y-1,6,3,'#dd644b5a');
      rect(c,x,y,2,1,'#ffc181');
    }
  }
}

const workplaceCast=['coworker','specialist','supervisor','apprentice'];

function newActors(plan,offset,members,generation){
  if(!plan)return npcStarts.map(([u,v],i)=>{
    const kind=kinds[i],resident=districtResident(generation,kind);
    return {u,v,kind,look:resident,route:[],facing:1,next:offset+800+i*620,wave:0,i};
  });
  if(plan.interior==='room')return [];
  if(plan.interior==='hospital')return [{
    u:9,v:3,seat:[9,3],lane:[6,5],kind:'specialist',route:[],facing:-1,next:offset+2600,
    wave:0,i:0,working:true,thought:offset+950,thoughtKind:'talk',nurse:true,
  }];
  const open=plan.desks.slice(1,members?members.length+1:undefined);
  return open.map(({seat,type},i)=>{
    const [u,v]=seat;
    const lane=[Math.min(13,u+1),Math.min(10,v+2)];
    const initial=i%2===0?seat:lane;
    const employee=members?.[i];
    const look=employee?staffLook(employee.id):null;
    return {
      u:initial[0],v:initial[1],seat,lane,kind:employee?'staff-'+employee.id:workplaceCast[i],route:[],look,
      facing:i%2===0?1:-1,next:offset+2500+i*780,wave:0,i,
      working:i%2===0,seated:plan.layout.seated,thought:offset+720+i*1200,
      thoughtKind:['monitor','map','catalog','jewel','press','meeting'].includes(type)?'idea':'work',
    };
  });
}

function path(a,b,obstacles=blocked){
  const sx=Math.max(0,Math.min(13,Math.round(a.u))),sy=Math.max(1,Math.min(11,Math.round(a.v)));
  let target=[Math.max(0,Math.min(13,Math.round(b[0]))),Math.max(1,Math.min(11,Math.round(b[1])))];
  if(obstacles.has(target.join(','))){
    const [u,v]=target;
    target=[[u,v+1],[u+1,v],[u,v-1],[u-1,v]].find(([x,y])=>x>=0&&x<=13&&y>=1&&y<=11&&!obstacles.has(x+','+y))??target;
  }
  const start=sx+','+sy, queue=[[sx,sy]], parents=new Map([[start,null]]);
  const locked=(u,v)=>u<0||u>13||v<1||v>11||obstacles.has(u+','+v);
  for(let i=0;i<queue.length;i++){
    const [u,v]=queue[i], key=u+','+v;
    if(u===target[0]&&v===target[1]){
      const steps=[];
      let p=key;
      while(p!==start){steps.push(p.split(',').map(Number));p=parents.get(p);}
      return steps.reverse();
    }
    for(const [nu,nv] of [[u-1,v],[u+1,v],[u,v-1],[u,v+1]]){
      const nk=nu+','+nv;
      if(!locked(nu,nv)&&!parents.has(nk)){parents.set(nk,key);queue.push([nu,nv]);}
    }
  }
  return [];
}
function walk(person, dt) {
  const target=person.route[0];
  if(!target) return;
  const du=target[0]-person.u,dv=target[1]-person.v,len=Math.hypot(du,dv), step=dt*3.0;
  if(Math.abs(du-dv)>.04)person.facing=du-dv<0?-1:1;
  if(len<=step){[person.u,person.v]=person.route.shift();return;}
  person.u+=du*step/len;person.v+=dv*step/len;
}
function pixels(c,x,y,mode,t) {
  const color=mode==='tired'?'#b7d0de':mode==='happy'?'#ffba69':'#fff0b8';
  rect(c,x,y,1,5,color);rect(c,x-2,y+2,5,1,color);
  if(t%2)rect(c,x+5,y+6,2,2,color);
}

function originItem(c,x,y,kind,facing=1,bob=0,behind=false){
  if(![0,1,2].includes(kind)||behind!==(kind===0))return;
  c.save();
  c.translate(Math.round(x),Math.round(y+bob));
  c.scale(facing<0?-1:1,1);
  if(kind===0){
    rect(c,-13,-17,7,12,'#263953');
    rect(c,-12,-16,5,9,'#437c8b');
    rect(c,-12,-12,4,4,'#6db3b0');
    rect(c,-11,-13,3,1,'#f7da93');
    rect(c,-12,-19,4,2,'#263953');
  }else if(kind===1){
    rect(c,6,-12,10,7,'#332b3c');
    rect(c,7,-11,8,3,'#cc8d56');
    rect(c,8,-14,8,7,'#27374c');
    rect(c,9,-13,6,4,'#627e9c');
    rect(c,11,-12,3,1,'#d0e1e9');
    rect(c,8,-8,8,1,'#afc1d1');
  }else{
    rect(c,6,-14,8,8,'#243a57');
    rect(c,7,-13,6,6,'#f0bc65');
    rect(c,8,-12,5,5,'#fff1c9');
    rect(c,9,-11,3,1,'#7e8fa4');
    rect(c,9,-9,2,1,'#7e8fa4');
    rect(c,7,-13,1,6,'#bf755e');
  }
  c.restore();
}

export function portrait(canvas,kind,large=false,generation=1,gender=''){
  canvas.width=large?96:32;canvas.height=large?36:32;
  const ctx=canvas.getContext('2d'), g=typeof kind==='number'?colors[kind]:'#c5dcee';
  ctx.imageSmoothingEnabled=false;
  rect(ctx,0,0,canvas.width,canvas.height,g);
  if(large) {
    for(let i=0;i<9;i++) {
      const height=3+i*11%13;
      rect(ctx,i*11,36-height,10,height,['#709ab4','#7daac0','#92b8cc'][i%3]);
    }
    rect(ctx,0,32,96,4,'#637d9c');
    rect(ctx,67,8,18,1,'#e9f8ff');
    rect(ctx,74,6,15,1,'#e9f8ff');
  }
  const x=canvas.width/2,y=large?31:28;
  originItem(ctx,x,y,kind,1,0,true);
  const look=typeof kind==='string'&&kind.startsWith('staff-')?staffLook(kind.slice(6)):districtResident(generation,kind);
  drawPerson(ctx,x,y,look?.kind??kind,{frame:1,mood:'happy',uniform:look?.uniform,gender});
  originItem(ctx,x,y,kind);
}

const knownLocals=new Set(kinds.slice(0,3));

function activityFamily(id){
  if(['rest','learn','health-rest'].includes(id)||id.startsWith('shop-'))return 'room';
  if(id==='health-clinic'||id.startsWith('hospital-'))return 'hospital';
  if(id==='health-leave')return 'job';
  if(id.startsWith('job-')||id==='work-shift')return 'job';
  if(id.startsWith('business-'))return 'business';
  return dailyActivity(id)?.location??'home';
}

function activityPose(id){
  return ['rest','health-rest','health-clinic','life-reading'].includes(id)?'tired':'work';
}

function gamePhase(hour,slot){
  if(!Number.isFinite(hour))return slot>=2?2:slot===1?1:0;
  if(hour<5.5||hour>=19.5)return 3;
  if(hour<10.5)return 0;
  if(hour<16.5)return 1;
  return 2;
}

function drawHomePet(c,pet,u,v,frame,resting){
  const [x,y]=xy(u+.5,v+.5);
  const dog=pet.kind==='dog';
  const bod=dog?'#c48156':'#e3c18b';
  const coat=dog?'#f1b476':'#f9e8c7';
  const outline='#513d3b';
  const y0=y+(resting?2:frame%2);
  ground(c,u+.13,v+.19,.72,.58,'#6d645b66');
  rect(c,x-6,y0-8,11,7,outline);rect(c,x-5,y0-7,10,5,bod);
  rect(c,x+2,y0-11,7,9,outline);rect(c,x+3,y0-10,5,6,coat);
  rect(c,x+7,y0-8,4,4,dog?outline:coat);
  rect(c,x+6,y0-8,1,1,outline);
  if(dog){
    rect(c,x+2,y0-12,3,5,outline);rect(c,x+3,y0-11,2,4,'#85543c');
    rect(c,x-9,y0-8-frame%2,4,2,bod);
  }else{
    rect(c,x+2,y0-13,2,4,outline);rect(c,x+6,y0-13,2,4,outline);
    rect(c,x-9,y0-10-frame%2,2,6,outline);rect(c,x-8,y0-9-frame%2,2,4,bod);
  }
  if(resting){
    rect(c,x+11,y0-12,3,1,'#767ca1');rect(c,x+13,y0-14,3,1,'#767ca1');
  }else{
    rect(c,x-4,y0-2,2,3,outline);rect(c,x+4,y0-2,2,3,outline);
  }
}

function homePetActor(run,plan,t,reduced){
  const pet=run?.homeLife?.pet;
  if(!pet||plan?.interior!=='room')return null;
  const resting=Boolean(pet.sickSince || pet.careUntil>=run.day);
  const [[a,b],[d,e]]=plan.petPath??[[8,6],[9,6]];
  const trip=(t%6600)/3300;
  const progress=resting||reduced?0:1-Math.abs(1-trip);
  const u=a+(d-a)*progress,v=b+(e-b)*progress;
  const frame=reduced||resting?0:Math.floor(t/165);
  return {u,v,draw:c=>drawHomePet(c,pet,u,v,frame,resting)};
}

const parkedCar = {
  u:5.5,v:10.6,
  draw(c){
    block(c,5.1,10.1,1.85,.92,5,'#77c6ca','#39767f','#274a5a');
    block(c,5.54,10.2,.94,.71,6,'#a5dae0','#2a566b','#244654',5);
    block(c,5.59,10.22,.82,.15,2,'#b5e8ea','#3a798e','#305c72',8);
    const [x,y]=xy(6.3,10.93,.8);
    rect(c,x-12,y-3,5,4,'#253643');rect(c,x+2,y+4,5,4,'#253643');
    rect(c,x+7,y-1,3,2,'#ffdf80');
  },
};

export class World {
  constructor(canvas,{onTalk=()=>{}, title=false, reduced=false}={}){
    this.canvas=canvas;this.title=title;this.reduced=reduced;this.onTalk=onTalk;
    this.background=document.createElement('canvas');
    this.background.width=canvas.width=MAP_W;
    this.background.height=canvas.height=MAP_H;
    this.context=canvas.getContext('2d');
    this.context.imageSmoothingEnabled=false;
    this.background.getContext('2d').imageSmoothingEnabled=false;
    this.player={u:7,v:7,kind:0,facing:1,route:[],activity:'idle',until:0};
    this.options={};
    this.sceneKey='';
    this.last=performance.now();
    this.started=this.last;
    this.skyline=new Image();
    this.skyline.onload=()=>{
      this.backgroundKey='';
      this.refresh(performance.now());
    };
    this.skyline.src=assetUrl('sprites/skyline.png');
    this.raven=new Image();
    this.raven.src=assetUrl('sprites/raven.png');
    this.interiorAssets=Object.fromEntries(interiorSpriteNames.map(name=>{
      const image=new Image();
      image.src=assetUrl('sprites/'+name+'.png');
      return [name,image];
    }));
    this.pointer=(e)=>this.select(e);
    this.key=(e)=>this.control(e);
    if(!title){canvas.addEventListener('pointerdown',this.pointer);canvas.addEventListener('keydown',this.key);}
    this.tick=this.tick.bind(this);
    this.set(null,0);
    this.animation=requestAnimationFrame(this.tick);
  }
  destroy(){
    cancelAnimationFrame(this.animation);
    this.skyline.onload=null;
    this.canvas.removeEventListener('pointerdown',this.pointer);
    this.canvas.removeEventListener('keydown',this.key);
  }
  set(run,origin=0,options={}){
    this.run=run;
    this.player.kind=origin;
    this.options=options;
    this.refresh(performance.now());
    if(run?.activity&&this.activityRun!==run.activity){
      this.activityRun=run.activity;
      this.route(this.player,this.plan?.playerSpot??spots[run.activity.id]??[7,7]);
    }
    if(!run?.activity)this.activityRun=null;
  }
  refresh(now){
    const {location='auto',sceneId,level,hour}=this.options;
    const homeOnly=this.title;
    let destination=location;
    if(!homeOnly&&location==='auto'&&!sceneId){
      if(this.run?.activity)destination=activityFamily(this.run.activity.id);
      else if(this.activityScene?.until>now)destination=this.activityScene.family;
    }
    const scene=homeOnly?getWorldScene(null,'home'):getWorldScene(this.run,destination,sceneId,level);
    const nextKey=scene.id+':'+scene.level;
    this.phase=gamePhase(hour,this.run?.slot??0);
    this.weather=this.options.weather??(this.run?.day===12?'rain':'clear');
    this.blackout=Boolean(this.options.blackout||this.weather==='blackout');
    if(this.weather==='blackout')this.weather='clear';
    if(this.sceneKey!==nextKey){
      this.sceneKey=nextKey;
      this.scene=scene;
      this.plan=scene.family==='home'?null:interiors[scene.family]?interiorPlan(scene,this.interiorAssets):workPlan(scene);
      this.castKey=null;
      this.destination=null;
      const initial=this.plan?.entry??(this.plan?[this.plan.u0+1,this.plan.v0+this.plan.width]:[7,7]);
      [this.player.u,this.player.v]=initial;
      this.player.route=[];
      this.player.activity='idle';
      this.player.until=0;
      if(this.run?.activity)this.route(this.player,this.plan?.playerSpot??spots[this.run.activity.id]??[7,7]);
    }
    const members=scene.family==='business'&&scene.id===this.run?.businessId?staffRoster(this.run):null;
    const generation=this.run?.lineage?.generation??1;
    const castKey=nextKey+':'+generation+(members?':owned:'+members.map(row=>row.id).join(','):'');
    if(this.castKey!==castKey){
      this.castKey=castKey;
      this.npcs=newActors(this.plan,now-this.started,members,generation);
    }
    const pictureKey=nextKey+':'+this.phase+':'+this.blackout+(this.plan?.interior?':'+this.weather:'');
    if(pictureKey!==this.backgroundKey){
      this.backgroundKey=pictureKey;
      const c=this.background.getContext('2d');
      if(this.plan?.interior)interior(c,this.plan,this.phase,this.weather,this.blackout);
      else{
        neighborhood(c,this.phase,this.title,this.skyline);
        if(this.plan)facility(c,this.plan,this.blackout);else wall(c);
      }
    }
  }
  route(actor,way){actor.route=path(actor,way,this.plan?.occupied??blocked);}
  action(id,ok=true,delta=0,options={}){
    const now=performance.now();
    const p=this.player;
    if(this.options.location===undefined||this.options.location==='auto'){
      this.activityScene={family:activityFamily(id),until:now+Math.max(2600,options.duration??0)};
      this.refresh(now);
    }
    const way=this.plan?.playerSpot??spots[id]??[7,7];
    this.route(p,way);
    p.activity=ok?activityPose(id):'worried';
    p.until=now+Math.max(2000,1100+p.route.length*330,options.duration??0);
    if(this.activityScene)this.activityScene.until=Math.max(this.activityScene.until,p.until+250);
    this.effect={created:now,delta,ok};
  }
  respond(kind,delta=0){
    const now=performance.now();
    const npc=this.npcs.find(person=>person.kind===kind);
    if(npc){npc.wave=now+1800;npc.route=[];}
    this.player.activity='happy';
    this.player.until=now+1600;
    this.effect={created:now,delta,ok:true};
  }
  next(){
    this.activityScene=null;
    const now=performance.now();
    this.refresh(now);
    const entry=this.plan?.entry??(this.plan?[this.plan.u0+1,this.plan.v0+this.plan.width]:[7,7]);
    this.route(this.player,entry);
    this.player.activity='happy';
    this.player.until=now+1600;
  }
  greet(id){
    const n=this.npcs.find(p=>p.kind===id);
    if(n){
      n.wave=performance.now()+2100;
      n.route=[];
      n.working=false;
      if(!this.run?.activity)this.route(this.player,[n.u-1,n.v+1]);
    }
    if(knownLocals.has(id)||n?.look)this.onTalk(id);
  }
  select(e){
    const r=this.canvas.getBoundingClientRect();
    const x=(e.clientX-r.left)*MAP_W/r.width,y=(e.clientY-r.top)*MAP_H/r.height;
    const interactable=this.plan?this.npcs:this.npcs.slice(0,3);
    const npc=interactable.find(n=>{
      const [nx,ny]=xy(n.u+.5,n.v+.5);
      return Math.abs(nx-x)<13&&y>=ny-23&&y<=ny+6;
    });
    if(npc){this.greet(npc.kind);return;}
    if(this.run?.activity)return;
    const u=((x-X0)/11+(y-Y0)/5.5)/2-.5,v=((y-Y0)/5.5-(x-X0)/11)/2-.5;
    const plan=this.plan;
    if(plan?.interior&&(u<plan.u0-.5||u>=plan.u0+plan.width-.5||v<plan.v0-.5||v>=plan.v0+plan.depth-.5))return;
    if(u>=-1&&u<=14&&v>=0&&v<=12){
      this.route(this.player,[u,v]);
      this.destination={u,v,until:performance.now()+780};
    }
  }
  control(e){
    const steps={ArrowUp:[-1,-1],ArrowDown:[1,1],ArrowLeft:[-1,1],ArrowRight:[1,-1]};
    const d=steps[e.key];
    if(!d)return;
    e.preventDefault();
    if(!this.run?.activity)this.route(this.player,[this.player.u+d[0],this.player.v+d[1]]);
  }
  advanceCast(t,now,dt){
    const player=this.player;
    if(this.reduced){walk(player,dt*2.6);return;}
    if(this.title&&now>(player.next??0)){
      this.route(player,[[7,7],[3,5],[7,3],[11,8]][Math.floor(t/4200)%4]);
      player.next=now+4100;
    }
    for(const npc of this.npcs){
      if(npc.route.length===0&&now>npc.wave&&t>npc.next){
        if(!this.plan){
          this.route(npc,stroll[npc.i][Math.floor((t+npc.i*1300)/4200)%4]);
          npc.next=t+2400+npc.i*410;
        }else{
          const stay=npc.working||(this.blackout&&!npc.nurse);
          this.route(npc,stay?npc.lane:npc.seat);
          npc.working=!stay;
          npc.next=t+(stay?2200:5100)+npc.route.length*360;
          if(npc.working)npc.thought=t+920+npc.route.length*340;
        }
      }
      walk(npc,dt);
    }
    walk(player,dt);
  }
  drawActors(c,t,now){
    const player=this.player;
    const outage=this.blackout&&this.scene.family!=='hospital';
    const furnishings=this.plan?.objects??objects;
    const extras=[];
    const pet=homePetActor(this.run,this.plan,t,this.reduced);
    if(pet)extras.push(pet);
    if(this.run?.homeLife?.hasCar&&!this.plan)extras.push(parkedCar);
    const things=furnishings.concat(this.npcs,player,extras).sort((a,b)=>a.u+a.v-b.u-b.v);
    const thoughtQueue=[];
    for(const actor of things){
      if(actor.draw){actor.draw(c,this.run,t,outage,this.reduced);continue;}
      const [x,y]=xy(actor.u+.5,actor.v+.5);
      const moving=actor.route.length>0;
      const isPlayer=actor===player;
      const activity=isPlayer?this.run?.activity:null;
      const activeMood=activity?activityPose(activity.id):now<player.until?player.activity:null;
      const working=this.plan&&!moving&&!outage&&(isPlayer?activeMood==='work':actor.working);
      const tired=(this.run?.energy??70)<24;
      const morale=this.run?.morale??70;
      let mood='idle';
      if(outage)mood='worried';
      else if(isPlayer)mood=activeMood??(tired?'tired':morale<42?'worried':morale>=78?'happy':'idle');
      else if(now<actor.wave)mood='happy';
      else if(working||!this.plan&&(actor.i===0||actor.i===1)&&!moving)mood='work';
      if(isPlayer||working)ground(c,actor.u+.16,actor.v+.20,.68,.64,'#635c4f99');
      const seated=working&&this.plan.layout.seated;
      if(seated)chair(c,actor.u+.10,actor.v+.12);
      const accent=this.plan?.layout.theme[5],cloth=this.plan?.layout.theme[4];
      const uniform=actor.look?.uniform??(actor.nurse?{shirt:'#e9f9fa',cloth:'#528ea2',trim:'#e48390'}:!isPlayer&&accent?{shirt:accent,cloth}:undefined);
      const frame=this.reduced?0:Math.floor(t/116);
      const carry=isPlayer&&!working&&activeMood!=='tired';
      if(carry)originItem(c,x,y,actor.kind,actor.facing,moving?frame%2:0,true);
      drawPerson(c,x,y,actor.look?.kind??actor.kind,{
        facing:actor.facing,moving,frame,mood,seated,uniform,
        tool:working?accent:undefined,gender:isPlayer?this.run?.gender:undefined,
      });
      if(carry)originItem(c,x,y,actor.kind,actor.facing,moving?frame%2:0);
      if(actor.nurse){
        const hatY=y-25+(moving?frame%2:0);
        rect(c,x-4,hatY,9,5,'#437284');
        rect(c,x-3,hatY+1,7,3,'#eaf6f4');
        rect(c,x,hatY+1,1,3,'#cf697b');rect(c,x-1,hatY+2,3,1,'#cf697b');
      }
      if(moving)continue;
      const thoughtKind=outage?(isPlayer||actor.i===0?'power':null)
        :isPlayer&&((tired&&!activeMood)||activeMood==='tired')?'tired'
        :now<actor.wave?'talk'
        :working&&!isPlayer&&(t>=actor.thought&&t<actor.thought+1180)?actor.thoughtKind
        :this.weather==='storm'&&actor.i===1&&t%7500<1200?'weather'
        :null;
      if(thoughtKind)thoughtQueue.push([x-(isPlayer&&!this.title?15:6),y-4,thoughtKind]);
      else if(isPlayer&&mood!=='idle'&&!this.title)pixels(c,x+6,y-25,mood,Math.floor(t/235));
    }
    return thoughtQueue;
  }
  drawEffect(c,now){
    if(this.title||!this.effect||now-this.effect.created>=1750||!this.effect.delta)return;
    const [x,y]=xy(this.player.u+.5,this.player.v+.5);
    const offset=Math.floor((now-this.effect.created)/86);
    const text=(this.effect.delta>0?'+':'')+this.effect.delta;
    c.font='bold 10px monospace';
    c.lineWidth=2;
    c.strokeStyle='#202b35';
    c.fillStyle=this.effect.delta>0?'#e1f2b9':'#ffb092';
    c.strokeText(text,x+9,y-29-offset);
    c.fillText(text,x+9,y-29-offset);
  }
  tick(now){
    if(now-this.last<25){
      this.animation=requestAnimationFrame(this.tick);
      return;
    }
    const dt=Math.min((now-this.last)/1000,.06);
    this.last=now;
    if(this.activityScene&&now>=this.activityScene.until){this.activityScene=null;this.refresh(now);}
    const t=Math.max(0,now-this.started),c=this.context;
    this.advanceCast(t,now,dt);
    c.drawImage(this.background,0,0);
    if(!this.plan?.interior&&this.raven.naturalWidth&&!this.reduced&&this.weather!=='storm'&&this.phase!==3){
      const passage=t%20500;
      if(passage<6700){
        const x=Math.round(passage/14)-25;
        const y=22+(Math.floor(t/190)%8);
        const frame=1+Math.floor(t/90)%6;
        c.drawImage(this.raven,frame*24,0,24,20,x,y,24,20);
      }
    }
    if(this.destination&&now<this.destination.until){
      const {u,v}=this.destination;
      ground(c,Math.round(u)+.21,Math.round(v)+.21,.58,.58,'#f5c77d');
      ground(c,Math.round(u)+.3,Math.round(v)+.3,.40,.40,'#647b6e');
    }
    const thoughts=this.drawActors(c,t,now);
    if(!this.reduced&&!this.blackout&&(!this.plan||this.plan.layout.anchor==='coffee')){
      for(let i=0;i<4;i++){
        const [x,y]=this.plan?xy(this.plan.u0+1.5,this.plan.v0+1.45,20):xy(4.62,3.42,24);
        const dy=Math.floor((t/115+i*3)%14);
        rect(c,x+(i%2?1:-1)+Math.floor(dy/4),y-dy,2,2,'#fff5db77');
      }
    }
    if(!this.plan?.interior)weatherLayer(c,t,this.phase,this.weather,this.blackout,this.reduced);
    for(const [x,y,kind] of thoughts)thought(c,x,y,kind);
    this.drawEffect(c,now);
    if(this.run&&!this.title){
      const [x,y]=xy(this.player.u+.5,this.player.v+.5);
      playerMarker(c,x,y);
    }
    this.animation=requestAnimationFrame(this.tick);
  }
}
