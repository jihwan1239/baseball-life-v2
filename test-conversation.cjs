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
newgame(g);professional(g);const ids=['minji','chaerin','jisu','seoyun','ella'];
let sessionCount=0,topicCount=0,repeatCount=0,minUnique=Infinity;
for(const id of ids)for(const stage of [1,3,4,5,6]){
 const S=g.S;S.rel[id]={aff:stage===1?15:stage===3?60:85,met:S.year};S.partner=stage>=4?id:null;S.spouse=stage===6?id:null;S.engaged=stage===5;delete S.talkV2;S.flags.talkSeen={};
 const seen=new Set();let last=[];
 for(let w=0;w<12;w++){const topics=g.talkTopics(id,3);assert.equal(topics.length,3);assert.equal(new Set(topics.map(t=>t.key)).size,3);assert(topics.every(t=>t.a.length>=3));if(w<4)assert(!topics.some(t=>last.includes(t.key)),id+' '+stage+' repeated too soon');
   for(const t of topics){if(seen.has(t.key))repeatCount++;seen.add(t.key);g.talkMark(id,t);topicCount++;}
   sessionCount++;last=topics.map(t=>t.key);
 }
 minUnique=Math.min(minUnique,seen.size);assert(seen.size>=14,id+' '+stage+' only '+seen.size);
}
console.log(sessionCount+' conversations, '+topicCount+' topics, '+repeatCount+' repeats over 12 sessions, min '+minUnique+' distinct per character/stage');
const S=g.S;S.partner='jisu';S.spouse=null;S.engaged=false;S.rel.jisu.aff=85;delete S.talkV2;
let topics=[];for(let w=0;w<20;w++){const t=g.talkTopics('jisu',3);topics.push(...t);t.forEach(t=>g.talkMark('jisu',t));}
const boundary=topics.find(t=>t.scene==='boundaries'),misunderstand=topics.find(t=>t.scene==='misunderstand');assert(boundary&&misunderstand);
assert.equal(boundary.a.length,4);assert.notEqual(g.talkFollow(boundary,0).q,g.talkFollow(boundary,1).q);assert.notEqual(g.talkFollow(misunderstand,0).q,g.talkFollow(misunderstand,3).q);
delete S.talkV2;S.injury=3;assert(g.talkTopics('jisu',3).some(t=>t.scene==='injury'||t.context==='off'||t.context==='slump'||t.context==='win'||t.context==='fame'||t.context==='transfer'));S.injury=0;
delete S.talkV2;let p=[];for(let w=0;w<3;w++){const t=g.talkTopics('jisu',2,'cafe');p.push(t[0].key);t.forEach(t=>g.talkMark('jisu',t));}assert.equal(new Set(p).size,3);
for(const place of ['cafe','movie','river','park','dining','drive','myhome','trip','night','hotel']){const ts=g.talkTopics('jisu',2,place);assert.equal(ts.length,2);assert(ts.every(t=>t.a.length>=3));}
console.log('four-choice topics, conditional follow-ups, 3 location variants and 10 date locations PASS');
for(let w=0;w<15;w++){S.stats.weeks++;assert(g.phoneLog('jisu',Array.from({length:10},(_,i)=>({side:i%2?'me':'her',text:'주간 대화 '+w+' '+i}))).ok);}
assert.equal(g.phoneInfo().chats.jisu.length,120);assert(g.phoneInfo().chats.jisu.every(t=>t.date));
g.save();ok(g);const before=plain(g.S.talkV2),logs=plain(g.phoneInfo().chats.jisu);assert(g.load());assert.deepEqual(plain(g.S.talkV2),before);assert.deepEqual(plain(g.phoneInfo().chats.jisu),logs);
let bad=JSON.parse(g.slotBackup(0));bad.talkV2.seen.jisu=['bad key'];assert(!g.inspectBackup(JSON.stringify(bad)).ok);
bad=JSON.parse(g.slotBackup(0));bad.phoneV1.chats.jisu.push(logs[0]);assert(!g.inspectBackup(JSON.stringify(bad)).ok);
console.log('120 history cap, dated messages, persisted topic memory and malformed data rejection PASS');
// Drive production chat handler with a mounted DOM fixture (no browser screenshot).
const b=make(source,new Map(),false),gg=b.g;newgame(gg);professional(gg);
const stubUI=ui.replace('function sheet(o) { mq.push(o); if (!open) { lastFocus = document.activeElement; nextSheet(); } }','function sheet(o) { globalThis.testSheet=o; }').replace('return { render, processPending, sheet, toast, view };','return { render, processPending, sheet, toast, view, chat };');
vm.runInContext(stubUI+'\n globalThis.UI=UI;globalThis.heroines=HEROINES',b.env);
const h=b.env.heroines.find(h=>h.id==='jisu');gg.S.rel.jisu.aff=85;gg.S.partner='jisu';
let t;for(let j=0;j<20&&!t;j++){const ts=gg.talkTopics('jisu',3);t=ts.find(x=>x.scene==='boundaries');if(!t)ts.forEach(t=>gg.talkMark('jisu',t));}
assert(t);let final=false,finished=0,closed=0;
b.env.UI.chat(h,[t,...gg.talkTopics('jisu',2)],'연락',(gain,fx)=>{finished++;gg.talkFinish('jisu',gain,'call',fx);return '대화 완료';},()=>{final=true},['안녕']);
const sheet=b.env.testSheet;assert.equal(sheet.className,'conversation-sheet');assert(sheet.body.includes('dialogue-log'));
const msg={innerHTML:'',scrollTop:0,scrollHeight:500},replies={innerHTML:''},progress={textContent:''};
const body={querySelector:s=>({'.dialogue-log':msg,'.dialogue-replies':replies,'.dialogue-progress':progress}[s])};
sheet.onRender(body,()=>closed++);
assert.equal(progress.textContent,'1 / 3');assert.equal((replies.innerHTML.match(/data-answer=/g)||[]).length,4);
const click=i=>body.onclick({target:{closest:s=>s==='[data-answer]'?{dataset:{answer:String(i)}}:null}});
click(1);assert.equal(progress.textContent,'2 / 3');assert(msg.innerHTML.includes(gg.talkFollow(t,1).q));assert(msg.innerHTML.includes(t.a[1][0]));assert.equal(msg.scrollTop,msg.scrollHeight);assert.equal(b.env.testSheet,sheet);
click(0);click(0);assert.equal(progress.textContent,'완료');assert.equal(finished,1);assert.equal(gg.phoneInfo().chats.jisu.length,10);click(0);assert.equal(finished,1);
body.onclick({target:{closest:s=>s==='[data-dialogue-done]'?{}:null}});assert(final&&closed===1);ok(gg);
console.log('mounted chat UI: four buttons, branch, retained messages, auto-scroll, single completion, history PASS');
const oldEngine=process.env.LEGACY_ENGINE;
if(oldEngine){
  const z=make(fs.readFileSync(oldEngine,'utf8'));newgame(z.g);professional(z.g);
  let total=0,repeats=0,min=Infinity;
  for(const id of ids)for(const stage of [1,3,4,5,6]){
    const S=z.g.S;S.rel[id]={aff:stage===1?15:stage===3?60:85,met:S.year};S.partner=stage>=4?id:null;S.spouse=stage===6?id:null;S.engaged=stage===5;S.flags.talkSeen={};const set=new Set();
    for(let w=0;w<12;w++){for(const t of z.g.talkTopics(id,3)){if(set.has(t.q))repeats++;set.add(t.q);total++;}}
    min=Math.min(min,set.size);
  }
  console.log('Previous engine sample:',total,'topics;',repeats,'repeats; min',min,'distinct');
}
