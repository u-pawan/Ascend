import * as N from './native.js';
import * as C from './charts.js';
import { heroFx } from './fxcanvas.js';
/* ---------- helpers ---------- */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const todayK=()=>ymd(new Date());
const addD=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return ymd(d)};
const fmt=n=>Math.round(n).toLocaleString('en-US');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const need=L=>Math.round(30*L**1.25);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const DOW=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const nice=k=>{const d=parse(k);return d.getDate()+' '+MON[d.getMonth()]};
const KEY='ascend.v1';

/* ---------- your plan as data ---------- */
const W=(id,n,sets,lo,hi,unit,cue)=>({id,n,sets,lo,hi,unit:unit||'reps',cue:cue||''});
const WARM=W('warm','Warm-up',1,5,8,'min','Joint circles, light squats, arm swings, scapular shrugs. Get warm, not tired.');
const PLAN={
 upperA:{n:'Upper Body A',sub:'Chest · back · shoulders',st:{STR:2,PER:1},xp:120,g:50,ex:[WARM,
  W('pu','Standard push-ups',3,6,10,'reps','Body in one straight line, elbows about 45°, chest close to the floor.'),
  W('bapu','Band-assisted pull-ups',3,5,8,'reps','Full hang to chin over bar. Control the way down.'),
  W('pike','Pike push-ups',3,5,8,'reps','Hips high, head travels forward of the hands.'),
  W('bprow','Backpack rows',3,10,15,'reps','Hinge, flat back, pull the bag to your lower ribs.'),
  W('plank','Plank',3,30,45,'sec','Squeeze glutes, ribs down, keep breathing.')]},
 lowerA:{n:'Lower Body A',sub:'Legs · abs',st:{STR:2,AGI:1},xp:120,g:50,ex:[WARM,
  W('sq','Bodyweight squats',3,12,15,'reps','Heels down, knees track over toes.'),
  W('rl','Reverse lunges',3,10,10,'reps/leg','Step back softly, front knee stays over the foot.'),
  W('bss','Bulgarian split squats',2,8,8,'reps/leg','Rear foot on a bench, lean slightly forward.'),
  W('gb','Glute bridges',3,15,15,'reps','Drive through the heels, pause at the top.'),
  W('cr','Calf raises',3,20,20,'reps','Full stretch at the bottom, pause at the top.'),
  W('rc','Reverse crunches',3,12,12,'reps','Curl the hips up, lower slowly.')]},
 cond:{n:'Conditioning',sub:'Run · walk · mobility',st:{AGI:2,VIT:1},xp:120,g:50,ex:[
  W('run','Easy run',1,15,20,'min','Conversational pace. You should be able to talk.'),
  W('bw','Brisk walk',1,10,10,'min',''),
  W('mob','Shoulder and hip mobility',1,10,10,'min','Arm circles, wall slides, hip openers, deep squat hold.'),
  W('str','Gentle stretching',1,5,5,'min','')]},
 upperB:{n:'Upper Body B',sub:'Back · biceps · chest · shoulders',st:{STR:2,PER:1},xp:120,g:50,ex:[WARM,
  W('chin','Chin-up progression',3,3,6,'reps','Underhand grip. Use negatives or a band until full reps come.'),
  W('pu','Standard push-ups',3,6,10,'reps','Body in one straight line, elbows about 45°.'),
  W('oarow','One-arm backpack rows',3,10,15,'reps','Brace on a chair, pull the elbow to the hip.'),
  W('pike','Pike push-ups',3,5,8,'reps','Hips high, head forward of the hands.'),
  W('curl','Backpack curls',2,10,15,'reps','Elbows pinned, no swinging.'),
  W('sp','Side plank',2,30,30,'sec/side','Hips high, body in one line.')]},
 lowerB:{n:'Lower Body B + Core',sub:'Legs · glutes · core',st:{STR:2,AGI:1},xp:120,g:50,ex:[WARM,
  W('bss','Bulgarian split squats',3,10,10,'reps/leg','Rear foot on a bench, lean slightly forward.'),
  W('rdl','Backpack Romanian deadlifts',3,12,12,'reps','Soft knees, push the hips back, flat back.'),
  W('slgb','Single-leg glute bridges',3,10,10,'reps/leg',''),
  W('slcr','Single-leg calf raises',3,15,15,'reps',''),
  W('lr','Lying leg raises',3,10,10,'reps','Lower back pressed into the floor.'),
  W('hh','Hollow body hold',3,20,20,'sec','Lower back down, arms overhead, legs low.')]},
 active:{n:'Active Recovery',sub:'Walk · mobility',st:{AGI:1,VIT:2},xp:80,g:40,ex:[
  W('aw','Walk or light outdoor activity',1,20,40,'min','Easy pace. Get outside if you can.'),
  W('amob','Mobility and stretching',1,10,15,'min','')]},
 rest:{n:'Complete Rest',sub:'Recovery is the quest',st:{VIT:3},xp:60,g:30,ex:[
  {id:'ci',n:'Morning check-in',sets:1,kind:'ci',unit:''},
  {...W('rwalk','Gentle walk',1,10,30,'min','Optional. Easy pace only.'),opt:true}]}
};
const WEEK=['rest','upperA','lowerA','cond','upperB','lowerB','active'];
const TRAIN=new Set(['upperA','lowerA','cond','upperB','lowerB']);
const EFF={easy:'Easy',solid:'Solid',hard:'Hard',fail:'Failure'};
const SN={STR:['Strength','Push · pull · legs'],AGI:['Agility','Run · walk · mobility'],VIT:['Vitality','Sleep · rest days'],INT:['Intelligence','Protein · nutrition'],PER:['Perception','Technique · assessments']};
const MET={pushups:['Push-ups','reps'],pullups:['Pull-ups','reps'],chinups:['Chin-ups','reps'],plank:['Plank','s'],run:['Run','min'],hang:['Dead hang','s'],hollow:['Hollow hold','s'],diamond:['Diamond push-ups','reps'],pike:['Pike push-ups','reps'],hlr:['Hanging leg raises','reps'],lsit:['L-sit','s'],pistol:['Pistol squats','per leg'],squats:['Squats','reps'],weight:['Weight','kg'],waist:['Waist','cm']};
const RANKS=[
 {r:'E',arc:'The Awakening',lv:1,req:[]},
 {r:'D',arc:'Foundation',lv:12,req:[['pushups',20],['hang',30],['plank',60],['run',20]]},
 {r:'C',arc:'Strength',lv:25,req:[['pushups',25],['pullups',3],['chinups',5],['plank',90],['hollow',30]]},
 {r:'B',arc:'Muscle',lv:38,req:[['pushups',30],['pullups',8],['chinups',10],['diamond',12],['hollow',45]]},
 {r:'A',arc:'Aesthetic',lv:50,req:[['pushups',40],['pullups',12],['pike',15],['hlr',10],['lsit',10]]},
 {r:'S',arc:'Beyond',lv:65,req:[['pushups',50],['pullups',15],['pistol',5],['lsit',20]]}];
const ARCS=[{n:'Prologue: The Awakening',m:'First 30 days',b:'Your 30-day challenge'},{n:'Foundation',m:'Months 1–2',b:'20 clean push-ups'},{n:'Strength',m:'Months 3–4',b:'3–5 clean pull-ups'},{n:'Muscle',m:'Months 5–8',b:'8–10 pull-ups, diamond and decline push-ups'},{n:'Aesthetic',m:'Months 9–12',b:'Advanced variations, a stronger V-taper'},{n:'Beyond',m:'12+ months',b:'S-Rank'}];
const TREES={
 pull:{n:'Pull',sub:'Back · V-taper',st:{STR:2},nodes:[
  {id:'p1',n:'Dead hang',t:'3 × 15–30 s',cue:'Full grip, shoulders engaged, breathe.'},
  {id:'p2',n:'Scapular pull-ups',t:'3 × 5–8',cue:'Straight arms. Pull the shoulder blades down and back.'},
  {id:'p3',n:'Band-assisted pull-ups',t:'3 × 5–8',cue:'Chin over the bar, control the descent.'},
  {id:'p4',n:'Negative pull-ups',t:'3 × 3, 3–5 s down',cue:'Start at the top from a stable platform. Never jump onto an unstable bar.'},
  {id:'p5',n:'First full pull-up',t:'1 clean rep',m:'pullups',v:1,cue:'Dead-hang start, chin over the bar, no kipping.'},
  {id:'p6',n:'Five pull-ups',m:'pullups',v:5},
  {id:'p7',n:'Ten pull-ups',m:'pullups',v:10}]},
 push:{n:'Push',sub:'Chest · shoulders · triceps',st:{STR:2},nodes:[
  {id:'h1',n:'Push-up foundation',t:'3 × 10 clean',cue:'Body in one line, elbows about 45°, full range.'},
  {id:'h2',n:'Twenty push-ups',m:'pushups',v:20},
  {id:'h3',n:'Twenty-five push-ups',m:'pushups',v:25},
  {id:'h4',n:'Decline push-ups',t:'3 × 8',cue:'Feet on a chair. More load on the upper chest and shoulders.'},
  {id:'h5',n:'Diamond push-ups',t:'3 × 8',cue:'Hands together under the chest, elbows close.'},
  {id:'h6',n:'Archer push-ups',t:'3 × 5 per side',cue:'Shift onto one arm, the other stays straight.'}]},
 legs:{n:'Legs',sub:'Quads · glutes · calves',st:{STR:1,AGI:1},nodes:[
  {id:'l1',n:'Bodyweight squats',t:'3 × 15',cue:'Heels down, knees track over the toes.'},
  {id:'l2',n:'Reverse lunges',t:'3 × 10 per leg'},
  {id:'l3',n:'Bulgarian split squats',t:'3 × 10 per leg',cue:'Rear foot on a bench, torso slightly forward.'},
  {id:'l4',n:'Loaded split squats',t:'3 × 10 per leg with a backpack'},
  {id:'l5',n:'Shrimp squats',t:'3 × 5 per leg'},
  {id:'l6',n:'Pistol squats',m:'pistol',v:5}]},
 core:{n:'Core',sub:'Abs · stability',st:{STR:1,PER:1},nodes:[
  {id:'c1',n:'Plank 45 s',m:'plank',v:45},
  {id:'c2',n:'Plank 60 s',m:'plank',v:60},
  {id:'c3',n:'Hollow hold 20 s',m:'hollow',v:20},
  {id:'c4',n:'Lying leg raises',t:'3 × 10',cue:'Lower back stays pressed down.'},
  {id:'c5',n:'Hanging knee raises',t:'3 × 10',cue:'No swinging. Curl the pelvis up.'},
  {id:'c6',n:'L-sit 10 s',m:'lsit',v:10}]}};
const TITLES=[
 {id:'showed',n:'The One Who Showed Up',d:'Reach a 7-day streak'},
 {id:'unbroken',n:'Unbroken',d:'Reach a 30-day streak'},
 {id:'dawn',n:'Dawn Walker',d:'Clear 20 Daily Quests before 7 AM'},
 {id:'bar',n:'Bar Breaker',d:'Your first full pull-up'},
 {id:'alch',n:'Protein Alchemist',d:'Hit 105 g protein on 30 days'},
 {id:'restm',n:'Rest Master',d:'Honour 8 rest days'},
 {id:'iron',n:'Iron Will',d:'Clear a Reduced Quest while fatigued'},
 {id:'gate',n:'Gatebreaker',d:'Pass your first Rank Trial'},
 {id:'hundred',n:'Hundredfold',d:'Clear 100 Daily Quests'}];
const TT=Object.fromEntries(TITLES.map(t=>[t.id,t]));
const HID=[
 {id:'first',n:'First Blood',d:'Log your first set'},
 {id:'perfect',n:'Perfect Week',d:'Clear all 7 days of a week, rest day included'},
 {id:'early',n:'Before the Sun',d:'Clear 5 Daily Quests before 7 AM'},
 {id:'sleep7',n:'Sleep Sage',d:'7.5 h of sleep, 7 nights in a row'},
 {id:'protein7',n:'Fuelled',d:'Hit protein 7 days in a row'},
 {id:'twice',n:'Never Twice',d:'Clear a Penalty Quest'}];
const EMG=[{n:'Take a 10-minute walk'},{n:'Drink two glasses of water now'},{n:'Accumulate 60 seconds of dead hang',hard:1},{n:'Five minutes of hip and shoulder mobility'},{n:'Eat a protein snack: curd or roasted chana'},{n:'Stand up and stretch for three minutes'}];
const FOODS=[['Milk, 1 glass (250 ml)',8],['Curd, 1 bowl (200 g)',7],['Paneer, 100 g',18],['Soya chunks, 50 g dry',26],['Tofu, 100 g',12],['Dal, 1 bowl',9],['Moong, 1 bowl cooked',12],['Roasted chana, 50 g',10],['Nuts, 30 g',6],['Oats, 50 g',6]];
const ECHO=[{id:'dawn',n:'Echo of Dawn',d:'Training quests cleared',c:x=>x.train},{id:'iron',n:'Echo of Iron',d:'Protein target days',c:x=>x.protein},{id:'night',n:'Echo of Night',d:'Nights of 7.5 h+',c:x=>x.sleep},{id:'road',n:'Echo of the Road',d:'Days walked 20+ min',c:x=>x.walk}];
const PRO=[
 {k:'bar',n:'Install the pull-up bar securely',m:1},
 {k:'base',n:'Establish your pull-up baseline',m:1},
 {k:'waist',n:'Record your starting waist',a:()=>S.metrics.waist>0},
 {k:'photo',n:'Take starting photos: front, side, back',m:1},
 {k:'ses',n:'Complete 20 training sessions',a:x=>x.train>=20,p:x=>[x.train,20]},
 {k:'prot',n:'Hit 105 g protein on 25 days',a:x=>x.protein>=25,p:x=>[x.protein,25]},
 {k:'slp',n:'Sleep 7.5 h or more on 20 nights',a:x=>x.sleep>=20,p:x=>[x.sleep,20]}];
const AF=['pushups','pullups','chinups','plank','run','hang','hollow','weight','waist'];

/* ---------- state ---------- */
let S=null;
const UI={tab:'status',tree:'pull',ex:null,val:0,eff:'solid',ci:null,photo:false,sheet:null,today:null};
function fresh(){const t=todayK();return{v:1,eid:Math.random().toString(36).slice(2,10),awakened:false,name:'Hunter',started:t,lastEval:t,seen:null,level:1,xp:0,total:0,gold:0,rank:'E',job:'None',title:null,titles:[],hidden:[],
 stats:{STR:10,AGI:10,VIT:10,INT:10,PER:10},free:0,best:0,shields:1,scrolls:0,scrollOn:false,boxes:0,
 metrics:{pushups:15,squats:20,plank:40,run:12,pullups:0,chinups:0,hang:0,hollow:0,diamond:0,pike:0,hlr:0,lsit:0,pistol:0,weight:64,waist:0},
 skills:{},pro:{},echoes:[],weekly:{},assess:[],lastAssessXP:null,penalty:null,
 rewards:[{id:'r1',n:'Movie night',p:400},{id:'r2',n:'Favourite meal out',p:600},{id:'r3',n:'Exercise mat',p:900},{id:'r4',n:'New resistance band',p:1200}],redeemed:[],
 settings:{sound:true,haptics:true},ovr:{},trials:[],base:null,days:{},updated:0}}
function migrate(s){const f=fresh();const o=Object.assign(f,s||{});o.stats=Object.assign(fresh().stats,s?.stats);o.metrics=Object.assign(fresh().metrics,s?.metrics);o.settings=Object.assign(fresh().settings,s?.settings);o.days=s?.days||{};o.ovr=s?.ovr||{};o.trials=s?.trials||[];if(!o.base&&o.awakened&&!o.assess.length&&!o.trials.length)o.base={date:o.started,...Object.fromEntries(AF.map(k=>[k,o.metrics[k]]))};
 for(const k in o.days){const d=o.days[k];d.sets=d.sets||{};d.hab=Object.assign({protein:0,water:0,walk:0,log:[]},d.hab);d.aw=d.aw||{}}return o}
/* Restored backups are untrusted (they can be pasted from anywhere). Keep only plain values:
   numbers, true/false, and short ID-like strings; free text only in the four places a player types it;
   ranks, titles, jobs, quests and photo paths only if the app knows them. Nothing here can become markup. */
