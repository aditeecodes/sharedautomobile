const NOW=Math.min(1380,Math.ceil((new Date().getHours()*60+new Date().getMinutes()+20)/5)*5);
const P={station:"Bhubaneswar Railway Station",airport:"Biju Patnaik Airport",kiit:"KIIT Campus",kims:"KIMS",patia:"Patia",jaydev:"Jaydev Vihar"};
const XY={station:[210,150],airport:[70,165],kiit:[245,35],kims:[305,50],patia:[190,20],jaydev:[125,85]};
const KM={"kiit-station":9,"kims-station":10,"airport-station":4,"patia-station":10,"jaydev-station":5,"airport-kiit":13,"airport-kims":12,"airport-patia":13,"airport-jaydev":7,"kiit-kims":1,"kiit-patia":2,"jaydev-kiit":7,"kims-patia":3,"jaydev-kims":7,"jaydev-patia":5};
const km=(a,b)=>a===b?0:KM[a+"-"+b]||KM[b+"-"+a];
const mins=(a,b)=>a===b?0:km(a,b)*3+1;
const ME="Priya",WOMEN=CP.WOMEN;
const POOL=[["Aarav","station","kiit",NOW],["Sneha","station","kims",NOW+7],["Dev","station","kiit",NOW-2],["Ananya","station","patia",NOW+3],["Meera","station","kiit",NOW+10],["Kabir","station","kiit",NOW+20],["Rohan","station","kims",NOW-8]];
const DRIVERS={sunita:{n:"Sunita",v:"Cab",r:4.9,eta:9,f:true,cap:4},union:{n:"Bhubaneswar Auto Union",v:"Auto",r:4.5,eta:12,cap:3},ramesh:{n:"Ramesh",v:"Auto",r:4.7,eta:6,cap:3}};
const day=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const niceDay=s=>s===day(0)?"Today":s===day(1)?"Tomorrow":new Date(s+"T00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short"});
const clock=m=>{m%=1440;return ((Math.floor(m/60)+11)%12+1)+":"+String(m%60).padStart(2,"0")+(m<720?" AM":" PM")};
const toMin=s=>{const[h,m]=(s||"18:45").split(":");return +h*60+ +m};
const hhmm=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
const fare=(v,a,b)=>v==="Auto"?60+20*km(a,b):100+25*km(a,b);
const G=(id,from,to,d,time,members,o={})=>({id,from,to,date:day(d),time,members,vehicle:"Auto",min:3,max:3,women:false,nearby:true,status:"FORMING",offers:[],chosen:null,confirms:[],notice:"",...o});
function seed(){return{v:3,dtab:"req",view:"home",driver:false,tab:"Upcoming",active:null,sim:false,next:10,
 q:{from:"station",to:"kiit",time:hhmm(NOW),wait:15,veh:"All",wo:false},
 f:{from:"station",to:"kiit",date:day(0),time:hhmm(NOW),vehicle:"Auto",min:3,max:3,women:false,nearby:true,arr:"Train",arrNo:"",ready:10,detour:10},
 groups:[G(1,"station","kiit",0,NOW,["Aarav","Dev"]),
  G(2,"station","kims",0,NOW+7,["Sneha","Meera"],{women:true}),
  G(3,"station","kiit",0,NOW+20,["Kabir"]),
  G(4,"kiit","airport",1,450,["Priya","Ananya","Dev"],{status:"CONFIRMED",chosen:"ramesh",offers:[{d:"ramesh",total:320}],confirms:["Priya","Ananya","Dev"]}),
  G(5,"station","kiit",-3,1080,["Priya","Rohan","Meera"],{status:"COMPLETED",chosen:"union",offers:[{d:"union",total:216}]})]}}
let S;try{S=JSON.parse(localStorage.getItem("campuspool"))}catch(e){}
if(!S||S.v!==3)S=seed();
const save=()=>{try{localStorage.setItem("campuspool",JSON.stringify(S))}catch(e){}};
const grp=id=>S.groups.find(g=>g.id===id);
let tt;function toast(m){const t=document.getElementById("toast");t.innerHTML="<span>"+m+"</span>";clearTimeout(tt);tt=setTimeout(()=>t.innerHTML="",2800)}

/* ---------- state rules ---------- */
function offerList(g,keys){const n=g.members.length;return keys.filter(k=>n<=DRIVERS[k].cap).map(k=>({d:k,total:k==="union"?Math.round(fare("Auto",g.from,g.to)*.92):fare(DRIVERS[k].v,g.from,g.to)}))}
function changed(g,why){ /* any change clears confirmations */
 const had=g.status!=="FORMING";g.confirms=[];g.chosen=null;g.offers=[];
 if(g.members.length<g.min){g.status=had||g.status==="AT_RISK"?"AT_RISK":"FORMING"}
 else g.status="READY";
 g.notice=why}
