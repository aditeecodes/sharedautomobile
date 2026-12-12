globalThis.CP=globalThis.CP||{};
/* The only file that touches storage. Swap these functions for network calls when the backend exists. */
CP.api=(()=>{
 const KEY="campuspool";
 let memory=null;
 const read=()=>{try{const raw=localStorage.getItem(KEY);return raw?JSON.parse(raw):null}catch(error){return null}};
 const valid=state=>state&&state.v===4&&Array.isArray(state.groups)&&state.students&&state.distances;
 function saveState(state){
  memory=state;
  try{localStorage.setItem(KEY,JSON.stringify(state))}catch(error){/* storage blocked: keep going in memory */}
  return state;
 }
 async function getState(seed,today){
  let state=read()||memory;
  if(!valid(state)||state.seedDate!==today)state=seed();
  return saveState(state);
 }
 const run=(state,fn)=>saveState(fn(state));
 async function createGroup(state,group){const next=JSON.parse(JSON.stringify(state));next.groups.push(group);return saveState(next);}
 async function joinGroup(state,id,student){return run(state,s=>CP.groups.addMember(s,id,student));}
 async function leaveGroup(state,id,name){return run(state,s=>CP.groups.leaveMember(s,id,name));}
 async function requestOffers(state,id,keys,drivers,fare){
  const next=JSON.parse(JSON.stringify(state)),group=next.groups.find(item=>item.id===id);
  if(!group||!["READY","REOPENED"].includes(group.status)||group.members.length<group.min)return state;
  group.status="DRIVER_REQUESTED";group.offers=CP.groups.offerList(state,id,keys,drivers,fare);group.notice="";group.declined=false;
  return saveState(next);
 }
 async function submitOffer(state,id,driver,total,drivers,fare){
  const next=JSON.parse(JSON.stringify(state)),group=next.groups.find(item=>item.id===id);
  if(!group||group.status!=="DRIVER_REQUESTED")return state;
  const offer=CP.groups.offerList(state,id,[driver],drivers,fare)[0];
  if(!offer)return state;
  if(total)offer.total=total;
  group.offers=group.offers.filter(item=>item.d!==driver).concat(offer);
  if(group.chosen===driver)group.confirms=[];
  return saveState(next);
 }
 async function confirm(state,id,name){return run(state,s=>CP.groups.confirmMember(s,id,name));}
 async function cancelGroup(state,id){return run(state,s=>CP.groups.cancelGroup(s,id));}
 async function mergeGroups(state,id,sourceId){return run(state,s=>CP.groups.mergeWith(s,id,sourceId));}
 async function cancelMerge(state,id){return run(state,s=>CP.groups.cancelMerge(s,id));}
 async function reopen(state,id){return run(state,s=>CP.groups.reopen(s,id));}
 async function choose(state,id,driver){return run(state,s=>CP.groups.choose(s,id,driver));}
 async function complete(state,id){return run(state,s=>CP.groups.complete(s,id));}
 async function declineOffer(state,id,driver){return run(state,s=>CP.groups.declineOffer(s,id,driver));}
 async function delay(state,id,minutes,why){return run(state,s=>CP.groups.delay(s,id,minutes,why));}
 return {getState,saveState,createGroup,joinGroup,leaveGroup,requestOffers,submitOffer,confirm,cancelGroup,mergeGroups,cancelMerge,reopen,choose,complete,declineOffer,delay};
})();
