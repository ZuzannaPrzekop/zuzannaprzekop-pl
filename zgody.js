/* Statystyki i reklamy ładują się dopiero po zgodzie. Identyfikatory wpisz poniżej. */
(function(){
  var CFG={ga:'G-NR9XJ99E6X', pixel:'1528393872476085'}; // np. ga:'G-XXXXXXX', pixel:'1234567890'
  if(!CFG.ga&&!CFG.pixel)return;
  var KEY='zgody-v1';
  try{var q=new URLSearchParams(location.search).get('wewnetrzny');if(q==='1')localStorage.setItem('wewnetrzny','1');if(q==='0')localStorage.removeItem('wewnetrzny');}catch(e){}
  var internal=false;try{internal=localStorage.getItem('wewnetrzny')==='1'}catch(e){}
  var queue=[];
  window.track=function(name,params){params=params||{};
    if(window.gtag&&loaded.ga)gtag('event',name,params);else queue.push([name,params]);
    if(window.fbq&&loaded.px){var map={generate_lead:'Lead',sign_up:'CompleteRegistration',umow_termin:'Schedule'};if(map[name])fbq('track',map[name]);else fbq('trackCustom',name,params);}
  };
  function get(){try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}}
  function set(v){try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}}
  var loaded={};
  function apply(c){
    if(c.stat&&CFG.ga&&!loaded.ga){loaded.ga=1;
      var s=document.createElement('script');s.async=1;s.src='https://www.googletagmanager.com/gtag/js?id='+CFG.ga;document.head.appendChild(s);
      window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};
      gtag('js',new Date());gtag('config',CFG.ga,internal?{traffic_type:'internal'}:{});queue.splice(0).forEach(function(e){gtag('event',e[0],e[1])});}
    if(c.mkt&&CFG.pixel&&!internal&&!loaded.px){loaded.px=1;
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
      fbq('init',CFG.pixel);fbq('track','PageView');}
  }
  var css='#zg{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:560px;margin:0 auto;background:#FFFBF5;color:#330C2F;border-radius:20px;box-shadow:0 12px 40px rgba(51,12,47,.22);padding:20px 22px;font:15px/1.5 "Plus Jakarta Sans",sans-serif}#zg p{margin:0 0 14px}#zg a{color:#330C2F}#zg .b{display:flex;flex-wrap:wrap;gap:8px}#zg button{font:700 14px "Plus Jakarta Sans",sans-serif;border:0;border-radius:999px;padding:11px 18px;cursor:pointer}#zg .y{background:#330C2F;color:#fff}#zg .n{background:transparent;color:#330C2F;box-shadow:inset 0 0 0 1.5px rgba(51,12,47,.45)}#zg label{display:flex;gap:8px;align-items:flex-start;margin:0 0 8px;font-size:14px}#zg .opt{display:none;margin:0 0 14px}#zg.more .opt{display:block}';
  function show(){
    if(document.getElementById('zg'))return;
    var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
    var c=get()||{stat:false,mkt:false};
    var d=document.createElement('div');d.id='zg';d.setAttribute('role','dialog');d.setAttribute('aria-label','Zgody na pliki cookies');
    d.innerHTML='<p>Używam plików cookies, żeby wiedzieć, które treści są dla Ciebie przydatne'+(CFG.pixel?', i żeby lepiej dopasować reklamy':'')+'. Szczegóły w <a href="/polityka-prywatnosci">polityce prywatności</a>.</p>'+
      '<div class="opt">'+(CFG.ga?'<label><input type="checkbox" id="zg-s"'+(c.stat?' checked':'')+'> Statystyki (Google Analytics)</label>':'')+(CFG.pixel?'<label><input type="checkbox" id="zg-m"'+(c.mkt?' checked':'')+'> Marketing (Meta Pixel)</label>':'')+'</div>'+
      '<div class="b"><button class="y" data-a="all">Akceptuję</button><button class="n" data-a="none">Tylko niezbędne</button><button class="n" data-a="more">Ustawienia</button></div>';
    document.body.appendChild(d);
    d.addEventListener('click',function(e){var a=e.target.getAttribute('data-a');if(!a)return;
      if(a==='more'){if(d.classList.contains('more')){a='save'}else{d.classList.add('more');e.target.textContent='Zapisz wybór';return}}
      var v=a==='all'?{stat:true,mkt:true}:a==='none'?{stat:false,mkt:false}:{stat:!!(document.getElementById('zg-s')||{}).checked,mkt:!!(document.getElementById('zg-m')||{}).checked};
      var prev=get();set(v);d.remove();
      if(prev&&((prev.stat&&!v.stat)||(prev.mkt&&!v.mkt)))location.reload();else apply(v);});
  }
  var c=get(); if(c)apply(c); else (document.readyState==='loading'?document.addEventListener('DOMContentLoaded',show):show());
  window.zgodyUstawienia=show;
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-zgody]');if(a){e.preventDefault();show()}});
})();
