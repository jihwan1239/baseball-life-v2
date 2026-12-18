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
function render(tab='home'){U.view.tab=tab;U.render();return a.screen.innerHTML;}
function click(selector,key,value){const b={dataset:{[key]:value},disabled:false,classList:{contains:()=>false}};a.screen.onclick({target:{closest:s=>s===selector?b:null}});}
function count(html,needle){return html.split(needle).length-1;}
function common(h){assert(h.includes('home-season'));assert(h.indexOf('home-season')<h.indexOf('home-player'));assert(h.includes('home-timeline'));assert(h.includes('home-season-kpis'));assert(!h.includes('class="card strategy-card'));assert(!h.includes('class="card own-card'));assert(!h.includes('class="card brand-card'));assert(!h.includes('data-a="auto4"'));assert(!h.includes('data-a="autoSeason"'));}
let h=render();common(h);assert(h.includes('첫 주 진행 후'));assert.equal(count(h,'data-act="train"'),1);assert.equal(count(h,'data-act="rest"'),1);assert.equal(count(h,'data-a="autoSetup"'),1);
click('[data-home-season]','homeSeason','team');assert.equal(U.view.tab,'season');assert(a.screen.innerHTML.includes('data-season-section="team"'));console.log('Amateur home, season navigation, no duplicate actions PASS');
for(let i=0;i<2;i++){g.S.pending=[];g.planWeek('rest');g.finishWeek();}g.S.pending=[];h=render();assert(h.includes('data-week-report="0"'));assert(h.includes('data-week-report="1"'));assert(h.includes('home-history'));console.log('Latest weekly report and collapsible history PASS');
professional(g);h=render();common(h);assert(h.includes('팀 순위 미정')||h.includes('1군 순위 미정'));assert(h.includes('기타 주간 행동'));assert(h.includes('data-act="video"'));assert(h.includes('data-act="lesson"'));assert(h.includes('data-act="fan"'));
h=render('player');assert(h.includes('data-fold="brand"'));assert(h.includes('data-fold="military"'));assert(h.includes('경기 컨디션 · 기용 경쟁'));
h=render('record');assert(h.includes('data-fold="journey"'));console.log('Player branding, military and strategy retained');
g.S.week=g.seasonCfg().camp[0];g.S.camp=null;g.S.pending=[];h=render();common(h);assert(h.includes('compact-dock'));assert(h.includes('캠프 계획 설정'));assert(!h.includes('data-act="campPlan"'));console.log('Spring camp primary action PASS');
const m=g.S.militaryV1,clock=(g.S.year-2027)*48+g.S.week;g.S.militaryV1={...m,status:'serving',kind:'army',start:clock,end:clock+72};h=render();common(h);assert(h.includes('복무 중 · 공식 경기 제외'));assert(h.includes('전역까지 자동 진행'));assert(h.includes('compact-dock'));assert(!h.includes('data-act="military"'));g.S.militaryV1=m;console.log('Active service remains prominent with a single weekly button PASS');
g.S.pending=[{type:'tryout',data:{team:'LT'}}];h=render();assert(h.includes('data-a="pendingNow"'));assert(!h.includes('data-a="autoSetup"'));g.S.pending=[];console.log('Important decision takes priority PASS');
assert.equal(g.S.name,'스마트폰 테스트');ok(g);console.log('Existing save backup remains valid');
