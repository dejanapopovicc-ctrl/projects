(function(){
  var BARBERS=[
    {id:'m',n:'Marcus',s:'Fades and tapers',sk:['cut','kid','fade','beard','towel']},
    {id:'d',n:'Dee',s:'Colour and grey blend',sk:['cut','kid','grey','colour','beard']},
    {id:'t',n:'Tomasz',s:'Beards and hot towel shaves',sk:['cut','beard','towel','line','kid']}
  ];
  var SV=[
    {id:'cut',n:'Haircut',p:38,m:30},{id:'fade',n:'Skin fade',p:45,m:45},{id:'kid',n:'Kid under 12',p:28,m:30},
    {id:'beard',n:'Beard trim',p:22,m:15},{id:'towel',n:'Hot towel shave',p:45,m:30},{id:'line',n:'Line up',p:18,m:15},
    {id:'grey',n:'Grey blend',p:55,m:45},{id:'colour',n:'Colour',p:80,m:60}
  ];
  var S={b:'m',sv:['cut'],pick:null};
  var $=function(i){return document.getElementById(i)};
  function find(a,id){return a.filter(function(x){return x.id===id})[0]}
  function h(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function days(){var o=[],d=new Date();d.setHours(0,0,0,0);while(o.length<5){d.setDate(d.getDate()+1);var w=d.getDay();if(w===0||w===1)continue;o.push(new Date(d));}return o}
  function hours(d){var w=d.getDay();return w===6?[9,18]:[10,20]}
  function fmtH(x){var hh=Math.floor(x),mm=x%1?'30':'00';return (hh>12?hh-12:hh)+':'+mm+(hh>=12?'':'')+' '+(hh>=12?'pm':'am')}
  function taken(b,d,t){var s=(b.charCodeAt(0)*31+d.getDate()*17+d.getMonth()*5+Math.round(t*2)*11);return s%7===0||s%11===0}
  function need(){var m=0;S.sv.forEach(function(i){m+=find(SV,i).m});return m}
  function money(){var p=0;S.sv.forEach(function(i){p+=find(SV,i).p});return p}
  function drawBarbers(){
    $('bs').innerHTML=BARBERS.map(function(b){return '<button type="button" class="bb" data-b="'+b.id+'" aria-pressed="'+(S.b===b.id)+'"><b>'+h(b.n)+'</b><span>'+h(b.s)+'</span></button>'}).join('');
  }
  function drawServices(){
    var b=find(BARBERS,S.b);
    $('sv').innerHTML=SV.filter(function(s){return b.sk.indexOf(s.id)>-1}).map(function(s){
      return '<button type="button" class="sb" data-s="'+s.id+'" aria-pressed="'+(S.sv.indexOf(s.id)>-1)+'"><b>'+h(s.n)+'</b><span>$'+s.p+' / '+s.m+' min</span></button>'}).join('');
  }
  function drawSummary(){
    if(!S.sv.length){$('sum-t').textContent='Pick a service';$('sum-m').textContent='';return}
    $('sum-t').textContent='$'+money();
    $('sum-m').textContent=S.sv.map(function(i){return find(SV,i).n}).join(' + ')+', about '+need()+' min with '+find(BARBERS,S.b).n;
    var nt=document.querySelector('#bf textarea[name=note]');
    if(nt&&!nt.dataset.dirty)nt.value='I would like: '+S.sv.map(function(i){return find(SV,i).n}).join(' + ')+' with '+find(BARBERS,S.b).n+'.';
  }
  function drawWeek(){
    var m=need(),slots=Math.max(1,Math.ceil(m/30)),b=S.b,ds=days(),tabs='',html='';
    if(S.day==null||S.day>=ds.length)S.day=0;
    ds.forEach(function(d,di){
      tabs+='<button type="button" class="dtab" data-di="'+di+'" aria-pressed="'+(di===S.day)+'">'+d.toLocaleDateString('en-US',{weekday:'short'})+'<span>'+d.toLocaleDateString('en-US',{month:'short',day:'numeric'})+'</span></button>';
    });
    var d=ds[S.day],hr=hours(d);
    for(var t=hr[0];t+slots*.5<=hr[1];t+=.5){
      var ok=true;for(var k=0;k<slots;k++){if(taken(b,d,t+k*.5)){ok=false;break}}
      var key=d.toDateString()+'|'+t,on=S.pick===key;
      html+= ok?'<button type="button" class="t" data-k="'+key+'" aria-pressed="'+on+'">'+fmtH(t)+'</button>':'<span class="t x" aria-label="'+fmtH(t)+' taken">'+fmtH(t)+'</span>';
    }
    $('wk').innerHTML='<div class="dtabs" role="group" aria-label="Day">'+tabs+'</div><div class="dsl">'+html+'</div>';
  }
  function all(){drawBarbers();drawServices();drawSummary();drawWeek()}
  document.addEventListener('click',function(e){
    var t=e.target.closest('button');if(!t)return;
    if(t.classList.contains('bb')){S.b=t.dataset.b;var b=find(BARBERS,S.b);S.sv=S.sv.filter(function(i){return b.sk.indexOf(i)>-1});if(!S.sv.length)S.sv=['cut'];S.pick=null;all();}
    else if(t.classList.contains('sb')){var i=S.sv.indexOf(t.dataset.s);if(i>-1)S.sv.splice(i,1);else S.sv.push(t.dataset.s);S.pick=null;drawServices();drawSummary();drawWeek();}
    else if(t.classList.contains('dtab')){S.day=+t.dataset.di;drawWeek();}
    else if(t.classList.contains('t')){S.pick=t.dataset.k;document.querySelectorAll('.t[aria-pressed]').forEach(function(x){x.setAttribute('aria-pressed',x===t)});}
  });
  $('bf').addEventListener('submit',function(e){
    e.preventDefault();var f=e.target,d=new FormData(f),er=$('err');
    if(!S.sv.length){er.textContent='Pick at least one service.';return}
    if(!S.pick){er.textContent='Pick a time first.';return}
    if(!d.get('name')||!d.get('phone')){er.textContent='Add your name and phone.';return}
    er.textContent='';
    var p=S.pick.split('|'),dt=new Date(p[0]),b=find(BARBERS,S.b);
    var body=['Chair request','','Name: '+d.get('name'),'Phone: '+d.get('phone'),'Barber: '+b.n,'When: '+dt.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})+', '+fmtH(+p[1]),'Services: '+S.sv.map(function(i){return find(SV,i).n}).join(', '),'Total: $'+money()+', about '+need()+' min','','Note: '+(d.get('note')||'-')].join('\n');
    location.href='mailto:chairs@tallybarberclub.example?subject='+encodeURIComponent('Chair request '+dt.toLocaleDateString('en-US',{month:'short',day:'numeric'})+' '+fmtH(+p[1]))+'&body='+encodeURIComponent(body);
  });
  // prices table
  $('pt-body').innerHTML=SV.map(function(s){return '<tr><th scope="row">'+h(s.n)+'</th><td>$'+s.p+'</td><td>'+s.m+' min</td></tr>'}).join('');
  // walk-in wait in Chicago time
  function wait(){
    var now=new Date(),p={};
    new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',weekday:'short',hour:'numeric',minute:'numeric',hour12:false}).formatToParts(now).forEach(function(x){p[x.type]=x.value});
    var wd=p.weekday,hr=(+p.hour%24)+ (+p.minute)/60,open={Tue:[10,20],Wed:[10,20],Thu:[10,20],Fri:[10,20],Sat:[9,18]}[wd];
    var el=$('wait'),tx=$('wait-t');
    if(!open||hr<open[0]||hr>=open[1]){el.classList.add('closed');tx.textContent='Closed now. Next open: '+(wd==='Sat'||wd==='Sun'||wd==='Mon'?'Tuesday 10 am':(hr<open[0]?'today '+fmtH(open[0]):'tomorrow '+(wd==='Fri'?'9 am (Sat)':'10 am')));return}
    if(hr>=18&&wd!=='Sat'){tx.textContent='Appointments only after 6 pm';return}
    var base=wd==='Sat'?35:hr>=16?30:hr>=12?20:10,jitter=(Math.floor(hr*4)%3)*5,mins=base+jitter;
    tx.textContent='Walk-in wait right now: about '+mins+' min';
  }
  wait();setInterval(wait,60000);
  var nt0=document.querySelector('#bf textarea[name=note]');if(nt0)nt0.addEventListener('input',function(){nt0.dataset.dirty='1';});
  all();
})();
