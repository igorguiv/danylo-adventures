'use strict';
const $=s=>document.querySelector(s),cv=$('#cv'),mc=$('#mc'),cx=cv.getContext('2d'),gm=mc.getContext('2d');
const W=180,H=270,GY=200,FY=238;cv.width=mc.width=W;cv.height=mc.height=H;
let g=cx,S,snd=true,T=0,sel=null,parts=[],AC,fade=0,pend=null,lightT=-99,stairT=-99,jumpT=0,lastT=0,fc=1,cur,pg=0,SD=[0,0,0,0];
// ---------- sound ----------
function sfx(k){if(!snd)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state=='suspended')AC.resume();
const P={click:[[440,.05]],find:[[660,.08],[880,.12]],craft:[[330,.08],[440,.08],[660,.15]],ok:[[523,.1],[659,.1],[784,.3]],talk:[[300,.04]],open:[[200,.1,'sawtooth'],[400,.18,'sawtooth']],no:[[150,.2]]}[k]||[];
let t=AC.currentTime;P.forEach(([f,d,w])=>{const o=AC.createOscillator(),v=AC.createGain();o.type=w||'square';o.frequency.value=f;v.gain.setValueAtTime(.07,t);v.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(v);v.connect(AC.destination);o.start(t);o.stop(t+d);t+=d*.9})}catch(e){}}
// ---------- textures & icons ----------
const tc={};
function tex(c,n=3){const k=c+n;if(tc[k])return tc[k];const o=document.createElement('canvas');o.width=o.height=16;const x=o.getContext('2d');x.fillStyle=c;x.fillRect(0,0,16,16);let s=n*977+c.charCodeAt(1)*31;
for(let i=0;i<44;i++){s=(s*9301+49297)%233280;const a=s/233280;s=(s*9301+49297)%233280;const b=s/233280;x.fillStyle=i%2?'rgba(0,0,0,.16)':'rgba(255,255,255,.12)';x.fillRect(a*15|0,b*15|0,2,2)}
x.strokeStyle='rgba(0,0,0,.25)';x.strokeRect(.5,.5,15,15);return tc[k]=o}
const IT={stick:['Палиця','#8b5a2b','s'],wood:['Дошки','#b8945f'],coal:['Вугілля','#2b2b2b'],redstone:['Редстоун','#d11f1f'],bolt:['Болт','#9aa0a6','o'],gear:['Шестерня','#c9ced3','o'],egg:['Яйце','#f3ead2','o'],pumpkin:['Гарбуз','#e8801a'],stairs:['Сходи','#a8a8a8'],campfire:['Багаття','#e8501a','o'],device:['Пристрій','#b22222'],pie:['Пиріг','#d9822b','o'],torch:['Факел','#f5b400','s'],key:['Ключ вежі','#d4af37','s'],parts:['Деталі','#7fa8c9','o'],pearl:['Перлина','#b57aff','o']};
const ico={},icu={};
function icoC(id){if(ico[id])return ico[id];const[,c,sh]=IT[id],o=document.createElement('canvas');o.width=o.height=16;const x=o.getContext('2d');
if(sh=='s'){x.fillStyle=c;for(let i=0;i<12;i++)x.fillRect(2+i,13-i,2,2)}else if(sh=='o'){x.fillStyle=c;x.beginPath();x.arc(8,8,6,0,7);x.fill();x.fillStyle='rgba(0,0,0,.3)';x.fillRect(7,4,3,8);x.fillRect(4,7,8,3)}else x.drawImage(tex(c,5),1,1,14,14);return ico[id]=o}
const icoU=id=>icu[id]||(icu[id]=icoC(id).toDataURL());
// ---------- draw helpers ----------
const sky=(a,b)=>{const r=g.createLinearGradient(0,0,0,H);r.addColorStop(0,a);r.addColorStop(1,b);g.fillStyle=r;g.fillRect(0,0,W,H)};
function area(x,y,w,h,c,n=3){const t=tex(c,n);for(let i=0;i<w;i+=16)for(let j=0;j<h;j+=16){const a=Math.min(16,w-i),b=Math.min(16,h-j);g.drawImage(t,0,0,a,b,x+i,y+j,a,b)}}
const glow=(x,y,r,c,a)=>{const q=g.createRadialGradient(x,y,1,x,y,r);q.addColorStop(0,`rgba(${c},${a})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)};
function flame(x,y,s=1){const r=Math.random()*2;g.fillStyle='#ff7a1a';g.fillRect(x-4*s,y-9*s-r,8*s,9*s+r);g.fillStyle='#ffd84a';g.fillRect(x-2*s,y-6*s,4*s,6*s)}
const lamp=(x,y)=>{g.fillStyle='#6b4a2b';g.fillRect(x-1,y-22,3,22);flame(x,y-22,.7);glow(x,y-26,38,'255,150,50',.32)};
const stars=n=>{for(let i=0;i<n;i++){g.fillStyle=`rgba(255,255,255,${.3+.6*Math.abs(Math.sin(T+i))})`;g.fillRect(i*37%W,i*29%110,1,1)}};
function tree(x,s=1){g.fillStyle='#4a331c';g.fillRect(x-4*s,GY-50*s,8*s,50*s);const o=Math.sin(T*1.5+x)*1.5;area(x-20*s+o,GY-70*s,40*s,16*s,'#1f5a2a',4);area(x-20*s+o,GY-86*s,40*s,16*s,'#1f5a2a',5);area(x-12*s+o,GY-102*s,24*s,16*s,'#2a7a38',6)}
function burst(x,y,c,n,sp=50){for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*sp,vy:-Math.random()*sp-8,l:.5+Math.random()*.6,c})}
function pp(dt){parts=parts.filter(p=>(p.l-=dt)>0);parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=90*dt;g.globalAlpha=Math.min(1,p.l*2);g.fillStyle=p.c;g.fillRect(p.x,p.y,2,2)});g.globalAlpha=1}
function atmo(){g.fillStyle='rgba(180,200,255,.06)';for(let i=0;i<4;i++)g.fillRect((T*6+i*70)%260-60,GY-30+i*24,90,9);
for(let i=0;i<16;i++){g.fillStyle='rgba(255,255,220,.45)';g.fillRect((i*47+T*3*(1+i%3))%W,(i*61+Math.sin(T+i)*8+T*(i%4)*2)%H,1,1)}
const r=g.createRadialGradient(W/2,H/2,H*.25,W/2,H/2,H*.75);r.addColorStop(0,'rgba(0,0,20,0)');r.addColorStop(1,'rgba(0,0,20,.6)');g.fillStyle=r;g.fillRect(0,0,W,H)}
// ---------- characters ----------
function danilo(x,y,w,f){const j=T<jumpT?-Math.abs(Math.sin(T*12))*9:0,b=Math.sin(T*2)*.8,s=w?Math.sin(T*14)*4:0;y+=j;
g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x-8,y-j-1,16,3);const r=(c,a,bb,ww,h)=>{g.fillStyle=c;g.fillRect(x+a,y+bb,ww,h)};
r('#7a5a45',-6+s*.4,-12,5,9);r('#7a5a45',1-s*.4,-12,5,9);r('#f4f4f4',-7+s*.4,-4,6,4);r('#f4f4f4',1-s*.4,-4,6,4);r('#4a5a78',-7+s*.4,-2,6,1);r('#4a5a78',1-s*.4,-2,6,1);
r('#f0e0c0',-7,-24+b,14,13);r('#e2d0a8',-3,-24+b,6,3);r('#f0e0c0',-10,-23+b+s*.3,3,11);r('#f0e0c0',7,-23+b-s*.3,3,11);r('#f0c8a8',-10,-12+b+s*.3,3,3);r('#f0c8a8',7,-12+b-s*.3,3,3);
r('#f0c8a8',-7,-37+b,14,13);r('#6b4a2b',-7,-38+b,14,5);r('#6b4a2b',-7,-37+b,2,6);r('#6b4a2b',5,-37+b,2,6);
if(T%3.4<.14){r('#5a4030',-5,-30+b,3,1);r('#5a4030',2,-30+b,3,1)}else{r('#fff',-5,-31+b,3,3);r('#fff',2,-31+b,3,3);const p=f>0?1:0;r('#5f87a6',-5+p,-30+b,2,2);r('#5f87a6',2+p,-30+b,2,2)}
r('#ecaa96',-6,-28+b,2,2);r('#ecaa96',4,-28+b,2,2);r('#c97a6a',-2,-27+b,4,1)}
function mob(t,x,y){const b=Math.sin(T*2+x)*.8,r=(c,a,bb,w,h)=>{g.fillStyle=c;g.fillRect(x+a,y+bb+(bb<-14?b:0),w,h)};
g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x-9,y-1,18,3);
if(t=='villager'){r('#6b4a2b',-7,-26,14,24);r('#8a6a40',-8,-22,16,5);r('#c9956c',-7,-40,14,14);r('#a8744f',-2,-33,4,8);r('#3a2a1a',-6,-36,12,2);r('#2e7d32',-5,-34,3,2);r('#2e7d32',2,-34,3,2)}
if(t=='golem'){r('#cfcfcf',-14,-40,28,22);r('#b8b8b8',-8,-54,16,14);r('#9c7b5f',-2,-46,4,7);r('#c33',-5,-50,3,2);r('#c33',2,-50,3,2);r('#c0c0c0',-21,-42,7,30);r('#c0c0c0',14,-42,7,30);r('#a8a8a8',-9,-18,7,18);r('#a8a8a8',2,-18,7,18);r('#3a8f3a',-12,-36,3,16);r('#e83a6a',-14,-39,5,5)}
if(t=='creeper'){r('#4caf50',-6,-22,12,22);r('#3d9341',-6,-8,12,2);r('#4caf50',-7,-38,14,14);r('#111',-5,-34,3,3);r('#111',2,-34,3,3);r('#111',-2,-31,4,5);r('#111',-4,-28,2,3);r('#111',2,-28,2,3)}
if(t=='tele'){r('#1a1020',-5,-54,10,9);r('#1a1020',-5,-45,10,22);r('#1a1020',-4,-23,3,23);r('#1a1020',1,-23,3,23);r('#1a1020',-8,-45,3,28);r('#1a1020',5,-45,3,28);r('#d070ff',-4,-50,3,2);r('#d070ff',1,-50,3,2)}
if(t=='inv'){r('#f2f2f2',-7,-26,14,24);r('#7a5a45',-6,-2,5,2);r('#7a5a45',1,-2,5,2);r('#f0c8a8',-7,-40,14,14);r('#c0392b',-9,-45,18,6);r('#c0392b',-9,-42,3,6);r('#444',-7,-36,14,4);r('#6cf',-6,-35,4,2);r('#6cf',2,-35,4,2);r('#bbb',9,-18,5,5)}
if(t=='wolf'){r('#9a9a9a',-10,-14,20,9);r('#9a9a9a',8,-20,10,10);r('#777',9,-23,3,4);r('#777',15,-23,3,4);r('#222',14,-16,2,2);r('#9a9a9a',-9,-5,4,5);r('#9a9a9a',5,-5,4,5);r('#9a9a9a',-14,-20+Math.sin(T*8)*2,4,9)}
if(t=='chicken'){r('#fff',-6,-11,11,9);r('#fff',3,-17,7,8);r('#f5a623',10,-14,3,2);r('#d33',5,-19,3,3);r('#111',7,-15,1,1);r('#f5a623',-3,-2,2,2);r('#f5a623',1,-2,2,2)}}
const fig=(fn,x,y,s=1.3)=>{g.save();g.translate(x,y);g.scale(s,s);fn();g.restore()};
const PT={'Данило':'dan','Данило (дорослий)':'dan','Фермер':'villager','Голем':'golem','Винахідник':'inv','Мандрівник':'tele','Капосник':'creeper','Курка':'chicken','Вовк':'wolf'};
function portrait(){const c=$('#pt');if(!c)return;const o=g,k=c.getContext('2d');g=k;k.fillStyle='#16224a';k.fillRect(0,0,56,64);const t=PT[cur&&cur.who];k.save();k.translate(28,62);k.scale(1.05,1.05);if(t=='dan')danilo(0,0,0,1);else if(t)mob(t,0,0);k.restore();g=o}
// ---------- locations ----------
const SH={plaza:'Площа',farm:'Город',alley:'Провулок',ledge:'Уступ',mine:'Шахта',forest:'Галявина',tower:'Вежа',work:'Майстерня',vault:'Сховище'};
const X=(id,to,x,y,ar,lb,o={})=>({id,k:'exit',to,x,y,ar,lb,...o});
const LOC={
plaza:{n:'Площа біля фонтану',draw(){sky('#121c46','#7a6aa6');g.fillStyle='#f4f1d0';g.fillRect(138,26,18,18);glow(147,35,44,'200,210,255',.25);stars(24);
area(0,96,46,GY-96,'#2c3454',20);area(-4,86,54,12,'#3a2440',21);area(10,130,10,12,'#ffd86a',22);area(28,130,10,12,'#ffd86a',22);glow(24,136,28,'255,210,100',.2);area(50,124,36,GY-124,'#252c4a',23);area(46,114,44,10,'#3a2440',24);
area(0,GY,W,H-GY,'#59606f',1);area(24,GY-12,72,14,'#8d8d98',25);area(34,GY-26,52,14,'#9a9aa8',26);g.fillStyle='#5aa8ff';g.fillRect(38,GY-24+Math.sin(T*3),44,5);area(54,GY-70,12,46,'#a0a0ae',27);area(50,GY-76,20,6,'#555');
area(128,GY-84,52,84,'#6a6a78',28);area(128,GY-88,52,6,'#4a7a3a',29);const p=S.f.stairs?Math.min(3,(T-stairT)/.4):0;for(let i=0;i<p;i++)area(80+i*16,GY-28*(i+1),16,28*(i+1),'#a8a8b8',30);lamp(10,GY+6);lamp(120,GY+6)},
hs:[{id:'dust',k:'clue',x:34,y:232,c:'dust',t:'Червоний пил! Схоже на редстоун. Він тягнеться доріжкою кудись у бік шахти...'},{id:'branch',k:'clue',x:104,y:240,c:'branch',t:'Обгоріла гілка. Хтось ніс факел... або відбивався вогнем від чогось.'},{id:'prints',k:'clue',x:70,y:244,c:'prints',t:['Відбитки взуття з ромбовим візерунком — свіжі, чіткі.','Дивно: схоже, їх лишила людина, а не мешканець села. Хто ж це?']},
{id:'ped',k:'obj',x:60,y:GY-30,w:30,h:70,t:'Постамент порожній. Тут сяяв Смарагд — серце села. Без нього ночами тут страшно.'},{id:'wolf',k:'npc',ch:'wolf',x:128,y:244,d:'wolf'},
X('e1','farm',16,150,'◀','Город'),X('e2','alley',164,224,'▶','Провулок'),X('e3','ledge',96,120,'▲','Уступ',{ax:50,req:'stairs',nt:'Надто високо! Потрібні Сходи.',use:{stairs:()=>placeStairs()}})]},
farm:{n:'Город і ферма',draw(){sky('#2a2050','#e0885a');glow(90,150,100,'255,160,90',.25);area(-10,90,70,110,'#5a2f2a',31);area(-14,76,78,16,'#2a1a22',32);area(18,130,16,14,'#ffd070',22);area(0,GY,W,H-GY,'#3f6a2f',1);
for(let x=0;x<W;x+=40){area(x,GY-14,5,24,'#6b4a2b',33);area(x,GY-8,40,4,'#a8804f',34)}for(let i=0;i<6;i++)area(10+i*28,GY+44,16,12,'#e8801a',35);
g.fillStyle='#6b4a2b';g.fillRect(139,GY-50,4,50);g.fillRect(124,GY-38,34,4);area(130,GY-66,20,16,'#e8c870',36);g.fillStyle='#7a3a1a';g.fillRect(127,GY-72,26,6);g.fillRect(133,GY-80,14,8)},
hs:[{id:'farmer',k:'npc',ch:'villager',x:60,y:238,d:'farmer'},{id:'hen',k:'npc',ch:'chicken',x:100,y:244,d:'chicken'},{id:'sc',k:'clue',x:141,y:GY-30,c:'d1',t:'На опудалі висить табличка з великою цифрою: 7. Хтось причепив її вночі...'},
{id:'s1',k:'item',i:'stick',x:30,y:226},{id:'s2',k:'item',i:'stick',x:84,y:228},{id:'w1',k:'item',i:'wood',x:130,y:236},{id:'p1',k:'item',i:'pumpkin',x:50,y:262},
X('e1','plaza',164,150,'▶','Площа')]},
alley:{n:'Темний провулок',draw(){area(0,0,W,GY,'#3a3a48',40);for(let x=8;x<W;x+=60){area(x,50,34,60,'#22222e',41);glow(x+17,80,32,'120,140,255',.12)}area(0,GY,W,H-GY,'#2a2a34',42);area(130,GY-26,22,26,'#6b4a2b',43);area(20,GY-20,18,20,'#6b4a2b',44);
if(S.f.lit){g.fillStyle='#6b4a2b';g.fillRect(80,GY+30,20,5);flame(90,GY+30,1.6);if(Math.random()<.3)burst(90+Math.random()*10-5,GY+20,'#ffb02e',1,30)}},
post(){const a=S.f.lit?Math.max(0,.94-(T-lightT)*.7):.94;if(a>0){const r=g.createRadialGradient(S.x,FY-20,8,S.x,FY-20,60);r.addColorStop(0,`rgba(0,0,12,${a*.15})`);r.addColorStop(1,`rgba(0,0,12,${a})`);g.fillStyle=r;g.fillRect(0,0,W,H)}if(S.f.lit)glow(90,GY+26,100,'255,160,40',.3)},
hs:[{id:'dark',k:'obj',x:90,y:240,w:90,h:80,v:()=>!S.f.lit,t:'Тут надто темно — нічого не видно! Потрібне Багаття: скрафть його й постав тут.',use:{campfire:()=>placeFire()}},
{id:'fire',k:'obj',x:90,y:GY+36,w:30,h:30,v:()=>S.f.lit,t:'Тепле, тріскуче багаття. Тіні відступили в кути.'},{id:'cr',k:'npc',ch:'creeper',x:130,y:244,d:'creeper',v:()=>S.f.lit},
{id:'hid',k:'clue',x:40,y:238,c:'d3',t:['Під каменем — схованка! Там клаптик паперу з цифрою: 1.','І ще підпис фіолетовим чорнилом: «Не шукай злодія. Шукай причину».'],v:()=>S.f.lit},
X('e1','plaza',16,150,'◀','Площа'),X('e2','forest',164,150,'▶','Галявина',{v:()=>S.f.lit})]},
ledge:{n:'Високий уступ біля млина',draw(){sky('#0e1a40','#5a5a9a');stars(30);for(let i=0;i<6;i++)area(i*34,150+i%2*10,30,50,'#1e2848',50+i);area(0,GY,W,H-GY,'#4a6a3a',1);area(54,GY-84,64,84,'#a8804f',51);area(46,GY-96,80,14,'#8b2e2e',52);area(78,GY-30,16,30,'#4a2f14',53);
g.save();g.translate(86,GY-60);g.rotate(T*.8);g.fillStyle='#e8e0c8';g.fillRect(-3,-44,6,88);g.fillRect(-44,-3,88,6);g.restore();glow(86,GY-60,40,'255,220,140',.1)},
hs:[{id:'golem',k:'npc',ch:'golem',x:30,y:240,d:'golem',use:{bolt:()=>talk(say('Голем',giveBolt()))}},{id:'w1',k:'item',i:'wood',x:150,y:240},{id:'mill',k:'clue',x:110,y:GY-8,c:'d2',t:['На стіні млина — табличка: «Лопатей: 4. Рахуй уважно, Хранителю».','Цифра 4. Таке враження, що це підказка до якогось коду...']},
X('e1','plaza',16,226,'▼','Площа',{ax:100}),X('e2','mine',164,150,'▶','Шахта')]},
mine:{n:'Стара шахта',draw(){area(0,0,W,GY,'#454552',60);area(0,GY,W,H-GY,'#33333e',61);
[[20,40,'#222'],[100,70,'#222'],[150,40,'#222'],[40,120,'#c22'],[140,100,'#c22'],[110,150,'#c22']].forEach(([x,y,c],i)=>{area(x,y,16,16,c,62+i);if(c=='#c22'){g.fillStyle=`rgba(255,90,90,${.25+.3*Math.sin(T*3+x)})`;g.fillRect(x+3,y+3,10,10)}});
for(let y=GY+10;y<H;y+=30)area(0,y,W,4,'#6b4a2b',70);lamp(14,GY+6);lamp(166,GY+6);
area(46,GY-78,48,50,'#2a2a34',71);[['#d22',56],['#2a2',70],['#26d',84]].forEach(([c,x])=>{g.fillStyle=c;g.fillRect(x,GY-62,6,6);g.fillStyle='#aaa';g.fillRect(x+2,GY-54,2,14)});
g.fillStyle='#08080f';g.fillRect(122,GY-70,8,66);if(S.clues.includes('d4'))glow(126,GY-40,26,'255,220,120',.35)},
hs:[{id:'c1',k:'item',i:'coal',x:30,y:244},{id:'c2',k:'item',i:'coal',x:80,y:250},{id:'r1',k:'item',i:'redstone',x:120,y:244},{id:'r2',k:'item',i:'redstone',x:154,y:250},
{id:'lev',k:'obj',x:70,y:GY-30,w:50,h:60,f:()=>S.f.keyDone?talk(say('Данило','Важелі вже відпрацювали своє: ключ у мене.')):leverM()},
{id:'crack',k:'obj',x:126,y:GY-4,w:26,h:80,t:'Глибока тріщина в стіні. Всередині темно — треба б Факел.',use:{torch:()=>useTorch()}},
X('e1','ledge',16,226,'◀','Уступ',{ax:140})]},
forest:{n:'Лісова галявина',draw(){sky('#0a2a2a','#3a7a6a');stars(14);tree(20,1.1);tree(60,.9);tree(130,1);tree(165,1.2);area(0,GY,W,H-GY,'#2a5a2a',1);area(32,GY+30,28,18,'#1f5a2a',80);
glow(100,GY+10,60,'180,90,255',.22);for(let i=0;i<8;i++){g.fillStyle=`rgba(255,240,120,${.4+.5*Math.sin(T*2+i)})`;g.fillRect((i*29+T*5)%W,150+i*8+Math.sin(T+i)*6,2,2)}if(Math.random()<.35)burst(100+Math.random()*10-5,FY-40,'#c060ff',1,20)},
hs:[{id:'tele',k:'npc',ch:'tele',x:100,y:236,d:'tele'},{id:'bolt',k:'item',i:'bolt',x:46,y:252},{id:'w1',k:'item',i:'wood',x:150,y:250},
{id:'tr',k:'clue',x:70,y:262,c:'tracks',t:['Ті самі ромбові відбитки! Вони йдуть від площі через провулок сюди й далі — до вежі.','Дивно: на одному з відбитків пляма від червоного пилу. Слід ведеться в обидва боки?']},
X('e1','alley',16,150,'◀','Провулок',{ax:140}),X('e2','tower',164,150,'▶','Вежа')]},
tower:{n:'Вежа Винахідника',draw(){sky('#1a1a50','#8a6ab0');stars(24);for(let i=0;i<5;i++)area(i*40,170,34,30,'#1a1630',90+i);area(54,30,72,GY-30,'#7d7d8a',91);for(let x=54;x<126;x+=24)area(x,18,12,12,'#7d7d8a',92);
area(76,GY-40,28,40,'#3a2410',93);[[70,60],[100,60],[84,96]].forEach(([x,y])=>{area(x,y,14,18,'#f5e36a',94);glow(x+7,y+9,24,'245,227,106',.2)});area(0,GY,W,H-GY,'#3a4a2e',1);area(60,GY,60,10,'#6a6a78',95)},
hs:[X('door','work',90,GY-24,'🚪','Двері',{ax:40,req:'tin',nt:'Двері вежі замкнені. Потрібен Ключ (шахта).',use:{key:()=>{del('key');S.f.tin=1;sfx('open');talk(say('Данило','Ключ повернувся — двері майстерні відчинені!'))}}}),
X('e1','forest',16,226,'◀','Галявина',{ax:140})]},
work:{n:'Майстерня Винахідника',draw(){area(0,0,W,GY,'#3a2f44',100);for(let x=0;x<W;x+=60)area(x+4,40,52,100,'#2a2234',101);area(0,GY,W,H-GY,'#4a3f3a',102);
for(let x=8;x<W;x+=40){area(x,70,30,6,'#8b5a2b',103);area(x,110,30,6,'#8b5a2b',103);g.fillStyle='#c9ced3';g.fillRect(x+4,60,8,10);g.fillStyle='#b8945f';g.fillRect(x+16,102,10,8)}
area(14,GY-62,44,62,'#6a6f7a',104);g.fillStyle=S.f.power?'#4f4':S.f.gen?'#ff4':'#f44';g.fillRect(20,GY-54,8,8);glow(24,GY-50,16,S.f.power?'80,255,80':'255,80,80',.4);
area(128,GY-46,40,46,'#4a5060',105);g.fillStyle='#ddd';g.fillRect(142,GY-30,10,10);
if(S.f.power){area(76,GY-92,36,92,'#1a1020',106);glow(94,GY-46,46,'180,90,255',.4)}else{area(76,GY-92,36,92,'#5a3a1a',107);g.fillStyle='#8b5a2b';g.fillRect(76,GY-60,36,3)}},
hs:[{id:'gen',k:'obj',x:36,y:GY,w:50,h:66,t:'Нічний Генератор мовчить. Йому треба: деталі та Пристрій.',f:()=>talk(say('Данило',S.f.power?'Генератор гуде рівно й затишно.':S.f.gen?'Деталі на місці. Не вистачає ключа запуску — Пристрою!':'Генератор зламаний: бракує деталей. Вони розкидані по майстерні.')),use:{parts:()=>{del('parts');S.f.gen=1;sfx('craft');burst(36,150,'#7fa8c9',24);talk(say('Данило','Деталі стали на місце! Генератор ледь дзижчить, але без Пристрою не запуститься.'))},device:()=>{if(!S.f.gen){sfx('no');toast('Спершу полагодь Генератор — знайди деталі.');return}del('device');S.f.power=1;sfx('open');burst(36,150,'#4f4',30,80);talk(say('Данило',['Пристрій клацнув — Генератор ожив!','Книжкова шафа посунулась. За нею відкрилась арка з гніздом у формі перлини.']))}}},
{id:'safe',k:'obj',x:148,y:GY,w:44,h:56,f:()=>S.f.pearl?talk(say('Данило','Сейф порожній. Усе цінне — у мене.')):(SD=[0,0,0,0],safeM()),t:''},
{id:'inv',k:'npc',ch:'inv',x:96,y:240,d:'inv',v:()=>!S.f.power||1},
{id:'h1',k:'ho',x:20,y:250,i:'Пружина'},{id:'h2',k:'ho',x:62,y:214,i:'Лінза'},{id:'h3',k:'ho',x:140,y:258,i:'Гвинт'},{id:'h4',k:'ho',x:166,y:222,i:'Зубчасте колесо'},{id:'h5',k:'ho',x:116,y:206,i:'Кабель'},
X('vd','vault',94,150,'🌀','Сховище',{req:'vop',nt:'У арки порожнє гніздо — потрібна Перлина.',v:()=>S.f.power,use:{pearl:()=>{del('pearl');S.f.vop=1;sfx('open');burst(94,150,'#c060ff',30);talk(say('Данило','Перлина стала в гніздо — арка сяє фіолетовим. Здається, шляху назад не буде...'))}}}),
X('e1','tower',16,226,'◀','Вихід',{ax:90})]},
vault:{n:'Таємне сховище',draw(){area(0,0,W,GY,'#1a1228',110);area(0,GY,W,H-GY,'#120c1e',111);glow(90,GY-30,100,'80,255,140',.28);glow(140,GY-40,60,'180,90,255',.3);
area(76,GY-20,28,20,'#3a3a4a',112);g.fillStyle='#3df08a';g.fillRect(84,GY-38+Math.sin(T*2)*2,12,16);g.fillStyle='#b8ffd8';g.fillRect(86,GY-36+Math.sin(T*2)*2,4,6);
for(let y=0;y<5;y++){g.fillStyle='#2a1a4a';g.fillRect(130,GY-90+y*18,6,18);g.fillRect(160,GY-90+y*18,6,18)}g.fillStyle=`rgba(190,100,255,${.5+.2*Math.sin(T*4)})`;g.fillRect(136,GY-86,24,86)},
hs:[{id:'w',k:'npc',ch:'tele',x:60,y:236,d:'final'},{id:'em',k:'obj',x:90,y:GY-14,w:36,h:44,t:'Сяючий Смарагд. Він пульсує, наче живе серце.'}]}};
// ---------- state ----------
const newS=()=>({loc:'plaza',inv:{},clues:[],f:{},seen:{plaza:1},took:{},x:90,tx:90});
const has=i=>(S.inv[i]||0)>0;
function add(i,n=1){S.inv[i]=(S.inv[i]||0)+n;renderInv()}
function del(i,n=1){S.inv[i]-=n;if(S.inv[i]<=0){delete S.inv[i];if(sel==i)sel=null}renderInv()}
const CL={dust:'Червоний пил біля постаменту',branch:'Обгоріла гілка',prints:'Ромбові відбитки взуття',night:'Уночі земля тремтіла, небо світилось фіолетовим',two:'Біля фонтану бачили двох Мандрівників',golem:'Голем ішов по слідах у ліс',vanish:'Мандрівник зник у повітрі разом зі Смарагдом',d1:'Цифра на опудалі: 7',d2:'Цифра на млині: 4',d3:'Цифра у схованці: 1',d4:'Цифра в шахтній тріщині: 3',order:'Важелі шахти: червоний → зелений → синій',tracks:'Відбитки йдуть у вежу, а на них — червоний пил',codehint:'Код сейфа — 4 цифри з опудала, млина, схованки й шахти',diary:'Щоденник з почерком, схожим на мій'};
function toast(t){const e=$('#toast');e.textContent=t;e.className='';void e.offsetWidth;e.className='on'}
function getClue(c){if(S.clues.includes(c))return;S.clues.push(c);updCnt();toast('🔎 '+CL[c]);save()}
const updCnt=()=>$('#cn').textContent=S.clues.length;
function renderInv(){const e=Object.entries(S.inv);let h=e.map(([k,n])=>`<div class="sl${sel==k?' on':''}" data-i="${k}"><img src="${icoU(k)}"><b>${n>1?n:''}</b><span>${IT[k][0]}</span></div>`).join('');for(let i=e.length;i<5;i++)h+='<div class="sl"></div>';$('#inv').innerHTML=h}
function task(){const f=S.f;return [[S.clues.length<3,'Огляни площу біля фонтану','Знайди сліди: червоний пил, гілку й відбитки.'],[!f.fm,'Розпитай мешканців','Фермер на городі (ліворуч від площі) щось чув уночі.'],[!f.stairs,'Піднятися на уступ','Скрафть Сходи (2 палиці + дошки) і постав їх біля уступу на площі.'],[!f.keyDone,'Знайди ключ у шахті','Шахта — праворуч на уступі. Порядок трьох важелів підкаже Фермер (спитай про шахту).'],[!f.lit,'Освітли Темний провулок','Багаття = дошки + вугілля. Постав його в провулку (праворуч від площі).'],[!f.gdone,'Допоможи Залізному Голему','Болт лежить у кущах на лісовій галявині.'],[!f.tin,'Відчини вежу','Використай ключ на дверях Вежі Винахідника.'],[!f.gen,'Полагодь Генератор','Знайди 5 деталей у безладі майстерні та розкажи про них Винахіднику.'],[!f.power,'Запусти Генератор','Скрафть Пристрій (шестерня + редстоун) і встав у Генератор.'],[!f.pearl,'Відкрий сейф','4 цифри: опудало, млин, схованка в провулку, тріщина в шахті (потрібен Факел).'],[!f.vop,'Відчини арку','Встав Перлину в гніздо арки.']].find(x=>x[0])||[1,'Поговори з Мандрівником','Він чекає у сховищі.']}
// ---------- save ----------
const KEY='pd2_',save=()=>{try{if(S)localStorage.setItem(KEY+'auto',JSON.stringify(S))}catch(e){}};
const rd=k=>{try{return JSON.parse(localStorage.getItem(KEY+k))}catch(e){return null}};
const enc=s=>btoa(unescape(encodeURIComponent(JSON.stringify(s)))),dec=c=>JSON.parse(decodeURIComponent(escape(atob(c.trim()))));
function start(s,intro){S=Object.assign(newS(),s);sel=null;pend=null;lightT=stairT=-99;S.tx=S.x;$('#menu').hidden=true;$('#modal').hidden=true;$('#dlg').hidden=true;$('#ln').textContent=LOC[S.loc].n;renderInv();updCnt();fade=1;
if(intro)talk(say('Данило',['Ніч. Площа. Постамент порожній — Сяючий Смарагд зник!','Я — Данило, майстер крафту й детектив. Шукатиму сліди, питатиму мешканців і збиратиму докази.','Усі кажуть: «То Винахідник!» Але докази кажуть більше, ніж чутки. Починаймо!']))}
function go(to,ax){S.loc=to;S.x=S.tx=ax||90;pend=null;S.seen[to]=1;fade=1;sfx('open');$('#ln').textContent=LOC[to].n;save()}
// ---------- dialogs ----------
const say=(who,t,c)=>({who,t,c});
function talk(n){cur=n;pg=0;sfx('talk');showDlg()}
function showDlg(){const n=cur,p=Array.isArray(n.t)?n.t:[n.t],last=pg>=p.length-1,d=$('#dlg');d.hidden=false;
d.innerHTML=`<div id="dh"><canvas id="pt" width="56" height="64"></canvas><div><i>${n.who}</i><p>${p[pg]}</p></div></div>`+(last?(n.c||[['Гаразд']]).map((c,i)=>`<button data-ch="${i}">${c[0]}</button>`).join(''):'<button data-nx="1">Далі ▶</button>')}
const back=(who,t,h)=>say(who,t,[['↩ Ще запитати',h],['Попрощатися',()=>0]]);
const hub=(who,intro,tp)=>{const h=()=>say(who,intro,[...tp.filter(t=>!t[2]||t[2]()).map(t=>[t[0],()=>back(who,t[1](),h)]),['Попрощатися',()=>0]]);return h()};
function giveBolt(){del('bolt');S.f.gdone=1;add('gear');burst(60,160,'#fff',30);sfx('ok');jumpT=T+1;return['Ой! Це мій болт?! БУМ! Рука знову цілісінька!','Тримай шестерню — вона мені зайва. Може, знадобиться в майстерні.','А ще... розкажу про ту ніч. Заходь, поговоримо.']}
function placeStairs(){del('stairs');S.f.stairs=1;stairT=T;sfx('craft');jumpT=T+1.2;burst(100,170,'#ddd',20);talk(say('Данило','Сходи стоять! Тепер можна піднятися на уступ.'))}
function placeFire(){del('campfire');S.f.lit=1;lightT=T;sfx('open');burst(90,GY+26,'#ffb02e',50,90);burst(90,GY+26,'#ff5a1a',30,60);jumpT=T+1.2;talk(say('Данило','Ура! Багаття розігнало темряву! Тепер видно схованки й прохід на галявину.'))}
function useTorch(){del('torch');getClue('d4');sfx('find');burst(126,150,'#ffd84a',20);talk(say('Данило',['Факел освітив тріщину! На камені вирізана цифра: 3.','Три, чотири, один... і ще семірка. Схоже на код від сейфа!']))}
const D={
wolf:()=>hub('Вовк','Гав! Привіт, друже.',[['🐾 Погладити',()=>{sfx('find');burst(128,200,'#ff8',10);return'Гав-гав-гав! Це найкраще, що трапилося сьогодні!']],['👃 Що ти винюхав?',()=>['Гав! Червоний пил — це редстоун. Він тягнеться до вежі й до шахти.','А ще на фонтані пахне... тобою. Чомусь. Гав?! Я теж не розумію.']]]),
chicken:()=>{if(!S.f.egg){S.f.egg=1;add('egg');sfx('find');return say('Курка','Ко-ко-ко! Тримай яйце! Тільки не кажи Лисиці!')}return say('Курка',['Ко-ко! Я не Кріпер, не бійся!','Кудах! Гарбузовий пиріг — моя мрія!','Ко! Я бачила, як хтось ніс світло.'][Math.random()*3|0])},
farmer:()=>{S.f.fm=1;return hub('Фермер','Хм-м! О, Данило! Знову з лупою? Хм-м-м... Чим допомогти?',[
['🌙 Що ти чув уночі?',()=>{getClue('night');return['Хм-м... Опівночі земля задрижала: бум-бум-бум, наче хтось ходить у залізних чоботях.','Потім у небі спалахнуло фіолетове сяйво. Не місяць і не факел. Хм-м!']}],
['🕵️ Хто міг узяти Смарагд?',()=>{getClue('two');return['Усі кажуть — Винахідник. Він вічно щось паяє, а редстоун літає по селу, як пилок.','Але я бачив біля фонтану ДВОХ у фіолетових плащах. Один високий, а другий... менший, і в якихось дивних білих черевиках.','Хм-м. Я подумав, що мені це наснилося після пирога.']}],
['🧍 Чому на опудалі цифра?',()=>['Хм-м, то Петро, мій найкращий працівник. Табличку з цифрою йому причепив хтось уночі.','Я не знімав. Раптом це важливо? Хм-м-м.']],
['⛏️ Чув щось про шахту?',()=>{getClue('order');return['Хм-м, дід розповідав: у шахті є три важелі. І відкривати їх треба за примовкою.','«Спершу колір редстоуну. Потім — колір листя. І нарешті — колір неба».','Що вони відчиняють — не знаю. Але дід казав: «Там — ключ до вежі».']}],
['🤝 Допомогти з тином',()=>{S.f.help=1;add('wood');sfx('find');return'Хм-м-м! Чудово! Тримай дошки — і дякую за допомогу.'},()=>!S.f.help],
['🥧 Пригостити пирогом',()=>{del('pie');S.f.pie=1;getClue('codehint');sfx('ok');return['Хм-м-м-м!!! Це найсмачніший пиріг у світі!','За це розкажу секрет: мій брат-замковий казав, що код того клятого сейфа ховається в чотирьох місцях: на опудалі, на млині, у схованці й у шахті.','Цифри ти знайдеш сам. Хм-м.']},()=>has('pie')&&!S.f.pie]])},
golem:()=>S.f.gdone?hub('Голем','Бум! Привіт, друже.',[['🌙 Що ти бачив тієї ночі?',()=>{getClue('vanish');return['Бум! Згадав! Я бачив Мандрівника: він ніс Смарагд до вежі. А потім — зник просто в повітрі!','А ще... бум... в нього була дуже знайома хода. Наче я бачив її тисячу разів.']}],['😀 Як рука?',()=>'Бум-ха! Як нова!']]):hub('Голем','Бум... Привіт, малий.',[['🔩 Що трапилось?',()=>['Бум... Я Залізний Голем, вартовий села.','Учора я загубив болт від лівої руки. Тепер вона теліпається: ривок-ривок.']],['🌙 Де ти був уночі?',()=>{getClue('golem');return['Бум. Я йшов по відбитках у ліс. Пам\'ятаю кущі... і спалах.','Потім — темрява. Мабуть, там і лишився болт.']}],['🔩 Віддати болт',()=>giveBolt(),()=>has('bolt')]]),
creeper:()=>hub('Капосник','Тсс-с... Привіт.',[['😮 Ти ж не вибухнеш?',()=>['Тсс-с! Я не вибухаю, я шиплю від щастя!','Просто всі тікають, щойно мене побачать. Це так самотньо... тсс-с.']],['🤝 Давай дружити',()=>{if(!S.f.cr){S.f.cr=1;add('wood');sfx('find')}return'Тсс-с! Справжній друг! Ось, візьми дошки.'}],['🔎 Що ховаєш у схованці?',()=>['Тсс-с... Під каменем лежить папірець з цифрою. Його лишив хтось у фіолетовому.','Я не чіпав. Тсс-с... А ти пошукай.']]]),
tele:()=>hub('Мандрівник','…Ти прийшов раніше, ніж я думав.',[['🎭 Хто ти?',()=>['…Той, хто пам\'ятає завтрашній день.','Не питай більше. Збери докази — вежа розкаже правду.']],['💎 Це ти взяв Смарагд?',()=>['…Я взяв те, що від нього залишилось. Дивно, правда?','Смарагд — серце села. Хто тримає його на світлі — того знаходить Ніч.','Ключ до вежі лежить у шахті, де три кольори грають по порядку.']],['🌑 Що за Ніч?',()=>['…Нічна Тінь. Велетень із чорних кубів. Він спить, поки Смарагд мовчить.','Але є той, хто хоче її розбудити. Ні, не Винахідник. Інакше я б не прийшов сюди.']]]),
inv:()=>hub('Винахідник','Данило?! Ой, обережно — не наступи на пружину!',[
['🕵️ Це ти взяв Смарагд?',()=>['Я?! Ні-ні-ні! Я лише будував Нічний Генератор — щит від мобів.','Для нього потрібен саме Смарагд, і я прийшов до фонтану... а він уже зник!','Червоний пил — з моїх дослідів, так. Але сліди в мене НЕ з моїх кросівок. Я ходжу в тапках.']],
['⚙️ Що з Генератором?',()=>['Він зламався: деталі розлетілися по майстерні — пружина, лінза, гвинт, зубчасте колесо й кабель.','Знайди їх, будь ласка, у цьому безладі. Я сам не бачу — окуляри теж десь тут!']],
['🔐 Що в сейфі?',()=>['Сейф? Це не мій. Його поставили вночі! Код складається з 4 цифр, розкиданих по селу.','Так, я теж пробував. Двічі. Тепер у нього гудить сирена... Ой, ні, це вже холодильник.']],
['🌑 Навіщо тобі щит?',()=>['Світло Смарагда приваблює Нічну Тінь — велетня з чорних кубів.','Мій Генератор мав захистити село. Але він працює лише від Пристрою: шестерня плюс редстоун. Скрафть його!']],
['📝 Є деталі!',()=>['Чудово! Просто вставляй їх у Генератор — той у кутку зліва.'],()=>has('parts')]]),
final:()=>{const f3=()=>say('Данило (дорослий)',['Тримай Смарагд. Увійди в портал — і поверни Ніч назад.','І не забудь про відбитки. Хтось же має залишити слід і розпочати цю історію.'],[['✨ Взяти Смарагд',()=>end()]]);
const f2=()=>say('Данило (дорослий)',['Світло Смарагда кличе Нічну Тінь. Винахідник мав рацію: потрібен щит.','Але щит живиться лише Смарагдом, а Смарагд мусить пройти крізь час, щоб Тінь його не знайшла. Нести його може лише Хранитель.','Тільки Хранитель не знає, що ним стане. Спершу він про все дізнається — розслідуючи.'],[['Я готовий',f3],['А якщо я відмовлюсь?',()=>say('Данило (дорослий)','Тоді ти не стояв би тут. Це петля: вона завжди починається з порожнього постаменту й слідів.',[['…Гаразд',f3]])],['Що буде далі?',()=>say('Данило (дорослий)','Далі — ти. Я розповів усе, що можна. Решту ти зробиш сам.',[['Зрозуміло',f3]])]]);
const f1=()=>say('Данило (дорослий)',['Так. Я — це ти, з тієї ночі, що ось-ось настане.','Червоний пил — з моєї сумки з редстоуном. Гілка обгоріла — я відбивався від Тіні.','А відбитки... Глянь на мої кросівки. Той самий ромбовий візерунок, що й у тебе.'],[['👟 Дивлюся на свої кросівки…',f2]]);
return say('Мандрівник',['…Данило. Нарешті.','Ти хотів знати, хто взяв Смарагд? Дивись уважно.','Він знімає капюшон. Під ним — доросле обличчя Данила: втомлене, але з тією самою усмішкою.'],[['😲 Це... я?!',f1],['🤨 Доведи!',f1],['❓ Навіщо ти це зробив?',f2]])}};
function end(){sfx('ok');burst(90,120,'#ffd84a',80,170);jumpT=T+4;S.f.done=1;save();modal(`<h2>🏆 Фінал: «Петля часу»</h2><p>Данило взяв Смарагд і ступив у фіолетове сяйво. Світ розсипався на кубики — і склався знову: ніч, порожній постамент, холодний вітер.</p><p>Фіолетовий плащ сам ліг на плечі. Червоний пил висипався з сумки, гілка спалахнула, а на землі проступили ромбові відбитки — його власні.</p><p>Далі на площі з'явився хлопчик із лупою й прошепотів: «Смарагд зник! Я знайду його!» А Данило-Хранитель усміхнувся з темряви: «Знайдеш. Я ж тебе знаю».</p><p><b>Кінець? Або початок.</b></p><button data-ret="1">Закрити</button> <button data-newg="1">Почати заново</button>`)}
// ---------- modals ----------
const modal=h=>{$('#mb').innerHTML=h;$('#modal').hidden=false},closeM=()=>$('#modal').hidden=true;
const MP={farm:[12,50],plaza:[36,50],alley:[60,50],forest:[86,50],ledge:[36,22],mine:[62,22],tower:[86,80],work:[60,80],vault:[36,80]},ME=[['farm','plaza'],['plaza','alley'],['alley','forest'],['plaza','ledge'],['ledge','mine'],['forest','tower'],['tower','work'],['work','vault']],RQ={ledge:['stairs','🪜'],forest:['lit','🔥'],work:['tin','🗝️'],vault:['vop','🌀']};
const okReq=k=>!RQ[k]||S.f[RQ[k][0]];
function mapM(){modal(`<h3>Карта подорожі</h3><div id="map"><svg width="100%" height="100%">${ME.map(([a,b])=>`<line x1="${MP[a][0]}%" y1="${MP[a][1]}%" x2="${MP[b][0]}%" y2="${MP[b][1]}%" stroke="#c9a24a" stroke-width="3"/>`).join('')}</svg>${Object.keys(MP).map(k=>`<button class="nd${S.loc==k?' cur':''}" style="left:${MP[k][0]}%;top:${MP[k][1]}%" data-go="${k}">${S.loc==k?'📍':S.seen[k]?'✔':okReq(k)?'❔':RQ[k][1]}<br>${SH[k]}</button>`).join('')}</div><p><small>🪜 Сходи · 🔥 Багаття · 🗝️ Ключ · 🌀 Перлина<br>📍 ти тут · ✔ відвідано</small></p>`)}
const R=[['stairs',{stick:2,wood:1}],['campfire',{wood:1,coal:1}],['device',{gear:1,redstone:1}],['pie',{pumpkin:1,egg:1}],['torch',{stick:1,coal:1}]];
function craftM(){modal('<h3>Крафт</h3>'+R.map(([o,r])=>{const ok=Object.entries(r).every(([k,n])=>(S.inv[k]||0)>=n);return `<div class="rc${ok?' ok':''}"><img src="${icoU(o)}"><div style="flex:1">${IT[o][0]}<br><small>${Object.entries(r).map(([k,n])=>`${IT[k][0]} ${S.inv[k]||0}/${n}`).join(' + ')}</small></div><button data-cr="${o}" ${ok?'':'disabled'}>Крафт</button></div>`}).join(''))}
const notesM=()=>modal(`<h3>Нотатки детектива (${S.clues.length}/${Object.keys(CL).length})</h3>`+(S.clues.map(c=>`<div class="rc">🔎 ${CL[c]}</div>`).join('')||'<p>Поки пусто. Шукай жовті «?» на локаціях!</p>')+'<small>Підказки не займають місця в інвентарі.</small>');
const taskM=()=>{const t=task();modal(`<h3>Завдання</h3><div class="rc">📜 ${t[1]}</div><small>Потрібна допомога? Натисни 💡.</small>`)};
function leverM(){const L=S.f.lv||[];modal(`<h3>Три важелі</h3><p>Потягни їх у правильному порядку. Натиснуто: ${L.length}/3</p><div class="lv">${[['r','#c22','Червоний'],['g','#2a2','Зелений'],['b','#26d','Синій']].map(([k,c,n])=>`<button class="lvb" style="background:${c}" data-lv="${k}">${n}</button>`).join('')}</div>`)}
function safeM(){modal(`<h3>Сейф</h3><p>Введи код із 4 цифр.</p><div class="lv">${SD.map((v,i)=>`<div class="dg"><button data-su="${i}">▲</button><b>${v}</b><button data-sd="${i}">▼</button></div>`).join('')}</div><button data-so="1">Відкрити</button>`)}
function saveM(){modal(`<h3>Збереження</h3>`+[1,2,3].map(i=>{const d=rd('s'+i);return `<div class="rc"><div style="flex:1">Слот ${i}<br><small>${d?LOC[d.d.loc].n+' · '+new Date(d.t).toLocaleString('uk'):'порожньо'}</small></div><button data-sv="${i}" ${S?'':'disabled'}>Зберегти</button><button data-ld="${i}" ${d?'':'disabled'}>Взяти</button></div>`}).join('')+`<small>Код збереження:</small><textarea id="code" rows="3" style="width:100%">${S?enc(S):''}</textarea><button data-code="1">Завантажити з коду</button> <button data-reset="1">Скинути прогрес</button>`)}
// ---------- input ----------
const busy=()=>!$('#dlg').hidden||!$('#modal').hidden||!$('#menu').hidden;
const vis=h=>!S.took[S.loc+h.id]&&(!h.v||h.v());
const sz=h=>h.w?[h.w,h.h]:({npc:[44,72],clue:[34,36],item:[34,36],ho:[26,26]})[h.k];
const hit=(h,x,y)=>{if(h.k=='exit')return Math.abs(x-h.x)<24&&Math.abs(y-h.y)<28;const[w,hh]=sz(h);return Math.abs(x-h.x)<w/2+4&&y<h.y+8&&y>h.y-hh-4};
const walk=(x,cb)=>{S.tx=Math.max(14,Math.min(166,x));pend=cb||null};
function tap(h){const s=sel;walk(h.x,()=>{if(s&&h.use&&h.use[s]){h.use[s]();sel=null;renderInv();return}
if(s&&!['clue','item','ho'].includes(h.k)){sfx('no');toast('Хм, це тут не підходить 😉');return}act(h)})}
function act(h){const L=S.loc;
if(h.k=='clue'){S.took[L+h.id]=1;burst(h.x,h.y-10,'#ffd83b',16);sfx('find');jumpT=T+.8;getClue(h.c);talk(say('Данило',h.t))}
else if(h.k=='item'){S.took[L+h.id]=1;add(h.i);burst(h.x,h.y-10,'#fff',14);sfx('find');jumpT=T+.8;toast('+ '+IT[h.i][0]);save()}
else if(h.k=='ho'){S.took[L+h.id]=1;S.f.hon=(S.f.hon||0)+1;burst(h.x,h.y-6,'#7fa8c9',14);sfx('find');toast(`Знайдено ${S.f.hon}/5: ${h.i}`);if(S.f.hon==5){add('parts');sfx('ok');talk(say('Данило','Усі п\'ять деталей знайдено й складено! Тепер вони годяться для Генератора.'))}save()}
else if(h.k=='npc')talk(D[h.d]());
else if(h.k=='exit'){if(h.req&&!S.f[h.req]){sfx('no');toast(h.nt)}else go(h.to,h.ax||(h.x>90?30:150))}
else if(h.f)h.f();else talk(say('Данило',h.t))}
cv.addEventListener('pointerdown',e=>{if(busy()||!S)return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
const h=[...LOC[S.loc].hs].reverse().find(h=>vis(h)&&hit(h,x,y));if(h)tap(h);else walk(x)});
document.addEventListener('click',e=>{const t=e.target.closest('button,.sl');if(!t)return;const d=t.dataset;if(AC&&AC.state=='suspended')AC.resume();sfx('click');
if(d.i){sel=sel==d.i?null:d.i;renderInv();if(sel)toast('Вибрано: '+IT[sel][0]+'. Торкнись цілі на сцені')}
else if(d.nx){pg++;showDlg()}
else if(d.ch!=null){const c=(cur.c||[['Гаразд']])[d.ch],r=c[1]&&c[1]();if(r&&r.t)talk(r);else $('#dlg').hidden=true;save()}
else if(d.a=='map')mapM();else if(d.a=='craft')craftM();else if(d.a=='notes')notesM();else if(d.a=='task')taskM();else if(d.a=='hint')toast('💡 '+task()[2]);else if(d.a=='close')closeM();
else if(d.a=='snd'||d.m=='snd'){snd=!snd;$('#sb').textContent=snd?'🔊':'🔇';$('#msnd').textContent='Звук: '+(snd?'так':'ні')}
else if(d.a=='menu'){save();$('#menu').hidden=false;$('#mcont').disabled=false}
else if(d.reset){if(confirm('Скинути весь прогрес?')){['auto','s1','s2','s3'].forEach(k=>localStorage.removeItem(KEY+k));start(newS(),1)}}
else if(d.m=='cont'){if(S)$('#menu').hidden=true;else{const a=rd('auto');if(a)start(a)}}
else if(d.m=='new'||d.newg)start(newS(),1);
else if(d.m=='sv')saveM();
else if(d.go){if(S.seen[d.go]&&okReq(d.go)){closeM();go(d.go)}else{sfx('no');toast('Ще не відкрито: '+(RQ[d.go]?RQ[d.go][1]:'шукай прохід'))}}
else if(d.cr){const r=R.find(x=>x[0]==d.cr)[1];Object.entries(r).forEach(([k,n])=>del(k,n));add(d.cr);sfx('craft');jumpT=T+1;burst(S.x,FY-20,'#ffd83b',24);toast('Скрафчено: '+IT[d.cr][0]);save();craftM()}
else if(d.lv){S.f.lv=(S.f.lv||[]).concat(d.lv);sfx('open');if(S.f.lv.length==3){if(S.f.lv.join('')=='rgb'){S.f.keyDone=1;add('key');closeM();sfx('ok');burst(70,150,'#ffd84a',40,100);talk(say('Данило',['Клац-клац-клац! Стіна здригнулася, і з ніші випав старовинний ключ.','На ньому вигравіруваний знак вежі.']))}else{S.f.lv=[];sfx('no');toast('Важелі скрипнули й повернулись. Не той порядок!');leverM()}}else leverM()}
else if(d.su!=null){SD[d.su]=(SD[d.su]+1)%10;safeM()}else if(d.sd!=null){SD[d.sd]=(SD[d.sd]+9)%10;safeM()}
else if(d.so){if(SD.join('')=='7413'){S.f.pearl=1;add('pearl');getClue('diary');closeM();sfx('ok');talk(say('Щоденник',['Сейф відчинився! Усередині — пожовклий щоденник і сяюча перлина-ключ.','«Сьогодні я зрозумів: якщо Смарагд лишиться на світлі, прийде Нічна Тінь. Тож я забираю його сам. Нехай шукають.»','Почерк... дуже знайомий. Схожий на мій власний, коли я поспішаю?! Дивно.']))}else{sfx('no');toast('Сейф не відчиняється. Перевір цифри в нотатках 🔎')}}
else if(d.sv){localStorage.setItem(KEY+'s'+d.sv,JSON.stringify({t:Date.now(),d:S}));saveM();toast('Збережено!')}
else if(d.ld){const x=rd('s'+d.ld);if(x)start(x.d)}
else if(d.code){try{start(dec($('#code').value))}catch(er){toast('Невірний код')}}
else if(d.ret){closeM()}});
// ---------- loop ----------
function drawHs(h){const b=Math.sin(T*3+h.x)*2;
if(h.k=='item')g.drawImage(icoC(h.i),h.x-9,h.y-24+b,18,18);
else if(h.k=='ho'){g.globalAlpha=.85;g.fillStyle='#8aa0b8';g.fillRect(h.x-4,h.y-8,8,6);g.globalAlpha=1;if((T*2+h.x)%6<.35){g.fillStyle='#fff';g.fillRect(h.x-1,h.y-12,2,8);g.fillRect(h.x-5,h.y-9,10,2)}}
else if(h.k=='clue'){g.font='bold 18px serif';g.fillStyle='#4a3300';g.fillText('?',h.x-5,h.y-4+b+1);g.fillStyle='#ffd83b';g.fillText('?',h.x-6,h.y-5+b)}
else if(h.k=='exit'){const lk=h.req&&!S.f[h.req],p=1+Math.sin(T*4)*.08;g.save();g.translate(h.x,h.y);g.scale(p,p);g.fillStyle='rgba(10,16,40,.78)';g.beginPath();g.arc(0,0,13,0,7);g.fill();g.strokeStyle='#c9a24a';g.lineWidth=2;g.stroke();g.fillStyle='#ffe9a8';g.font='bold 13px serif';g.textAlign='center';g.fillText(lk?'🔒':h.ar,0,5);g.restore();g.font='bold 8px serif';g.textAlign='center';g.fillStyle='#ffe9a8';g.fillText(h.lb,h.x,h.y+25);g.textAlign='left'}
else if(h.k=='npc')fig(()=>mob(h.ch,0,0),h.x,h.y)}
function scene(dt){const L=LOC[S.loc];g=cx;const dx=S.tx-S.x;let w=0;
if(Math.abs(dx)>2){S.x+=Math.sign(dx)*Math.min(Math.abs(dx),70*dt);fc=Math.sign(dx);w=1}else if(pend){const p=pend;pend=null;p()}
L.draw();L.hs.filter(vis).forEach(drawHs);fig(()=>danilo(0,0,w,fc),S.x,FY);pp(dt);L.post&&L.post();atmo();
if(fade>0){g.fillStyle=`rgba(0,0,0,${fade})`;g.fillRect(0,0,W,H);fade=Math.max(0,fade-dt*3)}
if(!$('#dlg').hidden)portrait()}
function menuScene(dt){g=gm;sky('#050a24','#4a3a8a');stars(60);g.fillStyle='#f4f1d0';g.fillRect(130,30,22,22);glow(141,41,50,'200,210,255',.3);
for(let i=0;i<6;i++)area(i*34-6,150+i%2*14,34,60,'#141a38',120+i);area(0,GY,W,H-GY,'#2a3a2a',1);lamp(30,GY+10);lamp(150,GY+10);
g.save();g.translate(90,GY+50);g.scale(2.8,2.8);danilo(0,0,0,1);g.restore();if(Math.random()<.25)burst(Math.random()*W,GY,'#c060ff',1,20);pp(dt);atmo()}
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-lastT)/1000||0);lastT=t;T+=dt;if(!$('#menu').hidden)menuScene(dt);else if(S)scene(dt)}
$('#mcont').disabled=!rd('auto');requestAnimationFrame(loop);
