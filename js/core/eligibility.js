/* Single rule for who may join a group. Used by every join path. */
globalThis.CP=globalThis.CP||{};
CP.WOMEN=["Priya","Sneha","Ananya","Meera"];
CP.elig=(g,name)=>g.women&&!CP.WOMEN.includes(name)
  ?{ok:false,why:"Women-only group: only verified women students can join."}:{ok:true,why:""};
