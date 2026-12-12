require("../js/core/eligibility.js");require("../js/core/fare.js");require("../js/core/matching.js");
const a=require("assert"),km=(x,y)=>({"s-k":9,"k-m":1,"s-m":10}[x+"-"+y]||{"s-k":9,"k-m":1,"s-m":10}[y+"-"+x]);
a.equal(CP.fare.split(320,3).reduce((x,y)=>x+y),320);a.deepEqual(CP.fare.split(320,3),[107,107,106]);
a.equal(CP.elig({women:true},"Dev").ok,false);a.equal(CP.elig({women:true},"Priya").ok,true);a.equal(CP.elig({women:false},"Dev").ok,true);
a.equal(CP.detour(km,"s","k","k"),0);a.equal(CP.detour(km,"s","m","k"),6);
console.log("all core tests passed");
