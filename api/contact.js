import {zrobToken,ponadLimit} from '../lib/zapis.js';
const STRONA='https://zuzannaprzekop.pl';

export default async function handler(req,res){
  if(req.method!=='POST')return res.status(405).end();
  // Formularz działa tylko z naszej strony. Przeglądarka zawsze podaje przy wysyłce, skąd ona idzie.
  let h='';try{h=new URL(req.headers.origin||'').host}catch(e){}
  if(!h||h!==req.headers.host)return res.status(403).json({ok:false});
  const d=req.body||{};
  if(d.firma)return res.status(200).json({ok:true});
  const jeden=(v,n)=>String(v||'').replace(/[\r\n\t]+/g,' ').trim().slice(0,n);
  const email=String(d.email||'').trim(), imie=jeden(d.imie,100), w=String(d.wiadomosc||'').slice(0,5000);
  if(email.length>254||!/^[^@\s<>",;]+@[^@\s<>",;]+\.[^@\s<>",;]+$/.test(email)||!d.zgoda)return res.status(400).json({ok:false});
  const nl=d.rodzaj==='newsletter';

  const ip=String(req.headers['x-forwarded-for']||'').split(',')[0].trim()||'brak';
  if(ponadLimit('ip:'+ip,5,10)||(nl&&ponadLimit('mail:'+email.toLowerCase(),3,24*60)))return res.status(429).json({ok:false});

  const key=process.env.RESEND_API_KEY, to=process.env.MAIL_TO, from=process.env.MAIL_FROM;
  if(!key||!to||!from||(nl&&!process.env.MAILERLITE_API_KEY))return res.status(503).json({ok:false});

  let mail;
  if(nl){
    // Do MailerLite adres trafia dopiero po kliknięciu linku (api/potwierdz.js), więc nikt nie zapisze cudzego maila.
    // Imienia nie wstawiamy do treści: formularz jest publiczny i ktoś mógłby wysłać przez niego własny tekst.
    const link=`${STRONA}/api/potwierdz?t=${zrobToken(email,imie)}`;
    const adres=(from.match(/<([^>]+)>/)||[,from])[1];
    mail={from:`dr Zuzanna Przekop <${adres}>`,to:[email],reply_to:to,subject:'Potwierdź zapis na newsletter',
      text:`Cześć! Tu Zuzia.\n\nZostał jeden krok. Kliknij link, a dopiszę Cię do newslettera:\n${link}\n\nLink działa 7 dni. Jeśli to nie Twój zapis, zignoruj tę wiadomość. Bez kliknięcia nic więcej nie wyślę.\n\nZuzia`,
      html:`<div style="font:16px/1.6 Arial,sans-serif;color:#2D0A2E;max-width:520px"><p>Cześć! Tu Zuzia.</p><p>Został jeden krok. Kliknij przycisk, a&nbsp;dopiszę Cię do newslettera.</p><p><a href="${link}" style="display:inline-block;background:#2D0A2E;color:#FBF8F6;border-radius:999px;padding:14px 26px;font-weight:700;text-decoration:none">Potwierdzam zapis</a></p><p style="font-size:14px;color:#6B5A6B">Link działa 7&nbsp;dni. Jeśli to nie Twój zapis, zignoruj tę wiadomość. Bez kliknięcia nic więcej nie wyślę.</p><p>Zuzia</p></div>`};
  }else{
    mail={from,to:[to],reply_to:email,subject:`Wiadomość ze strony od ${imie||email}`,
      text:`Nowa wiadomość\nStrona: ${jeden(d.strona,200)}\nImię: ${imie}\nE-mail: ${email}\n\n${w}`};
  }
  const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify(mail)}).catch(()=>null);
  if(!r?.ok)console.error('formularz: mail nie wyszedł',r?.status);
  return res.status(r?.ok?200:502).json({ok:!!r?.ok});
}
