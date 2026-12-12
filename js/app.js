const NOW=Math.min(1380,Math.ceil((new Date().getHours()*60+new Date().getMinutes()+20)/5)*5);
const P={station:"Bhubaneswar Railway Station",airport:"Biju Patnaik Airport",kiit:"KIIT Campus",kims:"KIMS",patia:"Patia",jaydev:"Jaydev Vihar"};
const XY={station:[210,150],airport:[70,165],kiit:[245,35],kims:[305,50],patia:[190,20],jaydev:[125,85]};
const KM={"kiit-station":9,"kims-station":10,"airport-station":4,"patia-station":10,"jaydev-station":5,"airport-kiit":13,"airport-kims":12,"airport-patia":13,"airport-jaydev":7,"kiit-kims":1,"kiit-patia":2,"jaydev-kiit":7,"kims-patia":3,"jaydev-kims":7,"jaydev-patia":5};
const km=(a,b)=>a===b?0:KM[a+"-"+b]||KM[b+"-"+a];
const mins=(a,b)=>a===b?0:km(a,b)*3+1;
const ME="Priya";
const STUDENTS={
 Priya:{name:"Priya",profile:{gender:"F"}},Aarav:{name:"Aarav",profile:{gender:"M"}},
 Sneha:{name:"Sneha",profile:{gender:"F"}},Dev:{name:"Dev",profile:{gender:"M"}},
 Ananya:{name:"Ananya",profile:{gender:"F"}},Meera:{name:"Meera",profile:{gender:"F"}},
 Kabir:{name:"Kabir",profile:{gender:"M"}},Rohan:{name:"Rohan",profile:{gender:"M"}}
};
const POOL=[["Aarav","station","kiit",NOW],["Sneha","station","kims",NOW+7],["Dev","station","kiit",NOW-2],["Ananya","station","patia",NOW+3],["Meera","station","kiit",NOW+10],["Kabir","station","kiit",NOW+20],["Rohan","station","kims",NOW-8]];
const DRIVERS={sunita:{n:"Sunita",v:"Cab",r:4.9,eta:9,f:true,cap:4},union:{n:"Bhubaneswar Auto Union",v:"Auto",r:4.5,eta:12,cap:3},ramesh:{n:"Ramesh",v:"Auto",r:4.7,eta:6,cap:3}};
const day=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const niceDay=s=>s===day(0)?"Today":s===day(1)?"Tomorrow":new Date(s+"T00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short"});
const clock=m=>{m%=1440;return ((Math.floor(m/60)+11)%12+1)+":"+String(m%60).padStart(2,"0")+(m<720?" AM":" PM")};
const toMin=s=>{const[h,m]=(s||"18:45").split(":");return +h*60+ +m};
const hhmm=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
const fare=(v,a,b)=>v==="Auto"?60+20*km(a,b):100+25*km(a,b);
const G=(id,from,to,d,time,members,o={})=>({id,from,to,date:day(d),time,members,vehicle:"Auto",min:3,max:3,women:false,nearby:true,status:"FORMING",offers:[],chosen:null,confirms:[],notice:"",...o});
function seed(){return{v:4,seedDate:day(0),students:STUDENTS,distances:KM,dtab:"req",view:"home",driver:false,tab:"Upcoming",active:null,sim:false,next:10,
 q:{from:"station",to:"kiit",time:hhmm(NOW),ready:10,wait:15,veh:"All",wo:false},
 f:{from:"station",to:"kiit",date:day(0),time:hhmm(NOW),vehicle:"Auto",min:3,max:3,women:false,nearby:true,arr:"Train",arrNo:"",ready:10,detour:10},
 groups:[G(1,"station","kiit",0,NOW,["Aarav","Dev"]),
  G(2,"station","kims",0,NOW+7,["Sneha","Meera"],{women:true}),
  G(3,"station","kiit",0,NOW+20,["Kabir"]),
  G(4,"kiit","airport",1,450,["Priya","Ananya","Dev"],{status:"CONFIRMED",chosen:"ramesh",offers:[{d:"ramesh",total:320}],confirms:["Priya","Ananya","Dev"]}),
  G(5,"station","kiit",-3,1080,["Priya","Rohan","Meera"],{status:"COMPLETED",chosen:"union",offers:[{d:"union",total:216}]})]}}
let S;
const grp=id=>S.groups.find(g=>g.id===id);
let tt;function toast(m){const t=document.getElementById("toast");t.innerHTML="<span>"+CP.esc(m)+"</span>";clearTimeout(tt);tt=setTimeout(()=>t.innerHTML="",2800)}

/* ---------- state rules ---------- */
const mergeFor=id=>CP.groups.findMerge(S,id);
const shares=(total,n)=>CP.fare.split(total,n);
const yourShare=(g,total,n)=>shares(total,n)[Math.max(0,g.members.indexOf(ME))]||0;