function addMember(g,name){
 if(g.members.includes(name))return;
 const e=CP.elig(g,name);if(!e.ok)return toast(e.why);
 if(g.members.length>=g.max)return toast("This group is full");
 g.members.push(name);
 if(g.status==="AT_RISK"&&g.members.length<g.min){g.notice=name+" joined. Still short of the minimum.";return}
 changed(g,name+" joined, so the per-person fare changed. "+(g.members.length>=g.min?"Request fresh offers and confirm again.":""));
}
function request(g){g.status="DRIVER_REQUESTED";g.offers=offerList(g,["sunita","union"]);g.notice="";}
function putOffer(g,k,total){const o=offerList(g,[k])[0];if(!o)return false;if(total)o.total=total;g.offers=g.offers.filter(x=>x.d!==k).concat(o);if(g.chosen===k){g.confirms=[]}return true}
function finish(g){if(g.members.every(m=>g.confirms.includes(m))){g.status="CONFIRMED";g.notice="";toast("Booking confirmed")}}
function mergeWith(g){return S.groups.find(o=>o.id!==g.id&&o.status==="FORMING"&&o.from===g.from&&km(o.to,g.to)<=3&&o.date===g.date&&Math.abs(o.time-g.time)<=45
 &&new Set([...g.members,...o.members]).size<=g.max&&o.members.some(m=>!g.members.includes(m))
 &&(!g.women||o.members.every(m=>WOMEN.includes(m)))&&(!o.women||g.members.every(m=>WOMEN.includes(m))))}

/* ---------- views ---------- */
const chip=(t,c="")=>`<span class="chip ${c}">${t}</span>`;
const statusChip=s=>`<span class="chip status ${s==="CONFIRMED"?"g":s==="AT_RISK"?"r":s==="FORMING"?"o":""}">${s.replace("_"," ")}</span>`;
const totalOf=g=>(g.offers.find(o=>o.d===g.chosen)||{}).total||fare(g.vehicle,g.from,g.to);
const short=k=>k==="station"?"Railway Station":k==="airport"?"Airport":k==="kiit"?"KIIT":P[k];
const opts=v=>Object.entries(P).map(([k,n])=>`<option value="${k}" ${k===v?"selected":""}>${n}</option>`).join("");
const sel=(id,label,v)=>`<label>${label}<select id="${id}">${opts(v)}</select></label>`;
const map=(a,b)=>`<svg class="map" viewBox="0 0 370 190" role="img" aria-label="Route sketch from ${P[a]} to ${P[b]}"><path d="M0 120 Q120 90 200 125 T370 100" stroke="#fff" stroke-width="12" fill="none"/>${Object.entries(XY).map(([k,[x,y]])=>`<circle cx="${x}" cy="${y}" r="${k===a||k===b?7:4}" fill="${k===a?"#4a2a73":k===b?"#ff8a34":"#b9aed0"}"/>`).join("")}<path d="M${XY[a]} L${XY[b]}" stroke="#4a2a73" stroke-width="3" stroke-dasharray="7 6" fill="none"/>${[a,b].map(k=>`<text x="${XY[k][0]}" y="${XY[k][1]+(XY[k][1]<40?22:-12)}" text-anchor="middle" font-size="12" font-weight="700" fill="#24163d">${short(k)}</text>`).join("")}</svg>`;
const line=g=>`<div class="line"><div>${P[g.from]}<small>Pickup</small></div><div>${P[g.to]}<small>Drop · ${km(g.from,g.to)} km · about ${mins(g.from,g.to)} min</small></div></div>`;
const avs=g=>`<div class="avs">${g.members.map(m=>`<span class="av ${m===ME?"me":""}" title="${m}">${m[0]}</span>`).join("")}${Array.from({length:Math.max(0,g.max-g.members.length)},()=>`<span class="av no">+</span>`).join("")}</div>`;
const badges=g=>`<div class="wraprow">${g.women?chip("Women-only","d"):""}${g.chosen&&DRIVERS[g.chosen].f?chip("Female driver"):""}${chip("Verified students","g")}</div>`;
const driverRow=g=>{const d=g.chosen&&DRIVERS[g.chosen];return d?`<div class="person"><div class="av">${d.n[0]}</div><div><b>${d.n}</b><div class="mute">${d.v} · verified driver</div></div><b>★ ${d.r}</b></div>`:`<div class="mute">Drivers send offers once ${g.min} students have joined.</div>`};
function card(g,why){const n=g.members.length,mine=g.members.includes(ME),total=totalOf(g),can=!mine&&n<g.max&&["FORMING","READY"].includes(g.status);
 return `<article class="card">
 <div class="row">${chip(g.vehicle+" · "+km(g.from,g.to)+" km")}<span><b>${clock(g.time)}</b> <span class="mute">${niceDay(g.date)}</span></span></div>
 ${line(g)}
 <div class="pool row">${avs(g)}<div class="mute"><b>${n} joined</b> · min ${g.min}</div></div>
 ${why?`<div class="why"><b>Why this matches:</b> ${why}</div>`:""}
 <div class="wraprow">${statusChip(g.status)}${g.women?chip("Women-only","d"):""}${chip("Verified","g")}</div>
 <div class="row foot"><div><div class="mute">${can?"Your share if you join":"Per person, est."}</div><div class="price">₹${Math.ceil(total/(can?n+1:n))}</div>${n<g.max?`<div class="mute">₹${Math.ceil(total/g.max)} if the pool fills</div>`:""}</div>
 <div class="wraprow"><button class="btn sm alt" data-a="open" data-id="${g.id}">Details</button>${can?`<button class="btn sm" data-a="joinc" data-id="${g.id}">Join ride</button>`:""}</div></div></article>`}
