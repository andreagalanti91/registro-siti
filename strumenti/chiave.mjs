// Crea chiave.json. La password arriva dall'ingresso standard e non viene salvata: node chiave.mjs chiave.json
import fs from'node:fs';import{webcrypto as w}from'node:crypto';
const pw=fs.readFileSync(0,'utf8').toUpperCase().replace(/[^A-Z0-9]/g,'');if(!pw)throw Error('password vuota');
const C=w.subtle,b=x=>Buffer.from(x).toString('base64'),sale=w.getRandomValues(new Uint8Array(16)),iv=w.getRandomValues(new Uint8Array(12)),giri=1000000;
const kp=await C.generateKey({name:'RSA-OAEP',modulusLength:3072,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['encrypt','decrypt']);
const k=await C.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:sale,iterations:giri},await C.importKey('raw',Buffer.from(pw),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt']);
fs.writeFileSync(process.argv[2],JSON.stringify({giri,sale:b(sale),iv:b(iv),privata:b(await C.encrypt({name:'AES-GCM',iv},k,await C.exportKey('pkcs8',kp.privateKey))),pubblica:b(await C.exportKey('spki',kp.publicKey)),creata:new Date().toISOString()}));
