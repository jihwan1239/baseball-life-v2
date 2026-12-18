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
const oldPath=process.env.LEGACY_ENGINE;
if(oldPath){const a=make(fs.readFileSync(oldPath,'utf8'));newgame(a.g,'hardcore');professional(a.g);assert(a.g.snsPost('daily','이전 저장 게시물').ok);a.g.save();const before=plain(a.g.S);const b=make(source,a.storage);assert(b.g.load());assert.equal(b.g.S.name,before.name);assert.equal(b.g.S.money,before.money);assert.deepEqual(plain(b.g.S.snsV1),before.snsV1);assert.deepEqual(plain(b.g.S.rel),before.rel);assert.equal(b.g.difficulty().name,a.g.difficulty().name);assert(!b.g.S.phoneV1);ok(b.g);assert(b.g.phoneRead('sns').ok);ok(b.g);console.log('v3.9 legacy save migration: money, SNS, difficulty, relationships, roster identity preserved');}
const a=make(source,new Map(),true),g=a.g,U=a.env.UI;
newgame(g);assert(!g.phoneInvest('saving','deposit',100000).ok);assert(!g.phoneInfo().invite);
function click(selector,key,value){const b={dataset:{[key]:value},disabled:false,classList:{contains:()=>false}};a.screen.onclick({target:{closest:s=>s===selector?b:null}});}
function phonePage(k){click('[data-phone-open]','phoneOpen',k);assert(a.screen.innerHTML.includes('smart-shell')||a.screen.innerHTML.includes('smart-home'),k);}
U.render();assert(a.screen.innerHTML.includes('data-tab="phone"'));assert(!a.screen.innerHTML.includes('data-tab="life"'));click('[data-tab]','tab','phone');assert(a.screen.innerHTML.includes('smart-home'));
for(const k of ['sns','chat','date','house','car','finance','donate','news','calendar']){phonePage(k);assert(a.screen.innerHTML.includes('images/phone/'+k+'.png'),k);}
click('[data-phone-close]','phoneClose','');assert.equal(U.view.tab,'home');console.log('9/9 student apps render; Life tab replaced; close returns to prior tab');
professional(g);ok(g);assert.equal(g.phoneInfo().invite.id,'jisu');assert.equal(g.phoneInfo().chat,1);
U.view.tab='season';U.render();click('[data-tab]','tab','phone');
const expected={sns:'내 프로필',chat:'대화 목록',date:'데이트 장소',house:'주거 매물',car:'자동차 매물',finance:'다이아몬드 인덱스',donate:'기부 · 효도',news:'통합 뉴스센터',calendar:'이번 주 계획'};
for(const [k,label] of Object.entries(expected)){phonePage(k);assert(a.screen.innerHTML.includes(label),k+' missing '+label);}
phonePage('chat');click('[data-phone-chat]','phoneChat','jisu');assert(a.screen.innerHTML.includes('답장 · 대화하기'));assert(g.phoneInfo().chat===0);assert(g.phoneLog('jisu',[{side:'her',text:'응원해요!'},{side:'me',text:'감사합니다!'}]).ok);U.render();assert(a.screen.innerHTML.includes('감사합니다!'));click('[data-phone-back]','phoneBack','');assert(a.screen.innerHTML.includes('대화 목록'));click('[data-phone-close]','phoneClose','');assert.equal(U.view.tab,'season');ok(g);console.log('9/9 adult apps render; chat notification, conversation history and return navigation');
const now=g.S.stats.weeks;assert(g.phoneSchedule(now,'가족 식사').ok);assert(g.phoneSchedule(now+1,'개인 훈련').ok);assert.equal(g.phoneInfo().calendar,1);assert(!g.phoneSchedule(now+25,'불가능').ok);assert(!g.phoneSchedule(now,'<script>').ok);assert(g.phoneSchedule(now,'').ok);assert.equal(g.phoneInfo().calendar,0);assert.equal(g.phoneInfo().plans.length,1);ok(g);console.log('calendar memo, due notification, invalid input and deletion PASS');
let cash=g.S.money,w=g.S.stats.weeks;assert(g.phoneInvest('saving','deposit',10000000).ok);assert(g.phoneInvest('equity','deposit',20000000).ok);assert.equal(g.S.money,cash-30000000);assert.equal(g.S.stats.weeks,w);assert(!g.phoneInvest('saving','deposit',1).ok);assert(!g.phoneInvest('equity','withdraw',21000000).ok);assert(!g.phoneInvest('equity','deposit',Infinity).ok);
const before=plain(g.S.phoneV1),cash2=g.S.money;a.fail(true);assert(!g.phoneInvest('saving','withdraw',1).ok);assert.deepEqual(plain(g.S.phoneV1),before);assert.equal(g.S.money,cash2);a.fail(false);
g.S.pending.push({type:'msg',data:{title:'테스트',text:'진행 중'}});assert(!g.phoneInvest('saving','withdraw',1000).ok);g.S.pending=[];
g.planWeek('rest');g.finishWeek();g.S.pending=[];assert(g.S.stats.weeks===w+1);assert.equal(g.phoneInfo().calendar,1);assert(g.phoneInfo().funds.saving.value>10000000);assert(g.phoneInfo().funds.equity.value!==20000000);assert(g.save());ok(g);console.log('investment deposits, price changes, validation, pending guard, storage failure rollback PASS');
assert(g.snsPost('daily','업데이트 이후 게시물').ok);assert(g.phoneInfo().sns>0);assert(g.phoneRead('sns').ok);assert.equal(g.phoneInfo().sns,0);ok(g);assert(g.save());assert(g.load());assert.equal(g.phoneInfo().sns,0);assert(g.phoneInfo().chats.jisu.length===2);assert(g.phoneInfo().plans.some(v=>v.text==='개인 훈련'));assert(g.phoneInfo().invested>0);
const raw=g.slotBackup(0), bad=JSON.parse(raw);bad.phoneV1.funds.saving.value=-1;assert(!g.inspectBackup(JSON.stringify(bad)).ok);
assert(g.selectSlot(1));newgame(g);assert(!g.S.phoneV1);assert.equal(g.phoneInfo().invested,0);assert(g.selectSlot(0));assert(g.phoneInfo().invested>0);assert(g.restoreToSlot(raw,2).ok);assert(g.phoneInfo().invested>0);ok(g);console.log('SNS read marker, backup/restore, malformed data rejection, slot isolation PASS');
const amount=g.phoneInfo().invested,prev=g.S.money;g.S.pending=[];g.resolve({type:'forcedRetire',data:{}},null);assert.equal(g.S.phase,'RETIRED');assert.equal(g.S.money,prev+amount);assert.equal(g.endingInfo().metrics.money,g.S.money);assert.equal(g.afterInfo().cash,Math.round(g.S.money));assert.equal(g.phoneInfo().invested,0);assert(g.save());ok(g);console.log('retirement settlement and second-career starting cash PASS');
console.log('All SMART LIFE regression checks passed.');
