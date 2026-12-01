(function(){
  var C=[
    {id:'w',n:'Waves',d:'Loose S shapes that sit close to the head.',amp:12,len:44,loop:0,fine:1},
    {id:'l',n:'Loose curls',d:'Wide spirals about the size of a marker.',amp:16,len:30,loop:.5},
    {id:'s',n:'Springy curls',d:'Bouncy ringlets about the size of a pencil.',amp:12,len:20,loop:.85},
    {id:'c',n:'Coils',d:'Small tight spirals, like a coiled spring.',amp:10,len:17,loop:.95},
    {id:'z',n:'Tight coils',d:'Dense zigzag bends that shrink a lot when dry.',amp:12,len:24,loop:1,zig:1}
  ];
  var S={c:'s',por:'med',wash:2,goal:'define',days:['Wed','Sat']};
  var $=function(i){return document.getElementById(i)};
  function h(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function path(c,W,H,yo){
    var p='',n=240,i,x,y,t;
    for(i=0;i<=n;i++){
      t=i/n*(W/c.len)*Math.PI*2;
      if(c.zig){x=i/n*W;var ph=(i/n)*(W/c.len);ph=ph-Math.floor(ph);y=yo+c.amp*(4*Math.abs(ph-.5)-1)}
      else{x=i/n*W+c.loop*c.amp*Math.sin(t)*1.6;y=yo+c.amp*Math.cos(t)*(c.loop?1:.9)}
      p+=(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1);
    }
    return p;
  }
  function curls(){
    $('curls').innerHTML=C.map(function(c){
      return '<button type="button" class="cb" data-c="'+c.id+'" aria-pressed="'+(S.c===c.id)+'"><svg viewBox="0 0 120 46" aria-hidden="true"><path d="'+path(c,116,46,23)+'" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><b>'+h(c.n)+'</b></button>'}).join('');
  }
  function drawPat(){
    var c=C.filter(function(x){return x.id===S.c})[0];
    $('pat').innerHTML='<path d="'+path(c,300,120,60)+'" fill="none" stroke="#4A2A7A" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" transform="translate(10 0)"/>';
    $('pat-t').innerHTML='<b>'+h(c.n)+'.</b> '+h(c.d);
  }
  function setNote(){
    var nt=document.querySelector('#bf textarea[name=note]');if(!nt||nt.dataset.dirty)return;
    var c=C.filter(function(x){return x.id===S.c})[0];
    nt.value='My routine plan: '+(c?c.n:'')+' curls, porosity '+S.por+', '+S.wash+' wash(es) a week, goal '+S.goal+'.';
  }
  function build(){
    setNote();
    var c=S.c,por=S.por,w=+S.wash,g=S.goal;
    var tight=(c==='c'||c==='z'),loose=(c==='w'||c==='l');
    var washDays=w===1?['Sat']:w===2?['Wed','Sat']:['Mon','Wed','Sat'];
    var week={Mon:'Rest day. Sleep in a satin bonnet or on a silk pillowcase.',Tue:'Refresh: mist with water and smooth a little leave-in through the ends.',Wed:'',Thu:'Refresh: damp hands, a touch of leave-in, reshape any flat sections.',Fri:'Rest day. Loose twists or a high pineapple at night.',Sat:'',Sun:'Rest day. Detangle gently with a wide-tooth comb if you need to.'};
    var steps=[];
    steps.push(loose?'Shampoo the scalp with a gentle cleanser.':'Cleanse the scalp, but co-wash the lengths with conditioner.');
    steps.push(por==='high'?'Condition 10 minutes with a protein-light mask. Your hair soaks moisture in and loses it fast.':por==='low'?'Condition 5 minutes under warm steam, then rinse cool. Your hair resists water, so heat opens it.':'Condition 5 to 8 minutes, detangling with the conditioner in.');
    steps.push(g==='moist'?'Layer leave-in, then a light oil to seal.':g==='length'?'Leave-in, then oil on the ends only. Protect the ends and the length takes care of itself.':g==='volume'?'Light leave-in, then diffuse upside down, roots lifted.':'Leave-in, then a gel on soaking-wet hair. Scrunch and do not touch until dry.');
    var wd=steps.join(' ');
    washDays.forEach(function(d){week[d]=(d==='Sat'&&w===1?'Wash day. ':'Wash day. ')+wd});
    if(w===3){week.Mon='Short wash day. Cleanse the scalp, rinse the lengths, leave-in. '+steps[2]}
    if(w===1){week.Wed='Refresh: water, leave-in, reshape.';}
    var order=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],full={Mon:'Monday',Tue:'Tuesday',Wed:'Wednesday',Thu:'Thursday',Fri:'Friday',Sat:'Saturday',Sun:'Sunday'};
    $('wkb').innerHTML=order.map(function(d){return '<tr><th scope="row">'+full[d]+'</th><td>'+h(week[d])+'</td></tr>'}).join('');
    var sal=[];
    sal.push(['curl','Curl cut: shaped dry, curl by curl',90,'every 10 to 12 weeks']);
    if(g==='moist'||por==='high'||g==='length')sal.push(['deep','Deep conditioning treatment',55,'every 4 to 6 weeks']);
    if(g==='define'||loose)sal.push(['wd','Wash and define',65,'when you want a reset']);
    if(tight&&g!=='define')sal.push(['press','Silk press, for a straight week',120,'a few times a year, not more']);
    if(g==='length')sal.push(['trim','Dusting trim',40,'every 12 weeks, only what is broken']);
    if(g==='volume')sal.push(['shape','Shaping for volume at the crown',0,'included in the curl cut']);
    S.sal=sal;
    $('sal').innerHTML=sal.map(function(s){return '<li><b>'+h(s[1])+'</b><span>'+(s[2]?'from $'+s[2]+' / ':'')+h(s[3])+'</span></li>'}).join('');
  }
  var DAYS=['Wed','Thu','Fri','Sat'];
  function drawDays(){$('days').innerHTML='<span>Days that work</span>'+DAYS.map(function(d){return '<button type="button" class="dd" data-d="'+d+'" aria-pressed="'+(S.days.indexOf(d)>-1)+'">'+d+'</button>'}).join('')}
  function seg(id,key){
    $(id).addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;S[key]=b.dataset.v;$(id).querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});build();});
  }
  seg('por','por');seg('wash','wash');seg('goal','goal');
  $('curls').addEventListener('click',function(e){var b=e.target.closest('.cb');if(!b)return;S.c=b.dataset.c;curls();drawPat();build();var f=document.querySelector('.cb[data-c="'+S.c+'"]');if(f)f.focus();});
  $('days').addEventListener('click',function(e){var b=e.target.closest('.dd');if(!b)return;var i=S.days.indexOf(b.dataset.d);if(i>-1)S.days.splice(i,1);else S.days.push(b.dataset.d);b.setAttribute('aria-pressed',i===-1);});
  $('bf').addEventListener('submit',function(e){
    e.preventDefault();var d=new FormData(e.target),er=$('err');
    if(!d.get('name')||!d.get('phone')){er.textContent='Add your name and phone.';return}
    if(!S.days.length){er.textContent='Pick at least one day.';return}
    er.textContent='';
    var c=C.filter(function(x){return x.id===S.c})[0];
    var body=['Visit request from the routine builder','','Name: '+d.get('name'),'Phone: '+d.get('phone'),'Days that work: '+S.days.join(', '),'Curl pattern: '+c.n,'Porosity (float test): '+S.por,'Washes per week: '+S.wash,'Goal: '+S.goal,'','Visits wanted:'].concat(S.sal.map(function(s){return '- '+s[1]}),['','Note: '+(d.get('note')||'-')]).join('\n');
    location.href='mailto:hello@coilandcrown.example?subject='+encodeURIComponent('Visit request: '+c.n)+'&body='+encodeURIComponent(body);
  });
  var P=[['Curl cut',90,'90 min'],['Wash and define',65,'60 min'],['Deep conditioning',55,'45 min'],['Dusting trim',40,'30 min'],['Silk press',120,'2 h'],['Protective style install',150,'3 h'],['Colour on curls',110,'2.5 h']];
  $('pt-body').innerHTML=P.map(function(r){return '<tr><th scope="row">'+r[0]+'</th><td>$'+r[1]+'</td><td>'+r[2]+'</td></tr>'}).join('');
  var nt0=document.querySelector('#bf textarea[name=note]');if(nt0)nt0.addEventListener('input',function(){nt0.dataset.dirty='1';});
  curls();drawPat();drawDays();build();
})();
