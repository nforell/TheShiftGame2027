const fs=require('fs'),vm=require('vm'),assert=require('assert');
const root=require('path').join(__dirname,'../src');
const window={Shift:{}};
const ctx=vm.createContext({window,console,localStorage:{getItem(){return null},setItem(){}},navigator:{},location:{href:''}});
for(const f of ['engine.js','story.js',...fs.readdirSync(root).filter(f=>/^case-.*\.js$/.test(f))])vm.runInContext(fs.readFileSync(root+'/'+f,'utf8'),ctx,{filename:f});
const E=window.Shift.engine;
for(const id of Object.keys(E.cases)){
 const s=E.newGame(id),c=E.getCase(id);
 for(let i=0;i<c.length;i++)E.advance(s,1);
 E.finish(s);const d=E.debrief(s);
 assert(Number.isFinite(d.overall),id+' score');
 assert.equal(d.outcomes.length,c.patients.length);
 console.log(id+' unattended full-shift simulation passed');
}
const s=E.newGame('icu-3w-1'),c=E.getCase(s.caseId),p=c.patients.find(p=>p.id==='713');
const med=p.meds.find(m=>m.id==='713-meto');
for(const [HR,SBP,expect] of [[59,120,1],[80,99,1],[60,100,0]]){
 let scored;
 med.hold(s,s.p['713'],{vitals:()=>({HR,SBP}),judge:(id,domain,n)=>scored=n});
 assert.equal(scored,expect);
 scored=0;
 s.p['713'].tamp=0;
 med.give(s,s.p['713'],{vitals:()=>({HR,SBP}),judge:(id,domain,n)=>scored=n});
 assert.equal(scored,expect ? -3 : 0);
}
console.log('Metoprolol hold boundaries passed');
const ms=E.newGame('medsurg-4w-1'),mc=E.getCase(ms.caseId),bell=mc.patients.find(p=>p.id==='412'),bp=ms.p['412'];
const temp=bell.vitals(ms,bp).T;
bp.atel=true;
assert.equal(bell.vitals(ms,bp).T,temp,'Atelectasis must not directly create fever');
assert(bell.vitals(ms,bp).SpO2<94,'Respiratory deterioration remains visible');
let refusalScore;
mc.dialogs.bell_opioid.choices[2].fx(ms,{judge:(id,domain,n)=>refusalScore=n});
assert(refusalScore>0,'Respecting refusal with alternatives must be supported');
assert(!bell.outcome(ms,bp).text.includes('Preventable'));
console.log('Postoperative temperature and shared pain decision regressions passed');
