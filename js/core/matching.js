/* Extra minutes the group spends if it also drops you at "to". */
globalThis.CP=globalThis.CP||{};
CP.detour=(km,from,to,gTo)=>to===gTo?0:Math.max(0,(km(from,to)+km(to,gTo)-km(from,gTo))*3);