const TOK=/^[\w.:\/-]{0,80}$/,DAYK=/^\d{4}-\d{2}-\d{2}$/,PHOTO=/^photos\/[\w.-]{1,80}\.jpg$/,BAD=new Set(['__proto__','constructor','prototype']);
const txt=(v,n)=>typeof v==='string'?v.replace(/[<>]/g,'').trim().slice(0,n):'';
function scrub(v,dp=0){if(typeof v==='number')return Number.isFinite(v)?v:undefined;if(typeof v==='boolean'||v===null)return v;if(typeof v==='string')return TOK.test(v)?v:undefined;if(dp>6||typeof v!=='object')return undefined;
 if(Array.isArray(v))return v.map(x=>scrub(x,dp+1)).filter(x=>x!==undefined);const o={};for(const k of Object.keys(v)){if(BAD.has(k)||!TOK.test(k))continue;const x=scrub(v[k],dp+1);if(x!==undefined)o[k]=x}return o}
function cleanBackup(raw){const arr=x=>Array.isArray(x)?x.filter(y=>y&&typeof y==='object'):[],num=x=>typeof x==='number'&&Number.isFinite(x);
 const logs={};if(raw.days&&typeof raw.days==='object')for(const k of Object.keys(raw.days)){const L=raw.days[k]&&raw.days[k].hab&&raw.days[k].hab.log;if(DAYK.test(k)&&Array.isArray(L))logs[k]=L.filter(Array.isArray).map(([n,g])=>[txt(n,40),num(g)?g:0]).filter(x=>x[0])}
 const c=scrub(raw)||{},f=fresh();
 c.name=txt(raw.name,24)||'Hunter';
 c.rewards=Array.isArray(raw.rewards)?arr(raw.rewards).map(r=>({id:typeof r.id==='string'&&TOK.test(r.id)?r.id:'r'+Math.random().toString(36).slice(2,8),n:txt(r.n,60),p:num(r.p)?Math.round(r.p):0})).filter(r=>r.n&&r.p>0):f.rewards;
 c.redeemed=arr(raw.redeemed).map(r=>({n:txt(r.n,60),d:DAYK.test(r.d)?r.d:todayK()})).filter(r=>r.n);
 for(const k in f)if(typeof f[k]==='number'&&!num(c[k]))delete c[k];
 for(const g of['stats','metrics'])if(c[g]&&typeof c[g]==='object'&&!Array.isArray(c[g])){for(const k in c[g])if(!num(c[g][k]))delete c[g][k]}else delete c[g];
 for(const k of['started','lastEval'])if(!DAYK.test(c[k]))delete c[k];
 for(const k of['seen','lastAssessXP'])if(c[k]!=null&&!DAYK.test(c[k]))c[k]=null;
 if(!RANKS.some(r=>r.r===c.rank))c.rank='E';if(!['None','Awakened','Ascendant'].includes(c.job))c.job='None';
 if(!(c.title in TT))c.title=null;c.titles=(c.titles||[]).filter(t=>t in TT);c.hidden=(c.hidden||[]).filter(i=>HID.some(q=>q.id===i));
 c.trials=arr(c.trials).filter(t=>RANKS.some(r=>r.r===t.r)&&DAYK.test(t.date));
 c.assess=arr(c.assess).filter(a=>DAYK.test(a.date));for(const a of c.assess)if(a.photos){if(typeof a.photos!=='object'||Array.isArray(a.photos))delete a.photos;else for(const k in a.photos)if(!PHOTO.test(a.photos[k]))delete a.photos[k]}
 const days={};if(c.days&&typeof c.days==='object')for(const k in c.days){const d=c.days[k];if(!DAYK.test(k)||!d||typeof d!=='object'||Array.isArray(d)||!(typeof d.q==='string'&&d.q in PLAN))continue;if(d.hab&&typeof d.hab==='object')d.hab.log=logs[k]||[];else delete d.hab;days[k]=d}c.days=days;
 for(const k of['stats','metrics','settings','skills','pro','weekly','ovr','base','penalty'])if(c[k]!=null&&(typeof c[k]!=='object'||Array.isArray(c[k])))delete c[k];
 for(const k of['titles','hidden','echoes'])if(!Array.isArray(c[k]))delete c[k];
 return c}
function day(k=todayK()){return S.days[k]||(S.days[k]={q:WEEK[parse(k).getDay()],sets:{},hab:{protein:0,water:0,walk:0,log:[]},aw:{},cleared:false})}
function items(d){return PLAN[d.q].ex.map(e=>{const x=adapt(e,(d.vs&&d.vs[e.id])||cfg(e.id));return{...x,sets:d.reduced&&x.sets>1?x.sets-1:x.sets}})}
function isDone(d,e){return e.kind==='ci'?!!d.ci:(d.sets[e.id]||[]).length>=e.sets}
function cond(d){if(!d.ci)return null;const{sleep,sore,energy}=d.ci;const ss=[100,85,70,50,30][sore-1]||70;const hp=Math.round(ss*(.6+.4*Math.min(1,sleep/7.5)));const mp=energy*20;return{hp,mp,fat:Math.round(100-(.6*hp+.4*mp))}}
const ul=u=>({reps:'reps','reps/leg':'/ leg',sec:'s','sec/side':'s / side',min:'min'})[u]||'';
const tgt=e=>`${e.sets>1||e.unit!=='min'?e.sets+' × ':''}${e.lo===e.hi?e.lo:e.lo+'–'+e.hi} ${({reps:'reps','reps/leg':'reps each leg',sec:'s','sec/side':'s each side',min:'min'})[e.unit]||''}`;
const dayNo=()=>Math.round((parse(todayK())-parse(S.started))/864e5)+1;

/* ---------- sound (all synthesized, original) ---------- */
// Sound engine. Every sound is synthesised; nothing is sampled. Chain:
// voices -> master (volume) -> glue compressor -> limiter -> out, with an echo and a
// generated-reverb send for the "System" space. render() runs a sound in an
// OfflineAudioContext so levels can be measured (open the app with ?sfxlab).
const A={c:null,m:null,e:null,g:1,
 graph(c){const glue=c.createDynamicsCompressor();glue.threshold.value=-20;glue.knee.value=8;glue.ratio.value=3;glue.attack.value=.01;glue.release.value=.2;
  const lim=c.createDynamicsCompressor();lim.threshold.value=-4;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.1;
  const m=c.createGain();m.gain.value=this.vol();m.connect(glue);glue.connect(lim);lim.connect(c.destination);
  const dl=c.createDelay(1);dl.delayTime.value=.17;const fb=c.createGain();fb.gain.value=.28;const dw=c.createGain();dw.gain.value=.26;dl.connect(fb);fb.connect(dl);dl.connect(dw);dw.connect(m);
  const len=Math.floor(c.sampleRate*1.8),ir=c.createBuffer(2,len,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let lp=0;for(let i=0;i<len;i++){lp+=.35*((Math.random()*2-1)-lp);d[i]=lp*Math.pow(1-i/len,2.6)}}
  const cv=c.createConvolver();cv.buffer=ir;const rw=c.createGain();rw.gain.value=.5;cv.connect(rw);rw.connect(m);
  const e=c.createGain();e.connect(dl);e.connect(cv);return{m,e}},
 vol(){const v=S&&S.settings&&S.settings.vol;return((v==null?80:v)/100)*.9},
 setVol(){if(this.m)this.m.gain.setTargetAtTime(this.vol(),this.c.currentTime,.02)},
 init(){if(!this.c){try{const C=window.AudioContext||window.webkitAudioContext;this.c=new C();Object.assign(this,this.graph(this.c))}catch(err){this.c=null}}
  if(this.c&&this.c.state==='suspended')this.c.resume().catch(()=>{})},
 ok(){return S&&S.settings.sound&&this.c&&this.c.state==='running'},
 async render(k,sec=4){const sv=[this.c,this.m,this.e],c=new OfflineAudioContext(2,Math.ceil(44100*sec),44100);this.c=c;Object.assign(this,this.graph(c));this.g=TRIM[k]||1;try{RAW[k]()}finally{[this.c,this.m,this.e]=sv;this.g=1}return c.startRendering()},
 t(f,at,dur,o={}){const c=this.c,t0=c.currentTime+at,os=c.createOscillator(),g=c.createGain();os.type=o.type||'sine';os.frequency.setValueAtTime(f,t0);if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t0+dur);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime((o.v??.2)*this.g,t0+(o.a||.006));g.gain.exponentialRampToValueAtTime(.0001,t0+dur);let n=os;if(o.lp){const fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(o.lp,t0);if(o.lpTo)fl.frequency.exponentialRampToValueAtTime(o.lpTo,t0+dur);os.connect(fl);n=fl}n.connect(g);g.connect(this.m);if(o.echo)g.connect(this.e);os.start(t0);os.stop(t0+dur+.05)},
 n(at,dur,o={}){const c=this.c,t0=c.currentTime+at,len=Math.ceil(c.sampleRate*dur),b=c.createBuffer(1,len,c.sampleRate),ch=b.getChannelData(0);for(let i=0;i<len;i++)ch[i]=Math.random()*2-1;const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type=o.type||'bandpass';f.Q.value=o.q||1.2;f.frequency.setValueAtTime(o.f||800,t0);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,t0+dur);const g=c.createGain();g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime((o.v??.1)*this.g,t0+(o.a||dur*.3));g.gain.exponentialRampToValueAtTime(.0001,t0+dur);s.connect(f);f.connect(g);g.connect(this.m);s.start(t0);s.stop(t0+dur+.02)}};
const sfx={},RAW={},TRIM={};
// TRIM: level matching from ?sfxlab measurements (see sfxLab below).
const def=(k,fn)=>{RAW[k]=fn;sfx[k]=()=>{if(!A.ok())return;A.g=TRIM[k]||1;try{fn()}catch(e){}A.g=1}};
def('tap',()=>A.t(1800,0,.035,{type:'square',v:.035}));
def('tick',()=>A.t(1250,0,.03,{type:'square',v:.03}));
def('open',()=>{A.n(0,.28,{f:400,to:3200,v:.07,q:.8});A.t(2400,.2,.09,{type:'triangle',v:.06})});
def('note',()=>{A.t(1318.5,0,.22,{v:.15,echo:1});A.t(1975.5,.1,.42,{v:.15,echo:1})});
def('start',()=>{A.t(220,0,.5,{type:'sawtooth',to:440,v:.08,lp:600,lpTo:3000});[659.3,880,1318.5].forEach((f,i)=>A.t(f,.18+i*.08,.4,{type:'triangle',v:.1,echo:1}))});
def('next',()=>{A.t(880,0,.1,{type:'triangle',v:.13});A.t(1318.5,.08,.22,{type:'triangle',v:.12,echo:1})});
def('set',()=>{A.t(660,0,.08,{type:'triangle',v:.18});A.t(990,.065,.13,{type:'triangle',v:.18})});
def('clear',()=>{[1046.5,1318.5,1568,2093].forEach((f,i)=>A.t(f,i*.09,.55,{type:'triangle',v:.15,echo:1}));A.n(.3,.9,{f:6000,to:9000,v:.035,type:'highpass'})});
def('level',()=>{A.t(110,0,.7,{type:'sawtooth',to:880,v:.12,lp:400,lpTo:5000,a:.05});[440,554.4,659.3,880].forEach(f=>A.t(f,.65,1.7,{type:'triangle',v:.09,a:.02,echo:1}));A.t(58,.62,.6,{v:.5,to:38});A.n(.62,1.2,{f:5000,to:12000,v:.04,type:'highpass'})});
def('rank',()=>{A.t(70,0,1.1,{type:'sawtooth',to:1200,v:.12,lp:300,lpTo:6000,a:.1});A.t(46,1.05,1,{v:.6,to:30});[220,329.6,440,554.4,659.3].forEach(f=>A.t(f,1.05,2.4,{type:'triangle',v:.075,a:.03,echo:1}));A.n(1.05,.5,{f:220,to:60,v:.25,type:'lowpass'})});
def('gold',()=>{[1568,2093,2637,3136].forEach((f,i)=>A.t(f,i*.07,.9,{type:'sine',v:.09,echo:1}));A.t(784,0,.5,{type:'triangle',v:.12});A.n(.05,.8,{f:7000,to:11000,v:.03,type:'highpass'})});
def('warn',()=>{A.t(220,0,.16,{type:'square',v:.08,lp:1200});A.t(220,.22,.16,{type:'square',v:.08,lp:1200})});
def('timer',()=>{[0,.18,.36].forEach(a=>A.t(1568,a,.14,{v:.18,echo:1}))});
def('box',()=>{[0,.22,.44,.66].forEach(a=>A.n(a,.06,{f:2500,v:.14,q:3,a:.005}));A.t(400,.95,.35,{to:1600,type:'triangle',v:.12});A.n(.95,.6,{f:3000,to:10000,v:.06,type:'highpass'});A.t(80,.95,.22,{v:.4,to:50})});
Object.assign(TRIM,{tap:16.8,tick:21.6,open:1.55,note:0.54,start:1.51,next:0.99,set:1.2,clear:1.23,level:0.5,rank:0.47,gold:0.98,warn:1.2,timer:0.89,box:0.6});
if(/sfxlab/.test(location.search))window.sfxLab=async()=>{const out={};for(const k of Object.keys(RAW)){const b=await A.render(k),d=b.getChannelData(0),w=Math.floor(b.sampleRate*.05);let pk=0,mx=0;for(let i=0;i<d.length;i++)pk=Math.max(pk,Math.abs(d[i]));for(let i=0;i+w<=d.length;i+=w>>2){let q=0;for(let j=i;j<i+w;j++)q+=d[j]*d[j];mx=Math.max(mx,Math.sqrt(q/w))}out[k]={peak:+(20*Math.log10(pk||1e-9)).toFixed(1),loud:+(20*Math.log10(mx||1e-9)).toFixed(1)}}return out};
const buzz=p=>{if(!S||!S.settings.haptics)return;N.vibrate(p)};

/* ---------- system notices, particles ---------- */
function note(text,type='info',title){const box=$('#toasts');const el=document.createElement('div');el.className='toast '+type;el.innerHTML=`<b>${h(title||(type==='warn'?'WARNING':'SYSTEM'))}</b>${h(text)}`;box.append(el);(type==='warn'?sfx.warn:type==='gold'?sfx.gold:sfx.note)();buzz(type==='warn'?[60,40,60]:12);
 setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),260)},type==='warn'?4500:3200);while(box.children.length>3)box.firstChild.remove()}