/* ---------- views ---------- */
const chip=(t,c="")=>`<span class="chip ${CP.esc(c)}">${CP.esc(t)}</span>`;
const statusChip=s=>`<span class="chip status ${s==="CONFIRMED"?"g":s==="AT_RISK"?"r":s==="FORMING"?"o":""}">${CP.esc(s.replace("_"," "))}</span>`;
const totalOf=g=>(g.offers.find(o=>o.d===g.chosen)||{}).total||fare(g.vehicle,g.from,g.to);
const short=k=>k==="station"?"Railway Station":k==="airport"?"Airport":k==="kiit"?"KIIT":P[k];
const opts=v=>Object.entries(P).map(([k,n])=>`<option value="${CP.esc(k)}" ${k===v?"selected":""}>${CP.esc(n)}</option>`).join("");
const sel=(id,label,v)=>`<label>${CP.esc(label)}<select id="${CP.esc(id)}">${opts(v)}</select></label>`;
const map=(a,b)=>`<svg class="map" viewBox="0 0 370 190" role="img" aria-label="Route sketch from ${CP.esc(P[a])} to ${CP.esc(P[b])}"><path d="M0 120 Q120 90 200 125 T370 100" stroke="#fff" stroke-width="12" fill="none"/>${Object.entries(XY).map(([k,[x,y]])=>`<circle cx="${x}" cy="${y}" r="${k===a||k===b?7:4}" fill="${k===a?"#4a2a73":k===b?"#ff8a34":"#b9aed0"}"/>`).join("")}<path d="M${XY[a]} L${XY[b]}" stroke="#4a2a73" stroke-width="3" stroke-dasharray="7 6" fill="none"/>${[a,b].map(k=>`<text x="${XY[k][0]}" y="${XY[k][1]+(XY[k][1]<40?22:-12)}" text-anchor="middle" font-size="12" font-weight="700" fill="#24163d">${CP.esc(short(k))}</text>`).join("")}</svg>`;
const line=g=>`<div class="line"><div>${CP.esc(P[g.from])}<small>Pickup</small></div><div>${CP.esc(P[g.to])}<small>Drop · ${km(g.from,g.to)} km · about ${mins(g.from,g.to)} min</small></div></div>`;
const avs=g=>`<div class="avs">${g.members.map(m=>`<span class="av ${m===ME?"me":""}" title="${CP.esc(m)}">${CP.esc(m[0])}</span>`).join("")}${Array.from({length:Math.max(0,g.max-g.members.length)},()=>`<span class="av no">+</span>`).join("")}</div>`;
const badges=g=>`<div class="wraprow">${g.women?chip("Women-only","d"):""}${g.chosen&&DRIVERS[g.chosen].f?chip("Female driver"):""}${chip("Verified students","g")}</div>`;
const driverRow=g=>{const d=g.chosen&&DRIVERS[g.chosen];return d?`<div class="person"><div class="av">${CP.esc(d.n[0])}</div><div><b>${CP.esc(d.n)}</b><div class="mute">${CP.esc(d.v)} · verified driver</div></div><b>★ ${d.r}</b></div>`:`<div class="mute">Drivers send offers once ${g.min} students have joined.</div>`};
const stability=g=>`<div class="mute">Group stability: <b>${CP.esc(CP.groups.stability(g))}</b></div>`;
function card(g,why){const n=g.members.length,mine=g.members.includes(ME),total=totalOf(g),can=!mine&&n<g.max&&["FORMING","READY","REOPENED"].includes(g.status);
 return `<article class="card">
 <div class="row">${chip(g.vehicle+" · "+km(g.from,g.to)+" km")}<span><b>${clock(g.time)}</b> <span class="mute">${CP.esc(niceDay(g.date))}</span></span></div>
 ${line(g)}
 <div class="pool row">${avs(g)}<div class="mute"><b>${n} joined</b> · min ${g.min}</div></div>${stability(g)}
 ${why?`<div class="why"><b>Why this matches:</b> ${CP.esc(why)}</div>`:""}
 <div class="wraprow">${statusChip(g.status)}${g.women?chip("Women-only","d"):""}${chip("Verified","g")}</div>
 <div class="row foot"><div><div class="mute">${can?"Your share if you join":"Your share"}</div><div class="price">₹${CP.esc(shares(total,can?n+1:n)[can?n:Math.max(0,g.members.indexOf(ME))]||0)}</div>${n<g.max?`<div class="mute">₹${CP.esc(shares(total,g.max)[0])} if the pool fills</div>`:""}</div>
 <div class="wraprow"><button class="btn sm alt" data-a="open" data-id="${CP.esc(g.id)}">Details</button>${can?`<button class="btn sm" data-a="joinc" data-id="${CP.esc(g.id)}">Join ride</button>`:""}</div></div></article>`}
const searchForm=btn=>`<div class="card"><div class="route">${sel("q-from","Pickup",S.q.from)}${sel("q-to","Destination",S.q.to)}<button class="swap" data-a="swap" data-k="q" aria-label="Swap pickup and destination">⇅</button></div>
 <div class="two"><label>Arriving around<input type="time" id="q-time" value="${CP.esc(S.q.time)}"></label><label>Ready after<select id="q-ready">${[5,10,20,30].map(w=>`<option value="${w}" ${w==S.q.ready?"selected":""}>${w} min</option>`).join("")}</select></label></div><label>Max wait<select id="q-wait">${[10,15,20,30].map(w=>`<option value="${w}" ${w==S.q.wait?"selected":""}>${w} minutes</option>`).join("")}</select></label>
 <button class="btn" data-a="search">${btn}</button></div>`;
