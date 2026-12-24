// Apertura: la password sblocca la chiave privata, la chiave privata apre i dati. Nessuna password è scritta qui.
const L=i=>document.getElementById(i),enc=new TextEncoder(),b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),C=globalThis.crypto?.subtle;
const norma=s=>s.toUpperCase().replace(/[^A-Z0-9]/g,'');
const file=async n=>{const r=await fetch(n,{cache:'no-cache'});if(!r.ok)throw Error(r.status===404?'assente':'rete');return r};
let chiaveP;const leggiChiave=()=>chiaveP??=file('chiave.json').then(r=>r.json()).catch(e=>{chiaveP=null;throw e});
async function sblocca(pw){
  const k=await leggiChiave(),m=await C.importKey('raw',enc.encode(norma(pw)),'PBKDF2',false,['deriveKey']);
  const w=await C.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:b64(k.sale),iterations:k.giri},m,{name:'AES-GCM',length:256},false,['decrypt']);
  let p;try{p=await C.decrypt({name:'AES-GCM',iv:b64(k.iv)},w,b64(k.privata))}catch{throw Error('password')}
  return C.importKey('pkcs8',p,{name:'RSA-OAEP',hash:'SHA-256'},false,['decrypt']);
}
async function apri(nome,priv){
  const b=new Uint8Array(await(await file(nome+'.bin')).arrayBuffer()),n=b[0]<<8|b[1];
  const raw=await C.decrypt({name:'RSA-OAEP'},priv,b.slice(2,2+n)),k=await C.importKey('raw',raw,'AES-GCM',false,['decrypt']);
  const p=new Uint8Array(await C.decrypt({name:'AES-GCM',iv:b.slice(2+n,14+n),additionalData:enc.encode(nome)},k,b.slice(14+n)));
  return p.slice(4,4+new DataView(p.buffer).getUint32(0));
}
const T=n=>window.__th?.[n]||'';
let agg=[];
const snap=(d,id)=>({id,data:()=>d,metadata:{fromCache:false}});
L('eye').onclick=()=>{const s=L('pw').type==='password';L('pw').type=s?'text':'password';L('eye').textContent=s?'Nascondi':'Mostra';L('eye').setAttribute('aria-pressed',s)};
L('lockf').onsubmit=async e=>{e.preventDefault();const g=L('go');if(g.disabled)return;
  if(!norma(L('pw').value)){L('lerr').textContent='Scrivi la password.';L('pw').focus();return}
  g.disabled=true;g.textContent='Apro…';L('lerr').textContent='';
  try{
    if(!C)throw Error('browser');
    const priv=await sblocca(L('pw').value),d=JSON.parse(new TextDecoder().decode(await apri('dati',priv)));
    const col={limit:()=>col,onSnapshot:f=>{const v=()=>f({docs:d.clienti.map(({id,...x})=>snap(x,id)),metadata:{fromCache:false}});agg.push(v);v()}};
    window.claude={use:async n=>n==='db'?{collection:()=>col,doc:()=>({onSnapshot:f=>f(snap(d.invii))})}:{save:async({filename,data})=>{const u=URL.createObjectURL(new Blob([data],{type:'text/csv'})),x=document.createElement('a');x.href=u;x.download=filename;x.click();setTimeout(()=>URL.revokeObjectURL(u),5000)}}};
    L('pw').value='';L('lock').remove();L('app').hidden=false;document.title='Registro siti';
    L('copiad').textContent=new Date(d.creato).toLocaleString('it-IT',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'});
    window.__boot();for(const x of L('form').elements)if(x.name)x.disabled=true;
    {const h=L('app').querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true})};
    apri('anteprime',priv).then(p=>{const n=new DataView(p.buffer).getUint32(0),h=JSON.parse(new TextDecoder().decode(p.subarray(4,4+n))),o={};for(const k in h)o[k]=URL.createObjectURL(new Blob([p.subarray(4+n+h[k][0],4+n+h[k][0]+h[k][1])],{type:'image/jpeg'}));window.__th=o;agg.forEach(f=>f())}).catch(()=>{});
  }catch(x){L('lerr').textContent={password:'Password non corretta.',assente:'La pagina non è ancora attiva: manca la password o i dati.',rete:'Non riesco a scaricare i dati. Controlla la connessione e riprova.',browser:'Questo browser non può aprire la pagina. Aggiornalo e riprova.'}[x.message]||'I dati non si aprono. Riprova tra qualche minuto.';g.disabled=false;g.textContent='Apri';if(L('pw'))L('pw').select()}
};
