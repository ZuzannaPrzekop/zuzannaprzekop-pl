import {odczytajToken} from '../lib/zapis.js';

// Kliknięcie linku z maila: dopiero teraz adres trafia do MailerLite.
export default async function handler(req,res){
  if(req.method!=='GET')return res.status(405).end();
  res.setHeader('Cache-Control','no-store');
  let d=null;try{d=odczytajToken(req.query.t)}catch(e){}
  if(!d)return res.redirect(303,'/zapis-wygasl');
  const teraz=new Date().toISOString().slice(0,19).replace('T',' ');
  const r=await fetch('https://connect.mailerlite.com/api/subscribers',{method:'POST',
    headers:{Authorization:'Bearer '+process.env.MAILERLITE_API_KEY,'Content-Type':'application/json',Accept:'application/json'},
    body:JSON.stringify({email:d.e,fields:{name:d.i},status:'active',resubscribe:true,opted_in_at:teraz,
      groups:[process.env.MAILERLITE_GROUP_ID||'167520476721055623']})}).catch(()=>null); // grupa: Zapis do newslettera
  if(!r?.ok){console.error('potwierdzenie: MailerLite nie przyjął zapisu',r?.status);return res.redirect(303,'/zapis-wygasl')}
  return res.redirect(303,'/zapis-potwierdzony');
}