function particles(src){if(RM||!src||!src.animate)return;const r=src.getBoundingClientRect(),t=$('#tXp').getBoundingClientRect(),tx=Math.max(t.left+8,t.right),ty=t.top;
 for(let i=0;i<8;i++){const p=document.createElement('i');p.className='pt';const x=r.left+r.width/2+(Math.random()-.5)*r.width*.6,y=r.top+r.height/2;p.style.left=x+'px';p.style.top=y+'px';document.body.append(p);const mx=(Math.random()-.5)*140,my=-50-Math.random()*90;
  p.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${mx}px,${my}px) scale(1.3)`,opacity:1,offset:.35},{transform:`translate(${tx-x}px,${ty-y}px) scale(.4)`,opacity:.3}],{duration:650+i*45,easing:'cubic-bezier(.3,.1,.3,1)'}).onfinish=()=>p.remove()}}
function floatXP(v){if(RM||!v)return;const t=$('#tXp').getBoundingClientRect();const el=document.createElement('div');el.className='fxp';el.textContent='+'+v+' XP';el.style.left=clamp(t.right,90,innerWidth-12)+'px';el.style.top=(t.top+8)+'px';document.body.append(el);setTimeout(()=>el.remove(),1000)}

/* ---------- progression ---------- */
function mult(){let m=1;if(S.title)m+=.05;if(S.penalty)m-=.1;return m}
function gain(x,raw){const v=raw?Math.round(x):Math.round(x*mult());S.xp+=v;S.total+=v;while(S.xp>=need(S.level)){S.xp-=need(S.level);S.level++;S.free+=3;fxq('level',S.level)}floatXP(v);return v}
function lose(x){S.xp=Math.max(0,S.xp-x);S.total=Math.max(0,S.total-x)}
function stat(o){for(const k in o)S.stats[k]=(S.stats[k]||0)+o[k]}
function award(d,key,fn){if(d.aw[key])return false;d.aw[key]=1;fn();return true}
function streak(){let k=todayK();if(!S.days[k]?.cleared)k=addD(k,-1);let n=0;while(S.days[k]&&(S.days[k].cleared||S.days[k].shielded)){n++;k=addD(k,-1)}return n}
function counts(){const x={cleared:0,train:0,rest:0,protein:0,sleep:0,walk:0,early:0,sets:0,perfect:false,sleepRun:0,proteinRun:0};let sr=0,pr=0,prev=null;
 for(const k of Object.keys(S.days).sort()){const L=S.days[k];if(L.cleared){x.cleared++;if(TRAIN.has(L.q))x.train++;if(L.q==='rest')x.rest++;if(L.at&&new Date(L.at).getHours()<7)x.early++}
  if(L.hab.protein>=105)x.protein++;if(L.ci&&L.ci.sleep>=7.5)x.sleep++;if(L.hab.walk>=20)x.walk++;for(const a of Object.values(L.sets))x.sets+=a.length;
  const c=prev&&addD(prev,1)===k;sr=L.ci&&L.ci.sleep>=7.5?(c?sr+1:1):0;pr=L.hab.protein>=105?(c?pr+1:1):0;x.sleepRun=Math.max(x.sleepRun,sr);x.proteinRun=Math.max(x.proteinRun,pr);prev=k;
  if(parse(k).getDay()===1){let ok=true;for(let i=0;i<7;i++)if(!S.days[addD(k,i)]?.cleared){ok=false;break}if(ok)x.perfect=true}}
 return x}
function bestReps(id,g){const t=todayK(),dg=sigOf(id,defO(id));let b=0;for(const[k,L]of Object.entries(S.days))if(k<t)for(const s of L.sets[id]||[])if(!g||(s.g||dg)===g)b=Math.max(b,s.r);return b}
function lastSession(id,g){const t=todayK(),ss=sessions(id,g).filter(x=>x.k<t);return ss.length?ss[ss.length-1].a:null}
function proDone(p,x){if(p.m)return!!S.pro[p.k]||(p.k==='base'&&S.assess.some(a=>a.pullups!=null))||(p.k==='photo'&&S.assess.some(a=>a.photos));return p.a(x)}
function nodeState(t,i){const ns=TREES[t].nodes;if(S.skills[ns[i].id])return'mastered';if(i===0||S.skills[ns[i-1].id])return'available';return'locked'}
function master(t,i){const T=TREES[t];for(let j=0;j<=i;j++){const n=T.nodes[j];if(S.skills[n.id])continue;S.skills[n.id]=todayK();gain(200);S.gold+=100;stat(T.st);note(`Skill mastered: ${n.n}. +200 XP`,'gold','SKILL')}}
function earnTitle(id){S.titles.push(id);if(!S.title)S.title=id;note(`Title acquired: ${TT[id].n}. +5% XP when equipped.`,'gold','TITLE')}
function discover(id){if(S.hidden.includes(id))return;S.hidden.push(id);gain(100);S.boxes++;note(`Hidden quest cleared: ${HID.find(q=>q.id===id).n}. +100 XP, random box.`,'gold','HIDDEN QUEST')}
function checkAch(){const x=counts(),st=streak();S.best=Math.max(S.best,st);
 const T={showed:st>=7,unbroken:st>=30,dawn:x.early>=20,bar:S.metrics.pullups>=1,alch:x.protein>=30,restm:x.rest>=8,gate:S.rank!=='E',hundred:x.cleared>=100};
 for(const id in T)if(T[id]&&!S.titles.includes(id))earnTitle(id);
 const H={first:x.sets>0,perfect:x.perfect,early:x.early>=5,sleep7:x.sleepRun>=7,protein7:x.proteinRun>=7};
 for(const id in H)if(H[id])discover(id);
 for(const t in TREES)TREES[t].nodes.forEach((n,i)=>{if(n.m&&S.metrics[n.m]>=n.v&&!S.skills[n.id])master(t,i)});
 if(S.job==='None'&&PRO.every(p=>proDone(p,x))){S.job='Awakened';fxq('job',{k:'JOB CHANGE',n:'Awakened',d:'Prologue complete. The Foundation arc begins.'});gain(500)}
 if(S.job!=='Ascendant'&&S.metrics.pullups>=5&&S.metrics.chinups>=10){S.job='Ascendant';fxq('job',{k:'JOB CHANGE',n:'Ascendant',d:'5 clean pull-ups and 10 clean chin-ups. Your first major milestone.'});gain(800);S.gold+=500}}
function checkClear(d){if(d.cleared)return;if(!items(d).filter(e=>!e.opt).every(e=>isDone(d,e)))return;
 const P=PLAN[d.q];d.cleared=true;d.at=Date.now();let xp=P.xp*(d.reduced?.8:1);if(S.scrollOn){xp*=1.2;S.scrollOn=false}xp=Math.round(xp*mult());
 fxq('clear',{q:P.n,xp,g:P.g,st:P.st});gain(xp,true);S.gold+=P.g;stat(P.st);S.boxes++;
 const c=cond(d);if(d.reduced&&c&&c.fat>=50&&!S.titles.includes('iron'))earnTitle('iron');checkAch()}

/* ---------- daily rollover, penalty, emergencies ---------- */
function rollover(){const t=todayK();if(!S.lastEval||S.lastEval>t){S.lastEval=t;return}if(S.lastEval===t)return;let k=S.lastEval;const missed=[];
 while(k<t){if(k>=S.started&&!S.days[k]?.cleared)missed.push(k);k=addD(k,1)}S.lastEval=t;
 for(const m of missed){if(S.shields>0){S.shields--;day(m).shielded=true;note(`Streak Shield consumed for ${nice(m)}. Your streak survives.`,'info','SHIELD')}else if(S.awakened)S.penalty={date:t,walk:false,mob:false}}
 save(true)}
function maybeEmg(d){if(d.emgRolled)return;d.emgRolled=1;if(new Date().getHours()>=20)return;const seed=[...todayK()].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
 if(seed%100<40){const pool=EMG.filter(x=>!(d.q==='rest'&&x.hard));d.emg={i:EMG.indexOf(pool[seed%pool.length]),until:Date.now()+3*3600e3,done:false}}}
function greet(){if(!S.awakened)return;const t=todayK();if(S.seen===t)return;S.seen=t;const d=day();maybeEmg(d);save(true);render();
 setTimeout(()=>note(d.q==='rest'?'Rest day. Recovery is the quest.':`Daily Quest has arrived: ${PLAN[d.q].n}.`,'info','SYSTEM'),700);
 if(S.penalty)setTimeout(()=>note('A Daily Quest was missed. Penalty Quest issued.','warn','PENALTY'),1900);
 if(d.emg)setTimeout(()=>note(`Emergency Quest: ${EMG[d.emg.i].n}.`,'warn','EMERGENCY'),3100)}
function weekKey(k=todayK()){const d=parse(k);d.setDate(d.getDate()-(d.getDay()+6)%7);return ymd(d)}
function weekStats(){const w=weekKey();let s=0,p=0,sl=[];for(let i=0;i<7;i++){const L=S.days[addD(w,i)];if(!L)continue;if(L.cleared&&TRAIN.has(L.q))s++;if(L.hab.protein>=105)p++;if(L.ci)sl.push(L.ci.sleep)}return{w,s,p,sleep:sl.length?sl.reduce((a,b)=>a+b,0)/sl.length:0}}

/* ---------- full-screen effects ---------- */
const FXQ=[];let fxOn=false,fxT=0,fxTm=0;
function fxq(k,d){FXQ.push([k,d]);if(!fxOn){fxOn=true;setTimeout(fxNext,80)}}
const word=s=>[...s].map((c,i)=>`<span style="animation-delay:${(.15+i*.05).toFixed(2)}s">${c===' '?'&nbsp;':c}</span>`).join('');
const FX={
 level:n=>`<div class="flash"></div><div class="rays"></div><div class="ring"></div><div class="ring r2"></div><div class="fxin"><span class="sys">SYSTEM</span><h2>${word('LEVEL UP')}</h2><div class="lvn">Lv <b>${n}</b></div><p>+3 ability points to spend on the Status screen</p><p class="tap">Tap to continue</p></div>`,
 clear:d=>`<div class="ring"></div><div class="fxin"><span class="sys">DAILY QUEST · ${h(d.q).toUpperCase()}</span><div class="stamp">QUEST CLEAR</div><ul class="rw">${[`+${fmt(d.xp)} XP`,`+${d.g} gold`,...Object.entries(d.st).map(([k,v])=>`${k} +${v}`),'Random box ×1'].map((t,i)=>`<li style="animation-delay:${(.55+i*.16).toFixed(2)}s">${t}</li>`).join('')}</ul><p class="tap">Tap to continue</p></div>`,
 rank:d=>`<div class="flash red"></div><div class="rays"></div><div class="ring"></div><div class="ring r2"></div><div class="fxin"><span class="sys">RANK TRIAL PASSED</span><div class="rkbig">${h(d.r)}</div><h3>${h(d.r)}-Rank</h3><p>The ${h(d.arc)} arc is complete. +1,000 XP, +1,000 gold.</p><p class="tap">Tap to continue</p></div>`,
 job:d=>`<div class="flash"></div><div class="rays"></div><div class="ring"></div><div class="fxin"><span class="sys">${h(d.k)}</span><h2 class="sm">${h(d.n)}</h2><p>${h(d.d)}</p><p class="tap">Tap to continue</p></div>`,
 box:d=>`<div class="fxin ${d.rar}"><div class="burst"></div><svg class="cube" viewBox="0 0 120 120" aria-hidden="true"><path d="M16 38v44l44 22V60z" fill="#0b2546" stroke="#46d9ff" stroke-width="2"/><path d="M104 38v44l-44 22V60z" fill="#071a33" stroke="#46d9ff" stroke-width="2"/><path d="M60 60v44" stroke="#a8efff" stroke-width="2"/><g class="lid"><path d="M60 14l46 23-46 23-46-23z" fill="#123a66" stroke="#a8efff" stroke-width="2"/><path d="M37 25.5l46 23M83 25.5l-46 23" stroke="#46d9ff" stroke-opacity=".5"/></g></svg><div class="loot"><span class="sys">${d.rar.toUpperCase()}</span><h3>${h(d.t)}</h3></div><p class="tap">Tap to continue</p></div>`};
function fxNext(){clearTimeout(fxTm);const el=$('#fx');const it=FXQ.shift();if(!it){fxOn=false;el.className='';el.innerHTML='';render();return}
 fxOn=true;fxT=Date.now();const[k,d]=it;el.innerHTML=FX[k](d);el.className='on fx-'+k;if(!RM)heroFx(el,k,d||{});({level:sfx.level,clear:sfx.clear,rank:sfx.rank,job:sfx.rank,box:sfx.box})[k]();
 buzz({level:[120,60,40,40,40],clear:[40,60,40],rank:[200,100,200],job:[200,100,200],box:[20,200,20,200,20,200,90]}[k]);fxTm=setTimeout(fxNext,{level:3400,clear:3400,rank:4800,job:4400,box:4000}[k])}

/* ---------- views ---------- */
function prog(label,v,max,unit=''){return`<div class="pg"><span>${label}</span><b>${v} / ${max}${unit}</b><div class="bar"><i style="width:${Math.min(100,max?v/max*100:0).toFixed(1)}%"></i></div></div>`}
function radar(){const K=['STR','AGI','VIT','INT','PER'],vals=K.map(k=>S.stats[k]),mx=Math.max(30,...vals)*1.1;const pt=(i,r)=>{const a=-Math.PI/2+i*2*Math.PI/5;return[(Math.cos(a)*r).toFixed(1),(Math.sin(a)*r).toFixed(1)]};const ring=f=>K.map((_,i)=>pt(i,80*f).join(',')).join(' ');
 return`<svg class="radar" viewBox="-114 -112 228 212" role="img" aria-label="Stat balance chart"><g fill="none" stroke="rgba(70,217,255,.2)">${[.33,.66,1].map(f=>`<polygon points="${ring(f)}"/>`).join('')}${K.map((_,i)=>`<line x1="0" y1="0" x2="${pt(i,80)[0]}" y2="${pt(i,80)[1]}"/>`).join('')}</g><polygon points="${vals.map((v,i)=>pt(i,80*v/mx).join(',')).join(' ')}" fill="rgba(70,217,255,.24)" stroke="#46d9ff" stroke-width="2.5" stroke-linejoin="round"/>${K.map((k,i)=>{const[x,y]=pt(i,99);return`<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle">${k}</text>`}).join('')}</svg>`}
function vStatus(){const d=day(),c=cond(d),x=counts(),pct=S.xp/need(S.level)*100;const K=['STR','AGI','VIT','INT','PER'];
 return`<section class="win"><header class="wt"><b>STATUS</b><span>Day ${dayNo()} · Job: ${h(S.job==='None'?'none yet':S.job)}</span></header>
 <div class="who"><div class="lv"><svg viewBox="0 0 96 106" aria-hidden="true"><path d="M48 3l43 24.5v51L48 103 5 78.5v-51z" fill="rgba(70,217,255,.08)" stroke="#46d9ff" stroke-width="1.5"/><path d="M48 11l36 20.5v43L48 95 12 74.5v-43z" fill="none" stroke="rgba(70,217,255,.3)"/></svg><div><small>LEVEL</small><strong>${S.level}</strong></div></div>
 <div class="id"><h1>${h(S.name)}</h1><div class="tags"><span class="rk">${h(S.rank)}-Rank</span><button class="tt" data-a="titles">${S.title?h(TT[S.title].n):'Choose a title'}</button></div></div></div>
 <div class="bar"><i style="width:${pct.toFixed(1)}%"></i></div><div class="xpn"><span>${fmt(S.xp)} / ${fmt(need(S.level))} XP</span><span>${fmt(need(S.level)-S.xp)} to Lv ${S.level+1}</span></div>
 ${c?`<div class="cond">${[['HP',c.hp,'hp',c.hp],['MP',c.mp,'mp',c.mp],['Fatigue',c.fat,'fat',c.fat+'%']].map(([n,v,cl,lab])=>`<div class="cb"><span>${n}</span><div class="bar ${cl}"><i style="width:${v}%"></i></div><b>${lab}</b></div>`).join('')}</div>${c.fat>=50?'<p class="hint">Fatigue is high. The System will offer a Reduced Quest.</p>':''}`:`<button class="btn pri wide big pulse" data-a="ci">Morning check-in</button><p class="hint">Sleep, soreness and energy set today's HP, MP and Fatigue.</p>`}
 </section>
 <section class="win"><header class="wt"><b>STATS</b>${S.free?`<span class="hot">${S.free} ability points to spend</span>`:'<span>Earned by what you actually train</span>'}</header>
 <div class="stats">${radar()}<ul class="sl">${K.map(k=>`<li><abbr title="${SN[k][0]}">${k}</abbr><span>${SN[k][0]}<small>${SN[k][1]}</small></span><strong>${S.stats[k]}</strong>${S.free?`<button class="plus" data-a="alloc" data-k="${k}" aria-label="Add a point to ${SN[k][0]}">+</button>`:'<span></span>'}</li>`).join('')}</ul></div></section>
 <section class="win"><header class="wt"><b>REAL METRICS</b><span>The ground truth behind your rank</span></header>
 <div class="mg">${['pushups','pullups','chinups','plank','run','weight','waist'].map(k=>{const b=S.base&&S.base[k],v=S.metrics[k],dl=b>0&&v>0&&v!==b?Math.round((v-b)*10)/10:0;return`<div><small>${MET[k][0]}</small><b>${v||'—'}${v?`<i>${MET[k][1]}</i>`:''}</b>${dl?`<em class="dl">${dl>0?'+':'−'}${Math.abs(dl)} since start</em>`:''}</div>`}).join('')}</div>
 <div class="row"><button class="btn ghost" data-a="assess">Re-Assessment</button><button class="btn ghost" data-a="prog">Progress log</button></div></section>
 <section class="win"><header class="wt"><b>LEGION OF ECHOES</b><span>Habits kept 66 days rise and fight for you</span></header>
 <div class="echo">${ECHO.map(e=>{const v=Math.min(66,e.c(x)),b=S.echoes.includes(e.id);return`<div class="ec ${b?'bound':''}"><b>${e.n}</b><small>${b?'Bound. +5 XP every check-in':`${v} / 66 · ${e.d.toLowerCase()}`}</small>${!b&&v>=66?`<button class="btn pri" data-a="bind" data-id="${e.id}">Bind</button>`:b?'':`<div class="bar"><i style="width:${(v/66*100).toFixed(1)}%"></i></div>`}</div>`}).join('')}</div></section>`}

function vQuests(){const d=day(),P=PLAN[d.q],its=items(d),x=counts(),wk=weekStats();let o='';
 if(S.penalty)o+=`<section class="win red"><header class="wt"><b>PENALTY QUEST</b><span>Recovery Protocol</span></header><p class="lead">A Daily Quest was missed. Clear this light protocol to lift the −10% XP debuff. Never miss twice.</p>${[['walk','Brisk walk','10 min'],['mob','Mobility','5 min']].map(([k,n,t])=>`<button class="qi ${S.penalty[k]?'done':''}" data-a="pen" data-k="${k}"><span class="ck"></span><span><span class="nm">${n}</span><span class="tg">${t}</span></span><span class="pr">${S.penalty[k]?'Done':'Mark done'}</span></button>`).join('')}</section>`;
 if(d.emg&&!d.emg.done&&Date.now()<d.emg.until)o+=`<section class="win red"><header class="wt"><b>EMERGENCY QUEST</b><span>Bonus only · no penalty</span></header><p class="lead" style="font:700 22px/1.2 var(--f1)">${h(EMG[d.emg.i].n)}</p><div class="qf" style="margin-top:0"><div class="cd"><small>Expires in</small><b id="emgT">--:--</b></div><button class="btn red" data-a="emg">Complete · +50 XP</button></div></section>`;
 o+=`<section class="win"><header class="wt"><b>DAILY QUEST</b><span>${DOW[new Date().getDay()]} · ${nice(todayK())}</span></header>
 <div class="qh"><h2>${P.n}</h2><p>${P.sub}${d.reduced?' · <em>Reduced</em>':''}${d.recov?' · <em>Recovery</em>':''}</p></div>${woBtn(d)}
 <div>${its.map(e=>{const ci=e.kind==='ci',n=ci?(d.ci?1:0):(d.sets[e.id]||[]).length,dn=isDone(d,e);return`<button class="qi ${dn?'done':''}" data-a="${ci?'ci':'ex'}" data-id="${e.id}"><span class="ck"></span><span><span class="nm">${e.n}${e.opt?' <small>· optional</small>':''}${ovTag(e)}</span><span class="tg">${ci?'Sleep · soreness · energy':tgt(e)}</span></span><span class="pr">${ci?(dn?'Done':'Open'):n+'/'+e.sets}</span></button>`}).join('')}</div>
 <div class="qf">${d.cleared?`<div class="clr">QUEST CLEARED<small>at ${new Date(d.at).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}</small></div>`:`<div class="cd"><small>Penalty in</small><b id="cd">--:--:--</b></div>`}
 <div class="rwd">Rewards: ${Math.round(P.xp*(d.reduced?.8:1))} XP · ${P.g} gold · ${Object.entries(P.st).map(([k,v])=>k+' +'+v).join(' · ')} · random box</div></div>
 ${d.cleared?'':`<div class="row"><button class="btn ghost" data-a="swap">Change quest</button>${TRAIN.has(d.q)?`<button class="btn ghost" data-a="reduce">${d.reduced?'Full quest':'Reduce'}</button>`:''}</div>`}</section>`;
 o+=`<section class="win"><header class="wt"><b>DAILY HABITS</b><span>Fuel · water · sleep · walk</span></header>
 <button class="hb" data-a="protein"><span>Protein</span><div class="bar"><i style="width:${Math.min(100,d.hab.protein/105*100).toFixed(1)}%"></i></div><b>${d.hab.protein}<small> / 105 g</small></b></button>
 <div class="wtr"><div class="wr"><span>Water</span><b>${d.hab.water}<small> / 8 glasses</small></b></div><div class="gl">${Array.from({length:8},(_,i)=>`<button class="g ${i<d.hab.water?'on':''}" data-a="water" data-i="${i+1}" aria-label="${i+1} glasses"></button>`).join('')}</div></div>
 <button class="hb" data-a="ci"><span>Sleep</span><div class="bar"><i style="width:${d.ci?Math.min(100,d.ci.sleep/7.5*100).toFixed(1):0}%"></i></div><b>${d.ci?d.ci.sleep:'—'}<small> / 7.5 h</small></b></button>
 <div class="hw"><span>Walk</span><div class="row"><button class="btn ghost sm" data-a="walk" data-d="-10" aria-label="Remove 10 minutes">−10</button><button class="btn ghost sm" data-a="walk" data-d="10">+10 min</button></div><b>${d.hab.walk}<small> / 20</small></b></div></section>`;
 o+=`<section class="win"><header class="wt"><b>WEEKLY QUEST</b><span>Week of ${nice(wk.w)}</span></header>${prog('Training sessions',wk.s,5)}${prog('Protein target days',wk.p,5)}${prog('Average sleep',+wk.sleep.toFixed(1),7.5,' h')}
 ${S.weekly[wk.w]?'<div class="clr">CLAIMED</div>':`<button class="btn pri wide" data-a="weekly" ${wk.s>=5&&wk.p>=5?'':'disabled'}>Claim · 300 XP · 200 gold · box</button>`}</section>`;
 if(S.job==='None')o+=`<section class="win"><header class="wt"><b>PROLOGUE</b><span>The Awakening · your 30-day challenge</span></header>${PRO.map(p=>{const dn=proDone(p,x),pr=p.p?p.p(x):null;return`<button class="qi ${dn?'done':''}" data-a="pro" data-k="${p.k}"><span class="ck"></span><span><span class="nm">${p.n}</span>${pr?`<span class="tg">${Math.min(pr[0],pr[1])} / ${pr[1]}</span>`:''}</span><span class="pr">${p.m||p.k==='waist'?(dn?'Done':'Mark'):''}</span></button>`}).join('')}<p class="hint">Clear all seven to receive the job Awakened.</p></section>`;
 o+=`<section class="win"><header class="wt"><b>HIDDEN QUESTS</b><span>${S.hidden.length} of ${HID.length} found</span></header><ul class="hid">${HID.map(q=>S.hidden.includes(q.id)?`<li class="on"><b>${q.n}</b><small>${q.d}</small></li>`:'<li><b>???</b><small>Conditions unknown</small></li>').join('')}</ul></section>`;
 return o}

function vSkills(){const t=UI.tree,T=TREES[t];const lock='<svg viewBox="0 0 24 24"><rect x="6" y="11" width="12" height="9" rx="1"/><path d="M9 11V8a3 3 0 016 0v3"/></svg>';
 return`<div class="seg tabs" style="grid-template-columns:repeat(4,minmax(0,1fr))">${Object.entries(TREES).map(([k,v])=>`<button data-a="tree" data-t="${k}" aria-pressed="${k===t}">${v.n}</button>`).join('')}</div>
 <section class="win"><header class="wt"><b>${T.n.toUpperCase()} TREE</b><span>${T.sub}</span></header><ol class="tree">${T.nodes.map((n,i)=>{const s=nodeState(t,i);return`<li class="nd ${s}"><button data-a="node" data-t="${t}" data-i="${i}"><span class="dot">${s==='locked'?lock:''}</span><span><b>${n.n}</b><small>${n.t||MET[n.m][0]+': '+n.v+' '+MET[n.m][1]}</small></span><em>${s==='mastered'?'MASTERED':s==='available'?'NEXT':'LOCKED'}</em></button></li>`}).join('')}</ol></section>
 <p class="hint">Master a node when you can do it with clean form. Nodes tied to a number unlock on their own from your Re-Assessments and Rank Trials.</p>`}

function vGates(){const ri=RANKS.findIndex(r=>r.r===S.rank),nx=RANKS[ri+1],lastA=S.assess[S.assess.length-1],open=nx&&S.level>=nx.lv;
 const arc=i=>i===0?(S.job!=='None'?'done':'cur'):ri>=i?'done':ri===i-1?'cur':'';
 return`<section class="win"><header class="wt"><b>HUNTER RANK</b><span>Level is consistency. Rank is proof.</span></header><div class="rkhero"><div class="rkL">${h(S.rank)}</div><div><h2>${h(S.rank)}-Rank</h2><p>${nx?`Next: ${nx.r}-Rank Trial, the ${nx.arc} gate`:'The highest rank'}</p></div></div><div class="ladder">${RANKS.map((r,i)=>`<span class="${i<ri?'past':i===ri?'cur':''}">${r.r}</span>`).join('')}</div></section>
 ${nx?`<section class="win ${open?'red':''}"><header class="wt"><b>${nx.r}-RANK TRIAL</b><span>${open?'The gate is open':'Opens at Lv '+nx.lv+' · you are Lv '+S.level}</span></header>${nx.req.map(([k,v])=>prog(MET[k][0],S.metrics[k]||0,v,' '+MET[k][1])).join('')}<button class="btn ${open?'red':''} wide big" data-a="trial" ${open?'':'disabled'}>Enter the gate</button><p class="hint">Clean form only. Stop at technical failure.${lastTrial(nx.r)}</p></section>`:''}
 <section class="win"><header class="wt"><b>STORY ARCS</b><span>Advance by milestones, not dates</span></header><ol class="arcs">${ARCS.map((a,i)=>`<li class="${arc(i)}"><b>${a.n}</b><small>${a.m} · ${a.b}</small></li>`).join('')}</ol></section>
 <section class="win"><header class="wt"><b>RE-ASSESSMENT</b><span>${lastA?'Next due '+nice(addD(lastA.date,28)):'Your baseline is due now'}</span></header><p class="lead">Every 4 weeks: max push-ups and pull-ups, plank, run, weight, waist, and three photos in the same light.</p><div class="row"><button class="btn pri" data-a="assess">Begin Re-Assessment</button><button class="btn ghost" data-a="prog">Charts and photos</button></div>
 ${S.assess.length?`<div class="scroll"><table><thead><tr><th>Date</th><th>Push</th><th>Pull</th><th>Plank</th><th>Waist</th></tr></thead><tbody>${S.assess.slice().reverse().map(a=>`<tr><td>${nice(a.date)}</td><td>${a.pushups??'—'}</td><td>${a.pullups??'—'}</td><td>${a.plank??'—'}</td><td>${a.waist||'—'}</td></tr>`).join('')}</tbody></table></div>`:''}</section>`}

function vShop(){return`<section class="win"><header class="wt"><b>INVENTORY</b><span>${fmt(S.gold)} gold</span></header><div class="inv">
 <div class="iv"><b>Random box<i>×${S.boxes}</i></b><small>One for every Daily Quest you clear</small>${S.boxes?'<button class="btn pri" data-a="box">Open</button>':''}</div>
 <div class="iv"><b>Streak Shield<i>${S.shields} / 2</i></b><small>Saves your streak on a missed day. Used automatically.</small></div>
 <div class="iv"><b>XP Scroll<i>×${S.scrolls}</i></b><small>${S.scrollOn?'Active: +20% XP on your next quest clear':'+20% XP on your next quest clear'}</small>${S.scrolls&&!S.scrollOn?'<button class="btn" data-a="scroll">Use</button>':''}</div></div></section>
 <section class="win"><header class="wt"><b>SYSTEM SHOP</b></header>${[['shield','Streak Shield',300],['scroll','XP Scroll',150]].map(([id,n,p])=>`<div class="si"><span>${n}</span><button class="btn" data-a="buy" data-id="${id}" ${S.gold>=p&&!(id==='shield'&&S.shields>=2)?'':'disabled'}>${p} G</button></div>`).join('')}</section>
 <section class="win"><header class="wt"><b>YOUR REWARDS</b><span>Real life, paid in gold</span></header>${S.rewards.map(r=>`<div class="si"><span>${h(r.n)}</span><button class="btn pri" data-a="redeem" data-id="${h(r.id)}" ${S.gold>=r.p?'':'disabled'}>${fmt(r.p)} G</button><button class="x" data-a="delRw" data-id="${h(r.id)}" aria-label="Remove ${h(r.n)}">×</button></div>`).join('')}
 <form id="rwf" class="rwf"><input id="rwN" placeholder="New reward" maxlength="60" required aria-label="Reward name"><input id="rwP" type="number" inputmode="numeric" min="10" step="10" placeholder="Price" required aria-label="Price in gold"><button class="btn">Add</button></form>
 ${S.redeemed.length?`<ul class="redl">${S.redeemed.slice(-5).reverse().map(r=>`<li><span>${h(r.n)}</span><span>${nice(r.d)}</span></li>`).join('')}</ul>`:''}<p class="hint">The four starter rewards are examples. Replace them with what you actually want.</p></section>`}
const V={status:vStatus,quests:vQuests,skills:vSkills,gates:vGates,shop:vShop};

function renderTop(){$('#tLv').textContent=S.level;$('#tRk').textContent=S.rank;$('#tSt').textContent=streak();$('#tG').textContent=fmt(S.gold);$('#tXp').style.width=(S.xp/need(S.level)*100).toFixed(1)+'%'}
function render(enter){if(!S)return;renderTop();const m=$('#main');m.innerHTML=V[UI.tab]();if(enter&&!RM){m.classList.remove('enter');void m.offsetWidth;m.classList.add('enter');clearTimeout(UI.et);UI.et=setTimeout(()=>m.classList.remove('enter'),900)}
 $$('#nav [data-tab]').forEach(b=>b.setAttribute('aria-current',b.dataset.tab===UI.tab?'page':'false'));tick()}
function go(t){if(UI.tab===t)return;UI.tab=t;sfx.open();buzz(8);$('#main').scrollTop=0;render(true)}
function tick(){if(!S)return;const wt=$('#woT');if(wt&&UI.wo)wt.textContent=mmss(Date.now()-UI.wo.t0);const t=todayK();if(UI.today&&t!==UI.today){UI.today=t;rollover();greet();render();return}
 const cd=$('#cd');if(cd){const n=new Date(),s=Math.max(0,Math.floor((new Date(n.getFullYear(),n.getMonth(),n.getDate()+1)-n)/1000));cd.textContent=pad(Math.floor(s/3600))+':'+pad(Math.floor(s%3600/60))+':'+pad(s%60);cd.classList.toggle('urgent',s<3*3600)}
 const et=$('#emgT');if(et){const d=day();const s=Math.max(0,Math.floor((d.emg.until-Date.now())/1000));et.textContent=pad(Math.floor(s/3600))+':'+pad(Math.floor(s%3600/60))+':'+pad(s%60);if(!s)render()}}

/* ---------- sheets & dialogs ---------- */
function openSheet(k){UI.sheet=k;$('#sheet').classList.add('on');$('#sheet .pn').scrollTop=0;sfx.open()}
function closeSheet(){if(UI.sheet==='assess'&&UI.ph){for(const r of Object.values(UI.ph))N.deletePhoto(r);UI.ph=null}if(!UI.wo&&!$('#rest').classList.contains('on'))N.keepAwake(false);UI.sheet=null;$('#sheet').classList.remove('on');$('#sb').innerHTML=''}
const setSB=html=>{$('#sb').innerHTML=html};
let dlgRes=null;
function ask({t,b,ok='OK',no='Cancel',red=false}){const el=$('#dlg');el.innerHTML=`<section class="win ${red?'red':''}"><header class="wt"><b>${h(t)}</b></header><p class="lead">${h(b)}</p><div class="row">${no?`<button class="btn ghost" data-a="dlgN">${h(no)}</button>`:''}<button class="btn ${red?'red':'pri'}" data-a="dlgY">${h(ok)}</button></div></section>`;el.classList.add('on');sfx.open();return new Promise(r=>{dlgRes=r})}
function dlgEnd(v){$('#dlg').classList.remove('on');const r=dlgRes;dlgRes=null;r&&r(v)}

function exInit(d,e){const id=e.id;UI.ex=id;const arr=d.sets[id]||[],last=lastSession(id,e.g),am=aim(e);UI.val=arr.length?(am&&am[arr.length]!=null?am[arr.length]:arr[arr.length-1].r):(am?am[0]:last&&last[0]?last[0].r:e.lo);UI.eff='solid'}
function openEx(id){const d=day(),e=items(d).find(x=>x.id===id);if(!e)return;exInit(d,e);openSheet('ex');N.keepAwake(true);renderEx()}
function renderEx(){const d=day(),e=items(d).find(x=>x.id===UI.ex);if(!e)return closeSheet();const arr=d.sets[e.id]||[],left=arr.length<e.sets&&!d.cleared,last=lastSession(e.id,e.g),step=e.unit.startsWith('sec')?5:1,timed=e.unit==='min';
 setSB(`${UI.wo?woBar(d,e):''}<div class="sh"><span class="sys">${PLAN[d.q].n.toUpperCase()}</span><h2>${e.n}</h2><p class="tg">Target ${tgt(e)}${e.cue?'. '+e.cue:''}</p>${last?`<p class="hint">Last time: ${last.map(s=>s.r).join(', ')} ${ul(e.unit)}</p>`:''}</div>${ovPanel(e,d)}
 <ol class="sets">${Array.from({length:e.sets},(_,i)=>{const s=arr[i];return`<li class="${s?'on':i===arr.length?'cur':''}"><span>Set ${i+1}</span><b>${s?s.r+' '+ul(e.unit):'—'}</b><small>${s&&s.e&&!timed?EFF[s.e]:''}</small></li>`}).join('')}</ol>
 ${left?`<div class="stp"><button data-a="step" data-d="-${step}" aria-label="Less">−</button><output id="val">${UI.val}<small>${ul(e.unit)}</small></output><button data-a="step" data-d="${step}" aria-label="More">+</button></div>
 ${timed?'':`<div class="seg" style="grid-template-columns:repeat(4,minmax(0,1fr))">${Object.entries(EFF).map(([k,v])=>`<button data-a="eff" data-e="${k}" aria-pressed="${UI.eff===k}">${v}</button>`).join('')}</div><p class="hint">Aim for Solid: about two reps left in the tank.</p>`}
 <button id="logBtn" class="btn pri wide big" data-a="log">${timed?'Log it':'Log set '+(arr.length+1)}</button>`:`<div class="clr">${e.sets>1?'ALL SETS COMPLETE':'COMPLETE'}</div>`}
 ${exHist(e)}<div class="row">${arr.length&&!d.cleared?'<button class="btn ghost" data-a="undo">Undo last set</button>':''}${!e.kind&&e.unit!=='min'?'<button class="btn ghost" data-a="adj">Adjust level</button>':''}${UI.wo?'<button class="btn ghost" data-a="woSkip">Skip exercise</button><button class="btn ghost" data-a="woEnd">End workout</button>':'<button class="btn ghost" data-a="close">Close</button>'}</div>`)}
function logSet(){const d=day(),e=items(d).find(x=>x.id===UI.ex);if(!e||d.cleared)return;const arr=d.sets[e.id]||(d.sets[e.id]=[]);if(arr.length>=e.sets)return;
 const prevBest=bestReps(e.id,e.g);if(e.g){d.vs=d.vs||{};if(!d.vs[e.id])d.vs[e.id]={v:e.o.v,kg:e.o.kg,sh:e.o.sh}}arr.push({r:UI.val,e:e.unit==='min'?null:UI.eff,t:Date.now(),g:e.g});sfx.set();buzz(20);particles($('#logBtn'));gain(10);
 if(e.unit!=='min'&&prevBest>0&&UI.val>prevBest)award(d,'pr_'+e.id,()=>{gain(150);S.gold+=50;stat({STR:1});note(`New record. ${e.n}: ${UI.val} ${ul(e.unit)}. +150 XP`,'gold','RECORD')});
 if(arr.length>=e.sets){award(d,'ex_'+e.id,()=>gain(20));restStop();overload(e,d);if(UI.wo){const nx=woNext(d,e.id);if(nx){exInit(d,nx);sfx.next();$('#sheet .pn').scrollTop=0;if(e.unit!=='min'&&nx.unit!=='min')restStart(90)}else setTimeout(woFinish,700)}}else{const am=aim(e);if(am&&am[arr.length]!=null)UI.val=am[arr.length];if(e.unit!=='min')restStart(UI.eff==='hard'||UI.eff==='fail'?120:90)}
 checkAch();checkClear(d);save();renderEx();render()}
function undoSet(){const d=day(),arr=d.sets[UI.ex];if(!arr||!arr.length||d.cleared)return;arr.pop();lose(10);if(d.aw['ex_'+UI.ex]){delete d.aw['ex_'+UI.ex];lose(20)}sfx.tap();save();renderEx();render()}
function overload(e,d){const st=progState(e);if(!st)return;
 if(st.k==='over')note(`${e.n}: overload available. Open it to choose how to level up.`,'gold','OVERLOAD');
 else if(st.k==='regress')note(`${e.n}: below the range twice. Open it to make it easier for now.`,'warn','SYSTEM');
 else if(st.k==='rir')note('More than half your sets went to failure. Keep about two reps in reserve.','warn','SYSTEM');
 else if(st.k==='top')note(`${e.n}: top of the range. Do it again next session to unlock overload.`,'info','SYSTEM')}

const R={end:0,tot:90,iv:0,last:0};
function restStart(sec){N.keepAwake(true);R.tot=sec;R.end=Date.now()+sec*1000;R.last=0;$('#rest').classList.add('on');clearInterval(R.iv);R.iv=setInterval(restTick,250);restTick()}
function restTick(){const left=Math.max(0,(R.end-Date.now())/1000),s=Math.ceil(left);$('#rest .fg').style.strokeDashoffset=String(113.1*(1-left/R.tot));$('#restS').textContent=s;
 if(s<=5&&s>0&&s!==R.last){R.last=s;sfx.tick()}if(left<=0){restStop();sfx.timer();buzz([90,60,90]);note('Rest complete. Next set.','info','REST')}}
function restStop(){clearInterval(R.iv);$('#rest').classList.remove('on');if(UI.sheet!=='ex'&&!UI.wo)N.keepAwake(false)}

function openCI(){const d=day();UI.ci=d.ci?{...d.ci}:{sleep:7.5,sore:2,energy:3,pain:false};openSheet('ci');renderCI()}
function renderCI(){const c=UI.ci,seg=(a,arr,v)=>`<div class="seg" style="grid-template-columns:repeat(${arr.length},minmax(0,1fr))">${arr.map((t,i)=>`<button data-a="${a}" data-v="${i+1}" aria-pressed="${v===i+1}">${t}</button>`).join('')}</div>`;
 setSB(`<div class="sh"><span class="sys">MORNING CHECK-IN</span><h2>Report your condition</h2><p class="tg">Ten seconds. The System adjusts today's quest to match.</p></div>
 <span class="lb">Sleep last night</span><div class="stp"><button data-a="sleep" data-d="-0.5" aria-label="Less sleep">−</button><output>${c.sleep}<small>h</small></output><button data-a="sleep" data-d="0.5" aria-label="More sleep">+</button></div>
 <span class="lb">Muscle soreness</span>${seg('sore',['None','Light','Some','High','Severe'],c.sore)}
 <span class="lb">Energy</span>${seg('energy',['Drained','Low','OK','Good','Charged'],c.energy)}
 <span class="lb">Any pain, not just soreness?</span><div class="seg" style="grid-template-columns:repeat(2,minmax(0,1fr))"><button data-a="pain" data-v="0" aria-pressed="${!c.pain}">No</button><button data-a="pain" data-v="1" aria-pressed="${c.pain}">Yes</button></div>
 <button class="btn pri wide big" data-a="ciSave">Submit to the System</button>`)}
function saveCI(){const d=day();d.ci={...UI.ci};award(d,'ci',()=>gain(10));if(d.ci.sleep>=7.5)award(d,'sleep',()=>{gain(30);stat({VIT:1})});award(d,'echo',()=>{if(S.echoes.length)gain(5*S.echoes.length)});
 habitsAll(d);checkClear(d);checkAch();closeSheet();save();render();const c=cond(d),untouched=!Object.values(d.sets).some(a=>a.length);
 if(d.ci.pain&&TRAIN.has(d.q)&&untouched)ask({t:'Pain reported',b:'Training through pain risks injury. Switch today to a Recovery Quest (walk and mobility)? It still counts for your streak. If the pain persists, see a professional.',ok:'Switch',no:'Keep quest'}).then(y=>{if(y){d.q='active';d.recov=true;d.reduced=false;save();render();note('Quest changed: Recovery Quest.')}});
 else if(c.fat>=50&&TRAIN.has(d.q)&&!d.reduced)ask({t:`Fatigue ${c.fat}%`,b:'The System recommends a Reduced Quest today: one set fewer per exercise. Full streak credit, 80% quest XP.',ok:'Reduce',no:'Keep full quest'}).then(y=>{if(y){d.reduced=true;checkClear(d);save();render()}});
 else note(`Condition recorded. HP ${c.hp} · MP ${c.mp} · Fatigue ${c.fat}%`)}
function habitsAll(d){if(d.hab.protein>=105&&d.hab.water>=8&&d.hab.walk>=20&&d.ci&&d.ci.sleep>=7.5)award(d,'all',()=>{gain(20);stat({INT:1});note('All daily habits complete. +20 XP, INT +1','gold','HABITS')})}
function openProt(){openSheet('prot');renderProt()}
function renderProt(){const d=day(),lg=d.hab.log;setSB(`<div class="sh"><span class="sys">FUEL</span><h2>Protein ${d.hab.protein} / 105 g</h2><div class="bar big"><i style="width:${Math.min(100,d.hab.protein/105*100).toFixed(1)}%"></i></div></div>
 <div class="foods">${FOODS.map(([n,g],i)=>`<button data-a="food" data-i="${i}"><span>${n}</span><b>+${g} g</b></button>`).join('')}</div>
 <p class="hint">Values are approximate.${lg.length?' Logged today: '+lg.map(l=>h(l[0].split(',')[0])).join(', ')+'.':''}</p>
 <div class="row"><button class="btn ghost" data-a="pstep" data-d="-5">−5 g</button><button class="btn ghost" data-a="pstep" data-d="5">+5 g</button>${lg.length?'<button class="btn ghost" data-a="pundo">Undo</button>':''}</div><button class="btn pri wide big" data-a="close">Done</button>`)}
function addProtein(g,n){const d=day();d.hab.protein=Math.max(0,d.hab.protein+g);if(n)d.hab.log.push([n,g]);sfx.set();buzz(12);
 if(d.hab.protein>=105)award(d,'protein',()=>{gain(40);stat({INT:1});note('Protein target reached. +40 XP, INT +1','gold','FUEL')});habitsAll(d);checkAch();save();renderProt();render()}
function addWalk(m){const d=day();d.hab.walk=clamp(d.hab.walk+m,0,600);sfx.tap();if(d.hab.walk>=20)award(d,'walk',()=>{gain(20);stat({AGI:1});note('Walk complete. +20 XP, AGI +1','gold','HABIT')});habitsAll(d);checkAch();save();render()}
function setWater(n){const d=day();d.hab.water=d.hab.water===n?n-1:n;sfx.tap();buzz(8);if(d.hab.water>=8)award(d,'water',()=>{gain(10);note('Hydration complete. +10 XP','gold','HABIT')});habitsAll(d);save();render()}

function openSwap(){const d=day();openSheet('swap');setSB(`<div class="sh"><span class="sys">CHANGE TODAY'S QUEST</span><h2>Choose a quest</h2><p class="tg">Missed a day? Shift the schedule. Only possible before you log a set.</p></div>${Object.entries(PLAN).map(([k,p])=>`<button class="qi ${k===d.q?'done':''}" data-a="pick" data-q="${k}"><span class="ck"></span><span><span class="nm">${p.n}</span><span class="tg">${p.sub}</span></span><span class="pr">${DOW[WEEK.indexOf(k)].slice(0,3)}</span></button>`).join('')}<button class="btn ghost wide big" data-a="close">Cancel</button>`)}
async function pickQuest(q){const d=day();if(q===d.q)return closeSheet();if(Object.values(d.sets).some(a=>a.length))return note('Sets are already logged for today\'s quest.','warn');
 if(new Date().getDay()===0&&TRAIN.has(q)){const y=await ask({t:'Rest is part of the quest',b:'Today is your full rest day. Muscle is built during recovery. Train anyway?',ok:'Train anyway',no:'Keep resting'});if(!y)return}
 d.q=q;d.reduced=false;d.recov=false;closeSheet();checkClear(d);save();render();note(`Quest changed: ${PLAN[q].n}.`)}
function openTitles(){openSheet('titles');setSB(`<div class="sh"><span class="sys">TITLES</span><h2>Equip a title</h2><p class="tg">An equipped title adds 5% to all XP you earn.</p></div>${TITLES.map(t=>{const own=S.titles.includes(t.id),on=S.title===t.id;return`<button class="qi ${on?'done':''}" data-a="${own?'equip':'none'}" data-id="${t.id}" ${own?'':'aria-disabled="true"'}><span class="ck"></span><span><span class="nm">${t.n}</span><span class="tg">${t.d}</span></span><span class="pr">${on?'Equipped':own?'Equip':'Locked'}</span></button>`}).join('')}<button class="btn ghost wide big" data-a="close">Close</button>`)}
function openNode(t,i){const n=TREES[t].nodes[i],s=nodeState(t,i);openSheet('node');setSB(`<div class="sh"><span class="sys">${TREES[t].n.toUpperCase()} TREE · NODE ${i+1}</span><h2>${n.n}</h2><p class="tg">${n.t||MET[n.m][0]+': '+n.v+' '+MET[n.m][1]}</p>${n.cue?`<p class="lead">${n.cue}</p>`:''}</div>
 ${s==='mastered'?`<div class="clr">MASTERED<small>${nice(S.skills[n.id])}</small></div>`:s==='locked'?'<p class="lead">Master the node before this one first.</p>':n.m?`<p class="lead">Unlocks on its own when your ${MET[n.m][0].toLowerCase()} reaches ${n.v} ${MET[n.m][1]} in a Re-Assessment or Rank Trial.</p><button class="btn ghost wide" data-a="assess">Record a Re-Assessment</button>`:`<button class="btn pri wide big" data-a="master" data-t="${t}" data-i="${i}">I can do this with clean form</button><p class="hint">+200 XP · 100 gold · ${Object.entries(TREES[t].st).map(([k,v])=>k+' +'+v).join(' · ')}</p>`}
 <button class="btn ghost wide big" data-a="close">Close</button>`)}
function openTrial(){const ri=RANKS.findIndex(r=>r.r===S.rank),nx=RANKS[ri+1];if(!nx||S.level<nx.lv)return;openSheet('trial');setSB(`<div class="sh"><span class="sys">${nx.r}-RANK TRIAL</span><h2>Enter your results</h2><p class="tg">Test each one fresh with clean form. Rest 3–5 minutes between tests. Your answers become your Real Metrics.</p></div><div class="bgrid">${nx.req.map(([k,v])=>`<label>${MET[k][0]}, target ${v} ${MET[k][1]}<input id="tr_${k}" type="number" inputmode="decimal" min="0" step="any" value="${S.metrics[k]||''}"></label>`).join('')}</div><button class="btn red wide big" data-a="trialGo">Submit to the System</button><button class="btn ghost wide" style="margin-top:10px" data-a="close">Not today</button>`)}
function trialGo(){const ri=RANKS.findIndex(r=>r.r===S.rank),nx=RANKS[ri+1];if(!nx)return;const miss=[],res={};for(const[k,v]of nx.req){const val=parseFloat($('#tr_'+k).value)||0;S.metrics[k]=val;res[k]=val;if(val<v)miss.push(`${MET[k][0]} ${val}/${v}`)}S.trials.push({date:todayK(),r:nx.r,pass:!miss.length,res});closeSheet();
 if(miss.length){checkAch();save();render();ask({t:'Trial failed',b:`Not yet. Still short on: ${miss.join(' · ')}. Train and return. Your metrics have been updated.`,ok:'Understood',no:null,red:true});return}
 S.rank=nx.r;fxq('rank',{r:nx.r,arc:RANKS[ri+1].arc});gain(1000,true);S.gold+=1000;stat({STR:3,AGI:1,VIT:1,INT:1,PER:1});checkAch();save();render()}
function openAssess(){UI.ph={front:null,side:null,back:null};openSheet('assess');renderAssess()}
function renderAssess(){setSB(`<div class="sh"><span class="sys">RE-ASSESSMENT</span><h2>Measure the truth</h2><p class="tg">Max clean reps and longest clean holds. Fields start at your last values; change what you tested.</p></div><div class="bgrid">${AF.map(k=>`<label>${MET[k][0]} (${MET[k][1]})<input id="as_${k}" type="number" inputmode="decimal" min="0" step="any" value="${S.metrics[k]||''}"></label>`).join('')}</div>
 <span class="lb">Progress photos</span>${phsHtml()}<p class="hint">Same light, distance and pose each month. Photos stay inside the app on this phone and are left out of backups.</p>
 <button class="btn pri wide big" data-a="assessGo">Record assessment</button><button class="btn ghost wide" style="margin-top:10px" data-a="close">Cancel</button>`);hydrate()}
function assessGo(){const t=todayK(),ph=UI.ph||{},rec={date:t,photos:Object.values(ph).some(Boolean)?{...ph}:false};UI.ph=null;if(['front','side','back'].every(k=>ph[k]))S.pro.photo=true;for(const k of AF){const v=parseFloat($('#as_'+k).value);if(!isNaN(v)){rec[k]=v;S.metrics[k]=v}}S.assess.push(rec);closeSheet();
 if(!S.lastAssessXP||parse(t)-parse(S.lastAssessXP)>=21*864e5){S.lastAssessXP=t;gain(300);S.gold+=150;stat({PER:3});note('Re-Assessment recorded. +300 XP, 150 gold, PER +3','gold','ASSESSMENT')}else note('Re-Assessment recorded. Metrics updated.','info','ASSESSMENT');
 checkAch();save();render()}
function openSettings(){openSheet('set');setSB(`<div class="sh"><span class="sys">SYSTEM SETTINGS</span><h2>${h(S.name)}</h2></div>
 <label class="lb" for="snm">Player name</label><div class="rwf" style="grid-template-columns:1fr auto;margin-top:0"><input id="snm" maxlength="24" value="${h(S.name)}"><button class="btn" data-a="rename">Save</button></div>
 <span class="lb">Feedback</span><div class="seg" style="grid-template-columns:repeat(2,minmax(0,1fr))"><button data-a="snd" aria-pressed="${S.settings.sound}">Sound ${S.settings.sound?'on':'off'}</button><button data-a="hap" aria-pressed="${S.settings.haptics}">Vibration ${S.settings.haptics?'on':'off'}</button></div>
 ${S.settings.sound?`<span class="lb">Volume</span><div class="stp"><button data-a="vol" data-d="-10" aria-label="Quieter">−</button><output>${S.settings.vol??80}<small>%</small></output><button data-a="vol" data-d="10" aria-label="Louder">+</button></div>`:''}
 <button class="btn ghost wide" style="margin-top:10px" data-a="testNote">Preview System sounds</button>
 <span class="lb">Notifications</span>${N.isNative?`<div class="row" style="margin-top:0"><button class="btn ${UI.notif==='granted'?'ghost':'pri'}" data-a="notif">${UI.notif==='granted'?'Notifications on':'Turn on notifications'}</button><button class="btn ghost" data-a="notifTest">Test in 5 s</button></div>${UI.notif==='granted'?`<div class="row"><button class="btn ${UI.exact==='granted'?'ghost':'pri'}" data-a="exact">${UI.exact==='granted'?'On-time alerts on':'Turn on on-time alerts'}</button></div>`:''}<p class="hint">5:30 AM quest arrival, 5:55 warm-up, 7 PM protein check, 9 PM penalty warning if unfinished, 9:45 PM lights-out.${UI.notif==='granted'&&UI.exact!=='granted'?' Without on-time alerts, Android may deliver these up to an hour late.':''}</p>`:'<p class="hint">Notifications work in the Android app.</p>'}
 <p class="hint">Progress is saved on this phone. Copy a backup now and then and keep it somewhere safe.</p>
 <label class="lb" for="sio">Backup</label><textarea id="sio" rows="3" placeholder="Paste a backup here to restore it"></textarea>
 <div class="row"><button class="btn ghost" data-a="export">Copy backup</button><button class="btn ghost" data-a="import">Restore</button></div>
 <button class="btn red wide" style="margin-top:18px" data-a="reset">Reset all progress</button>
 <p class="hint">Ascend v0.3.2 · Android build. Your progress and photos stay on this phone.</p>
 <button class="btn ghost wide big" data-a="close">Close</button>`)}

/* ---------- inventory & rewards ---------- */
function openBox(){if(S.boxes<1)return;S.boxes--;const r=Math.random();let rar,t;
 if(r<.7){const g=20+Math.floor(Math.random()*41);S.gold+=g;rar='common';t=g+' gold'}
 else if(r<.9){rar='uncommon';if(Math.random()<.5){S.scrolls++;t='XP Scroll'}else{S.gold+=100;t='100 gold'}}
 else if(r<.98){rar='rare';if(S.shields<2){S.shields++;t='Streak Shield'}else{S.gold+=300;t='300 gold'}}
 else{rar='epic';S.gold+=500;t='500 gold'}
 save();fxq('box',{rar,t})}
function buy(id){const p={shield:300,scroll:150}[id];if(S.gold<p||(id==='shield'&&S.shields>=2))return;S.gold-=p;if(id==='shield')S.shields++;else S.scrolls++;sfx.set();buzz(20);note(`Purchased: ${id==='shield'?'Streak Shield':'XP Scroll'}.`,'gold','SHOP');save();render()}
async function redeem(id){const r=S.rewards.find(x=>x.id===id);if(!r||S.gold<r.p)return;const y=await ask({t:'Redeem reward',b:`Spend ${fmt(r.p)} gold on "${r.n}"?`,ok:'Redeem',no:'Cancel'});if(!y)return;S.gold-=r.p;S.redeemed.push({n:r.n,d:todayK()});sfx.clear();buzz([40,60,40]);note(`Reward unlocked: ${r.n}. You earned it.`,'gold','REWARD');save();render()}

/* ---------- intro (first launch) ---------- */
async function typeLine(box,text,cls){const p=document.createElement('p');if(cls)p.className=cls;box.append(p);if(RM){p.textContent=text;return}for(let i=0;i<text.length;i++){p.textContent=text.slice(0,i+1);if(i%3===0)sfx.tick();await wait(24)}}
async function intro(){const el=$('#intro');el.classList.add('on');el.innerHTML=`<section class="win"><header class="wt"><b>SYSTEM</b><span>Notice</span></header><div id="ity" class="type"></div><div id="iact" class="row" hidden><button class="btn ghost" data-a="ino">Decline</button><button class="btn pri" data-a="iyes">Accept</button></div></section>`;
 await wait(450);for(const l of['A dormant potential has been detected.','Your body has a level. It has never been measured.','The System can measure it, and raise it. Will you bind to the System?']){if(!$('#ity'))return;await typeLine($('#ity'),l);await wait(320)}const a=$('#iact');if(a)a.hidden=false}
const BASE=[['pushups','Max push-ups'],['squats','Squats'],['plank','Plank (s)'],['run','Running (min)'],['pullups','Pull-ups'],['weight','Weight (kg)']];

/* ---------- progressive overload engine ---------- */
// Each exercise has a level: a variation on its ladder (easier ← plan → harder), backpack
// load, and a range shift. Every logged set stores the level signature `g`, so double
// progression only compares sessions done at the same level.
const LAD={
 pu:{b:1,v:[{n:'Incline push-ups',lo:8,hi:12,cue:'Hands on a bench or table, body in one straight line.'},null,{n:'Decline push-ups',lo:6,hi:10,cue:'Feet on a bench, body in one line, chest to the floor.'},{n:'Diamond push-ups',lo:5,hi:8,cue:'Hands together under the chest, elbows close to the body.'},{n:'Archer push-ups',lo:3,hi:6,unit:'reps/side',cue:'Shift over one arm while the other stays straight.'}]},
 bapu:{b:1,v:[{n:'Scapular pull-ups',lo:5,hi:8,cue:'Straight arms. Pull the shoulder blades down and back.'},null,{n:'Negative pull-ups',lo:3,hi:5,cue:'Start at the top from a stable platform and lower over 3–5 s. Never jump onto an unstable bar.'},{n:'Pull-ups',lo:1,hi:5,cue:'Dead-hang start, chin over the bar, no kipping.'},{n:'Pull-ups',lo:5,hi:8,cue:'Dead-hang start, chin over the bar, no kipping.'}]},
 chin:{b:0,v:[null,{n:'Chin-ups',lo:3,hi:6,cue:'Full reps: dead hang to chin over the bar.'},{n:'Chin-ups',lo:6,hi:10,cue:'Full reps: dead hang to chin over the bar.'}]},
 pike:{b:1,v:[{n:'Pike push-ups, hands raised',lo:6,hi:10,cue:'Hands on a low step to make it easier.'},null,{n:'Feet-elevated pike push-ups',lo:5,hi:8,cue:'Feet on a bench, hips stacked over the shoulders.'},{n:'Wall handstand hold',lo:15,hi:30,unit:'sec',cue:'Chest to the wall, arms locked, ribs in.'}]},
 plank:{b:1,v:[{n:'Knee plank',lo:30,hi:45,cue:'Knees down, body straight from knees to head.'},null,{n:'Long-lever plank',lo:30,hi:45,cue:'Elbows further forward than the shoulders.'},{n:'RKC plank',lo:20,hi:30,cue:'Squeeze glutes, legs and fists as hard as you can.'}]},
 rc:{b:1,v:[{n:'Dead bugs',lo:10,hi:12,cue:'Lower back pressed down, move slowly.'},null,{n:'Lying leg raises',lo:10,hi:12,cue:'Lower back pressed into the floor.'},{n:'Hanging knee raises',lo:8,hi:12,cue:'No swinging. Curl the hips up.'}]},
 lr:{b:0,v:[null,{n:'Hanging knee raises',lo:8,hi:12,cue:'No swinging. Curl the hips up.'},{n:'Hanging leg raises',lo:5,hi:10,cue:'Straight legs, no swinging.'}]},
 hh:{b:1,v:[{n:'Tuck hollow hold',lo:20,hi:30,cue:'Knees tucked, lower back down.'},null,{n:'Hollow body hold',lo:30,hi:40,cue:'Lower back down, arms overhead, legs low.'},{n:'Hollow rocks',lo:10,hi:20,unit:'reps',cue:'Keep the hollow shape and rock.'}]},
 sq:{b:0,v:[null,{n:'Pause squats',lo:10,hi:15,cue:'Two-second pause at the bottom.'}]},
 bss:{b:0,v:[null,{n:'Shrimp squat progression',lo:3,hi:6,unit:'reps/leg',cue:'Hold a support. The rear knee lowers to the floor.'}]},
 gb:{b:0,v:[null,{n:'Single-leg glute bridges',lo:10,hi:12,unit:'reps/leg',cue:'Drive through one heel, hips level.'}]},
 cr:{b:0,v:[null,{n:'Single-leg calf raises',lo:12,hi:15,unit:'reps/leg',cue:'Full stretch, pause at the top.'}]},
 sp:{b:0,v:[null,{n:'Side plank with leg lift',lo:20,hi:30,cue:'Hips high, lift the top leg.'}]}};
const LOAD=new Set(['bprow','oarow','curl','rdl','rl','bss','gb','slgb','slcr','sq','cr']);
const isHold=e=>(e.unit||'').startsWith('sec');
const PLAN_BASE=id=>{for(const q in PLAN){const x=PLAN[q].ex.find(y=>y.id===id);if(x)return x}};
function defO(id){return{v:LAD[id]?LAD[id].b:0,kg:0,sh:0}}
function cfg(id){return Object.assign(defO(id),S.ovr[id])}
const sigOf=(id,o)=>`${o.v}|${o.kg}|${o.sh}`;
function adapt(e,o){if(!e||e.kind||e.unit==='min')return e;const L=LAD[e.id],V=L&&L.v[o.v],x={...e,...(V||{}),sets:e.sets,base:e.n,o:{v:o.v,kg:o.kg,sh:o.sh}};x.lo+=o.sh;x.hi+=o.sh;if(o.kg)x.n+=` · +${o.kg} kg`;x.g=sigOf(e.id,o);return x}
function needSets(k,id){const L=S.days[k],pe=PLAN[L.q].ex.find(x=>x.id===id);return pe?(L.reduced&&pe.sets>1?pe.sets-1:pe.sets):1}
function sessions(id,g){const dg=sigOf(id,defO(id)),out=[];for(const k of Object.keys(S.days).sort()){const a=S.days[k].sets[id];if(!a||!a.length)continue;if(g&&(a[0].g||dg)!==g)continue;out.push({k,a,full:a.length>=needSets(k,id)})}return out}
function progState(e){if(!e||e.kind||e.unit==='min'||e.sets<2)return null;const ss=sessions(e.id,e.g).filter(x=>x.full),Lt=ss[ss.length-1],P=ss[ss.length-2],o=S.ovr[e.id]||{};
 const good=a=>a.every(x=>x.r>=e.hi&&(x.e==='easy'||x.e==='solid')),low=a=>a.every(x=>x.r<e.lo),fails=a=>a.filter(x=>x.e==='fail').length>a.length/2;
 if(!Lt)return{k:'new'};
 if(P&&good(Lt.a)&&good(P.a))return{k:o.snz===Lt.k?'held':'over',at:Lt.k};
 if(P&&low(Lt.a)&&low(P.a))return{k:o.snz===Lt.k?'held':'regress',at:Lt.k};
 if(fails(Lt.a))return{k:'rir',at:Lt.k};
 if(good(Lt.a))return{k:'top',at:Lt.k};
 return{k:'build',at:Lt.k}}
function aim(e){if(!e||e.kind||e.unit==='min')return null;const t=todayK(),ss=sessions(e.id,e.g).filter(x=>x.full&&x.k<t),Lt=ss[ss.length-1];if(!Lt)return null;const st=isHold(e)?5:1;let up=false;
 return Array.from({length:e.sets},(_,i)=>{const r=(Lt.a[i]||Lt.a[Lt.a.length-1]).r;if(r>=e.hi)return e.hi;if(!up){up=true;return Math.min(e.hi,r+st)}return r})}
function ovOpts(e,dir){const id=e.id,o=cfg(id),L=LAD[id],out=[];
 if(L&&L.v[o.v+dir]!==undefined){const V=L.v[o.v+dir]||PLAN_BASE(id);out.push({t:`${dir>0?'Advance to':'Switch to'} ${V.n}`,s:`${e.sets} × ${V.lo===V.hi?V.lo:V.lo+'–'+V.hi} ${ul(V.unit||e.unit)}`,o:{v:o.v+dir,kg:0,sh:0}})}
 if(LOAD.has(id)){if(dir>0)out.push({t:'Add 2.5 kg to the backpack',s:'Same reps, heavier bag',o:{...o,kg:o.kg+2.5}});else if(o.kg>0)out.push({t:'Take 2.5 kg out of the bag',s:`${Math.max(0,o.kg-2.5)} kg extra`,o:{...o,kg:Math.max(0,o.kg-2.5)}})}
 if(isHold(e)){if(dir>0)out.push({t:'Hold 10 s longer',s:`${e.lo+10}–${e.hi+10} s`,o:{...o,sh:o.sh+10}});else if(e.lo>15)out.push({t:'Shorten the hold by 10 s',s:`${e.lo-10}–${e.hi-10} s`,o:{...o,sh:o.sh-10}})}
 else if(!out.length){if(dir>0)out.push({t:'Raise the range by 2 reps',s:`${e.lo+2}–${e.hi+2} reps`,o:{...o,sh:o.sh+2}});else if(e.lo>2)out.push({t:'Lower the range by 2 reps',s:`${e.lo-2}–${e.hi-2} reps`,o:{...o,sh:o.sh-2}})}
 return out}
function whenApplies(id){return(day().sets[id]||[]).length?'It applies from your next session.':'It applies from today.'}
function setOvr(id,o){S.ovr[id]={v:o.v,kg:o.kg,sh:o.sh};const d=day();if(d.vs&&d.vs[id]&&!(d.sets[id]||[]).length)delete d.vs[id]}
function ovTag(e){const st=progState(e);return st&&st.k==='over'&&sigOf(e.id,cfg(e.id))===e.g?' <em class="otag">OVERLOAD</em>':''}
function ovPanel(e,d){const st=progState(e);if(!st)return'';const am=aim(e),done=(d.sets[e.id]||[]).length>=e.sets,L=LAD[e.id],o=cfg(e.id),moved=sigOf(e.id,o)!==e.g;
 const lvl=L?`<span class="lvl">Level ${(d.vs&&d.vs[e.id]?d.vs[e.id].v:o.v)+1} of ${L.v.length}</span>`:'';
 if(moved){const nx=adapt(PLAN_BASE(e.id),o);return`<div class="ovi">${lvl}<p>Next session: <b>${h(nx.n)}</b>, ${tgt({...nx,sets:e.sets})}.</p></div>`}
 if(st.k==='over'||st.k==='regress'){const up=st.k==='over',op=ovOpts(e,up?1:-1);return`<div class="ovp ${up?'up':'dn'}"><b>${up?'OVERLOAD AVAILABLE':'DROP A LEVEL'}</b><p>${up?'Top of the range with reps in reserve, two sessions in a row. Level up the exercise:':'Below the range two sessions in a row. Make it easier for now:'}</p>${op.map((x,i)=>`<button class="btn ${up&&i===0?'pri':'ghost'} wide" data-a="ovGo" data-i="${i}" data-d="${up?1:-1}">${h(x.t)}<small>${h(x.s)}</small></button>`).join('')}<button class="btn ghost wide" data-a="ovLater" data-at="${st.at}">${up?'Not yet':'Keep trying'}</button></div>`}
 let m='';if(st.k==='rir')m='Last time more than half your sets went to failure. Keep about two reps in reserve.';
 else if(st.k==='top')m=`Top of the range on ${nice(st.at)}. Match it once more with reps in reserve to unlock overload.`;
 else if(st.k==='held')m='You chose to stay at this level. Overload is offered again after your next strong session.';
 else if(am&&!done)m=`Aim today: ${am.join(' · ')} ${ul(e.unit)}. ${isHold(e)?'A little longer':'One more rep'} than last time.`;
 else if(st.k==='new')m='First session at this level. Aim for Solid: about two reps left in the tank.';
 return m||lvl?`<div class="ovi">${lvl}${m?`<p>${m}</p>`:''}</div>`:''}
function exHist(e){if(!e||e.kind||e.unit==='min')return'';const ss=sessions(e.id,e.g).filter(x=>x.full).slice(-8);if(ss.length<2)return'';
 return`<span class="lb">Best set per session at this level</span>`+C.lineChart(ss.map(x=>({x:x.k,y:Math.max(...x.a.map(z=>z.r)),xl:nice(x.k)})),{band:[e.lo,e.hi],unit:ul(e.unit),label:'Best set'})}
function renderAdj(){const e=items(day()).find(x=>x.id===UI.ex);if(!e)return closeSheet();const L=LAD[e.id],o=UI.adj,base=PLAN_BASE(e.id),cur=adapt(base,o),st=isHold(cur)?5:1;
 setSB(`<div class="sh"><span class="sys">ADJUST LEVEL</span><h2>${h(cur.n)}</h2><p class="tg">${tgt({...cur,sets:e.sets})}. Change it if the System's level doesn't fit you.</p></div>
 ${L?`<span class="lb">Variation</span><div class="seg col">${L.v.map((v,i)=>`<button data-a="adjV" data-i="${i}" aria-pressed="${o.v===i}">${h((v||base).n)}</button>`).join('')}</div>`:''}
 ${LOAD.has(e.id)?`<span class="lb">Extra backpack load</span><div class="stp"><button data-a="adjK" data-d="-2.5" aria-label="Less load">−</button><output>${o.kg}<small>kg</small></output><button data-a="adjK" data-d="2.5" aria-label="More load">+</button></div>`:''}
 <span class="lb">Range shift</span><div class="stp"><button data-a="adjS" data-d="-${st}" aria-label="Lower the range">−</button><output>${o.sh>0?'+':''}${o.sh}<small>${st===5?'s':'reps'}</small></output><button data-a="adjS" data-d="${st}" aria-label="Raise the range">+</button></div>
 <button class="btn pri wide big" data-a="adjSave">Save level</button><button class="btn ghost wide" style="margin-top:10px" data-a="adjBack">Back</button>`)}
function lastTrial(r){const t=(S.trials||[]).filter(x=>x.r===r).pop();if(!t)return'';const nx=RANKS.find(x=>x.r===r);return` Last attempt ${nice(t.date)}: ${nx.req.map(([k,v])=>`${MET[k][0]} ${t.res[k]??0}/${v}`).join(' · ')}.`}

/* ---------- guided workout mode ---------- */
// Walks through every unfinished exercise in order. The rest timer after an exercise's
// last set leads into the next one, and the screen stays on until the workout ends.
const mmss=ms=>{const t=Math.max(0,Math.floor(ms/1000));return Math.floor(t/60)+':'+pad(t%60)};
function woList(d){return items(d).filter(x=>!x.opt&&x.kind!=='ci')}
function woNext(d,from){const L=woList(d),i=L.findIndex(x=>x.id===from);return(i<0?L:L.slice(i+1).concat(L.slice(0,i))).find(x=>!isDone(d,x))}
function woBtn(d){if(d.cleared)return'';const left=woList(d).filter(x=>!isDone(d,x)).length;if(!left)return'';
 return`<button class="btn pri wide big wogo" data-a="woStart">${UI.wo?'Resume workout':'Start workout'}<small>${left} exercise${left>1?'s':''} left · screen stays on</small></button>`}
function woBar(d,e){const L=woList(d),i=L.findIndex(x=>x.id===e.id);
 return`<div class="wob"><span class="sys">WORKOUT MODE</span><span>Exercise ${i+1} of ${L.length}</span><b id="woT">${mmss(Date.now()-UI.wo.t0)}</b><div class="wod">${L.map(x=>`<i class="${isDone(d,x)?'ok':x.id===e.id?'cur':''}"></i>`).join('')}</div></div>`}
function woStart(){const d=day();if(d.cleared)return;if(!UI.wo){UI.wo={t0:Date.now(),x0:S.total};sfx.start();buzz([30,50,30])}N.keepAwake(true);
 const nx=woList(d).find(x=>!isDone(d,x));if(!nx)return woFinish();openEx(nx.id)}
function woFinish(){const w=UI.wo;if(!w)return;const d=day(),U=Object.fromEntries(items(d).map(e=>[e.id,e.unit]));let n=0,r=0;
 for(const[id,a]of Object.entries(d.sets))for(const s of a)if(s.t>=w.t0){n++;if((U[id]||'').startsWith('reps'))r+=s.r}
 UI.wo=null;restStop();N.keepAwake(false);if(UI.sheet!=='ex')openSheet('ex');UI.ex=null;
 setSB(`<div class="sh"><span class="sys">WORKOUT ${d.cleared?'COMPLETE':'ENDED'}</span><h2>${d.cleared?'Daily Quest cleared':'Progress saved'}</h2><p class="tg">${d.cleared?'Every exercise done. Recover well.':'Finish the rest before midnight to clear the quest.'}</p></div>
 <div class="wos">${tile('Time',mmss(Date.now()-w.t0),'')}${tile('Sets',n,'')}${tile('Reps',r,'')}</div>${tile('XP earned',S.total-w.x0,'XP')}
 <button class="btn pri wide big" data-a="close">Done</button>`);render()}

/* ---------- progress log ---------- */
const PM=['pushups','pullups','chinups','plank','hang','hollow','run','weight','waist'];
const PS=['front','side','back'];
const cap=x=>x[0].toUpperCase()+x.slice(1);
function hydrate(){document.querySelectorAll('#sb img[data-ph]').forEach(async im=>{const s=await N.photoSrc(im.dataset.ph);if(s)im.src=s;else im.replaceWith(Object.assign(document.createElement('i'),{textContent:'Missing'}))})}
function phsHtml(){return`<div class="phs" id="phs">${PS.map(k=>{const r=UI.ph&&UI.ph[k];return`<button class="ph ${r?'on':''}" data-a="shot" data-k="${k}" aria-label="${r?'Retake':'Take'} ${k} photo">${r?`<img data-ph="${h(r)}" alt="">`:'<i>+</i>'}<small>${cap(k)}${r?' · retake':''}</small></button>`}).join('')}</div>`}
function mHist(k){const m=new Map(),add=(d,v)=>{if(v==null||v===''||isNaN(v))return;if((k==='weight'||k==='waist'||k==='run')&&!(v>0))return;m.set(d,+v)};
 if(S.base)add(S.base.date,S.base[k]);for(const a of S.assess)add(a.date,a[k]);for(const t of S.trials||[])add(t.date,t.res[k]);
 return[...m.entries()].sort((a,b)=>a[0]<b[0]?-1:1).map(([x,y])=>({x,y,xl:nice(x)}))}
function wkBars(n=10){const w0=weekKey(),ws=weekKey(S.started),out=[];for(let i=n-1;i>=0;i--){const w=addD(w0,-7*i);if(w<ws)continue;let c=0;for(let j=0;j<7;j++){const L=S.days[addD(w,j)];if(L&&L.cleared&&TRAIN.has(L.q))c++}out.push({xl:nice(w),v:c,tip:'Week of '+nice(w),em:i===0})}return out}
function dayBars(f,n=14){const t=todayK(),out=[];for(let i=n-1;i>=0;i--){const k=addD(t,-i);if(k<S.started)continue;const L=S.days[k];out.push({xl:String(parse(k).getDate()),v:L?f(L):null,tip:DOW[parse(k).getDay()].slice(0,3)+' '+nice(k),em:i===0})}return out}
function tile(label,v,u,hint){return`<div class="stile"><small>${label}</small><b>${v}<i>${u}</i></b>${hint?`<p class="hint">${hint}</p>`:''}</div>`}
function openProgress(){UI.pm=UI.pm||'pushups';UI.cmp=null;openSheet('prog');renderProg()}
function renderProg(){const k=UI.pm,pts=mHist(k),[nm,u]=MET[k],nx=RANKS[RANKS.findIndex(r=>r.r===S.rank)+1],rq=nx&&nx.req.find(r=>r[0]===k);
 const wk=wkBars(),pr=dayBars(L=>L.hab.protein||0),sl=dayBars(L=>L.ci?L.ci.sleep:null),sets=S.assess.filter(a=>a.photos&&typeof a.photos==='object');
 if(!UI.cmp)UI.cmp=[0,Math.max(0,sets.length-1)];
 const metric=pts.length>=2?C.lineChart(pts,{zero:!(k==='weight'||k==='waist'),target:rq?{y:rq[1],label:`${nx.r}-Rank trial: ${rq[1]}`}:null,unit:u,label:nm}):tile(nm,pts.length?pts[0].y:'—',u,pts.length?'Your next Re-Assessment or Rank Trial adds the second point.':'Record a Re-Assessment to start this line.');
 const pick=(si)=>sets.length>1?`<div class="chips sm">${sets.map((a,i)=>`<button data-a="cmp" data-s="${si}" data-i="${i}" aria-pressed="${UI.cmp[si]===i}">${nice(a.date)}</button>`).join('')}</div>`:'';
 const A=sets[UI.cmp[0]],B=sets[UI.cmp[1]];
 const photos=!sets.length?'<p class="hint">Take front, side and back photos in your next Re-Assessment to compare them here.</p>':`${sets.length>1?`<div class="cmph"><span>Before</span>${pick(0)}<span>After</span>${pick(1)}</div>`:''}${sets.length===1?`<div class="cmpi">${PS.map(p=>`<figure>${A.photos[p]?`<img data-ph="${h(A.photos[p])}" alt="${cap(p)} photo, ${nice(A.date)}">`:'<i>No photo</i>'}<figcaption>${cap(p)} · ${nice(A.date)}</figcaption></figure>`).join('')}</div>`:`<div class="cmp">${PS.map(p=>`<div class="cmpr"><small>${cap(p)}</small><div class="cmpi">${[A,...(sets.length>1?[B]:[])].map(a=>`<figure>${a.photos[p]?`<img data-ph="${h(a.photos[p])}" alt="${cap(p)} photo, ${nice(a.date)}">`:'<i>No photo</i>'}<figcaption>${nice(a.date)}</figcaption></figure>`).join('')}</div></div>`).join('')}</div>`}${sets.length===1?'<p class="hint">Your next Re-Assessment adds a side-by-side comparison.</p>':''}`;
 setSB(`<div class="sh"><span class="sys">PROGRESS LOG</span><h2>The record of your ascent</h2><p class="tg">Tap any bar or point for its value.</p></div>
 <h3 class="cht">Real metrics</h3><div class="chips">${PM.map(m=>`<button data-a="pm" data-k="${m}" aria-pressed="${m===k}">${MET[m][0]}</button>`).join('')}</div>
 <p class="chs">${nm} (${u}) by test date</p>${metric}${k==='waist'?'<p class="hint">Waist going down while weight holds steady means fat loss with muscle gain.</p>':''}
 <h3 class="cht">Training sessions per week</h3>${wk.length>=2?C.barChart(wk,{max:5,target:{y:5,label:'Plan: 5'},unit:'sessions',label:'Sessions',head:'Week'}):tile('This week',wk.length?wk[wk.length-1].v:0,'of 5','Next week this becomes a chart.')}
 <h3 class="cht">Protein per day (g)</h3>${pr.length>=2?C.barChart(pr,{target:{y:105,label:'Target 105 g'},unit:'g',label:'Protein',head:'Day'}):tile('Today',pr.length?pr[0].v||0:0,'g','Tomorrow this becomes a chart.')}
 <h3 class="cht">Sleep per night (hours)</h3>${sl.some(b=>b.v!=null)&&sl.length>=2?C.barChart(sl,{max:9,target:{y:7.5,label:'Target 7.5 h'},unit:'h',label:'Sleep',head:'Night'}):'<p class="hint">Your morning check-ins fill this chart.</p>'}
 <h3 class="cht">Progress photos</h3>${photos}
 <button class="btn ghost wide" style="margin-top:16px" data-a="close">Close</button>`);hydrate()}

/* ---------- persistence & notification plan ---------- */
let schedTm=0;
function save(auto){if(!auto)S.updated=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}N.saveState(S);clearTimeout(schedTm);schedTm=setTimeout(resched,2500)}
function resched(){if(S&&S.awakened){N.setSchedule(notifPlan());N.widgetUpdate(widgetSum())}}
function widgetSum(){const d=day(),P=PLAN[d.q],its=items(d).filter(e=>!e.opt);return{v:1,date:todayK(),level:S.level,rank:S.rank,streak:streak(),quest:P.n,sub:P.sub||'',done:its.filter(e=>isDone(d,e)).length,total:its.length,cleared:!!d.cleared,
 week:WEEK.map(q=>({n:PLAN[q].n,sub:PLAN[q].sub||'',total:PLAN[q].ex.filter(e=>!e.opt).length}))}}
