globalThis.CP=globalThis.CP||{};
CP.elig=(g,student)=>g.women&&(!student||!student.profile||student.profile.gender!=="F")
  ?{ok:false,why:"Women-only group: only verified women students can join."}:{ok:true,why:""};
