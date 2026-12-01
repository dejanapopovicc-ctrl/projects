(function(){
  var root=document.getElementById('q-main'); if(!root) return;
  var Q=[
    {k:'len',t:'How long is your hair?',o:[['short','Above the chin'],['mid','Chin to shoulder'],['long','Past the shoulder']]},
    {k:'tex',t:'What is its natural shape?',o:[['straight','Straight'],['wavy','Wavy'],['curly','Curly'],['coily','Coily or tightly curled']]},
    {k:'thick',t:'How thick is one strand and the whole head?',o:[['fine','Fine strands, or not much hair'],['med','Medium'],['thick','Coarse strands, or a lot of hair']]},
    {k:'scalp',t:'How does your scalp feel two days after washing?',o:[['oily','Oily, roots go flat'],['bal','Fine, nothing to report'],['dry','Tight or dry'],['flaky','Itchy or flaky']]},
    {k:'hist',t:'What has been done to your hair in the last two years?',o:[['none','Nothing, it is natural'],['colour','Colour or highlights'],['bleach','Bleached or lightened a lot'],['relax','Relaxer, smoothing or perm']]},
    {k:'heat',t:'How often do you use hot tools?',o:[['never','Hardly ever'],['week','A few times a week'],['daily','Most days']]},
    {k:'con',t:'What bothers you most? Pick up to three.',multi:3,o:[['break','Breakage and split ends'],['frizz','Frizz'],['dull','Dull, flat shine'],['thin','Shedding or thinning'],['tangle','Tangles'],['oilroot','Greasy roots'],['dryend','Dry ends'],['fade','Colour fading']]},
    {k:'goal',t:'What do you want from this visit?',o:[['easy','Easier mornings'],['shine','More shine'],['smooth','Smoother, sleeker hair'],['volume','More body'],['newcol','A new colour'],['length','Keep my length and grow it']]}
  ];
  var SV={
    scalp:{n:'Scalp reset treatment',p:85,m:45,d:'A deep cleanse, gentle exfoliation and a massage that clears build-up from the roots.'},
    bond:{n:'Bond repair treatment',p:75,m:40,d:'A treatment that supports the hair after bleach, colour and heat so it snaps less.'},
    moist:{n:'Deep moisture mask',p:55,m:30,d:'A leave-in mask under gentle heat for dry lengths and ends.'},
    smooth:{n:'Smoothing treatment',p:280,m:180,d:'A salon smoothing service that cuts frizz for weeks. We patch test first.'},
    gloss:{n:'Gloss and tone',p:65,m:45,d:'A sheer colour that brings back shine and refreshes faded tone.'},
    colour:{n:'Colour consultation and plan',p:0,m:30,d:'We talk through the shade, the steps and the cost. The consultation is free if you book the colour.'},
    cut:{n:'Precision cut',p:70,m:60,d:'A cut shaped to how your hair actually falls.'}
  };
  var S={i:0,a:{},slot:null,day:null,done:false};
  function cutLine(a){
    if(a.tex==='curly'||a.tex==='coily') return 'Dry-cut for curls: we shape it while it is dry, so the curls sit where they should.';
    if(a.thick==='fine') return 'A blunt, one-length cut keeps fine hair looking fuller at the ends.';
    if(a.thick==='thick') return 'A cut that removes weight from inside, so thick hair moves.';
    return 'A precision cut that grows out evenly.';
  }
  function score(a){
    var s={scalp:0,bond:0,moist:0,smooth:0,gloss:0,colour:0},c=a.con||[];
    function has(x){return c.indexOf(x)>-1}
    if(a.scalp==='oily'||a.scalp==='flaky')s.scalp+=3; if(has('oilroot'))s.scalp+=2; if(has('thin'))s.scalp+=1; if(a.scalp==='dry')s.scalp+=1;
    if(a.hist==='bleach')s.bond+=3; if(a.hist==='colour')s.bond+=1; if(a.heat==='daily')s.bond+=2; if(a.heat==='week')s.bond+=1; if(has('break'))s.bond+=3;
    if(has('dryend'))s.moist+=3; if(has('frizz'))s.moist+=1; if(has('dull'))s.moist+=1; if(a.tex==='curly'||a.tex==='coily')s.moist+=2; if(has('tangle'))s.moist+=1;
    if(has('frizz'))s.smooth+=3; if(a.goal==='smooth')s.smooth+=3; if(a.goal==='easy')s.smooth+=2; if(a.tex==='wavy')s.smooth+=1;
    if(a.hist==='relax')s.smooth-=4; if(a.hist==='bleach')s.smooth-=3; if(a.tex==='coily')s.smooth-=1;
    if(has('dull'))s.gloss+=3; if(has('fade'))s.gloss+=3; if(a.goal==='shine')s.gloss+=3; if(a.hist==='colour')s.gloss+=1; if(a.hist==='none')s.gloss-=1;
    if(a.goal==='newcol')s.colour+=6;
    if(a.goal==='length'){s.bond+=2;s.moist+=1;}
    if(a.goal==='volume'){s.scalp+=1;}
    return s;
  }
  function why(a,id){
    var c=a.con||[],w=[];
    function has(x){return c.indexOf(x)>-1}
    if(id==='scalp'){ if(a.scalp==='oily')w.push('your scalp gets oily within two days'); if(a.scalp==='flaky')w.push('you have itching or flakes'); if(has('oilroot'))w.push('greasy roots are on your list'); if(has('thin'))w.push('shedding is a worry, and a clean scalp is where to start'); }
    if(id==='bond'){ if(a.hist==='bleach')w.push('your hair has been lightened a lot'); if(a.heat==='daily')w.push('you style with heat most days'); if(has('break'))w.push('you see breakage'); if(a.goal==='length')w.push('you want to keep your length'); }
    if(id==='moist'){ if(has('dryend'))w.push('your ends are dry'); if(a.tex==='curly'||a.tex==='coily')w.push('curly and coily hair loses moisture faster'); if(has('frizz'))w.push('frizz often means thirsty hair'); if(has('tangle'))w.push('tangles point to dryness'); }
    if(id==='smooth'){ if(has('frizz'))w.push('frizz is your main complaint'); if(a.goal==='smooth')w.push('you want sleek hair'); if(a.goal==='easy')w.push('you want easier mornings'); }
    if(id==='gloss'){ if(has('dull'))w.push('your hair looks flat'); if(has('fade'))w.push('your colour is fading'); if(a.goal==='shine')w.push('shine is what you want'); }
    if(id==='colour'){ w.push('you want a new colour'); }
    return w.length?'Why: '+w.join(', ')+'.':'';
  }
  function plan(a){
    var s=score(a),ids=Object.keys(s).sort(function(x,y){return s[y]-s[x]});
    var main=ids[0],list=[];
    if(s[main]<=1){list.push('moist');}else{list.push(main);}
    if(ids[1]!==list[0]&&s[ids[1]]>=3)list.push(ids[1]);
    var care=[];
    if(a.scalp==='oily'||a.scalp==='flaky')care.push('Wash with a clarifying shampoo once a week and keep conditioner off the roots.');
    if(a.scalp==='dry')care.push('Wash with lukewarm water and use a scalp serum, not a heavy oil, between washes.');
    if(a.heat!=='never')care.push('Use a heat protectant, and keep irons at or below 350 F.');
    if(a.hist==='bleach'||a.hist==='colour')care.push('Use a colour-safe shampoo and rinse in cool water to hold the shade.');
    if(a.tex==='curly'||a.tex==='coily')care.push('Detangle on wet hair with conditioner in it, working from the ends up.');
    if(a.tex==='straight'&&a.thick==='fine')care.push('Dry shampoo at the roots on day two gives body without weight.');
    if(care.length<3)care.push('Sleep on a silk or satin pillowcase, or tie your hair up loosely.');
    var notes=[];
    if(list.indexOf('smooth')>-1||list.indexOf('colour')>-1)notes.push('We do a patch test before any colour or smoothing, so book it a week ahead if you can.');
    return {list:list,care:care.slice(0,4),notes:notes,cut:cutLine(a)};
  }
  function h(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function label(k,v){var q=Q.filter(function(x){return x.k===k})[0];var r=[];(Array.isArray(v)?v:[v]).forEach(function(x){q.o.forEach(function(o){if(o[0]===x)r.push(o[1])})});return r.join(', ')}
  function renderQ(){
    var q=Q[S.i],cur=S.a[q.k]||(q.multi?[]:null),pc=Math.round(S.i/Q.length*100);
    var html='<div class="q-prog" role="progressbar" aria-valuemin="0" aria-valuemax="'+Q.length+'" aria-valuenow="'+S.i+'"><i style="width:'+pc+'%"></i></div>';
    html+='<p class="q-step">Question '+(S.i+1)+' of '+Q.length+'</p><fieldset class="q-f"><legend>'+h(q.t)+'</legend><div class="q-opts">';
    q.o.forEach(function(o){
      var on=q.multi?cur.indexOf(o[0])>-1:cur===o[0];
      html+='<button type="button" class="q-o" data-v="'+o[0]+'" aria-pressed="'+on+'">'+h(o[1])+'</button>';
    });
    html+='</div></fieldset><div class="q-nav">'+(S.i?'<button type="button" class="q-back">Back</button>':'<span></span>')+'<button type="button" class="btn q-next"'+((q.multi?cur.length:cur)?'':' disabled')+'>'+(S.i===Q.length-1?'See my plan':'Next')+'</button></div>';
    root.innerHTML=html;
  }
  function days(){
    var out=[],d=new Date();d.setHours(0,0,0,0);
    while(out.length<10){d.setDate(d.getDate()+1);var w=d.getDay();if(w===0||w===1)continue;out.push(new Date(d));}
    return out;
  }
  function slotsFor(d){
    var w=d.getDay(),end=w===6?17:19,seed=d.getDate()*7+d.getMonth()*3,r=[];
    for(var hh=9;hh<end;hh++){ if((hh*13+seed)%5===0) continue; r.push(hh);}
    return r;
  }
  function fmtH(x){return (x>12?x-12:x)+':00 '+(x>=12?'pm':'am')}
  function fmtD(d){return d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})}
  function renderResult(){
    var p=plan(S.a),tp=0,tm=0,items='';
    p.list.forEach(function(id){var v=SV[id];tp+=v.p;tm+=v.m;
      items+='<li><b>'+h(v.n)+'</b><span>'+h(v.d)+' '+h(why(S.a,id))+'</span><em>'+(v.p?'from $'+v.p:'quoted after consult')+' / '+v.m+' min</em></li>';});
    tp+=SV.cut.p;tm+=SV.cut.m;
    items+='<li><b>Precision cut</b><span>'+h(p.cut)+'</span><em>from $70 / 60 min</em></li>';
    var ds=days(); if(!S.day)S.day=ds[0].toDateString();
    var cd=ds.filter(function(d){return d.toDateString()===S.day})[0]||ds[0];
    var dayBtns=ds.map(function(d){return '<button type="button" class="d-b" data-d="'+d.toDateString()+'" aria-pressed="'+(d.toDateString()===cd.toDateString())+'">'+fmtD(d)+'</button>'}).join('');
    var slotBtns=slotsFor(cd).map(function(x){return '<button type="button" class="s-b" data-h="'+x+'" aria-pressed="'+(S.slot===x)+'">'+fmtH(x)+'</button>'}).join('');
    var sum=Object.keys(S.a).map(function(k){return '<li><span>'+h(Q.filter(function(q){return q.k===k})[0].t.replace(/\?$/,''))+'</span><b>'+h(label(k,S.a[k]))+'</b></li>'}).join('');
    root.innerHTML='<div class="q-res"><h3>Your plan</h3><ul class="plan">'+items+'</ul>'+
      '<p class="tot">Together: from $'+tp+' (colour excluded) and about '+(tm/60).toFixed(tm%60?1:0)+' h in the chair.</p>'+
      (p.notes.length?'<p class="q-note">'+h(p.notes.join(' '))+'</p>':'')+
      '<h4>Between visits</h4><ul class="care">'+p.care.map(function(x){return '<li>'+h(x)+'</li>'}).join('')+'</ul>'+
      '<details class="ans"><summary>Your answers</summary><ul>'+sum+'</ul></details>'+
      '<h3 class="bk">Pick a time</h3><div class="days" role="group" aria-label="Day">'+dayBtns+'</div><div class="slots" role="group" aria-label="Time">'+slotBtns+'</div>'+
      '<form id="bk" novalidate><label>Name<input name="name" autocomplete="name" required></label><label>Phone<input type="tel" name="phone" autocomplete="tel" required></label><label>Email<input type="email" name="email" autocomplete="email"></label><label>Anything else we should know<textarea name="note" rows="3"></textarea></label><p class="err" id="err" role="alert"></p><div class="q-nav"><button type="button" class="q-back" id="redo">Start again</button><button type="submit" class="btn">Request this visit</button></div></form></div>';
    root.dataset.plan=JSON.stringify({list:p.list,tp:tp,tm:tm});
  }
  root.addEventListener('click',function(e){
    var t=e.target.closest('button'); if(!t) return;
    var q=Q[S.i];
    if(t.classList.contains('q-o')){
      var v=t.dataset.v;
      if(q.multi){var c=S.a[q.k]||[];var ix=c.indexOf(v);if(ix>-1)c.splice(ix,1);else if(c.length<q.multi)c.push(v);S.a[q.k]=c;}
      else S.a[q.k]=v;
      renderQ();
      var f=root.querySelector('.q-o[data-v="'+v+'"]');if(f)f.focus();
    } else if(t.classList.contains('q-next')){
      if(S.i<Q.length-1){S.i++;renderQ();}else{S.done=true;renderResult();}
      root.scrollIntoView({block:'start'});
    } else if(t.classList.contains('q-back')&&t.id!=='redo'){S.i--;renderQ();}
    else if(t.id==='redo'){S={i:0,a:{},slot:null,day:null,done:false};renderQ();root.scrollIntoView({block:'start'});}
    else if(t.classList.contains('d-b')){S.day=t.dataset.d;S.slot=null;var y=window.scrollY;var form=root.querySelector('#bk');var vals=form?Object.fromEntries(new FormData(form)):{};renderResult();var f2=root.querySelector('#bk');if(f2)Object.keys(vals).forEach(function(k){if(f2.elements[k])f2.elements[k].value=vals[k]});window.scrollTo(0,y);}
    else if(t.classList.contains('s-b')){S.slot=+t.dataset.h;root.querySelectorAll('.s-b').forEach(function(b){b.setAttribute('aria-pressed',b===t)});}
  });
  root.addEventListener('submit',function(e){
    e.preventDefault();var f=e.target,d=new FormData(f),er=document.getElementById('err');
    if(!d.get('name')||!d.get('phone')){er.textContent='Add your name and phone so we can confirm.';return;}
    if(S.slot===null){er.textContent='Pick a time above first.';return;}
    er.textContent='';
    var p=JSON.parse(root.dataset.plan),day=days().filter(function(x){return x.toDateString()===S.day})[0]||days()[0];
    var lines=['Visit request from the hair quiz','','Name: '+d.get('name'),'Phone: '+d.get('phone'),'Email: '+(d.get('email')||'-'),'Day and time: '+fmtD(day)+', '+fmtH(S.slot),'Plan: '+p.list.map(function(id){return SV[id].n}).concat(['Precision cut']).join(' + '),'','Answers:'];
    Object.keys(S.a).forEach(function(k){lines.push('- '+Q.filter(function(q){return q.k===k})[0].t+' '+label(k,S.a[k]))});
    lines.push('','Note: '+(d.get('note')||'-'));
    location.href='mailto:hello@haldenhairlab.example?subject='+encodeURIComponent('Visit request: '+fmtD(day)+' '+fmtH(S.slot))+'&body='+encodeURIComponent(lines.join('\n'));
  });
  renderQ();
})();

(function(){
  var f=document.getElementById('bf');if(!f)return;
  var n=f.querySelector('textarea[name=note]'),er=document.getElementById('bf-err');
  n.addEventListener('input',function(){n.dataset.dirty='1';});
  var q=document.getElementById('q-main');
  if(q&&window.MutationObserver){new MutationObserver(function(){
    var pl=q.dataset.plan;if(!pl||n.dataset.dirty)return;
    try{var o=JSON.parse(pl);n.value='From my hair quiz plan: '+o.list.join(', ')+'.\n';}catch(e){}
  }).observe(q,{attributes:true,attributeFilter:['data-plan']});}
  f.addEventListener('submit',function(e){
    e.preventDefault();var d=new FormData(f);
    if(!d.get('name')||!d.get('email')){er.textContent='Add your name and email so we can reply.';return;}
    er.textContent='';
    var body='Name: '+d.get('name')+'\nEmail: '+d.get('email')+'\n\n'+(d.get('note')||'');
    location.href='mailto:hello@haldenhairlab.example?subject='+encodeURIComponent('Custom colour plan')+'&body='+encodeURIComponent(body);
  });
})();