function notifPlan(){const L=[],now=Date.now();
 for(let w=0;w<7;w++){const q=WEEK[w],P=PLAN[q];
  L.push({id:1001+w,ch:'quest',title:'Daily Quest has arrived',body:q==='rest'?'Rest day. Recovery is the quest.':TRAIN.has(q)?`${P.n}: ${P.sub.toLowerCase()}. Warm up at 5:55, begin at 6:00.`:`${P.n}: ${P.sub.toLowerCase()}.`,on:{weekday:w+1,hour:5,minute:30},tab:'quests'});
  if(TRAIN.has(q))L.push({id:1011+w,ch:'reminder',title:'Warm-up in 5 minutes',body:'5 to 8 minutes. Get warm, not tired.',on:{weekday:w+1,hour:5,minute:55},tab:'quests'});
  L.push({id:1021+w,ch:'reminder',title:'Recovery protocol',body:'Lights out by 10 PM to reach 7.5 hours before 5:30.',on:{weekday:w+1,hour:21,minute:45},tab:'status'})}
 for(let i=0;i<7;i++){const k=addD(todayK(),i),d=S.days[k],n=Number(k.replace(/-/g,'')),at=(hh,mm)=>{const x=parse(k);x.setHours(hh,mm,0,0);return x.getTime()};
  if(!(d&&d.cleared)&&at(21,0)>now)L.push({id:300000000+n,ch:'warning',title:'WARNING: Daily Quest incomplete',body:'Penalty in 3 hours. Finish it, or take the Reduced Quest.',at:at(21,0),tab:'quests'});
  if(!(d&&d.hab.protein>=105)&&at(19,0)>now)L.push({id:400000000+n,ch:'reminder',title:'Protein check',body:d&&d.hab.protein?`${d.hab.protein} of 105 g so far today.`:'Log today\'s protein. Target: 105 g.',at:at(19,0),tab:'quests'})}
 const last=S.assess[S.assess.length-1],from=last?last.date:S.started;if(from){const due=parse(addD(from,28));due.setHours(9,0,0,0);if(due.getTime()>now)L.push({id:500000001,ch:'quest',title:'The Re-Assessment Gate has opened',body:'Max push-ups and pull-ups, waist, weight and three photos.',at:due.getTime(),tab:'gates'})}
 return L}
