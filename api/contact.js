export default async function handler(req,res){
  if(req.method!=='POST')return res.status(405).end();
  const d=req.body||{};
  if(d.firma)return res.status(200).json({ok:true});
  const email=String(d.email||'').trim(), imie=String(d.imie||'').slice(0,200), w=String(d.wiadomosc||'').slice(0,5000);
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)||!d.zgoda)return res.status(400).json({ok:false});
  const key=process.env.RESEND_API_KEY, to=process.env.MAIL_TO, from=process.env.MAIL_FROM;
  if(!key||!to||!from)return res.status(503).json({ok:false});
  const nl=d.rodzaj==='newsletter';
  const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
    body:JSON.stringify({from,to:[to],reply_to:email,
      subject:nl?`Zapis na newsletter: ${email}`:`Wiadomość ze strony od ${imie||email}`,
      text:`${nl?'Nowy zapis na newsletter (zgoda zaznaczona)':'Nowa wiadomość'}\nStrona: ${d.strona||''}\nImię: ${imie}\nE-mail: ${email}\n\n${w}`})});
  return res.status(r.ok?200:502).json({ok:r.ok});
}