const searchForm=btn=>`<div class="card"><div class="route">${sel("q-from","Pickup",S.q.from)}${sel("q-to","Destination",S.q.to)}<button class="swap" data-a="swap" data-k="q" aria-label="Swap pickup and destination">⇅</button></div>
 <div class="two"><label>Arriving around<input type="time" id="q-time" value="${S.q.time}"></label><label>Max wait<select id="q-wait">${[10,15,20,30].map(w=>`<option value="${w}" ${w==S.q.wait?"selected":""}>${w} minutes</option>`).join("")}</select></label></div>
 <button class="btn" data-a="search">${btn}</button></div>`;
const saved=()=>S.groups.filter(g=>g.members.includes(ME)&&g.status==="COMPLETED").reduce((t,g)=>t+totalOf(g)-Math.ceil(totalOf(g)/g.members.length),0);
const art=`<svg viewBox="0 0 500 500" role="img" aria-label="Illustration of students boarding an auto at the campus gate">
<rect width="500" height="500" fill="#ffe3c4"/><circle cx="400" cy="90" r="46" fill="#ffc178"/>
<g stroke="#4a2a73" stroke-width="7" fill="none"><path d="M40 330V150M460 330V150M40 165Q250 40 460 165"/><path d="M90 330V150M140 330V122M190 330V108M310 330V108M360 330V122M410 330V150" stroke-width="3" opacity=".45"/></g>
<rect y="330" width="500" height="170" fill="#d9cdee"/>
<path d="M55 345V245Q60 195 140 192H235Q300 195 310 270L325 345Z" fill="#ff8a34"/><path d="M50 215Q65 180 140 178H240Q285 182 298 215Z" fill="#24163d"/>
<path d="M90 228H160V290H90ZM178 228H250Q275 240 282 290H178Z" fill="#fff5ec"/><g fill="#24163d"><circle cx="105" cy="350" r="30"/><circle cx="285" cy="350" r="30"/></g><g fill="#fff"><circle cx="105" cy="350" r="11"/><circle cx="285" cy="350" r="11"/></g>
<g><circle cx="345" cy="245" r="22" fill="#a9663f"/><path d="M315 370V300Q345 255 375 300V370Z" fill="#4a2a73"/><circle cx="398" cy="232" r="22" fill="#c98a5e"/><path d="M368 370V285Q398 245 428 285V370Z" fill="#08794f"/><circle cx="450" cy="250" r="22" fill="#8d5333"/><path d="M420 370V305Q450 262 480 305V370Z" fill="#24163d"/></g></svg>`;
const V={
home(){const up=S.groups.find(g=>g.members.includes(ME)&&g.status!=="COMPLETED"),near=S.groups.filter(g=>!g.members.includes(ME)&&["FORMING","READY"].includes(g.status)&&g.members.length<g.max).slice(0,3);return `
 <section class="split half"><div class="stack"><div class="wraprow"><span class="mute">Hi ${ME}</span>${chip("Verified KIIT student","g")}</div><h1>Where are we heading <span style="color:#c85a00">today?</span></h1>${searchForm("Search rides")}</div>
 <div class="art">${art}<div class="over row"><div><b>Same destination. Shared journey.</b><div class="mute">Lower cost.</div></div><div><div class="price" style="color:var(--green)">₹${saved()}</div><div class="mute">saved so far</div></div></div></div></section>
 <section class="three"><button class="tile" data-a="go" data-v="find"><b>Find a ride ↗</b><span class="mute">Join students already heading your way.</span></button><button class="tile" data-a="go" data-v="create"><b>Create a group ↗</b><span class="mute">Gather riders first, then drivers send offers.</span></button><button class="tile" data-a="mode"><b>Drive with us ↗</b><span class="mute">Auto or cab? See group requests.</span></button></section>
 ${up?`<section class="stack"><div class="row"><h2>Your next ride</h2><button class="btn sm alt" data-a="go" data-v="bookings">All bookings</button></div>
 <div class="banner"><div class="row">${chip(niceDay(up.date)+" · "+clock(up.time))}${statusChip(up.status)}</div>
 <div class="row">${line(up)}<div class="wraprow" style="gap:28px"><div><div class="mute">Pool</div>${avs(up)}</div><div><div class="mute">Your share</div><div class="price">₹${Math.ceil(totalOf(up)/up.members.length)}</div></div></div></div>
 <div class="row"><div>${up.chosen?`<b>${DRIVERS[up.chosen].n}</b> <span class="mute">${DRIVERS[up.chosen].v} · ★ ${DRIVERS[up.chosen].r}</span>`:`<span class="mute">Driver not chosen yet</span>`}</div><button class="btn sm" data-a="open" data-id="${up.id}">View ride</button></div></div></section>`:""}
 <section class="stack"><div class="row"><div><h2>Students leaving near you</h2><div class="mute">Pools that are still forming.</div></div><button class="btn sm alt" data-a="go" data-v="find">See all</button></div><div class="cards">${near.map(g=>card(g)).join("")||`<div class="card"><p>No open pools right now.</p><button class="btn" data-a="go" data-v="create">Start a group</button></div>`}</div></section>
 <section class="safe"><div><h2>Safety is built into every seat</h2><div class="mute">Part of how CampusPool works.</div></div><div class="five"><div><b>Women-only pools</b><span class="mute">Only verified women students join.</span></div><div><b>Female drivers</b><span class="mute">Shown when a verified woman driver is available.</span></div><div><b>Student ID verified</b><span class="mute">College email and ID check.</span></div><div><b>Share trip</b><span class="mute">Send trip details to someone you trust.</span></div><div><b>One-tap SOS</b><span class="mute">Alert with a confirmation step.</span></div></div></section>`},
find(){const{from,to,wait,veh,wo}=S.q,t=toMin(S.q.time);
 const c=S.groups.filter(g=>g.from===from&&g.date===day(0)&&!g.members.includes(ME)&&["FORMING","READY"].includes(g.status)&&g.members.length<g.max&&km(to,g.to)<=3&&CP.detour(km,g.from,to,g.to)<=(g.detour||12)&&CP.elig(g,ME).ok&&(veh==="All"||g.vehicle===veh)&&(!wo||g.women)).map(g=>({g,gap:Math.abs(g.time-t)})).sort((x,y)=>x.gap-y.gap);
 const why=({g,gap})=>`Same pickup · ${g.to===to?"same destination":"adds about "+CP.detour(km,g.from,to,g.to)+" min detour"} · leaves ${gap} min apart, ${gap<=wait?"within":"beyond"} your ${wait} min wait`;
 const sec=(title,list)=>`<section class="stack"><h2>${title} (${list.length})</h2>${list.length?`<div class="cards">${list.map(x=>card(x.g,why(x))).join("")}</div>`:`<div class="card"><p class="mute">Nothing here yet. Start this group so students going your way can join, or widen your wait.</p><div class="wraprow"><button class="btn sm" data-a="prefill">Start this group</button><button class="btn alt sm" data-a="wait" data-v="30">Wait 30 min</button></div></div>`}</section>`;
 const pills=(a,list,cur)=>`<div class="wraprow">${list.map(([v,n])=>`<button class="pill" data-a="${a}" data-v="${v}" aria-pressed="${v==cur}">${n}</button>`).join("")}</div>`;
 return `<div><h1>Find a pool</h1><p class="mute">Students already heading your way. Join in and split the fare.</p></div>
 <div class="card"><div class="split half" style="gap:10px">${sel("q-from","Pickup",from)}${sel("q-to","Destination",to)}</div></div>
 <div class="split side"><aside class="card"><label>Arriving around<input type="time" id="q-time" value="${S.q.time}"></label><b>Max wait</b>${pills("wait",[10,15,20,30].map(w=>[w,w+" min"]),wait)}<b>Vehicle</b>${pills("veh",[["All","All"],["Auto","Auto"],["Cab","Cab"]],veh)}<div class="money"><b>Safety preferences</b><label class="check"><input type="checkbox" id="q-wo" ${wo?"checked":""}>Women-only rides</label></div><button class="btn sm alt" data-a="resetf">Reset filters</button></aside>
 <div class="stack" style="gap:26px">${sec("Exact matches",c.filter(x=>x.g.to===to&&x.gap<=wait))}${sec("Nearby destination matches",c.filter(x=>x.g.to!==to&&x.gap<=wait))}${sec("Time-compatible matches",c.filter(x=>x.gap>wait&&x.gap<=wait+30))}</div></div>`},
create(){const f=S.f,same=f.from===f.to,total=same?0:fare(f.vehicle,f.from,f.to),low=Math.ceil(total/f.max);
 const step=k=>`<div class="row pool"><b>${k==="min"?"Minimum to book":"Maximum riders"}</b><div class="stepper"><button data-a="step" data-k="${k}" data-v="-1" aria-label="Fewer">−</button><b>${f[k]}</b><button data-a="step" data-k="${k}" data-v="1" aria-label="More">+</button></div></div>`;
 return `<div><h1>Start a ride group</h1><p class="mute">Post your route. Students join first, then drivers send offers.</p></div><div class="split"><div class="stack">
 <div class="card"><h2>Route and time</h2><div class="route">${sel("f-from","Pickup",f.from)}${sel("f-to","Destination",f.to)}<button class="swap" data-a="swap" data-k="f" aria-label="Swap pickup and destination">⇅</button></div>
 <div class="two"><label>Date<input type="date" id="f-date" value="${f.date}" min="${day(0)}"></label><label>Arrival at pickup<input type="time" id="f-time" value="${f.time}"></label></div><div class="two"><label>Arriving by<select id="f-arr">${["Train","Bus","Flight","Other"].map(x=>`<option ${x===f.arr?"selected":""}>${x}</option>`).join("")}</select></label><label>${f.arr} number (optional)<input id="f-arrNo" value="${f.arrNo}" placeholder="e.g. 12841"></label></div><div class="two"><label>Ready to leave after<select id="f-ready">${[5,10,20,30].map(x=>`<option value="${x}" ${x==f.ready?"selected":""}>${x} min</option>`).join("")}</select></label><label>Max detour<select id="f-detour">${[5,10,15].map(x=>`<option value="${x}" ${x==f.detour?"selected":""}>${x} min</option>`).join("")}</select></label></div></div>
 <div class="card"><h2>Vehicle and group</h2><div class="two">${[["Auto","Up to 3 students · ₹60 + ₹20/km"],["Cab","Up to 4 students · ₹100 + ₹25/km"]].map(([v,d])=>`<button class="vt" data-a="fveh" data-v="${v}" aria-pressed="${f.vehicle===v}"><b>${v}</b><span class="mute">${d}</span></button>`).join("")}</div>${step("min")}${step("max")}
 <div class="money"><b>Preferences</b><label class="check"><input type="checkbox" id="f-women" ${f.women?"checked":""}>Women-only group</label><label class="check"><input type="checkbox" id="f-nearby" ${f.nearby?"checked":""}>Include nearby destinations</label></div></div></div>
 <div class="stack">${same?`<p class="note">Choose a destination different from your pickup.</p>`:`<div class="card">${map(f.from,f.to)}<div class="row mute"><span>${km(f.from,f.to)} km</span><span>about ${mins(f.from,f.to)} min</span></div></div>`}
 <div class="card"><div class="money"><div class="row"><span>Total trip fare (est.)</span><b>₹${total}</b></div><div class="row"><span>Split between</span><b>${f.max} students</b></div><div class="row"><span>Platform fee</span><b style="color:var(--green)">Free for students</b></div><div class="row foot"><b>Your share</b><span class="price">₹${low}</span></div>${same?"":`<div>${chip("Save ₹"+(total-low)+" vs riding alone","g")}</div>`}</div>
 <p class="mute">Shown for a full group. With ${f.min} riders it is ₹${Math.ceil(total/f.min)} each.</p><button class="btn" data-a="create" ${same?"disabled":""}>Create ride group</button></div></div></div>`},
group(){const g=grp(S.active);if(!g)return V.home();const mine=g.members.includes(ME),n=g.members.length,total=totalOf(g);
 const picks=mine&&["FORMING","READY"].includes(g.status)&&n<g.max?POOL.filter(([m,a,b,t])=>!g.members.includes(m)&&a===g.from&&(g.nearby?km(b,g.to)<=3:b===g.to)&&g.date===day(0)&&Math.abs(t-g.time)<=30&&(!g.women||WOMEN.includes(m))).slice(0,4):[];
 const merge=mergeWith(g);
 return `<div class="row"><div><h1>${short(g.from)} → ${short(g.to)}</h1><p class="mute">${niceDay(g.date)} · ${clock(g.time)} – ${clock(g.time+15)}${g.arr?" · "+g.arr+(g.arrNo?" "+g.arrNo:"")+" arrival":""}</p></div>${statusChip(g.status)}</div>
 ${g.notice?`<div class="note"><b>Please check:</b> ${g.notice}</div>`:""}
 ${g.status==="AT_RISK"&&mine?`<section class="card risk"><h2>Group recovery</h2><p>You're below the minimum of ${g.min}. Nothing changes until you choose.</p><div class="wraprow"><button class="btn" data-a="reopen">Reopen seat</button><button class="btn alt" data-a="merge" ${merge?"":"disabled"}>Merge with another group</button><button class="btn bad" data-a="kill">Cancel group</button></div><p class="mute">${merge?`Merge adds ${merge.members.filter(m=>!g.members.includes(m)).join(", ")} from the ${clock(merge.time)} group. Everyone then confirms the new fare.`:"No compatible group to merge with right now."}</p></section>`:""}
 <div class="split"><div class="stack">
 <div class="card">${line(g)}${map(g.from,g.to)}${driverRow(g)}</div>
 <div class="card"><h2>Passengers (${n}/${g.max}, min ${g.min})</h2>${g.members.map(m=>`<div class="person"><div class="av ${m===ME?"me":""}">${m[0]}</div><div><b>${m===ME?m+" (you)":m}</b><br>${chip("Verified student","g")}</div>${m!==ME&&mine&&g.status!=="COMPLETED"?`<button class="btn sm bad" data-a="dropm" data-m="${m}">Cancels (demo)</button>`:""}${g.chosen&&g.status==="DRIVER_REQUESTED"?(g.confirms.includes(m)?chip("Confirmed","g"):`<button class="btn sm ${m===ME?"":"alt"}" data-a="confirm" data-m="${m}">${m===ME?"Confirm":"Confirm as "+m}</button>`):""}</div>`).join("")}
 ${!mine&&["FORMING","READY"].includes(g.status)&&n<g.max?`<button class="btn" data-a="join">Join group</button>`:""}</div>
 ${picks.length?`<div class="card"><h2>Students you could pool with</h2>${picks.map(([m,a,b,t])=>`<div class="person"><div class="av">${m[0]}</div><div><b>${m}</b><div class="mute">Same pickup · ${b===g.to?"same destination":mins(b,g.to)+" min from your drop"} · arrives ${Math.abs(t-g.time)} min apart</div></div><button class="btn sm" data-a="invite" data-m="${m}">Add</button></div>`).join("")}<p class="mute">Demo: adding means they accepted.</p></div>`:""}
 </div><div class="stack">
 <div class="card"><div class="money"><div class="row"><span>${g.chosen?"Chosen offer":g.vehicle+" estimate"}</span><b>₹${total}</b></div><div class="row"><span>Split between</span><b>${n} rider${n>1?"s":""}</b></div><div class="row"><span>Platform fee</span><b style="color:var(--green)">Free for students</b></div><div class="row foot"><b>Your share</b><span class="price">₹${Math.ceil(total/n)}</span></div></div>${badges(g)}
 ${g.status==="FORMING"?`<p class="note">Waiting for ${g.min-n} more rider${g.min-n>1?"s":""} before drivers are asked.</p>`:""}
 ${g.status==="READY"&&mine?`<button class="btn" data-a="request">Get driver offers</button>`:""}
 ${mine&&g.status!=="COMPLETED"?`<div class="two"><button class="btn alt" data-a="share">Share trip</button><button class="btn bad" data-a="sos">SOS</button></div><div class="two"><button class="btn alt" data-a="late" data-v="20">Running 20 min late</button><button class="btn alt" data-a="leave">Leave group</button></div>${g.status==="CONFIRMED"?`<button class="btn" data-a="done">Complete ride (demo)</button>`:""}`:""}</div>
 ${g.status==="DRIVER_REQUESTED"&&mine?`<h2>Driver offers</h2>${g.offers.map(o=>{const d=DRIVERS[o.d];return `<div class="card"><div class="person"><div class="av">${d.n[0]}</div><div><b>${d.n}</b><div class="mute">${d.v} · pickup in ${d.eta} min</div></div><b>★ ${d.r}</b></div><div class="wraprow">${chip("Verified driver","g")}${d.f?chip("Female driver"):""}${o.d==="union"?chip("Collective fare","o"):""}</div><div class="row foot"><div><span class="price">₹${Math.ceil(o.total/n)}</span> <span class="mute">each · ₹${o.total} total</span></div>${g.chosen===o.d?chip("Selected","g"):`<button class="btn sm" data-a="choose" data-k="${o.d}">Choose</button>`}</div></div>`}).join("")}<p class="mute">${g.chosen?`${g.confirms.length} of ${n} confirmed. Booking is final when everyone confirms.`:"Choose an offer, then every rider confirms."}</p>`:""}
 </div></div>`},
bookings(){const tab={Upcoming:["CONFIRMED"],Forming:["FORMING","READY","DRIVER_REQUESTED","AT_RISK"],Completed:["COMPLETED"]};
 const mine=S.groups.filter(g=>g.members.includes(ME)),list=mine.filter(g=>tab[S.tab].includes(g.status)),risk=mine.filter(g=>g.status==="AT_RISK");
 return `<div class="row"><div><h1>My bookings</h1><p class="mute">Every pool you've joined or started.</p></div><div class="why"><div class="mute">Saved by pooling</div><div class="price">₹${saved()}</div></div></div>
 ${risk.map(g=>`<div class="card risk"><h2>Group recovery</h2><p>${short(g.from)} → ${short(g.to)} dropped below its minimum.</p><button class="btn" data-a="open" data-id="${g.id}">Choose what to do</button></div>`).join("")}
 <div class="wraprow">${Object.keys(tab).map(k=>`<button class="pill" data-a="tab" data-k="${k}" aria-pressed="${k===S.tab}">${k} ${mine.filter(g=>tab[k].includes(g.status)).length}</button>`).join("")}</div>
 ${list.map(g=>{const t=totalOf(g),n=g.members.length;return `<div class="card"><div class="split"><div class="stack"><div class="wraprow">${statusChip(g.status)}<b>${niceDay(g.date)} · ${clock(g.time)}</b></div>${line(g)}<div class="pool">${driverRow(g)}</div><b>Passengers (${n}/${g.max})</b><div class="wraprow">${g.members.map(m=>`<span class="wraprow"><span class="av ${m===ME?"me":""}">${m[0]}</span><b>${m===ME?"You":m}</b></span>`).join("")}</div></div>
 <div class="stack"><div class="money"><div class="row"><span>${g.status==="CONFIRMED"||g.status==="COMPLETED"?"Confirmed fare":"Estimated fare"}</span><b>₹${t}</b></div><div class="row"><span>Split between</span><b>${n} students</b></div><div class="row foot"><b>Your share</b><span class="price">₹${Math.ceil(t/n)}</span></div><p class="mute">${CP.fare.note(t,n)}</p></div>${badges(g)}<button class="btn" data-a="open" data-id="${g.id}">Open ride</button>${g.chosen&&g.status!=="COMPLETED"?`<button class="btn alt" data-a="call" data-id="${g.id}">Contact driver (demo)</button>`:""}${g.status!=="COMPLETED"?`<button class="btn bad" data-a="leave" data-id="${g.id}">Cancel my seat</button>`:""}</div></div></div>`}).join("")||`<div class="card"><p>No ${S.tab.toLowerCase()} rides.</p><button class="btn" data-a="go" data-v="create">Start a group</button></div>`}`},
driver(){const req=S.groups.filter(g=>g.status==="DRIVER_REQUESTED"&&g.members.length<=3&&!g.declined),act=S.groups.filter(g=>g.status==="CONFIRMED"&&g.chosen==="ramesh");return `
 <section class="banner"><div class="row"><div class="person"><div class="av me">R</div><div><div class="mute">Driver dashboard</div><h1>Ramesh</h1><div class="mute">Auto · verified driver</div></div></div><div class="wraprow"><div class="stat"><span class="mute">Rating</span><b>★ 4.7</b></div><div class="stat"><span class="mute">Requests</span><b>${req.length}</b></div><div class="stat"><span class="mute">Active rides</span><b>${act.length}</b></div></div></div></section>
 <div class="wraprow">${[["req","Requests "+req.length],["act","Active rides "+act.length]].map(([v,n])=>`<button class="pill" data-a="dtab" data-v="${v}" aria-pressed="${S.dtab===v}">${n}</button>`).join("")}</div>
 ${S.dtab==="act"?act.map(g=>`<div class="card"><div class="row">${line(g)}<b>${niceDay(g.date)} · ${clock(g.time)}</b><span>${g.members.length} passengers · <b>₹${totalOf(g)}</b></span></div></div>`).join("")||`<div class="card"><p>No active rides yet.</p></div>`:
 req.map(g=>{const o=g.offers.find(x=>x.d==="ramesh");return `<div class="card"><div class="row">${chip("New group request","o")}${chip("Expires in 4 min","r")}</div><div class="split"><div class="stack">${line(g)}<div class="mute">${g.members.length} passengers · ${niceDay(g.date)} · ${clock(g.time)} – ${clock(g.time+15)}</div>${o?`<div class="why">Your offer of ₹${o.total} is with the group.</div>`:""}</div>
 <div class="stack"><div class="row"><span class="mute">Suggested fare (est.)</span><span class="price">₹${fare("Auto",g.from,g.to)}</span></div><label>Counter price (₹)<input type="number" id="c-${g.id}" min="1" value="${fare("Auto",g.from,g.to)+20}" inputmode="numeric"></label><div class="wraprow"><button class="btn sm" data-a="accept" data-id="${g.id}">Accept</button><button class="btn sm alt" data-a="counter" data-id="${g.id}">Counter</button><button class="btn sm bad" data-a="decline" data-id="${g.id}">Decline</button></div></div></div></div>`}).join("")||`<div class="card"><h2>No requests right now</h2><p>A request appears when a student group taps “Get driver offers”.</p><button class="btn" data-a="mode">Back to student mode</button></div>`}`}
};
function render(){
 const view=S.driver?"driver":S.view;
 document.getElementById("app").innerHTML=V[view]()+`<p class="mute">Demo data. Fares, times, people and drivers are simulated. <button class="pill" data-a="reset">Reset demo data</button></p>`;
 const nav=S.driver?"":[["home","Home"],["find","Find rides"],["create","Create"],["bookings","Bookings"]].map(([v,n])=>`<button data-a="go" data-v="${v}" ${S.view===v?'aria-current="page"':""}>${n}</button>`).join("");
 document.getElementById("top").innerHTML=nav;document.getElementById("tabs").innerHTML=nav;
 document.body.classList.toggle("driver",S.driver);
 const m=document.getElementById("mode");m.textContent=S.driver?"Driver mode: on":"Driver mode";m.setAttribute("aria-pressed",S.driver);
 save();
}
/* ---------- actions ---------- */
function go(v){S.view=v;S.driver=false;scrollTo(0,0)}
const modal=h=>{const m=document.getElementById("modal");m.hidden=!h;m.innerHTML=h?`<div class="card" role="dialog" aria-modal="true">${h}</div>`:""};
document.addEventListener("change",e=>{const[p,k]=(e.target.id||"").split("-");if(p!=="q"&&p!=="f")return;
 S[p][k]=e.target.type==="checkbox"?e.target.checked:["wait","min","max","ready","detour"].includes(k)?+e.target.value:e.target.value;
 const f=S.f,cap=f.vehicle==="Auto"?3:4;if(k==="vehicle")f.max=cap;f.max=Math.min(f.max,cap);f.min=Math.min(f.min,f.max);
 if(p==="f"||S.view==="find")render();else save()});
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-a]");if(!b||b.disabled)return;const{a,v,k,m,id}=b.dataset;
 let g=grp(S.active);
 if(a==="go")go(v);
 else if(a==="mode"){S.driver=!S.driver;S.sim=false;scrollTo(0,0)}
 else if(a==="reset"){S=seed();toast("Demo reset")}
 else if(a==="search")go("find");
 else if(a==="wait")S.q.wait=+v;
 else if(a==="veh")S.q.veh=v;
 else if(a==="resetf")Object.assign(S.q,{wait:15,veh:"All",wo:false});
 else if(a==="dtab")S.dtab=v;
 else if(a==="swap"){const o=S[k];[o.from,o.to]=[o.to,o.from]}
 else if(a==="fveh"){S.f.vehicle=v;S.f.max=v==="Auto"?3:4;S.f.min=Math.min(S.f.min,S.f.max)}
 else if(a==="step"){const f=S.f,cap=f.vehicle==="Auto"?3:4;f[k]=Math.max(2,Math.min(cap,f[k]+ +v));if(f.min>f.max){if(k==="min")f.max=f.min;else f.min=f.max}}
 else if(a==="joinc"){const x=grp(+id);S.active=x.id;addMember(x,ME);go("group")}
 else if(a==="prefill"){Object.assign(S.f,{from:S.q.from,to:S.q.to,time:S.q.time,date:day(0)});go("create")}
 else if(a==="create"){const f=S.f;if(!f.date||!f.time)return toast("Add a date and time");const x=G(S.next++,f.from,f.to,0,Math.min(1439,toMin(f.time)+f.ready),[ME],{date:f.date,vehicle:f.vehicle,min:f.min,max:f.max,women:f.women,nearby:f.nearby,arr:f.arr,arrNo:f.arrNo,ready:f.ready,detour:f.detour});S.groups.push(x);S.active=x.id;go("group");toast("Group created")}
 else if(a==="open"){S.active=+id;go("group")}
 else if(a==="join"){addMember(g,ME)}
 else if(a==="invite")addMember(g,m);
 else if(a==="request")request(g);
 else if(a==="choose"){g.chosen=k;g.confirms=[];g.notice=""}
 else if(a==="confirm"){if(!g.confirms.includes(m))g.confirms.push(m);finish(g)}
 else if(a==="leave"){const x=grp(+id||S.active);x.members=x.members.filter(y=>y!==ME);if(!x.members.length)x.status="CANCELLED";else changed(x,ME+" left. Fare per person changed; remaining riders confirm again.");toast("You left the group");go("bookings")}
 else if(a==="dropm"){g.members=g.members.filter(y=>y!==m);changed(g,m+" cancelled (simulated). Fare changed; riders confirm again.");toast(m+" cancelled")}
 else if(a==="late"){g.time+=+v;changed(g,"Arrival delayed "+v+" min. New window starts "+clock(g.time)+". Confirm again.");toast("Arrival updated")}
 else if(a==="done"){g.status="COMPLETED";toast("Ride completed")}
 else if(a==="call"){toast("Demo only: calling "+DRIVERS[grp(+id).chosen].n)}
 else if(a==="reopen"){g.status="FORMING";g.notice="The seat is open again. Add a rider below or wait for one to join."}
 else if(a==="merge"){const o=mergeWith(g);if(o){g.members=[...new Set([...g.members,...o.members])];S.groups=S.groups.filter(x=>x.id!==o.id);changed(g,"Groups merged. Members and fare changed, so everyone confirms again.");toast("Groups merged")}}
 else if(a==="kill")return modal(`<h2>Cancel this group?</h2><p>All riders lose this pool.</p><button class="btn bad" data-a="killyes">Cancel group</button><button class="btn alt" data-a="close">Keep group</button>`);
 else if(a==="killyes"){S.groups=S.groups.filter(x=>x.id!==S.active);modal();go("bookings");toast("Group cancelled")}
 else if(a==="close"){modal();return}
 else if(a==="sos")return modal(`<h2>Send SOS?</h2><p>This would alert campus security and your trusted contact with your live location.</p><button class="btn bad" data-a="sosyes">Send SOS (mock)</button><button class="btn alt" data-a="close">Not now</button>`);
 else if(a==="sosyes"){modal();toast("Demo only: no alert was sent")}
 else if(a==="share"){const t=`CampusPool trip: ${P[g.from]} to ${P[g.to]}, ${niceDay(g.date)} ${clock(g.time)}`;const show=()=>modal(`<h2>Trip details</h2><p style="user-select:all">${t}</p><button class="btn alt" data-a="close">Close</button>`);
  navigator.clipboard?navigator.clipboard.writeText(t).then(()=>toast("Trip details copied"),show):show();return}
 else if(a==="tab")S.tab=k;
 else if(["accept","counter","decline"].includes(a)){const x=grp(+id);
  if(a==="decline"){x.declined=true;x.offers=x.offers.filter(o=>o.d!=="ramesh");if(x.chosen==="ramesh"){x.chosen=null;x.confirms=[]}toast("Request declined")}
  else{const price=a==="counter"?Math.round(+document.getElementById("c-"+id).value):0;if(a==="counter"&&!(price>0))return toast("Enter a price above 0");putOffer(x,"ramesh",price);S.active=x.id;toast("Offer sent to the group")}}
 render()});
render();