function back(){if($('#intro').classList.contains('on'))return;if($('#fx').classList.contains('on'))return fxNext();if($('#dlg').classList.contains('on'))return dlgEnd(false);if(UI.sheet)return closeSheet();if(UI.tab!=='status')return go('status');N.minimize()}
async function askExact(){UI.exact=await N.exactStatus();if(UI.exact==='granted'||S.settings.exactAsked)return;S.settings.exactAsked=true;save(true);
 const y=await ask({t:'On-time alerts',b:'Android may hold reminders back by up to an hour to save battery. Allow "Alarms & reminders" so the Daily Quest arrives at exactly 5:30 AM.',ok:'Open setting',no:'Not now'});
 if(y){UI.exact=await N.requestExact();resched();if(UI.exact==='granted')note('On-time alerts on.')}}
async function askNotif(){if(!N.isNative)return;const st=await N.notifStatus();UI.notif=st;if(st==='granted'){resched();askExact();return}if(st==='denied'||S.settings.notifAsked)return;S.settings.notifAsked=true;save(true);
 const y=await ask({t:'Allow the System to reach you',b:'The Daily Quest arrives at 5:30 AM. If it is unfinished, a warning comes at 9 PM. A lights-out reminder comes at 9:45 PM.',ok:'Allow',no:'Not now'});
 if(y){UI.notif=await N.requestNotif();if(UI.notif==='granted'){note('Notifications on. The System will reach you at 5:30 AM.');resched();setTimeout(askExact,1200)}}}

