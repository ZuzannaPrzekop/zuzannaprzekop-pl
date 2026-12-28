export default async function handler(req,res){
  if(req.method!=='POST')return res.status(405).end();
  // Formularz działa tylko z naszej strony.
  const o=req.headers.origin;
  if(o){let h='';try{h=new URL(o).host}catch(e){} if(h!==req.headers.host)return res.status(403).json({ok:false});}
  const d=req.body||{};
  if(d.firma)return res.status(200).json({ok:true});
  const email=String(d.email||'').trim(), imie=String(d.imie||'').slice(0,200), w=String(d.wiadomosc||'').slice(0,5000);
  if(email.length>254||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)||!d.zgoda)return res.status(400).json({ok:false});
  const nl=d.rodzaj==='newsletter';

  // Newsletter: zapis prosto do MailerLite (jeśli jest klucz)
  if(nl&&process.env.MAILERLITE_API_KEY){
    const body={email,fields:{name:imie}};
    // Bez MAILERLITE_STATUS decyduje konto w MailerLite: po włączeniu Double opt-in for API and integrations nowa osoba potwierdza adres w mailu.
    if(process.env.MAILERLITE_STATUS)body.status=process.env.MAILERLITE_STATUS;
    body.groups=[process.env.MAILERLITE_GROUP_ID||'167520476721055623']; // grupa: Zapis do newslettera
    const r=await fetch('https://connect.mailerlite.com/api/subscribers',{method:'POST',
      headers:{Authorization:'Bearer '+process.env.MAILERLITE_API_KEY,'Content-Type':'application/json',Accept:'application/json'},
      body:JSON.stringify(body)});
    return res.status(r.ok?200:502).json({ok:r.ok});
  }

  const key=process.env.RESEND_API_KEY, to=process.env.MAIL_TO, from=process.env.MAIL_FROM;
  if(!key||!to||!from)return res.status(503).json({ok:false});
  const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
    body:JSON.stringify({from,to:[to],reply_to:email,
      subject:nl?`Zapis na newsletter: ${email}`:`Wiadomość ze strony od ${imie||email}`,
      text:`${nl?'Nowy zapis na newsletter (zgoda zaznaczona)':'Nowa wiadomość'}\nStrona: ${String(d.strona||'').slice(0,200)}\nImię: ${imie}\nE-mail: ${email}\n\n${w}`})});
  return res.status(r.ok?200:502).json({ok:r.ok});
}
