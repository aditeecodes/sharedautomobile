/* Cent-safe split: shares always add up to the total. */
globalThis.CP=globalThis.CP||{};
CP.fare={
 split(total,n){const b=Math.floor(total/n),r=total-b*n;return Array.from({length:n},(_,i)=>b+(i<r?1:0))},
 note(total,n){const s=CP.fare.split(total,n);return s.length>1&&s[0]!==s[s.length-1]?"Shares: ₹"+s.join(" + ₹")+" = ₹"+total:"Shares add up to ₹"+total}
};