/* ---------- actions ---------- */
const ACT={
 ex:b=>openEx(b.dataset.id),log:logSet,undo:undoSet,
 step:b=>{UI.val=clamp(UI.val+Number(b.dataset.d),0,999);sfx.tap();const o=$('#val');if(o)o.firstChild.nodeValue=UI.val},
 eff:b=>{UI.eff=b.dataset.e;sfx.tap();renderEx()},
 rest30:()=>{R.end+=30000;R.tot+=30;restTick()},restSkip:()=>{restStop();sfx.tap()},
 ci:openCI,sleep:b=>{UI.ci.sleep=clamp(UI.ci.sleep+Number(b.dataset.d),0,14);sfx.tap();renderCI()},
 sore:b=>{UI.ci.sore=+b.dataset.v;sfx.tap();renderCI()},energy:b=>{UI.ci.energy=+b.dataset.v;sfx.tap();renderCI()},pain:b=>{UI.ci.pain=b.dataset.v==='1';sfx.tap();renderCI()},ciSave:saveCI,
 protein:openProt,food:b=>{const[n,g]=FOODS[+b.dataset.i];addProtein(g,n)},pstep:b=>addProtein(+b.dataset.d),
 pundo:()=>{const d=day(),l=d.hab.log.pop();if(l){d.hab.protein=Math.max(0,d.hab.protein-l[1]);save();renderProt();render()}},
 water:b=>setWater(+b.dataset.i),walk:b=>addWalk(+b.dataset.d),
 swap:openSwap,pick:b=>pickQuest(b.dataset.q),
 reduce:()=>{const d=day();d.reduced=!d.reduced;sfx.tap();note(d.reduced?'Reduced Quest: one set fewer per exercise, 80% quest XP.':'Full quest restored.');checkClear(d);save();render()},
 alloc:b=>{if(S.free<1)return;S.free--;S.stats[b.dataset.k]++;sfx.set();buzz(15);save();render()},
 titles:openTitles,equip:b=>{S.title=S.title===b.dataset.id?null:b.dataset.id;sfx.set();save();render();openTitles()},none:()=>sfx.warn(),
 tree:b=>{UI.tree=b.dataset.t;sfx.tap();render()},node:b=>openNode(b.dataset.t,+b.dataset.i),
 master:b=>{master(b.dataset.t,+b.dataset.i);sfx.clear();buzz([40,60,40]);closeSheet();checkAch();save();render()},
 trial:openTrial,trialGo:trialGo,assess:openAssess,assessGo:assessGo,shot:async b=>{const k=b.dataset.k,rel=await N.takePhoto(`${todayK()}-${k}`);if(!rel||!UI.ph)return;if(UI.ph[k])N.deletePhoto(UI.ph[k]);UI.ph[k]=rel;sfx.set();const el=$('#phs');if(el){el.outerHTML=phsHtml();hydrate()}},
 prog:()=>openProgress(),woStart:()=>woStart(),woSkip:()=>{const d=day(),nx=woNext(d,UI.ex);restStop();if(!nx)return woFinish();exInit(d,nx);sfx.next();$('#sheet .pn').scrollTop=0;renderEx()},woEnd:()=>woFinish(),pm:b=>{UI.pm=b.dataset.k;sfx.tap();renderProg()},cmp:b=>{UI.cmp[+b.dataset.s]=+b.dataset.i;sfx.tap();renderProg()},
 ovGo:b=>{const e=items(day()).find(x=>x.id===UI.ex);if(!e)return;const up=+b.dataset.d>0,op=ovOpts(e,up?1:-1)[+b.dataset.i];if(!op)return;const when=whenApplies(e.id);setOvr(e.id,op.o);if(up){gain(50);stat({PER:1});sfx.level();buzz([30,40,30,40,80])}else sfx.set();note(`${op.t}. ${up?'+50 XP, PER +1. ':''}${when}`,up?'gold':'info',up?'OVERLOAD':'SYSTEM');save();renderEx();render()},
 ovLater:b=>{S.ovr[UI.ex]={...cfg(UI.ex),snz:b.dataset.at};sfx.tap();save();renderEx();render()},
 adj:()=>{const o=cfg(UI.ex);UI.adj={v:o.v,kg:o.kg,sh:o.sh};sfx.tap();renderAdj()},
 adjV:b=>{UI.adj.v=+b.dataset.i;UI.adj.sh=0;sfx.tap();renderAdj()},
 adjK:b=>{UI.adj.kg=clamp(UI.adj.kg+Number(b.dataset.d),0,40);sfx.tap();renderAdj()},
 adjS:b=>{const n=UI.adj.sh+Number(b.dataset.d),c=adapt(PLAN_BASE(UI.ex),{...UI.adj,sh:n});if(c.lo>=1)UI.adj.sh=n;sfx.tap();renderAdj()},
 adjSave:()=>{const when=whenApplies(UI.ex);setOvr(UI.ex,UI.adj);sfx.set();note('Level saved. '+when);save();renderEx();render()},adjBack:()=>{sfx.tap();renderEx()},
 box:openBox,buy:b=>buy(b.dataset.id),scroll:()=>{if(S.scrolls<1)return;S.scrolls--;S.scrollOn=true;sfx.set();note('XP Scroll active. +20% XP on your next quest clear.','gold');save();render()},
 redeem:b=>redeem(b.dataset.id),delRw:b=>{S.rewards=S.rewards.filter(r=>r.id!==b.dataset.id);sfx.tap();save();render()},
 pen:b=>{if(!S.penalty)return;S.penalty[b.dataset.k]=true;sfx.set();if(S.penalty.walk&&S.penalty.mob){S.penalty=null;gain(50);discover('twice');note('Penalty cleared. Debuff removed.','gold','PENALTY')}save();render()},
 emg:()=>{const d=day();if(!d.emg||d.emg.done)return;d.emg.done=true;gain(50);S.gold+=20;sfx.clear();note('Emergency Quest complete. +50 XP, 20 gold.','gold','EMERGENCY');save();render()},
 weekly:()=>{const w=weekStats();if(S.weekly[w.w]||w.s<5||w.p<5)return;S.weekly[w.w]=1;gain(300);S.gold+=200;S.boxes++;sfx.clear();buzz([40,60,40]);note('Weekly Quest cleared. +300 XP, 200 gold, random box.','gold','WEEKLY');save();render()},
 pro:b=>{const k=b.dataset.k,p=PRO.find(q=>q.k===k);if(k==='waist'){openAssess();return}if(!p.m)return;S.pro[k]=!S.pro[k];sfx.set();checkAch();save();render()},
 bind:b=>{const e=ECHO.find(x=>x.id===b.dataset.id);if(!e||S.echoes.includes(e.id))return;S.echoes.push(e.id);fxq('job',{k:'ECHO BOUND',n:e.n,d:'A habit has risen. It now earns +5 XP every time you check in.'});save();render()},
 settings:openSettings,
 rename:()=>{S.name=($('#snm').value.trim()||'Hunter').slice(0,24);sfx.set();save();render();openSettings()},
 snd:()=>{S.settings.sound=!S.settings.sound;save();sfx.tap();openSettings()},vol:b=>{S.settings.vol=clamp((S.settings.vol??80)+Number(b.dataset.d),10,100);A.setVol();sfx.set();save();openSettings()},hap:()=>{S.settings.haptics=!S.settings.haptics;save();buzz(30);openSettings()},
 testNote:()=>{note('Daily Quest has arrived: Upper Body A.','info','SYSTEM');setTimeout(()=>note('Daily Quest incomplete. Penalty in 3 hours.','warn','WARNING'),1400);setTimeout(()=>{sfx.timer();buzz([90,60,90])},2800)},
 export:async()=>{const j=JSON.stringify(S),ta=$('#sio');try{await navigator.clipboard.writeText(j);note('Backup copied. Keep it somewhere safe.')}catch(e){ta.value=j;ta.select();note('Select the text in the box and copy it.')}},
 notif:async()=>{UI.notif=await N.requestNotif();if(UI.notif==='granted'){UI.exact=await N.exactStatus();resched();note('Notifications on.')}else note('Notifications are blocked. Turn them on in Android Settings, Apps, Ascend, Notifications.','warn');openSettings()},
 exact:async()=>{UI.exact=await N.requestExact();resched();note(UI.exact==='granted'?'On-time alerts on. The 5:30 quest will arrive at 5:30.':'On-time alerts are off. Reminders may arrive late.',UI.exact==='granted'?'info':'warn');openSettings()},
 notifTest:async()=>{const ok=await N.testNotification();UI.notif=await N.notifStatus();note(ok?'Test sent. Lock your phone: it arrives in 5 seconds, then the warning sound.':'Notifications are not allowed yet.',ok?'info':'warn');openSettings()},
 import:async()=>{let o;try{o=JSON.parse($('#sio').value)}catch(e){return note('That backup could not be read.','warn')}if(!o||typeof o!=='object'||typeof o.level!=='number'||!o.stats)return note('That is not an Ascend backup.','warn');o=cleanBackup(o);
  const y=await ask({t:'Restore backup',b:`Replace your current progress with ${o.name}, level ${o.level}?`,ok:'Restore',no:'Cancel',red:true});if(!y)return;S=migrate(o);S.lastEval=S.lastEval||todayK();closeSheet();save();render(true);note('Backup restored.')},
 reset:async()=>{const y=await ask({t:'Reset all progress',b:'This erases your level, stats, logs and rewards. It cannot be undone unless you copied a backup.',ok:'Erase everything',no:'Keep my progress',red:true});if(!y)return;const keep=S.settings;N.deleteAllPhotos();S=fresh();S.settings=keep;closeSheet();save();render(true);intro()},
 close:closeSheet,dlgY:()=>dlgEnd(true),dlgN:()=>dlgEnd(false),
 ino:()=>{const w=$('#intro .win');w.classList.remove('shake');void w.offsetWidth;w.classList.add('shake');sfx.warn();buzz([60,40,60]);const ty=$('#ity');$$('.no',ty).forEach(p=>p.remove());const p=document.createElement('p');p.className='no';p.textContent='The System does not accept refusals.';ty.append(p)},
 iyes:()=>{sfx.clear();buzz(30);$('#intro').innerHTML=`<section class="win"><header class="wt"><b>SYSTEM</b><span>Registration</span></header><div class="type" style="min-height:0"><p>Binding complete. Name your Player.</p></div><label class="lb" for="inm">Player name</label><input id="inm" maxlength="24" value="${h(S.name)}" autocomplete="nickname"><button class="btn pri wide big" data-a="iname">Confirm</button></section>`},
 iname:()=>{S.name=($('#inm').value.trim()||'Hunter').slice(0,24);sfx.set();$('#intro').innerHTML=`<section class="win"><header class="wt"><b>BASELINE SCAN</b><span>From your plan</span></header><p class="lead">Your current numbers, taken from your 12-month plan. Change anything that is different today.</p><div class="bgrid">${BASE.map(([k,l])=>`<label>${l}<input id="ib_${k}" type="number" inputmode="decimal" min="0" step="any" value="${S.metrics[k]}"></label>`).join('')}</div><button class="btn pri wide big" data-a="ibase">Begin scan</button></section>`},
 ibase:async()=>{for(const[k]of BASE){const v=parseFloat($('#ib_'+k).value);if(!isNaN(v))S.metrics[k]=v}
  $('#intro').innerHTML=`<section class="win"><header class="wt"><b>BASELINE SCAN</b><span>Measuring</span></header><div id="ity" class="type"></div><div class="scan"><i id="iscan"></i></div><div id="iact" hidden><button class="btn pri wide big" data-a="ienter">Enter the System</button></div></section>`;
  sfx.open();requestAnimationFrame(()=>requestAnimationFrame(()=>{const s=$('#iscan');if(s)s.style.width='100%'}));
  for(const l of['Measuring strength…','Measuring endurance…','Measuring recovery…']){await typeLine($('#ity'),l);await wait(260)}
  await wait(300);const ty=$('#ity');if(!ty)return;ty.innerHTML='';await typeLine(ty,'Assessment complete. Rank E. Level 1.');await typeLine(ty,'Every Hunter starts here. Daily Quests unlocked.');sfx.note();$('#iact').hidden=false},
 ienter:()=>{const t=todayK();S.awakened=true;S.started=t;S.lastEval=t;S.seen=null;S.base={date:t,...Object.fromEntries(AF.map(k=>[k,S.metrics[k]]))};save();$('#intro').classList.remove('on');$('#intro').innerHTML='';sfx.level();buzz([120,60,40,40]);render(true);setTimeout(()=>{greet();checkAch();save();setTimeout(askNotif,4200)},600)}
};
document.addEventListener('click',e=>{A.init();const b=e.target.closest('[data-a],[data-tab]');if(!b||b.disabled)return;if(b.dataset.tab)return go(b.dataset.tab);const f=ACT[b.dataset.a];if(f)f(b,e)});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id!=='rwf')return;const n=$('#rwN').value.trim(),p=parseInt($('#rwP').value,10);if(!n||!(p>0))return;S.rewards.push({id:'r'+Date.now().toString(36),n:n.slice(0,60),p});sfx.set();save();render();note('Reward added to your shop.','info','SHOP')});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if($('#dlg').classList.contains('on'))dlgEnd(false);else if(UI.sheet)closeSheet()});
$('#fx').addEventListener('click',()=>{if(Date.now()-fxT>600)fxNext()});

