// Cifra i dati con la chiave pubblica: la password non serve e non va mai data a questo programma.
// Uso: node cifra.mjs dati <schede.jsonl> <chiave.json> <uscita>   oppure   node cifra.mjs anteprime <cartella> <chiave.json> <uscita>
import fs from'node:fs';import{webcrypto as w}from'node:crypto';
const[tipo,src,chiave,out]=process.argv.slice(2),C=w.subtle,enc=new TextEncoder();
const k=JSON.parse(fs.readFileSync(chiave));let p,blocco;
if(tipo==='dati'){
  const r=fs.readFileSync(src,'utf8').split('\n').filter(l=>l.trim().startsWith('{')).map(l=>JSON.parse(l)).filter(o=>o.id&&o.data);
  const clienti=r.filter(o=>o.data.nome).map(o=>({id:o.id,...o.data})),invii=r.find(o=>o.id==='invii')?.data;
  if(clienti.length<50)throw Error('troppe poche schede: '+clienti.length);
  p=Buffer.from(JSON.stringify({creato:new Date().toISOString(),clienti,invii}));blocco=1<<18;console.log(clienti.length,'schede');
}else if(tipo==='anteprime'){
  const h={},b=[];let n=0;for(const f of fs.readdirSync(src).filter(f=>f.endsWith('.jpg')).sort()){const x=fs.readFileSync(src+'/'+f);h[f]=[n,x.length];n+=x.length;b.push(x)}
  const j=Buffer.from(JSON.stringify(h)),l=Buffer.alloc(4);l.writeUInt32BE(j.length);p=Buffer.concat([l,j,...b]);blocco=1<<20;
}else throw Error('tipo?');
const tot=Math.ceil((p.length+4)/blocco)*blocco,pad=Buffer.alloc(tot);pad.writeUInt32BE(p.length);p.copy(pad,4); // dimensione arrotondata: non rivela quanti sono
const raw=w.getRandomValues(new Uint8Array(32)),iv=w.getRandomValues(new Uint8Array(12));
const pub=await C.importKey('spki',Buffer.from(k.pubblica,'base64'),{name:'RSA-OAEP',hash:'SHA-256'},false,['encrypt']);
const wk=new Uint8Array(await C.encrypt({name:'RSA-OAEP'},pub,raw)),a=await C.importKey('raw',raw,'AES-GCM',false,['encrypt']);
const ct=new Uint8Array(await C.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(tipo)},a,pad));
fs.writeFileSync(`${out}/${tipo}.bin`,Buffer.concat([Buffer.from([wk.length>>8,wk.length&255]),wk,iv,ct]));
