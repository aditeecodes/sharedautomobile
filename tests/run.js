require("../js/core/esc.js");
require("../js/core/eligibility.js");
require("../js/core/fare.js");
require("../js/core/matching.js");
require("../js/core/groups.js");
const assert=require("assert");
const profiles={
 Priya:{name:"Priya",profile:{gender:"F"}},Ananya:{name:"Ananya",profile:{gender:"F"}},
 Dev:{name:"Dev",profile:{gender:"M"}},Rohan:{name:"Rohan",profile:{gender:"M"}}
};
const makeGroup=(id,members,options={})=>({
 id,from:"station",to:"kiit",date:"2026-12-12",time:600,members,min:2,max:3,
 women:false,status:"FORMING",confirms:[],offers:[],chosen:null,...options
});
const makeState=groups=>({groups,students:profiles,distances:{}});
const distance=(x,y)=>({"s-k":9,"k-m":1,"s-m":10}[x+"-"+y]||{"s-k":9,"k-m":1,"s-m":10}[y+"-"+x]);

assert.deepEqual(CP.fare.split(320,3),[107,107,106]);
assert.equal(CP.fare.split(320,3).reduce((sum,share)=>sum+share,0),320);
assert.equal(CP.elig({women:true},profiles.Dev).ok,false);
assert.equal(CP.elig({women:true},profiles.Priya).ok,true);
assert.equal(CP.elig({women:false},profiles.Dev).ok,true);
assert.equal(CP.detour(distance,"s","k","k"),0);
assert.equal(CP.detour(distance,"s","m","k"),6);
assert.equal(CP.esc("<script>alert(1)</script>"),"&lt;script&gt;alert(1)&lt;/script&gt;");

let state=makeState([makeGroup(1,["Priya"],{min:2,status:"DRIVER_REQUESTED",chosen:"ramesh",confirms:["Priya"]})]);
state=CP.groups.addMember(state,1,profiles.Dev);
assert.deepEqual(state.groups[0].confirms,[]);
assert.equal(state.groups[0].status,"READY");

state=makeState([makeGroup(1,["Priya","Dev"],{min:2,status:"READY",confirms:["Priya"]})]);
state=CP.groups.leaveMember(state,1,"Dev");
assert.equal(state.groups[0].status,"AT_RISK");

const womenGroup=makeGroup(1,["Priya"],{women:true});
const mixedGroup=makeGroup(2,["Dev"]);
assert.equal(CP.groups.findMerge(makeState([womenGroup,mixedGroup]),1),null);
const fullGroup=makeGroup(2,["Ananya","Rohan"],{max:2});
assert.equal(CP.groups.findMerge(makeState([makeGroup(3,["Dev","Rohan"],{max:2}),makeGroup(4,["Ananya"])]),3),null);
assert.equal(CP.groups.findMerge(makeState([womenGroup,fullGroup]),1),null);
const compatible=makeGroup(2,["Ananya"]);
assert.equal(CP.groups.findMerge(makeState([womenGroup,compatible]),1).id,2);

state=makeState([makeGroup(1,["Priya","Dev"],{status:"DRIVER_REQUESTED",chosen:"ramesh"})]);
state=CP.groups.confirmMember(state,1,"Priya");
state=CP.groups.confirmMember(state,1,"Dev");
assert.equal(state.groups[0].status,"CONFIRMED");


/* merge: decline restores both groups; leaving during MERGING never strands the source */
{
 const base=()=>({groups:[makeGroup(1,["Priya"],{min:3,max:3,status:"AT_RISK"}),makeGroup(2,["Dev","Rohan"],{min:3,max:3})],students:profiles,distances:{}});
 let m=CP.groups.mergeWith(base(),1);
 assert.equal(m.groups[0].status,"MERGING");assert.equal(m.groups[1].status,"MERGING");
 const declined=CP.groups.cancelMerge(m,1);
 assert.deepEqual(declined.groups[0].members,["Priya"]);assert.equal(declined.groups[0].status,"AT_RISK");
 assert.equal(declined.groups[1].status,"FORMING");assert.deepEqual(declined.groups[1].members,["Dev","Rohan"]);
 const left=CP.groups.leaveMember(m,1,"Priya");
 assert.equal(left.groups.find(x=>x.id===2).status,"FORMING");
 assert.equal(left.groups.find(x=>x.id===1).status,"CANCELLED");
 const sourceLeaves=CP.groups.leaveMember(m,1,"Dev");
 assert.equal(sourceLeaves.groups.find(x=>x.id===1).status,"AT_RISK");
 assert.deepEqual(sourceLeaves.groups.find(x=>x.id===2).members,["Rohan"]);
 const cancelled=CP.groups.cancelGroup(m,1);
 assert.equal(cancelled.groups.find(x=>x.id===2).status,"FORMING");
 const all=["Priya","Dev","Rohan"];let f=m;all.forEach(n=>{f=CP.groups.confirmMember(f,1,n)});
 assert.equal(f.groups.length,1);assert.equal(f.groups[0].status,"READY");
}
/* guards */
{
 const forming=makeState([makeGroup(1,["Priya"],{min:2})]);
 assert.equal(CP.groups.reopen(forming,1),forming);
 const done=makeState([makeGroup(1,["Priya","Dev"],{status:"COMPLETED"})]);
 assert.equal(CP.groups.cancelGroup(done,1),done);
 assert.equal(CP.groups.complete(forming,1),forming);
 const risk=CP.groups.reopen(makeState([makeGroup(1,["Priya"],{min:2,status:"AT_RISK"})]),1);
 assert.equal(risk.groups[0].status,"REOPENED");
 const req=makeState([makeGroup(1,["Priya","Dev"],{status:"DRIVER_REQUESTED",offers:[{d:"ramesh",total:240}]})]);
 assert.equal(CP.groups.choose(req,1,"nobody"),req);
 assert.equal(CP.groups.choose(req,1,"ramesh").groups[0].chosen,"ramesh");
 const d=CP.groups.declineOffer(CP.groups.choose(req,1,"ramesh"),1,"ramesh");
 assert.equal(d.groups[0].chosen,null);assert.equal(d.groups[0].offers.length,0);
 const late=CP.groups.delay(makeState([makeGroup(1,["Priya","Dev"],{status:"READY",time:600})]),1,20,"late");
 assert.equal(late.groups[0].time,620);
 const joinedFull=CP.groups.addMember(makeState([makeGroup(1,["Priya","Dev"],{max:2})]),1,profiles.Rohan);
 assert.equal(joinedFull.groups[0].members.length,2);
}
/* storage failure falls back to memory */
{
 require("../js/api.js");
 global.localStorage={getItem(){throw new Error("blocked")},setItem(){throw new Error("blocked")}};
 const seedFn=()=>({v:4,seedDate:"2026-12-12",groups:[],students:{},distances:{}});
 CP.api.getState(seedFn,"2026-12-12").then(state=>{
  assert.equal(state.v,4);
  global.localStorage={getItem(){return "{not json"},setItem(){}};
  return CP.api.getState(seedFn,"2026-12-13");
 }).then(state=>{assert.equal(state.seedDate,"2026-12-12");console.log("storage fallback tests passed")});
}
console.log("all core tests passed");