/* ---------- boot ---------- */
const bg=$('#bg');if(!RM)for(let i=0;i<14;i++){const m=document.createElement('span');m.className='mote';m.style.left=(Math.random()*100).toFixed(1)+'%';m.style.animationDuration=(9+Math.random()*10).toFixed(1)+'s';m.style.animationDelay=(-Math.random()*15).toFixed(1)+'s';bg.append(m)}
async function start(){let loc=null;try{loc=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}const nat=await N.loadState();
 const pick=[nat,loc].filter(x=>x&&typeof x==='object').sort((a,b)=>(b.updated||0)-(a.updated||0))[0];
 S=migrate(pick);UI.today=todayK();A.init();N.initBars();rollover();checkAch();render(true);if(!S.awakened)intro();else{greet();askNotif()}N.exactStatus().then(x=>UI.exact=x);setInterval(tick,1000);
 C.initChartTips();N.onBack(back);N.onResume(async()=>{A.init();rollover();greet();render();UI.notif=await N.notifStatus();UI.exact=await N.exactStatus();resched()});N.onNotificationTap(x=>openTab(x.tab));N.onOpenUrl(u=>openTab((/^ascend:\/\/(\w+)/.exec(u)||[])[1]));setTimeout(()=>{if(S.awakened)N.widgetUpdate(widgetSum())},1200)}
function openTab(t){if(!(t&&V[t]&&S.awakened))return;if($('#dlg').classList.contains('on'))dlgEnd(false);if(UI.sheet)closeSheet();go(t)}
start();
