(function(){
  var root=document.getElementById('sb'); if(!root) return;
  var T={
    clinic:{n:'Clinic or medical office',lo:260,hi:360,w:46,ref:12000,ph:['pre','site','struct','env','mep','int','com']},
    office:{n:'Office fit-out',lo:120,hi:190,w:26,ref:15000,ph:['pre','mep','int','com']},
    mid:{n:'Mid-rise building',lo:300,hi:420,w:78,ref:60000,ph:['pre','site','struct','env','mep','int','com']},
    ware:{n:'Warehouse or light industrial',lo:110,hi:170,w:38,ref:50000,ph:['pre','site','struct','env','mep','int','com']}
  };
  var P={
    pre:{n:'Design, permits and buyout',s:0,d:.22,c:'#8DB8EA'},
    site:{n:'Site and foundations',s:.18,d:.16,c:'#5F95D0'},
    struct:{n:'Structure',s:.3,d:.22,c:'#1D4E89'},
    env:{n:'Envelope and roof',s:.44,d:.2,c:'#2D6AB0'},
    mep:{n:'Mechanical, electrical, plumbing',s:.5,d:.28,c:'#1D4E89'},
    int:{n:'Interiors and finishes',s:.66,d:.24,c:'#5F95D0'},
    com:{n:'Testing and turnover',s:.9,d:.1,c:'#101820'}
  };
  var S={t:'clinic',sf:12000,fl:1,occ:false,fast:false};
  var $=function(i){return root.querySelector(i)};
  var typ=$('#sb-type'),sf=$('#sb-sf'),sfo=$('#sb-sfo'),fl=$('#sb-fl'),occ=$('#sb-occ'),fast=$('#sb-fast'),
      rows=$('#sb-rows'),ax=$('#sb-axis'),mo=$('#sb-mo'),bud=$('#sb-bud'),mil=$('#sb-mil'),send=$('#sb-send');
  function model(){
    var t=T[S.t],k=Math.pow(S.sf/t.ref,.45);
    var wk=t.w*k*(S.t==='mid'?1:1)*(1+(S.fl-1)*.08);
    var cost=1;
    if(S.occ){wk*=1.12;cost*=1.06;}
    if(S.fast){wk*=.86;cost*=1.04;}
    wk=Math.max(10,Math.round(wk));
    return {wk:wk,lo:S.sf*t.lo*cost*(1+(S.fl-1)*.03),hi:S.sf*t.hi*cost*(1+(S.fl-1)*.03),ph:t.ph};
  }
  function money(v){return v>=1e6?'$'+(v/1e6).toFixed(v>=1e7?0:1)+'M':'$'+Math.round(v/1e3)+'k';}
  function draw(){
    var m=model(),h='',i=0;
    var ph=m.ph;
    ph.forEach(function(id){
      var p=P[id],s=p.s,d=p.d;
      if(ph.length<7){ // compress to fit shorter chains
        var idx=ph.indexOf(id),n=ph.length;
        s=idx/n*.9;d=Math.min(.34,1/n*1.25);if(id==='com'){s=.9;d=.1;}
      }
      if(S.fast&&id!=='pre'&&id!=='com') s=Math.max(0,s-.04);
      var w1=Math.round(s*m.wk),wd=Math.max(1,Math.round(d*m.wk));
      h+='<div class="sb-r"><span class="sb-n">'+p.n+'</span><div class="sb-t"><i style="left:'+(s*100)+'%;width:'+(d*100)+'%;background:'+p.c+'"></i></div><span class="sb-w">wk '+(w1+1)+' to '+Math.min(m.wk,w1+wd)+'</span></div>';
    });
    rows.innerHTML=h;
    var a='';for(var q=0;q<=4;q++) a+='<span style="left:'+(q*25)+'%">'+Math.round(m.wk*q/4)+'</span>';
    ax.innerHTML=a;
    mo.textContent=(m.wk/4.345).toFixed(1)+' months';
    bud.textContent=money(m.lo)+' to '+money(m.hi);
    var items=[];
    items.push('Permit set submitted by week '+Math.max(2,Math.round(m.wk*.1)));
    items.push('Building dried in by week '+Math.round(m.wk*(ph.indexOf('env')>-1?.62:.5)));
    items.push('Turnover in week '+m.wk);
    mil.innerHTML=items.map(function(x){return '<li>'+x+'</li>';}).join('');
    sfo.textContent=S.sf.toLocaleString('en-US');
    return m;
  }
  typ.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    S.t=b.dataset.t;S.sf=T[S.t].ref;sf.value=S.sf;
    typ.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});draw();
  });
  sf.addEventListener('input',function(){S.sf=+sf.value;draw();});
  fl.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;S.fl=+b.dataset.n;fl.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});draw();});
  occ.addEventListener('click',function(){S.occ=!S.occ;occ.setAttribute('aria-pressed',S.occ);occ.textContent=S.occ?'On':'Off';draw();});
  fast.addEventListener('click',function(){S.fast=!S.fast;fast.setAttribute('aria-pressed',S.fast);fast.textContent=S.fast?'On':'Off';draw();});
  var nt=document.querySelector('#bf textarea');if(nt)nt.addEventListener('input',function(){nt.dataset.dirty='1'});
  send.addEventListener('click',function(){
    var m=model(),ta=document.querySelector('#bf textarea'),sel=document.querySelector('#bf [name=type]');
    if(ta&&!ta.dataset.dirty) ta.value='Schedule from the planner: '+T[S.t].n+', '+S.sf.toLocaleString('en-US')+' sq ft, '+S.fl+' floor(s)'+(S.occ?', occupied building':'')+(S.fast?', fast-track':'')+'. About '+(m.wk/4.345).toFixed(1)+' months, budget '+bud.textContent+'.';
  });
  draw();
})();
