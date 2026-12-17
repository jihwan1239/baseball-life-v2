const fs=require('fs'),vm=require('vm');const storage={};const context=vm.createContext({console,localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v,removeItem:k=>delete storage[k]}});for(const file of ['data','engine'])vm.runInContext(fs.readFileSync('js/'+file+'.js','utf8'),context);vm.runInContext(`
function test(pos){
 const s=Game.newGame({name:'테스트',num:17,pos,throws:'R',bats:'R',fpos:'SS',look:{skin:'#fff'},school:0,talent:Game.rollTalent(pos)});
 let count=0, keys=0, games=0;
 for(let i=0;i<35;i++){
  s.pending=[];const k=Game.planWeek('rest');if(k){k.g.strategy=pos==='P'?'control':'contact';keys++;}
  const r=Game.finishWeek();for(const g of r.games){if(!Number.isFinite(g.ours)||!Number.isFinite(g.theirs))throw Error('score');games++;}
  if(r.week){if(r.week.H>r.week.AB||r.week.HR>r.week.H)throw Error('stats');}
  count++;
 }
 Game.save(); if(!Game.load().lifeV2)throw Error('save');console.log(pos,count,keys,games,s.lifeV2.album.length);
}
for(const pos of ['B','P','TW'])test(pos);
`,context);
