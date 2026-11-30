'use strict';
const $=s=>document.querySelector(s),cv=$('#cv'),mc=$('#mc'),cx=cv.getContext('2d'),gm=mc.getContext('2d');
const W=320,H=180,GY=144,FY=156;cv.width=mc.width=W;cv.height=mc.height=H;
let g=cx,S,snd=true,T=0,sel=null,parts=[],AC,fade=0,pend=null,lightT=-99,stairT=-99,jumpT=0,lastT=0,fc=1,cur;
// ---------- sound ----------
function sfx(k){if(!snd)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state=='suspended')AC.resume();
const P={click:[[440,.05]],find:[[660,.08],[880,.12]],craft:[[330,.08],[440,.08],[660,.15]],ok:[[523,.1],[659,.1],[784,.3]],talk:[[300,.05]],open:[[200,.1,'sawtooth'],[400,.18,'sawtooth']],no:[[150,.2]]}[k]||[];
let t=AC.currentTime;P.forEach(([f,d,w])=>{const o=AC.createOscillator(),v=AC.createGain();o.type=w||'square';o.frequency.value=f;v.gain.setValueAtTime(.07,t);v.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(v);v.connect(AC.destination);o.start(t);o.stop(t+d);t+=d*.9})}catch(e){}}
// ---------- textures & icons ----------
const tc={};
function tex(c,n=3){const k=c+n;if(tc[k])return tc[k];const o=document.createElement('canvas');o.width=o.height=16;const x=o.getContext('2d');x.fillStyle=c;x.fillRect(0,0,16,16);let s=n*977+c.charCodeAt(1)*31;
for(let i=0;i<44;i++){s=(s*9301+49297)%233280;const a=s/233280;s=(s*9301+49297)%233280;const b=s/233280;x.fillStyle=i%2?'rgba(0,0,0,.14)':'rgba(255,255,255,.14)';x.fillRect(a*15|0,b*15|0,2,2)}
x.strokeStyle='rgba(0,0,0,.22)';x.strokeRect(.5,.5,15,15);return tc[k]=o}
const IT={stick:['Палиця','#8b5a2b','s'],wood:['Дошки','#b8945f'],coal:['Вугілля','#2b2b2b'],redstone:['Редстоун','#d11f1f'],bolt:['Болт','#9aa0a6','o'],gear:['Шестерня','#c9ced3','o'],egg:['Яйце','#f3ead2','o'],pumpkin:['Гарбуз','#e8801a'],stairs:['Сходи','#a8a8a8'],campfire:['Багаття','#e8501a','o'],device:['Пристрій','#b22222'],pie:['Пиріг','#d9822b','o'],torch:['Факел','#f5b400','s']};
const ico={},icu={};
function icoC(id){if(ico[id])return ico[id];const[,c,sh]=IT[id],o=document.createElement('canvas');o.width=o.height=16;const x=o.getContext('2d');
if(sh=='s'){x.fillStyle=c;for(let i=0;i<12;i++)x.fillRect(2+i,13-i,2,2)}else if(sh=='o'){x.fillStyle=c;x.beginPath();x.arc(8,8,6,0,7);x.fill();x.fillStyle='rgba(0,0,0,.3)';x.fillRect(7,4,3,8);x.fillRect(4,7,8,3)}else x.drawImage(tex(c,5),1,1,14,14);return ico[id]=o}
const icoU=id=>icu[id]||(icu[id]=icoC(id).toDataURL());
// ---------- draw helpers ----------
const sky=(a,b)=>{const r=g.createLinearGradient(0,0,0,H);r.addColorStop(0,a);r.addColorStop(1,b);g.fillStyle=r;g.fillRect(0,0,W,H)};
const cloud=x=>{g.fillStyle='rgba(255,255,255,.85)';g.fillRect(x,22,30,8);g.fillRect(x+6,17,18,6)};
function area(x,y,w,h,c,n=3){const t=tex(c,n);for(let i=0;i<w;i+=16)for(let j=0;j<h;j+=16){const a=Math.min(16,w-i),b=Math.min(16,h-j);g.drawImage(t,0,0,a,b,x+i,y+j,a,b)}}
const ground=(top,un)=>{area(0,GY,W,16,top,1);area(0,GY+16,W,H-GY-16,un,2)};
function tree(x){g.fillStyle='#6b4a2b';g.fillRect(x-4,GY-44,8,44);const o=Math.sin(T*1.5+x)*1.5;area(x-20+o,GY-64,40,16,'#2e7d32',4);area(x-20+o,GY-80,40,16,'#2e7d32',5);area(x-12+o,GY-96,24,16,'#3a8f3a',6)}
function flame(x,y,s=1){const r=Math.random()*2;g.fillStyle='#ff7a1a';g.fillRect(x-4*s,y-9*s-r,8*s,9*s+r);g.fillStyle='#ffd84a';g.fillRect(x-2*s,y-6*s,4*s,6*s)}
function burst(x,y,c,n,sp=50){for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*sp,vy:-Math.random()*sp-8,l:.5+Math.random()*.6,c})}
function pp(dt){parts=parts.filter(p=>(p.l-=dt)>0);parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=90*dt;g.globalAlpha=Math.min(1,p.l*2);g.fillStyle=p.c;g.fillRect(p.x,p.y,2,2)});g.globalAlpha=1}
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
if(t=='tele'){r('#151515',-5,-54,10,9);r('#151515',-5,-45,10,22);r('#151515',-4,-23,3,23);r('#151515',1,-23,3,23);r('#151515',-8,-45,3,28);r('#151515',5,-45,3,28);r('#d070ff',-4,-50,3,2);r('#d070ff',1,-50,3,2)}
if(t=='inv'){r('#f2f2f2',-7,-26,14,24);r('#7a5a45',-6,-2,5,2);r('#7a5a45',1,-2,5,2);r('#f0c8a8',-7,-40,14,14);r('#c0392b',-9,-45,18,6);r('#c0392b',-9,-42,3,6);r('#444',-7,-36,14,4);r('#6cf',-6,-35,4,2);r('#6cf',2,-35,4,2);r('#bbb',9,-18,5,5)}
if(t=='wolf'){r('#9a9a9a',-10,-14,20,9);r('#9a9a9a',8,-20,10,10);r('#777',9,-23,3,4);r('#777',15,-23,3,4);r('#222',14,-16,2,2);r('#9a9a9a',-9,-5,4,5);r('#9a9a9a',5,-5,4,5);r('#9a9a9a',-14,-20+Math.sin(T*8)*2,4,9)}
if(t=='chicken'){r('#fff',-6,-11,11,9);r('#fff',3,-17,7,8);r('#f5a623',10,-14,3,2);r('#d33',5,-19,3,3);r('#111',7,-15,1,1);r('#f5a623',-3,-2,2,2);r('#f5a623',1,-2,2,2)}}
// ---------- locations ----------
const SH={plaza:'Площа',farm:'Город',alley:'Провулок',ledge:'Уступ',mine:'Шахта',forest:'Галявина',tower:'Вежа'};
const LOC={
plaza:{n:'Площа біля фонтану',draw(){sky('#7ec8ff','#d6f1ff');cloud(T*8%380-40);cloud((T*5+170)%380-40);area(0,72,48,72,'#b8945f');area(-4,62,56,12,'#9b3a2e');area(18,108,16,36,'#6b4a2b');ground('#5aa13a','#7a5230');
area(56,GY-16,80,16,'#8d8d8d');area(64,GY-32,64,16,'#9a9a9a');g.fillStyle='#3a8dde';g.fillRect(68,GY-30+Math.sin(T*3),56,5);area(88,GY-66,16,34,'#8d8d8d');area(84,GY-72,24,6,'#555');
area(200,GY-48,40,48,'#7d7d7d');area(200,GY-52,40,6,'#5aa13a',1);const p=S.f.stairs?Math.min(3,(T-stairT)/.4):0;for(let i=0;i<p;i++)area(152+i*16,GY-16*(i+1),16,16*(i+1),'#a8a8a8',4)},
hs:[{id:'dust',k:'clue',x:40,y:162,c:'dust',t:'Червоний пил! Схоже на редстоун...'},{id:'branch',k:'clue',x:146,y:164,c:'branch',t:'Обгоріла гілка. Хтось ніс вогонь!'},{id:'prints',k:'clue',x:112,y:166,c:'prints',t:'Квадратні відбитки... Хто тут ходив?'},
{id:'ped',k:'obj',x:96,y:GY-10,w:40,h:70,t:'Постамент порожній. Тут сяяв Смарагд!'},{id:'wolf',k:'npc',ch:'wolf',x:262,y:158,d:'wolf'},
{id:'e1',k:'exit',x:34,y:152,to:'farm',lb:'◀ Город'},{id:'e2',k:'exit',x:286,y:152,to:'alley',lb:'Провулок ▶'},
{id:'e3',k:'exit',x:176,y:152,to:'ledge',ax:60,lb:'▲ Уступ',req:'stairs',nt:'Надто високо! Потрібні Сходи.',use:{stairs:()=>placeStairs()}}]},
farm:{n:'Город і ферма',draw(){sky('#8fd3ff','#e8f7ff');cloud(T*6%380-40);ground('#5aa13a','#7a5230');
for(let x=0;x<W;x+=48){area(x,GY-26,6,26,'#8b5a2b');area(x,GY-20,48,5,'#b8945f')}for(let i=0;i<6;i++){area(130+i*20,GY+12,13,10,'#e8801a',7);g.fillStyle='#3a8f3a';g.fillRect(135+i*20,GY+9,3,3)}
for(let x=230;x<312;x+=8){g.fillStyle='#d8c24a';g.fillRect(x+Math.sin(T*2+x),GY-16,3,16)}},
hs:[{id:'farmer',k:'npc',ch:'villager',x:120,y:158,d:'farmer'},{id:'hen',k:'npc',ch:'chicken',x:210,y:160,d:'chicken'},
{id:'s1',k:'item',i:'stick',x:50,y:162},{id:'s2',k:'item',i:'stick',x:82,y:164},{id:'w1',k:'item',i:'wood',x:250,y:164},{id:'p1',k:'item',i:'pumpkin',x:168,y:166},
{id:'e1',k:'exit',x:286,y:152,to:'plaza',lb:'Площа ▶'}]},
alley:{n:'Темний провулок',draw(){area(0,0,W,GY,'#4a4a52',6);for(let x=0;x<W;x+=64)area(x+8,40,48,GY-40,'#3a3a42',7);area(0,GY,W,H-GY,'#303036',8);
if(S.f.lit){g.fillStyle='#6b4a2b';g.fillRect(150,GY-4,20,5);flame(160,GY-4,1.7);if(Math.random()<.3)burst(160+Math.random()*10-5,GY-12,'#ffb02e',1,30)}},
post(){const a=S.f.lit?Math.max(0,.93-(T-lightT)*.7):.93;if(a>0){const r=g.createRadialGradient(S.x,GY,8,S.x,GY,80);r.addColorStop(0,`rgba(0,0,12,${a*.15})`);r.addColorStop(1,`rgba(0,0,12,${a})`);g.fillStyle=r;g.fillRect(0,0,W,H)}
if(S.f.lit){const r=g.createRadialGradient(160,GY,5,160,GY,130);r.addColorStop(0,'rgba(255,160,40,.3)');r.addColorStop(1,'rgba(255,160,40,0)');g.fillStyle=r;g.fillRect(0,0,W,H)}},
hs:[{id:'dark',k:'obj',x:160,y:156,w:70,h:60,v:()=>!S.f.lit,t:'Тут надто темно! Потрібне Багаття — скрафть його!',use:{campfire:()=>placeFire()}},
{id:'fire',k:'obj',x:160,y:156,w:30,h:30,v:()=>S.f.lit,t:'Тепле, тріскуче багаття! 🔥'},{id:'cr',k:'npc',ch:'creeper',x:90,y:158,d:'creeper',v:()=>S.f.lit},
{id:'hid',k:'clue',x:235,y:164,c:'hid',t:'Схованка! Записка: «Смарагд — для вежі, а не для злодія».',v:()=>S.f.lit},
{id:'e1',k:'exit',x:34,y:152,to:'plaza',lb:'◀ Площа'},{id:'e2',k:'exit',x:286,y:152,to:'forest',lb:'Галявина ▶',v:()=>S.f.lit}]},
ledge:{n:'Високий уступ біля млина',draw(){sky('#9fd9ff','#f0fbff');cloud(T*7%380-40);ground('#5aa13a','#7a5230');area(150,62,60,82,'#b8945f');area(142,52,76,10,'#8b2e2e');area(172,112,20,32,'#6b4a2b');
g.save();g.translate(180,72);g.rotate(T);g.fillStyle='#e8e0c8';g.fillRect(-3,-36,6,72);g.fillRect(-36,-3,72,6);g.restore()},
hs:[{id:'golem',k:'npc',ch:'golem',x:80,y:158,d:'golem',use:{bolt:()=>talk(giveBolt())}},{id:'w1',k:'item',i:'wood',x:240,y:164},{id:'mill',k:'obj',x:180,y:GY,w:60,h:90,t:'Млин крутиться: ших-ших! Дуже гарно звідси видно село.'},
{id:'e1',k:'exit',x:34,y:152,to:'plaza',ax:176,lb:'▼ Площа'},{id:'e2',k:'exit',x:286,y:152,to:'mine',lb:'Шахта ▶'}]},
mine:{n:'Стара шахта',draw(){area(0,0,W,GY,'#6a6a70',9);area(0,GY,W,H-GY,'#4a4a50',10);
[[50,60,'#222'],[110,96,'#222'],[36,100,'#222'],[230,66,'#c22'],[272,100,'#c22'],[196,44,'#c22']].forEach(([x,y,c])=>{area(x,y,16,16,c,11);if(c=='#c22'){g.fillStyle=`rgba(255,90,90,${.25+.3*Math.sin(T*3+x)})`;g.fillRect(x+3,y+3,10,10)}});
for(let x=10;x<W;x+=40)area(x,GY+4,28,4,'#8b5a2b');[24,296].forEach(x=>{g.fillStyle='#8b5a2b';g.fillRect(x-2,96,4,18);flame(x,96)})},
hs:[{id:'c1',k:'item',i:'coal',x:70,y:164},{id:'c2',k:'item',i:'coal',x:108,y:166},{id:'r1',k:'item',i:'redstone',x:230,y:164},{id:'r2',k:'item',i:'redstone',x:262,y:166},
{id:'lever',k:'obj',x:140,y:156,w:30,h:36,t:'Клац! Десь далеко щось відчинилося... або це просто скрип 😄'},
{id:'crack',k:'obj',x:186,y:156,w:36,h:50,t:'Темна тріщина в камені. Нічого не видно... Потрібен Факел!',use:{torch:()=>useTorch()}},
{id:'e1',k:'exit',x:34,y:152,to:'ledge',ax:250,lb:'◀ Уступ'}]},
forest:{n:'Лісова галявина',draw(){sky('#6fbf9a','#cdf0d8');ground('#4e9a36','#6e4a2a');tree(30);tree(130);tree(255);tree(305);area(76,GY-18,28,18,'#2e7d32',8);
if(Math.random()<.35)burst(200+Math.random()*10-5,FY-30,'#c060ff',1,20)},
hs:[{id:'tele',k:'npc',ch:'tele',x:200,y:158,d:'tele'},{id:'bolt',k:'item',i:'bolt',x:90,y:166},{id:'w1',k:'item',i:'wood',x:150,y:166},
{id:'tr',k:'clue',x:240,y:166,c:'tracks',t:'Слід від черевиків ведуть до вежі!'},{id:'e1',k:'exit',x:34,y:152,to:'alley',ax:250,lb:'◀ Провулок'},{id:'e2',k:'exit',x:286,y:152,to:'tower',lb:'Вежа ▶'}]},
tower:{n:'Вежа Винахідника',draw(){sky('#2b2f6b','#7a6bb0');for(let i=0;i<20;i++){g.fillStyle=`rgba(255,255,255,${.4+.5*Math.sin(T*2+i)})`;g.fillRect(i*17%320,i*23%80,2,2)}ground('#4a7a36','#5a3a22');
area(90,24,76,GY-24,'#8d8d8d',12);for(let x=90;x<166;x+=24)area(x,14,12,10,'#8d8d8d',13);area(113,100,24,44,'#4a2f14',14);area(120,56,16,16,'#f5e36a',15);g.fillStyle='rgba(245,227,106,.2)';g.fillRect(112,48,32,32);
g.fillStyle='#555';g.fillRect(198,GY-40,5,40);g.fillStyle=has('device')?'#ffd84a':'#8a7a30';g.fillRect(193,GY-50,15,12)},
hs:[{id:'door',k:'obj',x:125,y:GY,w:34,h:48,t:'Масивні двері вежі. Тут потрібен Пристрій!',use:{device:()=>end('light')}},{id:'lamp',k:'obj',x:200,y:GY,w:30,h:50,t:'Лампа ледь світить. Їй бракує сяйва!'},
{id:'inv',k:'npc',ch:'inv',x:245,y:158,d:'inv'},{id:'e1',k:'exit',x:34,y:152,to:'forest',ax:250,lb:'◀ Галявина'}]}};
// ---------- state ----------
const newS=()=>({loc:'plaza',inv:{},clues:[],f:{},seen:{plaza:1},took:{},x:60,tx:60});
const has=i=>(S.inv[i]||0)>0;
function add(i,n=1){S.inv[i]=(S.inv[i]||0)+n;renderInv()}
function del(i,n=1){S.inv[i]-=n;if(S.inv[i]<=0){delete S.inv[i];if(sel==i)sel=null}renderInv()}
const CL={dust:'Червоний пил біля постаменту',branch:'Обгоріла гілка',prints:'Квадратні відбитки',night:'Уночі гуло біля вежі',borrow:'Можливо, Смарагд позичили',golemSaw:'Голем бачив світло у вежі',stash:'Редстоун під каменем',hid:'Записка зі схованки',tracks:'Сліди ведуть до вежі',riddle:'Загадка: сяйво у вежі',secret:'Схема в шахтній тріщині'};
const STY={cur:'допитливий',clv:'кмітливий',fr:'дружній',eng:'інженерний'};
function toast(t){const e=$('#toast');e.textContent=t;e.className='';void e.offsetWidth;e.className='on'}
function getClue(c){if(S.clues.includes(c))return;S.clues.push(c);updCnt();toast('🔎 '+CL[c]);save()}
const updCnt=()=>$('#cn').textContent=S.clues.length;
function renderInv(){const e=Object.entries(S.inv);let h=e.map(([k,n])=>`<div class="sl${sel==k?' on':''}" data-i="${k}"><img src="${icoU(k)}"><b>${n>1?n:''}</b><span>${IT[k][0]}</span></div>`).join('');for(let i=e.length;i<6;i++)h+='<div class="sl"></div>';$('#inv').innerHTML=h}
// ---------- save ----------
const KEY='pd_',save=()=>{try{if(S)localStorage.setItem(KEY+'auto',JSON.stringify(S))}catch(e){}};
const rd=k=>{try{return JSON.parse(localStorage.getItem(KEY+k))}catch(e){return null}};
const enc=s=>btoa(unescape(encodeURIComponent(JSON.stringify(s)))),dec=c=>JSON.parse(decodeURIComponent(escape(atob(c.trim()))));
function start(s,intro){S=Object.assign(newS(),s);sel=null;pend=null;lightT=stairT=-99;S.tx=S.x;$('#menu').hidden=true;$('#modal').hidden=true;$('#dlg').hidden=true;$('#ln').textContent=LOC[S.loc].n;renderInv();updCnt();fade=1;
if(intro)talk(say('Данило','Смарагд зник з фонтану! Я — Данило, детектив і майстер крафту. Почнімо з пошуку слідів!',[['Рушаймо!']]))}
function go(to,ax){S.loc=to;S.x=S.tx=ax||160;pend=null;S.seen[to]=1;fade=1;sfx('open');$('#ln').textContent=LOC[to].n;save()}
// ---------- dialogs ----------
const NC={Данило:'#2a5bd7',Фермер:'#5b7f1a',Голем:'#555',Винахідник:'#b03030',Мандрівник:'#7a2fc0',Капосник:'#2e8b2e',Курка:'#b8860b',Вовк:'#555'};
const say=(who,t,c)=>({who,t,c});
function talk(n){cur=n;const d=$('#dlg');d.hidden=false;sfx('talk');d.innerHTML=`<i style="color:${NC[n.who]||'#222'}">${n.who}</i><p>${n.t}</p>`+(n.c||[['Гаразд']]).map((c,i)=>`<button data-ch="${i}">${c[0]}</button>`).join('')}
function giveBolt(){del('bolt');S.f.gdone=1;add('gear');burst(80,120,'#fff',30);sfx('ok');jumpT=T+1;return say('Голем','БУМ! Я знову цілий! Тримай шестерню — вона мені зайва. І ще: Винахідник ніс світло до вежі!')}
function placeStairs(){del('stairs');S.f.stairs=1;stairT=T;sfx('craft');jumpT=T+1.2;burst(170,120,'#ddd',20);talk(say('Данило','Сходи стоять! Тепер можна піднятися на уступ!'))}
function placeFire(){del('campfire');S.f.lit=1;lightT=T;sfx('open');burst(160,GY-6,'#ffb02e',50,90);burst(160,GY-6,'#ff5a1a',30,60);jumpT=T+1.2;talk(say('Данило','Ура! Багаття розігнало темряву! Тепер видно прохід!'))}
function useTorch(){del('torch');getClue('secret');sfx('find');burst(186,110,'#ffd84a',20);talk(say('Данило','Факел освітив тріщину! Там схема: «Пристрій + пиріг = секрет»!'))}
const D={
wolf:()=>say('Вовк','Гав! Я нюхав червоний пил — пахне шестернями і редстоуном!',[['Погладити 🐾',()=>{sfx('find');burst(262,120,'#ff8',10);return say('Вовк','Гав-гав! Слід веде до шахти і до вежі!')}],['Дякую, друже',()=>0]]),
chicken:()=>{if(!S.f.egg){S.f.egg=1;add('egg');sfx('find');return say('Курка','Ко-ко-ко! Тримай яйце! Тільки не кажи Лисиці!')}return say('Курка',['Ко-ко! Я не Кріпер, не бійся!','Кудах! Гарбузовий пиріг — моя мрія!','Ко! Я бачила, як хтось ніс світло.'][Math.random()*3|0])},
farmer:()=>{if(has('pie')&&!S.f.pie)return say('Фермер','Хм-м?! Що це так смачно пахне? 🥧',[['Пригостити пирогом',()=>{del('pie');S.f.pie=1;sfx('ok');return say('Фермер','Хм-м-м-м!!! Найсмачніше! Скажи Винахіднику: чесність — суперсила!')}],['Це секрет',()=>0]]);
if(S.f.fm)return say('Фермер','Хм-м. Гарбузи ростуть, а Смарагда нема. Хм-м-м.');
return say('Фермер','Хм-м! Смарагд зник?! Вночі щось гуло біля вежі. Хм-м-м!',[
['🔍 Розпитати про ніч',()=>{S.f.fm=1;S.f.st=S.f.st||'cur';getClue('night');return say('Фермер','Хм-м... гул ішов з вежі. А ще — «тсс-с» у темному провулку!')}],
['🤔 Може, хтось позичив?',()=>{S.f.fm=1;S.f.st=S.f.st||'clv';getClue('borrow');return say('Фермер','Хм-м! Розумно! Позичив — то й поверне. Шукай редстоун у шахті.')}],
['🤝 Допомогти з грядкою',()=>{S.f.fm=1;S.f.st=S.f.st||'fr';add('wood');sfx('find');return say('Фермер','Хм-м-м! Дякую! Тримай дошки!')}]])},
golem:()=>{if(S.f.gdone)return say('Голем','БУМ-БУМ! Дякую, друже! Іди до вежі, малий.');
if(has('bolt'))return say('Голем','Ой! Це мій болт?!',[['Віддати болт 🔩',()=>giveBolt()]]);
return say('Голем','Бум... Я загубив болт. Без нього ривок-ривок!',[
['🤝 Допоможу знайти!',()=>{S.f.st=S.f.st||'fr';return say('Голем','Бум! Дякую! Шукай біля лісової галявини.')}],
['🔍 Де ти був уночі?',()=>{S.f.st=S.f.st||'cur';getClue('golemSaw');return say('Голем','Бум. Ліс. Кущі. Потім — світло у вежі.')}],
['🔧 Зроблю новий!',()=>{S.f.st=S.f.st||'eng';return say('Голем','Бум-ха! Ні, лише мій. Він у лісових кущах.')}]])},
creeper:()=>say('Капосник','Тсс-с... Я не вибухаю! Я лише ховаюся 🤫',[
['🤝 Не бійся, друже',()=>{if(!S.f.cr){S.f.cr=1;add('wood');sfx('find')}return say('Капосник','Тсс-с! Ось дошки. Прохід у ліс — праворуч!')}],
['🔍 Що ти ховаєш?',()=>{getClue('stash');return say('Капосник','Тсс-с... під каменем є слід редстоуну!')}]]),
tele:()=>say('Мандрівник','…Світло без вогню. Сяйво без сонця. Хто його взяв — не злодій.',[
['✨ Це Смарагд!',()=>{getClue('riddle');return say('Мандрівник','…Так. Вежа Винахідника. Ключ — шестерня і редстоун.')}],
['🌀 Перенеси до вежі',()=>{burst(S.x,120,'#c060ff',40,100);go('tower',60)}],['Не розумію…',()=>say('Мандрівник','…Йди на схід. До вежі.')]]),
inv:()=>say('Винахідник','Ой! Данило! Так, я позичив Смарагд — він живить мій нічний захист від мобів! Не злись!',[
['🕵️ Я знаю все — це ти!',()=>S.clues.length<4?say('Винахідник','Хм, доказів мало! Збери ще підказки: зараз '+S.clues.length+' з 4. Шукай у 🔎 нотатках!'):end('honest')],
['🔧 Зробімо пристрій разом!',()=>has('device')?end('light'):say('Винахідник','Потрібен Пристрій: шестерня + редстоун. Скрафть його у «Крафті»!')],
...(S.f.pie&&S.clues.includes('secret')&&has('device')?[['🤫 Таємна схема…',()=>end('secret')]]:[])])};
const EN={honest:['Чесний детектив','Данило зібрав докази й чесно назвав винного. Винахідник засоромився, пообіцяв питати дозволу — і Смарагд знову сяє на фонтані!'],light:['Сяйво вежі','Разом із Винахідником Данило вмонтував Пристрій у вежу. Тепер вона світить усю ніч, а Смарагд повернувся на площу!'],secret:['Секретний майстер','Таємна схема відкрила сховок у шахті! Данило став Майстром крафту — і все село святкує з гарбузовим пирогом!']};
function end(k){sfx('ok');burst(160,100,'#ffd83b',70,170);jumpT=T+3;modal(`<h2>🏆 ${EN[k][0]}</h2><p>${EN[k][1]}</p><p>Стиль Данила: ${STY[S.f.st]||'мандрівний'}. Підказок: ${S.clues.length}.</p><button data-ret="1">Повернутися до вибору</button> <button data-newg="1">Почати заново</button>`)}
// ---------- modals ----------
const modal=h=>{$('#mb').innerHTML=h;$('#modal').hidden=false},closeM=()=>$('#modal').hidden=true;
const MP={farm:[14,66],plaza:[38,66],alley:[62,66],forest:[86,66],ledge:[38,22],mine:[62,22],tower:[86,22]},ME=[['farm','plaza'],['plaza','alley'],['alley','forest'],['plaza','ledge'],['ledge','mine'],['forest','tower']],RQ={ledge:['stairs','🪜'],forest:['lit','🔥']};
const okReq=k=>!RQ[k]||S.f[RQ[k][0]];
function mapM(){modal(`<h3>Карта подорожі</h3><div id="map"><svg width="100%" height="100%">${ME.map(([a,b])=>`<line x1="${MP[a][0]}%" y1="${MP[a][1]}%" x2="${MP[b][0]}%" y2="${MP[b][1]}%" stroke="#444" stroke-width="4"/>`).join('')}</svg>${Object.keys(MP).map(k=>`<button class="nd${S.loc==k?' cur':''}" style="left:${MP[k][0]}%;top:${MP[k][1]}%" data-go="${k}">${S.loc==k?'📍':S.seen[k]?'✔':okReq(k)?'❔':RQ[k][1]}<br>${SH[k]}</button>`).join('')}</div><p>🪜 потрібні Сходи · 🔥 потрібне Багаття<br>📍 ти тут · ✔ відвідано</p>`)}
const R=[['stairs',{stick:2,wood:1}],['campfire',{wood:1,coal:1}],['device',{gear:1,redstone:1}],['pie',{pumpkin:1,egg:1}],['torch',{stick:1,coal:1}]];
function craftM(){modal('<h3>Крафт</h3>'+R.map(([o,r])=>{const ok=Object.entries(r).every(([k,n])=>(S.inv[k]||0)>=n);return `<div class="rc${ok?' ok':''}"><img src="${icoU(o)}"><div style="flex:1">${IT[o][0]}<br><small>${Object.entries(r).map(([k,n])=>`${IT[k][0]} ${S.inv[k]||0}/${n}`).join(' + ')}</small></div><button data-cr="${o}" ${ok?'':'disabled'}>Крафт</button></div>`}).join(''))}
const notesM=()=>modal(`<h3>Нотатки детектива (${S.clues.length}/${Object.keys(CL).length})</h3>`+(S.clues.map(c=>`<div class="rc">🔎 ${CL[c]}</div>`).join('')||'<p>Поки пусто. Шукай жовті «?» на локаціях!</p>')+'<small>Підказки не займають місця в інвентарі.</small>');
function saveM(){modal(`<h3>Збереження</h3>`+[1,2,3].map(i=>{const d=rd('s'+i);return `<div class="rc"><div style="flex:1">Слот ${i}<br><small>${d?LOC[d.d.loc].n+' · '+new Date(d.t).toLocaleString('uk'):'порожньо'}</small></div><button data-sv="${i}" ${S?'':'disabled'}>Зберегти</button><button data-ld="${i}" ${d?'':'disabled'}>Взяти</button></div>`}).join('')+`<small>Код збереження:</small><textarea id="code" rows="3" style="width:100%">${S?enc(S):''}</textarea><button data-code="1">Завантажити з коду</button> <button data-reset="1">Скинути прогрес</button>`)}
// ---------- input ----------
const busy=()=>!$('#dlg').hidden||!$('#modal').hidden||!$('#menu').hidden;
const vis=h=>!S.took[S.loc+h.id]&&(!h.v||h.v());
const sz=h=>h.w?[h.w,h.h]:({npc:[40,50],clue:[32,34],item:[32,34],exit:[60,46],obj:[36,40]})[h.k];
const hit=(h,x,y)=>{const[w,hh]=sz(h);return Math.abs(x-h.x)<w/2+4&&y<h.y+8&&y>h.y-hh-4};
const walk=(x,cb)=>{S.tx=Math.max(16,Math.min(304,x));pend=cb||null};
function tap(h){const s=sel;walk(h.x,()=>{if(s&&h.use&&h.use[s]){h.use[s]();sel=null;renderInv();return}
if(s&&h.k!='clue'&&h.k!='item'){sfx('no');toast('Хм, це тут не підходить 😄');return}act(h)})}
function act(h){const L=S.loc;
if(h.k=='clue'){S.took[L+h.id]=1;burst(h.x,h.y-10,'#ffd83b',16);sfx('find');jumpT=T+.8;getClue(h.c);talk(say('Данило',h.t))}
else if(h.k=='item'){S.took[L+h.id]=1;add(h.i);burst(h.x,h.y-10,'#fff',14);sfx('find');jumpT=T+.8;toast('+ '+IT[h.i][0]);save()}
else if(h.k=='npc')talk(D[h.d]());
else if(h.k=='exit'){if(h.req&&!S.f[h.req]){sfx('no');toast(h.nt)}else go(h.to,h.ax||(h.x>160?30:290))}
else talk(say('Данило',h.t))}
cv.addEventListener('pointerdown',e=>{if(busy()||!S)return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
const h=[...LOC[S.loc].hs].reverse().find(h=>vis(h)&&hit(h,x,y));if(h)tap(h);else walk(x)});
document.addEventListener('click',e=>{const t=e.target.closest('button,.sl');if(!t)return;const d=t.dataset;if(AC&&AC.state=='suspended')AC.resume();sfx('click');
if(d.i){sel=sel==d.i?null:d.i;renderInv();if(sel)toast('Вибрано: '+IT[sel][0]+'. Торкнись цілі на сцені')}
else if(d.ch!=null){const c=(cur.c||[['Гаразд']])[d.ch],r=c[1]&&c[1]();if(r&&r.t)talk(r);else $('#dlg').hidden=true;save()}
else if(d.a=='map')mapM();else if(d.a=='craft')craftM();else if(d.a=='notes')notesM();else if(d.a=='close')closeM();
else if(d.a=='snd'||d.m=='snd'){snd=!snd;$('#sb').textContent=snd?'🔊':'🔇';$('#msnd').textContent='Звук: '+(snd?'так':'ні')}
else if(d.a=='menu'){save();$('#menu').hidden=false;$('#mcont').disabled=false}
else if(d.a=='reset'||d.reset){if(confirm('Скинути весь прогрес?')){['auto','s1','s2','s3'].forEach(k=>localStorage.removeItem(KEY+k));start(newS(),1)}}
else if(d.m=='cont'){if(S)$('#menu').hidden=true;else{const a=rd('auto');if(a)start(a)}}
else if(d.m=='new'||d.newg)start(newS(),1);
else if(d.m=='sv')saveM();
else if(d.go){if(S.seen[d.go]&&okReq(d.go)){closeM();go(d.go)}else{sfx('no');toast('Ще не відкрито: '+(RQ[d.go]?RQ[d.go][1]:'шукай прохід'))}}
else if(d.cr){const r=R.find(x=>x[0]==d.cr)[1];Object.entries(r).forEach(([k,n])=>del(k,n));add(d.cr);sfx('craft');jumpT=T+1;burst(S.x,FY-20,'#ffd83b',24);toast('Скрафчено: '+IT[d.cr][0]);save();craftM()}
else if(d.sv){localStorage.setItem(KEY+'s'+d.sv,JSON.stringify({t:Date.now(),d:S}));saveM();toast('Збережено!')}
else if(d.ld){const x=rd('s'+d.ld);if(x)start(x.d)}
else if(d.code){try{start(dec($('#code').value))}catch(er){toast('Невірний код')}}
else if(d.ret){closeM()}});
// ---------- loop ----------
function drawHs(h){const b=Math.sin(T*3+h.x)*2;
if(h.k=='item')g.drawImage(icoC(h.i),h.x-8,h.y-20+b,16,16);
else if(h.k=='clue'){g.font='bold 16px monospace';g.fillStyle='#5a4300';g.fillText('?',h.x-4,h.y-6+b+1);g.fillStyle='#ffd83b';g.fillText('?',h.x-5,h.y-7+b)}
else if(h.k=='exit'){const lk=h.req&&!S.f[h.req];g.fillStyle='#6b4a2b';g.fillRect(h.x-2,h.y-14,4,14);area(h.x-30,h.y-32,60,16,'#b8945f',9);g.fillStyle='#2a1a0a';g.font='bold 9px monospace';g.textAlign='center';g.fillText((lk?'🔒':'')+h.lb,h.x,h.y-21);g.textAlign='left'}
else if(h.k=='npc')mob(h.ch,h.x,h.y)}
function scene(dt){const L=LOC[S.loc];g=cx;const dx=S.tx-S.x;let w=0;
if(Math.abs(dx)>2){S.x+=Math.sign(dx)*Math.min(Math.abs(dx),85*dt);fc=Math.sign(dx);w=1}else if(pend){const p=pend;pend=null;p()}
L.draw();L.hs.filter(vis).forEach(drawHs);danilo(S.x,FY,w,fc);pp(dt);L.post&&L.post();
if(fade>0){g.fillStyle=`rgba(0,0,0,${fade})`;g.fillRect(0,0,W,H);fade=Math.max(0,fade-dt*3)}}
function menuScene(dt){g=gm;sky('#0b1a3a','#4a7bd0');for(let i=0;i<50;i++){g.fillStyle=`rgba(255,255,255,${.3+.7*Math.abs(Math.sin(T*2+i))})`;g.fillRect(i*73%320,i*41%100,1.5,1.5)}
cloud(T*10%380-40);cloud((T*6+120)%380-40);ground('#5aa13a','#7a5230');tree(36);tree(284);tree(235);
g.save();g.translate(160,GY+10);g.scale(2.6,2.6);danilo(0,0,0,1);g.restore();if(Math.random()<.25)burst(Math.random()*320,GY,'#9be37a',1,20);pp(dt)}
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-lastT)/1000||0);lastT=t;T+=dt;if(!$('#menu').hidden)menuScene(dt);else if(S)scene(dt)}
$('#mcont').disabled=!rd('auto');requestAnimationFrame(loop);
