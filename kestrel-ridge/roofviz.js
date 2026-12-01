(function(){
  var root=document.getElementById('rv'); if(!root) return;
  var MAT=[
    {id:'a1',n:'Charcoal shingle',k:'asphalt',c:'#3A3F45',lo:5.5,hi:8,yrs:'20 to 30'},
    {id:'a2',n:'Weathered wood shingle',k:'asphalt',c:'#7B6A5A',lo:5.5,hi:8,yrs:'20 to 30'},
    {id:'a3',n:'Slate gray shingle',k:'asphalt',c:'#68757F',lo:6,hi:8.5,yrs:'20 to 30'},
    {id:'a4',n:'Heritage brown shingle',k:'asphalt',c:'#5A4234',lo:5.5,hi:8,yrs:'20 to 30'},
    {id:'m1',n:'Black standing seam',k:'metal',c:'#23282D',lo:11,hi:16,yrs:'40 to 60'},
    {id:'m2',n:'Forest green standing seam',k:'metal',c:'#2F5B45',lo:11,hi:16,yrs:'40 to 60'},
    {id:'m3',n:'Barn red standing seam',k:'metal',c:'#8F2D22',lo:11,hi:16,yrs:'40 to 60'},
    {id:'m4',n:'Bare galvalume standing seam',k:'metal',c:'#A9B2B8',lo:12,hi:17,yrs:'40 to 60'}
  ];
  var S={m:MAT[0],size:2200,pos:50};
  var NS='http://www.w3.org/2000/svg';
  var sv=root.querySelector('#rv-svg'),sw=root.querySelector('#rv-sw'),sz=root.querySelector('#rv-size'),szo=root.querySelector('#rv-sizeout'),cp=root.querySelector('#rv-cmp'),
      rg=root.querySelector('#rv-price'),yr=root.querySelector('#rv-life'),nm=root.querySelector('#rv-name'),days=root.querySelector('#rv-days');
  function shade(hex,p){var n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;function f(x){return Math.max(0,Math.min(255,Math.round(x+(p>0?(255-x)*p:x*p))))}return '#'+((1<<24)+(f(r)<<16)+(f(g)<<8)+f(b)).toString(16).slice(1)}
  // roof outline (front gable-and-wing silhouette), wall and details
  var ROOF='M70,200 L330,70 L590,200 L590,232 L70,232 Z';
  var WING='M520,214 L640,150 L760,214 L760,236 L520,236 Z';
  function pat(m,id,worn){
    var s='',c=m.c;
    if(worn){c='#6E6A62';}
    s+='<rect x="40" y="60" width="760" height="190" fill="'+c+'"/>';
    if(m.k==='asphalt'){
      for(var y=70;y<240;y+=11){
        s+='<line x1="40" x2="800" y1="'+y+'" y2="'+y+'" stroke="'+shade(c,-.35)+'" stroke-width="1.4"/>';
        for(var x=40+((y/11)%2)*14;x<800;x+=28) s+='<line x1="'+x+'" x2="'+x+'" y1="'+y+'" y2="'+(y+11)+'" stroke="'+shade(c,-.25)+'" stroke-width="1"/>';
      }
      if(worn){ for(var i=0;i<46;i++){var rx=60+(i*97%720),ry=75+(i*53%160);s+='<rect x="'+rx+'" y="'+ry+'" width="'+(10+i%4*5)+'" height="7" fill="'+(i%3?'#8C877C':'#4C4A45')+'" opacity=".75"/>';} s+='<path d="M180,150 L205,168 L196,176 Z" fill="#2B2A28" opacity=".8"/>'; }
    } else {
      for(var x2=40;x2<800;x2+=22){
        s+='<rect x="'+x2+'" y="60" width="3" height="190" fill="'+shade(c,.28)+'"/><rect x="'+(x2+3)+'" y="60" width="2" height="190" fill="'+shade(c,-.3)+'"/>';
      }
    }
    return s;
  }
  function draw(){
    var m=S.m,h='';
    h+='<defs><clipPath id="cr"><path d="'+ROOF+'"/><path d="'+WING+'"/></clipPath><clipPath id="cl"><rect x="0" y="0" width="'+(8.4*S.pos)+'" height="330"/></clipPath><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFD6E4"/><stop offset="1" stop-color="#EAF1F5"/></linearGradient></defs>';
    h+='<rect width="840" height="330" fill="url(#sk)"/><rect y="290" width="840" height="40" fill="#8EA58A"/>';
    // wall
    h+='<rect x="90" y="230" width="480" height="62" fill="#D9D2C5"/><rect x="520" y="234" width="220" height="58" fill="#CFC7B8"/>';
    // windows and door
    [130,230,420].forEach(function(x){h+='<rect x="'+x+'" y="244" width="58" height="36" fill="#9DB6C6" stroke="#F5F2EA" stroke-width="4"/>';});
    h+='<rect x="326" y="246" width="40" height="46" fill="#5B3F2F"/><rect x="580" y="250" width="110" height="32" fill="#9DB6C6" stroke="#F5F2EA" stroke-width="4"/>';
    // chimney behind roof
    h+='<rect x="430" y="64" width="34" height="86" fill="#8A4B3A"/><rect x="426" y="60" width="42" height="8" fill="#6C382B"/>';
    // old roof
    h+='<g clip-path="url(#cr)">'+pat(MAT[0],'o',true)+'</g>';
    // new roof clipped to left of slider
    h+='<g clip-path="url(#cr)"><g clip-path="url(#cl)">'+pat(m,'n',false)+'</g></g>';
    // ridge and fascia
    h+='<path d="M70,200 L330,70 L590,200 M520,214 L640,150 L760,214" fill="none" stroke="'+shade(m.c,-.45)+'" stroke-width="5" opacity=".7"/>';
    h+='<rect x="70" y="230" width="520" height="4" fill="#F5F2EA"/><rect x="520" y="234" width="240" height="4" fill="#F5F2EA"/>';
    // divider
    var x=8.4*S.pos;
    h+='<line x1="'+x+'" x2="'+x+'" y1="40" y2="290" stroke="#fff" stroke-width="3"/><circle cx="'+x+'" cy="165" r="17" fill="#fff" stroke="#12212E" stroke-width="2"/><path d="M'+(x-7)+',165 l5,-5 v10 z M'+(x+7)+',165 l-5,-5 v10 z" fill="#12212E"/>';
    h+='<text x="14" y="30" font-size="22" font-weight="700" fill="#12212E">New: '+m.n+'</text><text x="826" y="30" text-anchor="end" font-size="22" font-weight="700" fill="#12212E">Today: worn shingles</text>';
    sv.innerHTML=h;
  }
  function est(){
    var sq=S.size,lo=Math.round(sq*1.18*S.m.lo/100)*100,hi=Math.round(sq*1.18*S.m.hi/100)*100;
    var d=Math.max(1,Math.round(sq/900)+(S.m.k==='metal'?1:0));
    rg.textContent='$'+lo.toLocaleString('en-US')+' to $'+hi.toLocaleString('en-US');
    yr.textContent=S.m.yrs+' years';
    days.textContent=d+(d===1?' day':' days');
    nm.textContent=S.m.n;
  }
  function swatches(){
    var h='';
    ['asphalt','metal'].forEach(function(k){
      h+='<div class="rv-grp"><span>'+(k==='asphalt'?'Asphalt shingle':'Standing seam metal')+'</span>';
      MAT.filter(function(m){return m.k===k}).forEach(function(m){
        h+='<button type="button" class="rv-dot" data-id="'+m.id+'" aria-pressed="'+(m===S.m)+'" aria-label="'+m.n+'" title="'+m.n+'" style="--c:'+m.c+'"></button>';
      });
      h+='</div>';
    });
    sw.innerHTML=h;
  }
  sw.addEventListener('click',function(e){
    var b=e.target.closest('.rv-dot'); if(!b) return;
    S.m=MAT.filter(function(m){return m.id===b.dataset.id})[0];
    sw.querySelectorAll('.rv-dot').forEach(function(x){x.setAttribute('aria-pressed',x===b)});
    draw();est();
  });
  sz.addEventListener('input',function(){S.size=+sz.value;szo.textContent=S.size.toLocaleString('en-US');est();});
  cp.addEventListener('input',function(){S.pos=+cp.value;draw();});
  function drag(e){var r=sv.getBoundingClientRect();S.pos=Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100));cp.value=S.pos;draw();}
  sv.style.touchAction='pan-y';sv.style.cursor='ew-resize';
  sv.addEventListener('pointerdown',function(e){sv.setPointerCapture(e.pointerId);drag(e);sv.onpointermove=drag;});
  sv.addEventListener('pointerup',function(){sv.onpointermove=null;});
  var send=root.querySelector('#rv-send');
  send.addEventListener('click',function(){
    var t=document.querySelector('#bf textarea');
    if(t && !t.dataset.dirty) t.value='Roof plan from the visualizer: '+S.m.n+', about '+S.size.toLocaleString('en-US')+' sq ft of home, estimate '+rg.textContent+'.';
  });
  swatches();draw();est();
})();
