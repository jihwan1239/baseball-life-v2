const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const root=__dirname, data=fs.readFileSync(path.join(root,'js/data.js'),'utf8'),source=fs.readFileSync(path.join(root,'js/engine.js'),'utf8'),ui=fs.readFileSync(path.join(root,'js/ui.js'),'utf8');
function make(src=source,storage=new Map(),withUI=false){
  const screen={innerHTML:'',className:'',onclick:null,querySelectorAll:()=>[]};
  const document={querySelector:s=>s==='#screen'?screen:null,querySelectorAll:()=>[],documentElement:{dataset:{},style:{setProperty(){}}}};
  let fail=false;
  const env=vm.createContext({console,document,window:{addEventListener(){},scrollTo(){}},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>{if(fail)throw Error('quota');storage.set(k,String(v))},removeItem:k=>{if(fail)throw Error('quota');storage.delete(k)}},setTimeout,clearTimeout});
  vm.runInContext(data+'\n'+src+'\nglobalThis.Game=Game;globalThis.setNameMode=setNameMode;',env);
  if(withUI)vm.runInContext(ui+'\n globalThis.UI=UI;',env);
  return {g:env.Game,env,screen,storage,fail:val=>{fail=val}};
}
const plain=x=>JSON.parse(JSON.stringify(x));
function newgame(g,d='normal'){g.newGame({name:'스마트폰 테스트',num:17,pos:'B',fpos:'RF',throws:'R',bats:'R',school:0,talent:g.rollTalent(),difficulty:d});g.S.pending=[];g.save();}
function professional(g){
  g.S.age=19;g.S.year=2030;g.S.week=12;g.S.stats.weeks=148;
  g.resolve({type:'tryout',data:{team:'LT'}},'yes');
  g.S.money=900000000;g.S.pending=[];g.S.rel.jisu={aff:75,met:2030};g.S.partner='jisu';g.S.fame=50;g.S.settings.askKey=false;g.save();
}
function ok(g){const r=g.inspectBackup(g.slotBackup(g.slotList().find(x=>x.active).i));assert(r.ok,r.error);}

const a=make(source,new Map(),true),g=a.g,U=a.env.UI;
newgame(g);
function config(from,which='arm'){const S=g.S;S.pos='B';S.fpos=from;S.pending=[];delete S.positionV1;S.week=3;S.age=19;S.year=2030;S.stats.weeks=144;S.injury=0;S.hs.path=null;S.flags.faUnsigned=false;S.militaryV1.status='unserved';Object.assign(S.bat,which==='arm'?{con:34,pow:36,eye:33,def:68,arm:72,spd:55}:{con:78,pow:72,eye:73,def:44,arm:57,spd:52});Object.assign(S.caps,{vel:151,ctl:75,stf:77,sta:70});Object.assign(S.pit,{vel:137,ctl:39,stf:40,sta:39});}
function forceOffer(){for(let seed=1;seed<=100;seed++){g.S.look.profileSeed=seed;delete g.S.positionV1;g.S.pending=[];if(g._sim.positionOfferTick())return g.S.pending[0];}throw Error('No qualifying sample');}
for(const pos of ['C','RF','CF','LF']){config(pos);assert.equal(g.positionAdvice().to,'P');}
config('C');g.S.bat.arm=25;assert.equal(g.positionAdvice(),null);
config('C');g.S.caps.ctl=25;assert.equal(g.positionAdvice(),null);
config('SS','bat');assert.equal(g.positionAdvice().to,'1B');g.S.bat.def=46;assert.equal(g.positionAdvice().to,'3B');
config('CF','bat');assert.equal(g.positionAdvice().to,'RF');g.S.bat.arm=40;assert.equal(g.positionAdvice().to,'LF');
config('2B','bat');assert.equal(g.positionAdvice(),null);
config('C');g.S.age=33;assert.equal(g.positionAdvice(),null);
config('C');g.S.pos='TW';assert.equal(g.positionAdvice(),null);
let count=0;for(let seed=1;seed<=1000;seed++){config('C');g.S.look.profileSeed=seed;if(g._sim.positionOfferTick())count++;}
assert(count>=280&&count<=420,count);console.log('1000 eligible deterministic samples: '+count+' proposals ('+(count/10)+'%)');
config('C');let ev=forceOffer();assert(g.save());ok(g);const pre=plain(g.S);assert(g.load());assert.deepEqual(plain(g.S.pending[0]),plain(ev));
const invalid=JSON.parse(g.slotBackup(0));invalid.pending[0].data.to='DH';assert(!g.inspectBackup(JSON.stringify(invalid)).ok);
g.setFpos('SS');assert.equal(g.S.fpos,'C');
g.S.pending.shift();g.resolve(ev,'reject');assert.equal(g.S.pos,'B');assert.equal(g.S.fpos,'C');assert.equal(g.S.trust,pre.trust);assert.deepEqual(plain(g.S.bat),pre.bat);assert.equal(g.positionInfo().history[0].choice,'reject');g.S.week=41;g.S.stats.weeks+=38;assert(!g._sim.positionOfferTick());assert(g.save());ok(g);console.log('reject, 48-week cooldown, pending save/restore, malformed proposal and manual override guard PASS');
professional(g);config('C');g.S.career.push({year:2029,team:'롯데',level:'KBO1',lg:'KBO',st:{...g._sim.blankStats(),PA:120,AB:100,H:31,HR:3,G:30},war:1.2});g.S.st.HR=4;ev=forceOffer();const before=plain(g.S);g.S.pending.shift();g.resolve(ev,'accept');assert.equal(g.S.pos,'P');assert(g.isPitcher()&&!g.isBatter());assert(g.trainingList().every(t=>t.for==='P'));assert.deepEqual(plain(g.S.bat),before.bat);assert.deepEqual(plain(g.S.pit),before.pit);assert.deepEqual(plain(g.S.career),before.career);assert.deepEqual(plain(g.S.st),before.st);assert.deepEqual(plain(g.S.contract),before.contract);assert(g.positionInfo().history[0].choice==='accept');assert(g.S.news.some(n=>n.h.includes('투수 전향')));assert(g.save());ok(g);
U.view.tab='record';U.render();assert(a.screen.innerHTML.includes('포지션 전향 이력'));assert(a.screen.innerHTML.includes('타율'));assert(a.screen.innerHTML.includes('ERA'));
console.log('pitcher conversion, pitching training, news, historical batting records, contract and save PASS');
config('SS','bat');g.S.bat.def=46;ev=forceOffer();g.S.pending.shift();g.resolve(ev,'accept');assert.equal(g.S.fpos,'3B');assert.equal(g.S.pos,'B');assert.equal(g.positionInfo().history[0].to,'3B');assert(g.save());ok(g);
newgame(g);config('CF','bat');ev=forceOffer();const seed=g.S.look.profileSeed;delete g.S.positionV1;g.S.pending=[];g.S.week=2;g.S.look.profileSeed=seed;g.S.settings.askKey=false;g.planWeek('rest');g.finishWeek();assert.equal(g.S.week,3);assert(g.S.pending.some(e=>e.type==='positionOffer'));assert(g.save());ok(g);
console.log('field conversion and actual weekly event generation PASS');