const saved=()=>S.groups.filter(g=>g.members.includes(ME)&&g.status==="COMPLETED").reduce((t,g)=>t+totalOf(g)-yourShare(g,totalOf(g),g.members.length),0);
const art=`<svg viewBox="0 0 500 500" role="img" aria-label="Illustration of students boarding an auto at the campus gate">
<rect width="500" height="500" fill="#ffe3c4"/><circle cx="400" cy="90" r="46" fill="#ffc178"/>
<g stroke="#4a2a73" stroke-width="7" fill="none"><path d="M40 330V150M460 330V150M40 165Q250 40 460 165"/><path d="M90 330V150M140 330V122M190 330V108M310 330V108M360 330V122M410 330V150" stroke-width="3" opacity=".45"/></g>
<rect y="330" width="500" height="170" fill="#d9cdee"/>
<path d="M55 345V245Q60 195 140 192H235Q300 195 310 270L325 345Z" fill="#ff8a34"/><path d="M50 215Q65 180 140 178H240Q285 182 298 215Z" fill="#24163d"/>
<path d="M90 228H160V290H90ZM178 228H250Q275 240 282 290H178Z" fill="#fff5ec"/><g fill="#24163d"><circle cx="105" cy="350" r="30"/><circle cx="285" cy="350" r="30"/></g><g fill="#fff"><circle cx="105" cy="350" r="11"/><circle cx="285" cy="350" r="11"/></g>
<g><circle cx="345" cy="245" r="22" fill="#a9663f"/><path d="M315 370V300Q345 255 375 300V370Z" fill="#4a2a73"/><circle cx="398" cy="232" r="22" fill="#c98a5e"/><path d="M368 370V285Q398 245 428 285V370Z" fill="#08794f"/><circle cx="450" cy="250" r="22" fill="#8d5333"/><path d="M420 370V305Q450 262 480 305V370Z" fill="#24163d"/></g></svg>`;
const V={
home(){const up=S.groups.find(g=>g.members.includes(ME)&&!["COMPLETED","CANCELLED"].includes(g.status)),near=S.groups.filter(g=>!g.members.includes(ME)&&["FORMING","READY","REOPENED"].includes(g.status)&&g.members.length<g.max).slice(0,3);return `
 <section class="split half"><div class="stack"><div class="wraprow"><span class="mute">Hi ${CP.esc(ME)}</span>${chip("Verified KIIT student","g")}</div><h1>Where are we heading <span style="color:#c85a00">today?</span></h1>${searchForm("Search rides")}</div>
 <div class="art">${art}<div class="over row"><div><b>Same destination. Shared journey.</b><div class="mute">Lower cost.</div></div><div><div class="price" style="color:var(--green)">₹${saved()}</div><div class="mute">saved so far</div></div></div></div></section>
 <section class="three"><button class="tile" data-a="go" data-v="find"><b>Find a ride ↗</b><span class="mute">Join students already heading your way.</span></button><button class="tile" data-a="go" data-v="create"><b>Create a group ↗</b><span class="mute">Gather riders first, then drivers send offers.</span></button><button class="tile" data-a="mode"><b>Drive with us ↗</b><span class="mute">Auto or cab? See group requests.</span></button></section>
 ${up?`<section class="stack"><div class="row"><h2>Your next ride</h2><button class="btn sm alt" data-a="go" data-v="bookings">All bookings</button></div>
 <div class="banner"> <div class="row">${chip(CP.esc(niceDay(up.date)+" · "+clock(up.time)))}${statusChip(up.status)}</div>
 <div class="row">${line(up)}<div class="wraprow" style="gap:28px"><div><div class="mute">Pool</div>${avs(up)}</div><div><div class="mute">Your share</div><div class="price">₹${CP.esc(yourShare(up,totalOf(up),up.members.length))}</div></div></div></div>
 <div class="row"><div>${up.chosen?`<b>${CP.esc(DRIVERS[up.chosen].n)}</b> <span class="mute">${CP.esc(DRIVERS[up.chosen].v)} · ★ ${DRIVERS[up.chosen].r}</span>`:`<span class="mute">Driver not chosen yet</span>`}</div><button class="btn sm" data-a="open" data-id="${CP.esc(up.id)}">View ride</button></div></div></section>`:""}
 <section class="stack"><div class="row"><div><h2>Students leaving near you</h2><div class="mute">Pools that are still forming.</div></div><button class="btn sm alt" data-a="go" data-v="find">See all</button></div><div class="cards">${near.map(g=>card(g)).join("")||`<div class="card"><p>No open pools right now.</p><button class="btn" data-a="go" data-v="create">Start a group</button></div>`}</div></section>
 <section class="safe"><div><h2>Safety is built into every seat</h2><div class="mute">Part of how CampusPool works.</div></div><div class="five"><div><b>Women-only pools</b><span class="mute">Only verified women students join.</span></div><div><b>Female drivers</b><span class="mute">Shown when a verified woman driver is available.</span></div><div><b>Student ID verified</b><span class="mute">College email and ID check.</span></div><div><b>Share trip</b><span class="mute">Send trip details to someone you trust.</span></div><div><b>One-tap SOS</b><span class="mute">Alert with a confirmation step.</span></div></div></section>`},
find(){const{from,to,wait,veh,wo,ready}=S.q,t=toMin(S.q.time),readyAt=t+ready;
 const c=S.groups.filter(g=>g.from===from&&g.date===day(0)&&!g.members.includes(ME)&&["FORMING","READY","REOPENED"].includes(g.status)&&g.members.length<g.max&&km(to,g.to)<=3&&CP.detour(km,g.from,to,g.to)<=(g.detour||12)&&CP.elig(g,S.students[ME]).ok&&(veh==="All"||g.vehicle===veh)&&(!wo||g.women)).map(g=>({g,gap:Math.max(g.time-readyAt,readyAt-(g.time+15),0)})).sort((x,y)=>x.gap-y.gap);
 const why=({g,gap})=>`Same pickup · ${g.to===to?"same destination":"adds about "+CP.detour(km,g.from,to,g.to)+" min detour"} · ready by ${clock(readyAt)} · group leaves ${clock(g.time)}–${clock(g.time+15)}, ${gap} min apart, ${gap<=wait?"within":"beyond"} your ${wait} min wait`;
 const sec=(title,list)=>`<section class="stack"><h2>${title} (${list.length})</h2>${list.length?`<div class="cards">${list.map(x=>card(x.g,why(x))).join("")}</div>`:`<div class="card"><p class="mute">Nothing here yet. Start this group so students going your way can join, or widen your wait.</p><div class="wraprow"><button class="btn sm" data-a="prefill">Start this group</button><button class="btn alt sm" data-a="wait" data-v="30">Wait 30 min</button></div></div>`}</section>`;
 const pills=(a,list,cur)=>`<div class="wraprow">${list.map(([v,n])=>`<button class="pill" data-a="${a}" data-v="${v}" aria-pressed="${v==cur}">${n}</button>`).join("")}</div>`;
 return `<div><h1>Find a pool</h1><p class="mute">Students already heading your way. Join in and split the fare.</p></div>
 <div class="card"><div class="split half" style="gap:10px">${sel("q-from","Pickup",from)}${sel("q-to","Destination",to)}</div></div>
 <div class="split side"><aside class="card"><label>Arriving around<input type="time" id="q-time" value="${CP.esc(S.q.time)}"></label><label>Ready after<select id="q-ready">${[5,10,20,30].map(w=>`<option value="${w}" ${w==ready?"selected":""}>${w} min</option>`).join("")}</select></label><b>Max wait</b>${pills("wait",[10,15,20,30].map(w=>[w,w+" min"]),wait)}<b>Vehicle</b>${pills("veh",[["All","All"],["Auto","Auto"],["Cab","Cab"]],veh)}<div class="money"><b>Safety preferences</b><label class="check"><input type="checkbox" id="q-wo" ${wo?"checked":""}>Women-only rides</label></div><button class="btn sm alt" data-a="resetf">Reset filters</button></aside>
 <div class="stack" style="gap:26px">${sec("Exact matches",c.filter(x=>x.g.to===to&&x.gap<=wait))}${sec("Nearby destination matches",c.filter(x=>x.g.to!==to&&x.gap<=wait))}${sec("Time-compatible matches",c.filter(x=>x.gap>wait&&x.gap<=wait+30))}</div></div>`},
create(){const f=S.f,same=f.from===f.to,total=same?0:fare(f.vehicle,f.from,f.to),low=shares(total,f.max)[0];
 const step=k=>`<div class="row pool"><b>${k==="min"?"Minimum to book":"Maximum riders"}</b><div class="stepper"><button data-a="step" data-k="${k}" data-v="-1" aria-label="${k==="min"?"Decrease minimum riders":"Decrease maximum riders"}">−</button><b>${f[k]}</b><button data-a="step" data-k="${k}" data-v="1" aria-label="${k==="min"?"Increase minimum riders":"Increase maximum riders"}">+</button></div></div>`;
 return `<div><h1>Start a ride group</h1><p class="mute">Post your route. Students join first, then drivers send offers.</p></div><div class="split"><div class="stack">
 <div class="card"><h2>Route and time</h2><div class="route">${sel("f-from","Pickup",f.from)}${sel("f-to","Destination",f.to)}<button class="swap" data-a="swap" data-k="f" aria-label="Swap pickup and destination">⇅</button></div>
 <div class="two"><label>Date<input type="date" id="f-date" value="${CP.esc(f.date)}" min="${day(0)}"></label><label>Arrival at pickup<input type="time" id="f-time" value="${CP.esc(f.time)}"></label></div><div class="two"><label>Arriving by<select id="f-arr">${["Train","Bus","Flight","Other"].map(x=>`<option ${x===f.arr?"selected":""}>${CP.esc(x)}</option>`).join("")}</select></label><label>${CP.esc(f.arr)} number (optional)<input id="f-arrNo" value="${CP.esc(f.arrNo)}" placeholder="e.g. 12841"></label></div><div class="two"><label>Ready to leave after<select id="f-ready">${[5,10,20,30].map(x=>`<option value="${x}" ${x==f.ready?"selected":""}>${x} min</option>`).join("")}</select></label><label>Max detour<select id="f-detour">${[5,10,15].map(x=>`<option value="${x}" ${x==f.detour?"selected":""}>${x} min</option>`).join("")}</select></label></div></div>
 <div class="card"><h2>Vehicle and group</h2><div class="two">${[["Auto","Up to 3 students · ₹60 + ₹20/km"],["Cab","Up to 4 students · ₹100 + ₹25/km"]].map(([v,d])=>`<button class="vt" data-a="fveh" data-v="${v}" aria-pressed="${f.vehicle===v}"><b>${v}</b><span class="mute">${d}</span></button>`).join("")}</div>${step("min")}${step("max")}
 <div class="money"><b>Preferences</b><label class="check"><input type="checkbox" id="f-women" ${f.women?"checked":""}>Women-only group</label><label class="check"><input type="checkbox" id="f-nearby" ${f.nearby?"checked":""}>Include nearby destinations</label></div></div></div>
 <div class="stack">${same?`<p class="note">Choose a destination different from your pickup.</p>`:`<div class="card">${map(f.from,f.to)}<div class="row mute"><span>${km(f.from,f.to)} km</span><span>about ${mins(f.from,f.to)} min</span></div></div>`}
 <div class="card"><div class="money"><div class="row"><span>Total trip fare (est.)</span><b>₹${CP.esc(total)}</b></div><div class="row"><span>Split between</span><b>${CP.esc(f.max)} students</b></div><div class="row"><span>Platform fee</span><b style="color:var(--green)">Free for students</b></div><div class="row foot"><b>Your share</b><span class="price">₹${CP.esc(low)}</span></div>${same?"":`<div>${chip("Save ₹"+(total-low)+" vs riding alone","g")}</div>`}</div>
 <p class="mute">Shown for a full group. With ${CP.esc(f.min)} riders your share is ₹${CP.esc(shares(total,f.min)[0])}.</p><button class="btn" data-a="create" ${same?"disabled":""}>Create ride group</button></div></div></div>`},
group(){const g=grp(S.active);if(!g)return V.home();const mine=g.members.includes(ME),n=g.members.length,total=totalOf(g);
 const picks=mine&&["FORMING","READY","REOPENED"].includes(g.status)&&n<g.max?POOL.filter(([m,a,b,t])=>!g.members.includes(m)&&a===g.from&&(g.nearby?km(b,g.to)<=3:b===g.to)&&g.date===day(0)&&Math.abs(t-g.time)<=30&&CP.elig(g,S.students[m]).ok).slice(0,4):[];
 const merge=mergeFor(g.id);
 return `<div class="row"><div><h1>${CP.esc(short(g.from))} → ${CP.esc(short(g.to))}</h1><p class="mute">${CP.esc(niceDay(g.date))} · ${clock(g.time)} – ${clock(g.time+15)}${g.arr?" · "+CP.esc(g.arr)+(g.arrNo?" "+CP.esc(g.arrNo):"")+" arrival":""}</p></div>${statusChip(g.status)}</div>${stability(g)}
 ${g.notice?`<div class="note"><b>Please check:</b> ${CP.esc(g.notice)}</div>`:""}
 ${g.status==="MERGING"&&mine?`<div class="wraprow"><button class="btn alt" data-a="declinemerge">Decline merge</button></div>`:""}
 ${g.status==="AT_RISK"&&mine?`<section class="card risk"><h2>Group recovery</h2><p>You're below the minimum of ${g.min}. Nothing changes until you choose.</p><div class="wraprow"><button class="btn" data-a="reopen">Reopen seat</button><button class="btn alt" data-a="merge" ${merge?"":"disabled"}>Merge with another group</button><button class="btn bad" data-a="kill">Cancel group</button></div><p class="mute">${merge?`Merge adds ${CP.esc(merge.members.filter(m=>!g.members.includes(m)).join(", "))} from the ${clock(merge.time)} group. Everyone then confirms the new fare.`:"No compatible group to merge with right now."}</p></section>`:""}
 <div class="split"><div class="stack">
 <div class="card">${line(g)}${map(g.from,g.to)}${driverRow(g)}</div>
 <div class="card"><h2>Passengers (${n}/${g.max}, min ${g.min})</h2>${g.members.map(m=>`<div class="person"><div class="av ${m===ME?"me":""}">${CP.esc(m[0])}</div><div><b>${m===ME?CP.esc(m)+" (you)":CP.esc(m)}</b><br>${chip("Verified student","g")}</div>${m!==ME&&mine&&g.status!=="COMPLETED"?`<button class="btn sm bad" data-a="dropm" data-m="${CP.esc(m)}">Cancels (demo)</button>`:""}${g.status==="MERGING"?g.confirms.includes(m)?chip("Confirmed","g"):`<button class="btn sm ${m===ME?"":"alt"}" data-a="confirm" data-m="${CP.esc(m)}">${m===ME?"Confirm merge":"Confirm merge as "+CP.esc(m)}</button>`:g.chosen&&g.status==="DRIVER_REQUESTED"?(g.confirms.includes(m)?chip("Confirmed","g"):`<button class="btn sm ${m===ME?"":"alt"}" data-a="confirm" data-m="${CP.esc(m)}">${m===ME?"Confirm":"Confirm as "+CP.esc(m)}</button>`):""}</div>`).join("")}
 ${!mine&&["FORMING","READY","REOPENED"].includes(g.status)&&n<g.max?`<button class="btn" data-a="join">Join group</button>`:""}</div>
 ${picks.length?`<div class="card"><h2>Students you could pool with</h2>${picks.map(([m,a,b,t])=>`<div class="person"><div class="av">${CP.esc(m[0])}</div><div><b>${CP.esc(m)}</b><div class="mute">Same pickup · ${b===g.to?"same destination":mins(b,g.to)+" min from your drop"} · arrives ${Math.abs(t-g.time)} min apart</div></div><button class="btn sm" data-a="invite" data-m="${CP.esc(m)}">Add</button></div>`).join("")}<p class="mute">Demo: adding means they accepted.</p></div>`:""}
 </div><div class="stack">
 <div class="card"><div class="money"><div class="row"><span>${g.chosen?"Chosen offer":CP.esc(g.vehicle)+" estimate"}</span><b>₹${CP.esc(total)}</b></div><div class="row"><span>Split between</span><b>${n} rider${n>1?"s":""}</b></div><div class="row"><span>Platform fee</span><b style="color:var(--green)">Free for students</b></div><div class="row foot"><b>Your share</b><span class="price">₹${CP.esc(yourShare(g,total,n))}</span></div><p class="mute">${CP.esc(CP.fare.note(total,n))}</p></div>${badges(g)}
 ${g.status==="FORMING"?`<p class="note">Waiting for ${g.min-n} more rider${g.min-n>1?"s":""} before drivers are asked.</p>`:""}
 ${g.status==="READY"&&mine?`<button class="btn" data-a="request">Get driver offers</button>`:""}
 ${mine&&g.status!=="COMPLETED"?`<div class="two"><button class="btn alt" data-a="share">Share trip</button><button class="btn bad" data-a="sos">SOS</button></div><div class="two"><button class="btn alt" data-a="late" data-v="20">Running 20 min late</button><button class="btn alt" data-a="leave">Leave group</button></div>${g.status==="CONFIRMED"?`<button class="btn" data-a="done">Complete ride (demo)</button>`:""}`:""}</div>
 ${g.status==="DRIVER_REQUESTED"&&mine?`<h2>Driver offers</h2>${g.offers.map(o=>{const d=DRIVERS[o.d],offerShares=shares(o.total,n);return `<div class="card"><div class="person"><div class="av">${CP.esc(d.n[0])}</div><div><b>${CP.esc(d.n)}</b><div class="mute">${CP.esc(d.v)} · pickup in ${d.eta} min</div></div><b>★ ${d.r}</b></div><div class="wraprow">${chip("Verified driver","g")}${d.f?chip("Female driver"):""}${o.d==="union"?chip("Collective fare","o"):""}</div><div class="row foot"><div><span class="price">₹${CP.esc(offerShares[Math.max(0,g.members.indexOf(ME))])}</span> <span class="mute">your share · ₹${CP.esc(o.total)} total</span><p class="mute">${CP.esc(CP.fare.note(o.total,n))}</p></div>${g.chosen===o.d?chip("Selected","g"):`<button class="btn sm" data-a="choose" data-k="${CP.esc(o.d)}">Choose</button>`}</div></div>`}).join("")}<p class="mute">${g.chosen?`${g.confirms.length} of ${n} confirmed. Booking is final when everyone confirms.`:"Choose an offer, then every rider confirms."}</p>`:""}
 </div></div>`},
bookings(){const tab={Upcoming:["CONFIRMED"],Forming:["FORMING","READY","REOPENED","MERGING","DRIVER_REQUESTED","AT_RISK"],Completed:["COMPLETED"],Cancelled:["CANCELLED"]};
 const mine=S.groups.filter(g=>g.members.includes(ME)),left=S.groups.filter(g=>!g.members.includes(ME)&&(g.cancelledMembers||[]).includes(ME));
 const cancelled=[...mine.filter(g=>g.status==="CANCELLED"),...left];
 const listFor=k=>k==="Cancelled"?cancelled:mine.filter(g=>tab[k].includes(g.status));
 const list=listFor(S.tab);
 const risk=mine.filter(g=>g.status==="AT_RISK");
 return `<div class="row"><div><h1>My bookings</h1><p class="mute">Every pool you've joined or started.</p></div><div class="why"><div class="mute">Saved by pooling</div><div class="price">₹${saved()}</div></div></div>
 ${risk.map(g=>`<div class="card risk"><h2>Group recovery</h2><p>${CP.esc(short(g.from))} → ${CP.esc(short(g.to))} dropped below its minimum.</p><button class="btn" data-a="open" data-id="${CP.esc(g.id)}">Choose what to do</button></div>`).join("")}
 <div class="wraprow">${Object.keys(tab).map(k=>`<button class="pill" data-a="tab" data-k="${CP.esc(k)}" aria-pressed="${k===S.tab}">${CP.esc(k)} ${listFor(k).length}</button>`).join("")}</div>
 ${list.map(g=>{const t=totalOf(g),n=g.members.length,seatCancelled=!g.members.includes(ME)&&(g.cancelledMembers||[]).includes(ME);return `<div class="card"><div class="split"><div class="stack"><div class="wraprow">${statusChip(g.status)}<b>${CP.esc(niceDay(g.date))} · ${clock(g.time)}</b></div>${line(g)}<div class="pool">${driverRow(g)}</div><b>Passengers (${n}/${g.max})</b><div class="wraprow">${g.members.map(m=>`<span class="wraprow"><span class="av ${m===ME?"me":""}">${CP.esc(m[0])}</span><b>${m===ME?"You":CP.esc(m)}</b></span>`).join("")}</div>${seatCancelled?`<div class="note">You cancelled your seat.</div>`:""}${g.status==="CANCELLED"?`<div class="note">This group was cancelled.</div>`:""}</div>
 <div class="stack"><div class="money"><div class="row"><span>${g.status==="CONFIRMED"||g.status==="COMPLETED"?"Confirmed fare":"Estimated fare"}</span><b>₹${CP.esc(t)}</b></div><div class="row"><span>Split between</span><b>${n} students</b></div><div class="row foot"><b>Your share</b><span class="price">₹${CP.esc(yourShare(g,t,n))}</span></div><p class="mute">${CP.esc(CP.fare.note(t,n))}</p></div>${badges(g)}<button class="btn" data-a="open" data-id="${CP.esc(g.id)}">Open ride</button>${g.chosen&&!seatCancelled&&!["COMPLETED","CANCELLED"].includes(g.status)?`<button class="btn alt" data-a="call" data-id="${CP.esc(g.id)}">Contact driver (demo)</button>`:""}${g.status!=="COMPLETED"&&g.status!=="CANCELLED"&&!seatCancelled?`<button class="btn bad" data-a="leave" data-id="${CP.esc(g.id)}">Cancel my seat</button>`:""}</div></div></div>`}).join("")||`<div class="card"><p>No ${CP.esc(S.tab.toLowerCase())} rides.</p><button class="btn" data-a="go" data-v="create">Start a group</button></div>`}`},
driver(){const req=S.groups.filter(g=>g.status==="DRIVER_REQUESTED"&&g.members.length<=3&&!g.declined),act=S.groups.filter(g=>g.status==="CONFIRMED"&&g.chosen==="ramesh");return `
 <section class="banner"><div class="row"><div class="person"><div class="av me">R</div><div><div class="mute">Driver dashboard</div><h1>Ramesh</h1><div class="mute">Auto · verified driver</div></div></div><div class="wraprow"><div class="stat"><span class="mute">Rating</span><b>★ 4.7</b></div><div class="stat"><span class="mute">Requests</span><b>${req.length}</b></div><div class="stat"><span class="mute">Active rides</span><b>${act.length}</b></div></div></div></section>
 <div class="wraprow">${[["req","Requests "+req.length],["act","Active rides "+act.length]].map(([v,n])=>`<button class="pill" data-a="dtab" data-v="${v}" aria-pressed="${S.dtab===v}">${n}</button>`).join("")}</div>
 ${S.dtab==="act"?act.map(g=>`<div class="card"><div class="row">${line(g)}<b>${CP.esc(niceDay(g.date))} · ${clock(g.time)}</b><span>${g.members.length} passengers · <b>₹${CP.esc(totalOf(g))}</b></span></div></div>`).join("")||`<div class="card"><p>No active rides yet.</p></div>`:
 req.map(g=>{const o=g.offers.find(x=>x.d==="ramesh");return `<div class="card"><div class="row">${chip("New group request","o")}${chip("Expires in 4 min","r")}</div><div class="split"><div class="stack">${line(g)}<div class="mute">${g.members.length} passengers · ${CP.esc(niceDay(g.date))} · ${clock(g.time)} – ${clock(g.time+15)}</div>${o?`<div class="why">Your offer of ₹${CP.esc(o.total)} is with the group.</div>`:""}</div>
 <div class="stack"><div class="row"><span class="mute">Suggested fare (est.)</span><span class="price">₹${fare("Auto",g.from,g.to)}</span></div><label>Counter price (₹)<input type="number" id="c-${CP.esc(g.id)}" min="1" value="${fare("Auto",g.from,g.to)+20}" inputmode="numeric"></label><div class="wraprow"><button class="btn sm" data-a="accept" data-id="${CP.esc(g.id)}">Accept</button><button class="btn sm alt" data-a="counter" data-id="${CP.esc(g.id)}">Counter</button><button class="btn sm bad" data-a="decline" data-id="${CP.esc(g.id)}">Decline</button></div></div></div></div>`}).join("")||`<div class="card"><h2>No requests right now</h2><p>A request appears when a student group taps “Get driver offers”.</p><button class="btn" data-a="mode">Back to student mode</button></div>`}`}
};
function render(){
 const view=S.driver?"driver":S.view;
 document.getElementById("app").innerHTML=V[view]()+`<p class="mute">Demo data. Fares, times, people and drivers are simulated. <button class="pill" data-a="reset">Reset demo data</button> <button class="pill" data-a="guide">Demo guide</button></p>`;
 const nav=S.driver?"":[["home","Home"],["find","Find rides"],["create","Create"],["bookings","Bookings"]].map(([v,n])=>`<button data-a="go" data-v="${v}" ${S.view===v?'aria-current="page"':""}>${n}</button>`).join("");
 document.getElementById("top").innerHTML=nav;document.getElementById("tabs").innerHTML=nav;
 document.body.classList.toggle("driver",S.driver);
 const m=document.getElementById("mode");m.textContent=S.driver?"Driver mode: on":"Driver mode";m.setAttribute("aria-pressed",S.driver);
}
/* ---------- actions ---------- */
function go(v){S.view=v;S.driver=false;scrollTo(0,0)}
let returnFocus=null;
function modal(html){
 const root=document.getElementById("modal");
 if(html){returnFocus=document.activeElement;root.innerHTML=`<div class="card" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`;root.hidden=false;root.querySelector('[role="dialog"]').focus()}
 else{root.hidden=true;root.innerHTML="";if(returnFocus&&returnFocus.isConnected)returnFocus.focus();returnFocus=null}
}
document.addEventListener("keydown",e=>{
 const root=document.getElementById("modal");
 if(root.hidden)return;
 if(e.key==="Escape"){e.preventDefault();modal();return}
 if(e.key!=="Tab")return;
 const dialog=root.querySelector('[role="dialog"]'),items=Array.from(dialog.querySelectorAll('button:not([disabled]),[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'));
 if(!items.length){e.preventDefault();dialog.focus();return}
 const first=items[0],last=items[items.length-1];
 if(!items.includes(document.activeElement)){e.preventDefault();(e.shiftKey?last:first).focus();return}
 if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
 else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
});
document.addEventListener("change",async e=>{const[p,k]=(e.target.id||"").split("-");if(p!=="q"&&p!=="f")return;
 S[p][k]=e.target.type==="checkbox"?e.target.checked:["wait","min","max","ready","detour"].includes(k)?+e.target.value:e.target.value;
 const f=S.f,cap=f.vehicle==="Auto"?3:4;if(k==="vehicle")f.max=cap;f.max=Math.min(f.max,cap);f.min=Math.min(f.min,f.max);
 await CP.api.saveState(S);
 if(p==="f"||S.view==="find")render()});
let busy=false;
async function onClick(e){
 const b=e.target.closest("[data-a]");if(!b||b.disabled)return;const{a,v,k,m,id}=b.dataset;
 let g=grp(S.active),persisted=false;
 if(a==="go")go(v);
 else if(a==="mode"){S.driver=!S.driver;S.sim=false;scrollTo(0,0)}
 else if(a==="reset"){S=await CP.api.saveState(seed());persisted=true;toast("Demo reset")}
 else if(a==="search")go("find");
 else if(a==="wait")S.q.wait=+v;
 else if(a==="veh")S.q.veh=v;
 else if(a==="resetf")Object.assign(S.q,{wait:15,veh:"All",wo:false});
 else if(a==="dtab")S.dtab=v;
 else if(a==="swap"){const o=S[k];[o.from,o.to]=[o.to,o.from]}
 else if(a==="fveh"){S.f.vehicle=v;S.f.max=v==="Auto"?3:4;S.f.min=Math.min(S.f.min,S.f.max)}
 else if(a==="step"){const f=S.f,cap=f.vehicle==="Auto"?3:4;f[k]=Math.max(2,Math.min(cap,f[k]+ +v));if(f.min>f.max){if(k==="min")f.max=f.min;else f.min=f.max}}
 else if(a==="joinc"){const x=grp(+id),eligibility=CP.elig(x,S.students[ME]);if(!eligibility.ok)toast(eligibility.why);else if(x.members.length>=x.max)toast("This group is full");else{S=await CP.api.joinGroup(S,x.id,S.students[ME]);persisted=true;S.active=x.id;go("group")}}
 else if(a==="prefill"){Object.assign(S.f,{from:S.q.from,to:S.q.to,time:S.q.time,date:day(0)});go("create")}
 else if(a==="create"){const f=S.f;if(!f.date||!f.time)return toast("Add a date and time");const x=G(S.next++,f.from,f.to,0,Math.min(1439,toMin(f.time)+f.ready),[ME],{date:f.date,vehicle:f.vehicle,min:f.min,max:f.max,women:f.women,nearby:f.nearby,arr:f.arr,arrNo:f.arrNo,ready:f.ready,detour:f.detour});S=await CP.api.createGroup(S,x);persisted=true;S.active=x.id;go("group");toast("Group created")}
 else if(a==="open"){S.active=+id;go("group")}
 else if(a==="join"){const eligibility=CP.elig(g,S.students[ME]);if(!eligibility.ok)toast(eligibility.why);else if(g.members.length>=g.max)toast("This group is full");else{S=await CP.api.joinGroup(S,g.id,S.students[ME]);persisted=true}}
 else if(a==="invite"){const eligibility=CP.elig(g,S.students[m]);if(!eligibility.ok)toast(eligibility.why);else if(g.members.length>=g.max)toast("This group is full");else{S=await CP.api.joinGroup(S,g.id,S.students[m]);persisted=true}}
 else if(a==="request"){S=await CP.api.requestOffers(S,g.id,["sunita","union"],DRIVERS,fare);persisted=true}
 else if(a==="choose"){S=await CP.api.choose(S,g.id,k)}
 else if(a==="confirm"){const wasConfirmed=g.status==="CONFIRMED";S=await CP.api.confirm(S,g.id,m);persisted=true;if(!wasConfirmed&&grp(g.id).status==="CONFIRMED")toast("Booking confirmed")}
 else if(a==="leave"){S=await CP.api.leaveGroup(S,+id||S.active,ME);persisted=true;toast("You left the group");go("bookings")}
 else if(a==="dropm"){S=await CP.api.leaveGroup(S,g.id,m);persisted=true;toast(m+" cancelled")}
 else if(a==="late"){S=await CP.api.delay(S,g.id,+v,"Arrival delayed "+v+" min. New window starts "+clock(g.time+ +v)+". Confirm again.");toast("Arrival updated")}
 else if(a==="done"){S=await CP.api.complete(S,g.id);toast("Ride completed")}
 else if(a==="call"){toast("Demo only: calling "+DRIVERS[grp(+id).chosen].n)}
 else if(a==="reopen"){S=await CP.api.reopen(S,g.id);toast("Seat reopened")}
 else if(a==="declinemerge"){S=await CP.api.cancelMerge(S,g.id);toast("Merge declined")}
 else if(a==="merge"){const other=mergeFor(g.id);if(other){S=await CP.api.mergeGroups(S,g.id,other.id);persisted=true;toast("Groups merged. Everyone must confirm.")}}
 else if(a==="kill")return modal(`<h2>Cancel this group?</h2><p>All riders lose this pool.</p><button class="btn bad" data-a="killyes">Cancel group</button><button class="btn alt" data-a="close">Keep group</button>`);
 else if(a==="killyes"){S=await CP.api.cancelGroup(S,S.active);persisted=true;modal();go("bookings");S.tab="Cancelled";toast("Group cancelled")}
 else if(a==="close"){modal();return}
 else if(a==="guide")return modal(`<h2>2-minute demo path</h2><ol class="mute"><li>Create: Railway Station to KIIT, Auto, min 3, then Create ride group.</li><li>Add two students from "Students you could pool with". Read the reason on each.</li><li>Get driver offers. Toggle Driver mode, accept or counter as Ramesh, then switch back.</li><li>Choose an offer and confirm for every rider.</li><li>Press "Cancels (demo)" on a rider. The group becomes AT_RISK and recovery appears.</li><li>Try Merge (then Decline merge), Reopen seat, or Cancel group. Check the Cancelled tab.</li></ol><button class="btn alt" data-a="close">Close</button>`);
 else if(a==="sos")return modal(`<h2>Send SOS?</h2><p>This would alert campus security and your trusted contact with your live location.</p><button class="btn bad" data-a="sosyes">Send SOS (mock)</button><button class="btn alt" data-a="close">Not now</button>`);
 else if(a==="sosyes"){modal();toast("Demo only: no alert was sent")}
 else if(a==="share"){const t=`CampusPool trip: ${P[g.from]} to ${P[g.to]}, ${niceDay(g.date)} ${clock(g.time)}`;const show=()=>modal(`<h2>Trip details</h2><p style="user-select:all">${CP.esc(t)}</p><button class="btn alt" data-a="close">Close</button>`);
  navigator.clipboard?navigator.clipboard.writeText(t).then(()=>toast("Trip details copied"),show):show();return}
 else if(a==="tab")S.tab=k;
 else if(["accept","counter","decline"].includes(a)){const x=grp(+id);
  if(a==="decline"){S=await CP.api.declineOffer(S,x.id,"ramesh");toast("Request declined")}
  else{const price=a==="counter"?Math.round(+document.getElementById("c-"+id).value):0;if(a==="counter"&&!(price>0))return toast("Enter a price above 0");S=await CP.api.submitOffer(S,x.id,"ramesh",price,DRIVERS,fare);persisted=true;S.active=x.id;toast("Offer sent to the group")}}
 S=await CP.api.saveState(S);
 render()}
document.addEventListener("click",async e=>{
 if(busy)return;busy=true;
 try{await onClick(e)}catch(error){console.error(error);toast("Something went wrong. Reload and try again.")}finally{busy=false}
});
CP.api.getState(seed,day(0)).then(state=>{S=state;render()}).catch(()=>{S=seed();render()});
