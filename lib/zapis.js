// Potwierdzanie zapisu na newsletter: podpisany link zamiast bazy danych. Klucz liczymy z sekretów, które i tak są w Vercelu.
import crypto from 'node:crypto';
const WAZNY_MS=7*24*3600*1000;
const klucz=()=>{const a=process.env.RESEND_API_KEY,b=process.env.MAILERLITE_API_KEY;if(!a||!b)throw new Error('brak kluczy');return crypto.createHash('sha256').update('zapis-newsletter:'+a+':'+b).digest()};
const podpis=t=>crypto.createHmac('sha256',klucz()).update(t).digest('base64url');
export function zrobToken(email,imie,teraz=Date.now()){
  const t=Buffer.from(JSON.stringify({e:email,i:imie,z:teraz})).toString('base64url');
  return t+'.'+podpis(t);
}
export function odczytajToken(token,teraz=Date.now()){
  const [t,s,reszta]=String(token||'').split('.');
  if(!t||!s||reszta!==undefined||t.length>2000)return null;
  const a=Buffer.from(s),b=Buffer.from(podpis(t));
  if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return null;
  const d=JSON.parse(Buffer.from(t,'base64url').toString());
  return teraz-d.z>WAZNY_MS?null:d;
}
// Limit prób w pamięci serwera: zapora przed automatami, nie dokładny licznik. Drugi limit jest w Vercel Firewall.
const proby=new Map();
export function ponadLimit(k,max,min,teraz=Date.now()){
  const o=(proby.get(k)||[]).filter(x=>x>teraz-min*60000);
  if(o.length>=max)return true;
  if(proby.size>5000)proby.clear();
  proby.set(k,[...o,teraz]);return false;
}
export const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
