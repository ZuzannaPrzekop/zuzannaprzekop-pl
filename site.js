(function(){
  var mail=(document.querySelector('a[href^="mailto:"]')||{}).href||'';
  function msg(form,text,ok){var p=form.querySelector('.fmsg');if(!p){p=document.createElement('p');p.className='fmsg';p.setAttribute('role','status');p.style.cssText='margin:4px 0 0;font:600 15px/1.4 "Inter",sans-serif';form.appendChild(p)}var ciemne=form.closest('.nl');p.style.color=ciemne?(ok?'#CBEA4F':'#FFB4C4'):(ok?'#2f6b1f':'#a3123a');p.textContent=text}
  document.querySelectorAll('form').forEach(function(form){
    var btn=form.querySelector('button');if(!btn)return;
    var ta=form.querySelector('textarea');var kind=ta?'kontakt':'newsletter';
    var inputs=form.querySelectorAll('input[type=text],input[type=email],textarea');
    var names=['imie','email','wiadomosc'];inputs.forEach(function(el,i){el.name=names[i];el.required=true});
    var cb=form.querySelector('input[type=checkbox]');if(cb){cb.name='zgoda';cb.required=true}
    var hp=document.createElement('input');hp.name='firma';hp.tabIndex=-1;hp.autocomplete='off';hp.setAttribute('aria-hidden','true');hp.style.cssText='position:absolute;left:-9999px;opacity:0';form.appendChild(hp);
    btn.type='submit';
    form.addEventListener('submit',function(e){
      e.preventDefault();if(!form.reportValidity())return;
      var d={rodzaj:kind,strona:location.pathname};new FormData(form).forEach(function(v,k){d[k]=v});
      btn.disabled=true;var old=btn.textContent;btn.textContent='Wysyłam…';
      fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)})
      .then(function(r){if(!r.ok)throw 0;form.reset();if(window.track)track(kind==='kontakt'?'generate_lead':'sign_up',{form:kind,page:location.pathname});msg(form,kind==='kontakt'?'Dziękuję! Odpiszę najszybciej, jak dam radę.':'Został jeden krok: kliknij link w mailu, który właśnie do Ciebie wysłałam. Nie widzisz go? Zajrzyj do spamu.',true)})
      .catch(function(){
        if(kind==='kontakt'&&mail){location.href=mail+'?subject='+encodeURIComponent('Wiadomość ze strony')+'&body='+encodeURIComponent((d.wiadomosc||'')+'\n\n'+(d.imie||''));msg(form,'Otwieram Twoją pocztę, żeby wysłać wiadomość.',true)}
        else msg(form,'Coś poszło nie tak. Spróbuj za chwilę albo napisz do mnie mailem.',false)})
      .finally(function(){btn.disabled=false;btn.textContent=old});
    });
  });
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href]');if(!a||!window.track)return;var h=a.href;
    if(/cal\.com\/.*potrzeby-twojego-zespolu/.test(h))track('umow_termin',{typ:'warsztat_zespol',page:location.pathname});
    else if(/cal\.com\/.*konsultacja/.test(h))track('umow_termin',{typ:'konsultacja_1_1',page:location.pathname});
    else if(/payhip\.com/.test(h))track('klik_ebook',{page:location.pathname});
    else if(/saute\.zuzannaprzekop\.pl/.test(h))track('przejscie_do_saute',{page:location.pathname});
    else if(/program\.zuzannaprzekop\.pl/.test(h))track('przejscie_do_programu',{page:location.pathname});
    else if(/^mailto:/.test(h))track('klik_email',{page:location.pathname});
    else if(/^tel:/.test(h))track('klik_telefon',{page:location.pathname});
  },true);
})();
