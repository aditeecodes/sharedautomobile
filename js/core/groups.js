globalThis.CP=globalThis.CP||{};
/* Pure group rules. Every function takes a state and returns a new state (the input is never mutated). */
CP.groups=(()=>{
 const copy=state=>JSON.parse(JSON.stringify(state));
 const get=(state,id)=>state.groups.find(group=>group.id===id);
 const stability=group=>group.members.length<group.min?"below minimum":group.members.length===group.min?"at minimum":"stable";
 function changed(state,id,why){
  const next=copy(state),group=get(next,id),wasActive=group.status!=="FORMING";
  group.confirms=[];group.chosen=null;group.offers=[];
  if(group.members.length<group.min)group.status=wasActive?"AT_RISK":"FORMING";
  else group.status="READY";
  group.notice=why;
  return next;
 }
 function addMember(state,id,student){
  const group=get(state,id);
  if(!group||!student||group.members.includes(student.name)||group.members.length>=group.max||!CP.elig(group,student).ok)return state;
  if(["COMPLETED","CANCELLED","MERGING"].includes(group.status))return state;
  const next=changed(state,id,student.name+" joined, so the per-person fare changed. "+(group.members.length+1>=group.min?"Request fresh offers and confirm again.":""));
  const joined=get(next,id);
  joined.members.push(student.name);
  if(joined.members.length>=joined.min)joined.status="READY";
  if(joined.members.length<joined.min&&group.status==="AT_RISK"){
   joined.status="AT_RISK";
   joined.notice=student.name+" joined. Still short of the minimum.";
  }
  return next;
 }
 function offerList(state,id,keys,drivers,fare){
  const group=get(state,id),count=group.members.length;
  return keys.filter(key=>drivers[key]&&count<=drivers[key].cap).map(key=>({
   d:key,total:key==="union"?Math.round(fare("Auto",group.from,group.to)*.92):fare(drivers[key].v,group.from,group.to)
  }));
 }
 function finish(state,id){
  const group=get(state,id);
  if(!group||!group.members.every(member=>group.confirms.includes(member)))return state;
  const next=copy(state),finished=get(next,id);
  if(finished.status==="MERGING"){
   next.groups=next.groups.filter(item=>item.id!==finished.mergeSourceId);
   finished.status=finished.members.length<finished.min?"AT_RISK":"READY";
   finished.mergeSourceId=null;finished.preMerge=null;
   finished.confirms=[];
  }else if(finished.chosen&&finished.status==="DRIVER_REQUESTED"){
   finished.status="CONFIRMED";
   finished.notice="";
  }
  return next;
 }
 function findMerge(state,id){
  const group=get(state,id);
  if(!group)return null;
  const distance=(from,to)=>from===to?0:state.distances[from+"-"+to]||state.distances[to+"-"+from]||Infinity;
  return state.groups.find(other=>other.id!==group.id&&other.status==="FORMING"&&other.from===group.from&&
   distance(other.to,group.to)<=3&&Math.abs(other.time-group.time)<=45&&other.date===group.date&&
   new Set([...group.members,...other.members]).size<=group.max&&other.members.some(member=>!group.members.includes(member))&&
   (!group.women||other.members.every(member=>CP.elig(group,state.students[member]).ok))&&
   (!other.women||group.members.every(member=>CP.elig(other,state.students[member]).ok)))||null;
 }
 function mergeWith(state,id,sourceId){
  const group=get(state,id),other=sourceId?get(state,sourceId):findMerge(state,id);
  if(!group||!other||!findMerge(state,id)||findMerge(state,id).id!==other.id)return state;
  const next=copy(state),target=get(next,id),source=get(next,other.id);
  target.preMerge={members:[...target.members],status:target.status,confirms:[...target.confirms],chosen:target.chosen,offers:target.offers};
  source.preMerge={status:source.status};
  target.members=[...new Set([...target.members,...source.members])];
  target.status="MERGING";
  target.confirms=[];
  target.chosen=null;
  target.offers=[];
  target.mergeSourceId=source.id;
  target.notice="The groups are merged once everyone confirms.";
  source.status="MERGING";
  return next;
 }
 /* Decline or abandon a pending merge: both groups return to how they were. */
 function cancelMerge(state,id){
  const group=get(state,id);
  if(!group||group.status!=="MERGING"||!group.preMerge)return state;
  const next=copy(state),target=get(next,id),source=get(next,target.mergeSourceId);
  const before=target.preMerge;
  target.members=before.members;target.status=before.status;target.confirms=before.confirms;
  target.chosen=before.chosen;target.offers=before.offers;
  target.mergeSourceId=null;target.preMerge=null;
  target.notice="The merge was declined. Your group is unchanged.";
  if(source){source.status=(source.preMerge&&source.preMerge.status)||"FORMING";source.preMerge=null}
  return next;
 }
 function leaveMember(state,id,name){
  let group=get(state,id);
  if(!group)return state;
  let working=state;
  if(group.status==="MERGING"){
   const sourceId=group.mergeSourceId;
   working=cancelMerge(state,id);
   group=get(working,id);
   if(!group.members.includes(name)&&sourceId&&get(working,sourceId)&&get(working,sourceId).members.includes(name))return leaveMember(working,sourceId,name);
  }
  if(!group.members.includes(name)||["COMPLETED","CANCELLED"].includes(group.status))return working;
  const next=copy(working),target=get(next,id);
  target.members=target.members.filter(member=>member!==name);
  target.cancelledMembers=Array.from(new Set([...(target.cancelledMembers||[]),name]));
  if(!target.members.length){
   target.status="CANCELLED";target.confirms=[];target.chosen=null;target.offers=[];
   return next;
  }
  return changed(next,id,name+" left. Fare per person changed; remaining riders confirm again.");
 }
 function confirmMember(state,id,name){
  const group=get(state,id);
  if(!group||!group.members.includes(name)||group.confirms.includes(name))return state;
  if(!["DRIVER_REQUESTED","MERGING"].includes(group.status))return state;
  const next=copy(state);
  get(next,id).confirms.push(name);
  return finish(next,id);
 }
 function cancelGroup(state,id){
  let group=get(state,id);
  if(!group||["COMPLETED","CANCELLED"].includes(group.status))return state;
  const working=group.status==="MERGING"?cancelMerge(state,id):state;
  const next=copy(working);
  get(next,id).status="CANCELLED";
  get(next,id).notice="This group was cancelled.";
  return next;
 }
 function reopen(state,id){
  const group=get(state,id);
  if(!group||group.status!=="AT_RISK")return state;
  const next=copy(state),target=get(next,id);
  target.status="REOPENED";target.confirms=[];
  target.notice="The seat is open again. Add a rider below or wait for one to join.";
  return next;
 }
 function choose(state,id,driver){
  const group=get(state,id);
  if(!group||group.status!=="DRIVER_REQUESTED"||!group.offers.some(offer=>offer.d===driver))return state;
  const next=copy(state),target=get(next,id);
  target.chosen=driver;target.confirms=[];target.notice="";
  return next;
 }
 function complete(state,id){
  const group=get(state,id);
  if(!group||group.status!=="CONFIRMED")return state;
  const next=copy(state);get(next,id).status="COMPLETED";return next;
 }
 function declineOffer(state,id,driver){
  const group=get(state,id);
  if(!group)return state;
  const next=copy(state),target=get(next,id);
  target.declined=true;
  target.offers=target.offers.filter(offer=>offer.d!==driver);
  if(target.chosen===driver){target.chosen=null;target.confirms=[]}
  return next;
 }
 function delay(state,id,minutes,why){
  const group=get(state,id);
  if(!group||["COMPLETED","CANCELLED","MERGING"].includes(group.status))return state;
  const next=copy(state);get(next,id).time+=minutes;
  return changed(next,id,why);
 }
 return {changed,addMember,offerList,finish,findMerge,mergeWith,cancelMerge,leaveMember,confirmMember,cancelGroup,reopen,choose,complete,declineOffer,delay,stability};
})();
