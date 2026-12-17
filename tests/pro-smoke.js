const fs=require('fs'),vm=require('vm');const storage={};const ctx=vm.createContext({console,localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v,removeItem:k=>delete storage[k]}});for(const f of ['data','engine'])vm.runInContext(fs.readFileSync('js/'+f+'.js','utf8'),ctx);vm.runInContext(`
function check(ok,msg){if(!ok)throw Error(msg)}
for(const phase of ['KBO','MLB'])for(const pos of ['B','P','TW']){
 const s=Game.newGame({name:'테스트',num:17,pos,throws:'R',bats:'R',fpos:'SS',look:{skin:'#fff'},school:0,talent:Game.rollTalent(pos)});
 Object.assign(s,{phase,team:phase==='KBO'?'LG':'NYY',level:phase==='KBO'?'KBO1':'MLB',age:27,week:phase==='KBO'?11:12,contract:{kind:phase==='KBO'?'annual':'milb',lg:phase,salary:33000000},teamStr:65,service:7,mlbService:5});
 for(const k of Object.keys(s.bat))s.bat[k]=75;for(const k of ['ctl','stf','sta'])s.pit[k]=75;s.pit.vel=150;Game.standings();
 let games=0,keys=0; for(let i=0;i<26;i++){
  s.pending=[];let k=Game.planWeek('rest');if(!k)k=Game.preSimFinal();if(k){k.g.strategy=pos==='P'?'control':'contact';keys++;}
  const r=Game.finishWeek();for(const g of r.games){check(Number.isFinite(g.ours)&&Number.isFinite(g.theirs),'score');games++;}if(r.week){check(r.week.H<=r.week.AB&&r.week.HR<=r.week.H,'stats');check(r.week.RBI<=r.games.reduce((x,g)=>x+g.ours,0),'RBI <= team runs');}check(!(r.news||[]).some(n=>/협상 난항/.test(n.h)),'fake news');
 }
 check(Game.npcLeaders().length===5,'npc');Game.save();check(Game.load().lifeV2.leagues[phase].players.length>0,'saved league');console.log(phase,pos,games,keys,Game.npcLeaders().length);
}
let s=Game.S;Game.resolve({type:'fa',data:{offers:[]}},'stay');check(s.flags.faUnsigned&&!s.contract,'unsigned');s.pending=[];let n=Game.planWeek('rest');let r=Game.finishWeek();check(!r.games.length,'unsigned games');s.pending=[];Game.planWeek('rest');Game.finishWeek();check(s.pending.some(x=>x.type==='fa'),'unsigned retry');let ev=s.pending.find(x=>x.type==='fa');Game.resolve(ev,0);check(!s.flags.faUnsigned&&s.contract,'signed');check(s.news[0].h.includes('계약 체결'),'signed news');console.log('FA wait/sign passed');
`,ctx);
