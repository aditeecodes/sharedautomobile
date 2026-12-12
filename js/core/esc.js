globalThis.CP=globalThis.CP||{};
CP.esc=value=>String(value==null?"":value).replace(/[&<>"']/g,char=>({
 "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[char]));
