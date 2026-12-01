(function(){
'use strict';
var G=GL,M=G.M,Geo=G.Geo,hx=G.hex,mixc=G.mixc;
var STEM=hx('#3C7A4F');

/* petal: base at origin, grows along +Y, curls toward +Z */
function petal(L,W,curl,cup,c0,c1){
  return G.grid(4,6,function(u,v){var s=(v-.5)*2,w=W*Math.sin(Math.PI*Math.pow(u,.7));
    return [s*w,u*L,curl*u*u*L+cup*s*s*w*.7];},function(u){return mixc(c0,c1,u);});
}
function ring(g,n,L,W,tilt,curl,cup,r0,c0,c1,off){
  for(var i=0;i<n;i++){var a=i/n*Math.PI*2+(off||0);
    g.add(petal(L,W,curl,cup,c0,c1),M.C(M.RY(a),M.T(0,0,r0),M.RX(tilt)));}
}
function rose(a,b){var c0=hx(a),c1=hx(b),g=new Geo();
  g.add(G.sphere(.075,8,STEM),M.T(0,.0,0));
  ring(g,5,.30,.13,.12,-.5,.5,.015,mixc(c0,[0,0,0],.15),c0,0);
  ring(g,6,.36,.16,.42,-.25,.5,.03,c0,mixc(c0,c1,.4),.5);
  ring(g,7,.40,.19,.80,.0,.4,.05,c0,mixc(c0,c1,.7),.2);
  ring(g,8,.42,.21,1.15,.25,.3,.07,mixc(c0,c1,.2),c1,.4);
  return g;}
function tulip(a,b){var c0=hx(a),c1=hx(b),g=new Geo();
  g.add(G.sphere(.05,8,STEM),M.T(0,.0,0));
  ring(g,3,.62,.2,.2,-.12,.7,.02,c0,mixc(c0,c1,.8),0);
  ring(g,3,.62,.2,.32,-.12,.7,.02,c0,c1,Math.PI/3);
  return g;}
function daisy(a,b){var c0=hx(a),c1=hx(b),g=new Geo();
  g.add(G.sphere(.05,8,STEM),M.T(0,-.01,0));
  ring(g,16,.34,.055,1.38,.1,0,.05,c0,c1,0);
  ring(g,14,.30,.05,1.30,.1,0,.05,c0,c1,.2);
  g.add(G.sphere(.1,10,hx('#E8B71F'),1,.55,1),M.T(0,.04,0));
  return g;}
function peony(a,b){var c0=hx(a),c1=hx(b),g=new Geo();
  g.add(G.sphere(.09,8,STEM),M.T(0,.0,0));
  var rings=[[5,.24,.12,.05,-.4],[6,.30,.16,.3,-.3],[7,.36,.2,.6,-.1],[8,.40,.23,.9,.1],[9,.42,.24,1.2,.2],[10,.42,.24,1.4,.25]];
  rings.forEach(function(r,i){ring(g,r[0],r[1],r[2],r[3],r[4],.4,.03+i*.012,mixc(c0,[1,1,1],i*.03),mixc(c1,c0,.2*i/5),i*.4);});
  return g;}
function lav(a,b){var c0=hx(a),c1=hx(b),g=new Geo(),pts=[];
  for(var i=0;i<=6;i++)pts.push([0,i*.11,0]);
  g.add(G.tube(pts,function(){return .014;},5,hx('#5E8A57')));
  for(var k=0;k<22;k++){var y=.22+k*.022,an=k*2.4;
    g.add(G.sphere(.036,6,mixc(c0,c1,k/22)),M.T(Math.cos(an)*.038,y,Math.sin(an)*.038));}
  g.add(G.sphere(.03,6,c1),M.T(0,.7,0));
  return g;}
function euc(a,b){var c0=hx(a),c1=hx(b),g=new Geo(),pts=[];
  for(var i=0;i<=8;i++)pts.push([0,i*.1,Math.sin(i*.5)*.03]);
  g.add(G.tube(pts,function(t){return .016*(1-t*.6);},5,hx('#5F8570')));
  for(var k=0;k<11;k++){var y=.15+k*.075,an=k*2.5;
    g.add(G.sphere(.1,8,mixc(c0,c1,(k%3)/3),1,.1,.8),M.C(M.T(0,y,0),M.RY(an),M.T(0,0,.1),M.RX(-.45)));}
  g.add(G.sphere(.09,8,c1,1,.1,.8),M.C(M.T(0,.95,0),M.RX(-1.2)));
  return g;}
function fern(a,b){var c0=hx(a),c1=hx(b),g=new Geo();
  for(var k=0;k<9;k++){var an=k*2.4,t=k/9;
    g.add(petal(.55-.02*k,.1,.35,.2,c0,c1),M.C(M.RY(an),M.T(0,.08+t*.35,.0),M.RX(.5+t*.5)));}
  g.add(petal(.6,.1,.0,.2,c0,c1),M.T(0,0,0));
  return g;}

var TYPES={
  rose:{name:'Rose',price:5.5,green:false,drop:0,colors:{Red:['#A80F2C','#E04A5F'],Blush:['#E3909F','#F8D3DC'],Cream:['#E7CF98','#FFF3D6']},make:rose},
  tulip:{name:'Tulip',price:3.5,green:false,drop:.1,colors:{Pink:['#D63A74','#F7A8C2'],Yellow:['#E0A81A','#F8DD7A'],Plum:['#5F2670','#A765B5']},make:tulip},
  peony:{name:'Peony',price:7,green:false,drop:.05,colors:{Pink:['#E0709A','#F9C6D8'],Coral:['#EC7E60','#FAC2A8']},make:peony},
  daisy:{name:'Daisy',price:2.5,green:false,drop:.15,colors:{White:['#ECECE6','#FFFFFF'],Peach:['#F2A57A','#FFD9BD']},make:daisy},
  lav:{name:'Lavender',price:3,green:false,drop:.05,colors:{Purple:['#6F4BAA','#B79BE0']},make:lav},
  euc:{name:'Eucalyptus',price:2.5,green:true,drop:0,colors:{Silver:['#7DA190','#B9D0C3']},make:euc},
  fern:{name:'Ruscus',price:2,green:true,drop:0,colors:{Green:['#2D6A4A','#56A07A']},make:fern}
};
var ORDER=['rose','peony','tulip','daisy','lav','euc','fern'];
var WRAPS={Kraft:['#C89F6B','#E8CFA6'],Lilac:['#9E86C9','#D9CCF0'],Ink:['#2B2540','#5A5178'],Blush:['#E8B7C4','#F9E2E8']};
var RIBBONS={Pink:'#C2255C',Green:'#2F6B4F',Gold:'#D4A63C',White:'#F6F3F0'};

function Bouquet(canvas,opt){
  opt=opt||{};
  var E=this.E=G.create(canvas,{auto:opt.auto===undefined?.3:opt.auto});
  if(!E){this.fail=true;return;}
  E.cam.dist=opt.dist||7.4;E.cam.target=[0,1.3,0];E.cam.pitch=.2;E.cam.fov=.62;
  E.fit=1.0;
  this.items=[];this.wrap='Lilac';this.ribbon='Pink';this.shadow=null;this.wrapMesh=null;this.bowMesh=null;
  this.buildStatic();
  var me=this;
  E.onFrame=function(dt,t){me.frame(dt,t);};
  this.frame(0,0);E.start();
}
Bouquet.prototype.buildStatic=function(){
  var E=this.E,w=WRAPS[this.wrap],c0=hx(w[0]),c1=hx(w[1]);
  var sh=G.lathe([[0,-.36],[1.15,-.36]],36,[.15,.1,.2]);this.shadow=E.mesh(sh);
  var cone=G.lathe([[.05,-.35],[.3,.45],[.55,.95],[.74,1.18,1],[.7,1.19],[.52,.93],[.27,.44],[.03,-.33]],40,function(r,y,i){return mixc(c0,c1,i>=3?.55:.1+Math.max(0,y)*.2);});
  this.wrapMesh=E.mesh(cone);
  var rb=hx(RIBBONS[this.ribbon]),bow=new Geo();
  var ry=.3,rr=.05+(ry+.35)*.3+.01;
  bow.add(G.lathe([[rr+.03,ry-.07,1],[rr+.03,ry+.07,1],[rr,ry+.07]],40,rb));
  bow.add(G.lathe([[rr+.03,ry-.07],[rr+.03,ry+.07]],40,rb));
  bow.add(G.sphere(.07,8,rb),M.T(0,ry,rr+.07));
  bow.add(G.sphere(.14,8,rb,1,.55,.45),M.C(M.T(-.14,ry,rr+.1),M.RZ(.5)));
  bow.add(G.sphere(.14,8,rb,1,.55,.45),M.C(M.T(.14,ry,rr+.1),M.RZ(-.5)));
  bow.add(G.sphere(.05,6,rb,.5,2.6,.5),M.C(M.T(-.05,ry-.2,rr+.09),M.RZ(.15)));
  bow.add(G.sphere(.05,6,rb,.5,2.6,.5),M.C(M.T(.05,ry-.2,rr+.09),M.RZ(-.15)));
  this.bowMesh=E.mesh(bow);
};
Bouquet.prototype.setStyle=function(wrap,ribbon){
  if(wrap)this.wrap=wrap;if(ribbon)this.ribbon=ribbon;
  var E=this.E,gl=E.gl;[this.wrapMesh,this.bowMesh,this.shadow].forEach(function(m){gl.deleteBuffer(m.vb);gl.deleteBuffer(m.ib);});
  this.buildStatic();
};
Bouquet.prototype.slotFor=function(green){
  var used={};this.items.forEach(function(it){if(it.green===green)used[it.slot]=1;});
  var s=0;while(used[s])s++;return s;
};
Bouquet.prototype.place=function(type,slot){
  var T=TYPES[type],g=T.green,ga=2.39996,H;
  if(!g){var r=.2*Math.sqrt(slot+.35),an=slot*ga,y=2.28-.5*r*r-T.drop;H=[Math.cos(an)*r,y,Math.sin(an)*r];}
  else{var an2=slot*ga+.6,r2=.78+(slot%3)*.1,y2=1.35+(slot%2)*.18;H=[Math.cos(an2)*r2,y2,Math.sin(an2)*r2];}
  return H;
};
Bouquet.prototype.buildItem=function(type,color,slot){
  var T=TYPES[type],H=this.place(type,slot),col=T.colors[color]||T.colors[Object.keys(T.colors)[0]];
  var ctrl=[H[0]*.12,H[1]*.5,H[2]*.12],pts=[];
  for(var i=0;i<=14;i++){var t=i/14,a=(1-t)*(1-t),b=2*(1-t)*t,c=t*t;
    pts.push([ctrl[0]*b+H[0]*c,ctrl[1]*b+H[1]*c,ctrl[2]*b+H[2]*c]);}
  var d=[H[0]-ctrl[0],H[1]-ctrl[1],H[2]-ctrl[2]],l=Math.hypot(d[0],d[1],d[2]);d=[d[0]/l,d[1]/l,d[2]/l];
  var pitch=Math.acos(Math.max(-1,Math.min(1,d[1]))),az=Math.atan2(d[0],d[2]);
  var geo=new Geo();
  if(!T.green&&type!=='lav'||false)geo.add(G.tube(pts,function(t){return .03-.008*t;},6,STEM));
  else geo.add(G.tube(pts,function(t){return .026-.008*t;},6,type==='lav'?hx('#5E8A57'):hx('#4F7A62')));
  geo.add(T.make(col[0],col[1]),M.C(M.T(H[0],H[1],H[2]),M.RY(az),M.RX(pitch),M.S(1.35)));
  return geo;
};
Bouquet.prototype.add=function(type,color,instant){
  var T=TYPES[type];if(!T||this.items.length>=30)return false;
  var slot=this.slotFor(T.green),geo=this.buildItem(type,color,slot);
  this.items.push({type:type,color:color,green:T.green,slot:slot,mesh:this.E.mesh(geo),born:instant?-9:performance.now()/1000,dead:0});
  return true;
};
Bouquet.prototype.removeLast=function(type){
  for(var i=this.items.length-1;i>=0;i--){var it=this.items[i];if(it.type===type&&!it.dead){it.dead=performance.now()/1000;return true;}}
  return false;
};
Bouquet.prototype.count=function(type){var n=0;this.items.forEach(function(it){if(it.type===type&&!it.dead)n++;});return n;};
Bouquet.prototype.clear=function(){var me=this;this.items.forEach(function(it){if(!it.dead)it.dead=performance.now()/1000;});};
Bouquet.prototype.total=function(){var s=0,n=0;this.items.forEach(function(it){if(!it.dead){s+=TYPES[it.type].price;n++;}});return {stems:n,price:s+(n?8:0)};};
Bouquet.prototype.frame=function(dt,t){
  var E=this.E,gl=E.gl,now=performance.now()/1000;
  E.begin();
  E.draw(this.shadow,M.id(),{alpha:.18,flat:true,spec:0});
  var back=function(x){var c1=1.70158,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2);};
  var live=[];
  for(var i=0;i<this.items.length;i++){var it=this.items[i];
    var s=Math.min(1,(now-it.born)/.7);s=s<=0?0:back(s);
    if(it.dead){var k=Math.min(1,(now-it.dead)/.35);s*=1-k;if(k>=1){gl.deleteBuffer(it.mesh.vb);gl.deleteBuffer(it.mesh.ib);continue;}}
    live.push(it);
    if(s>.001)E.draw(it.mesh,M.S(s,s,s));}
  this.items=live;
  E.draw(this.wrapMesh,M.id(),{spec:.08});
  E.draw(this.bowMesh,M.id(),{spec:.3});
};
window.Bouquet=Bouquet;window.BQ={TYPES:TYPES,ORDER:ORDER,WRAPS:WRAPS,RIBBONS:RIBBONS};

/* ------- page wiring ------- */
function seed(b){
  [['peony','Pink'],['peony','Pink'],['rose','Blush'],['rose','Blush'],['rose','Cream'],['tulip','Pink'],['tulip','Pink'],['tulip','Plum'],
   ['daisy','White'],['daisy','White'],['lav','Purple'],['lav','Purple'],['euc','Silver'],['euc','Silver'],['euc','Silver'],['fern','Green'],['fern','Green']]
   .forEach(function(p){b.add(p[0],p[1],true);});
}
var hero=document.getElementById('heroCanvas');
if(hero){var hb=new Bouquet(hero,{dist:7.4,auto:.28});if(!hb.fail){seed(hb);window.__hero=hb;}else hero.hidden=true;}

var cv=document.getElementById('buildCanvas');
if(!cv)return;
var B=new Bouquet(cv,{dist:7.4,auto:.2});
if(B.fail){document.getElementById('nogl').hidden=false;cv.hidden=true;return;}
window.__bq=B;
var sel={};var rows=document.getElementById('rows');
ORDER.forEach(function(k){
  var T=TYPES[k],names=Object.keys(T.colors);sel[k]=names[0];
  var li=document.createElement('li');li.className='row';
  var dots=names.length>1?'<div class="dots" role="radiogroup" aria-label="'+T.name+' colour">'+names.map(function(n,i){return '<button type="button" role="radio" class="dot" aria-checked="'+(i===0)+'" data-c="'+n+'" aria-label="'+n+'" style="--c:'+T.colors[n][0]+'"></button>';}).join('')+'</div>':'<span class="dots solo">'+names[0]+'</span>';
  li.innerHTML='<div class="nm"><b>'+T.name+'</b><span>$'+T.price.toFixed(2)+' a stem</span></div>'+dots+
   '<div class="step"><button type="button" class="m" aria-label="Remove one '+T.name+'">−</button><output id="n_'+k+'">0</output><button type="button" class="p" aria-label="Add one '+T.name+'">+</button></div>';
  rows.appendChild(li);
  li.querySelectorAll('.dot').forEach(function(d){d.addEventListener('click',function(){sel[k]=d.dataset.c;li.querySelectorAll('.dot').forEach(function(x){x.setAttribute('aria-checked',x===d);});});});
  li.querySelector('.p').addEventListener('click',function(){B.add(k,sel[k]);sync();});
  li.querySelector('.m').addEventListener('click',function(){B.removeLast(k);sync();});
});
function chips(id,map,key){
  var box=document.getElementById(id);
  Object.keys(map).forEach(function(n,i){
    var c=typeof map[n]==='string'?map[n]:map[n][0];
    var b=document.createElement('button');b.type='button';b.className='sw';b.setAttribute('role','radio');b.setAttribute('aria-checked',i===0?'true':'false');b.setAttribute('aria-label',n);b.title=n;b.style.setProperty('--c',c);b.dataset.n=n;
    b.addEventListener('click',function(){box.querySelectorAll('.sw').forEach(function(x){x.setAttribute('aria-checked',x===b);});B.setStyle(key==='w'?n:null,key==='r'?n:null);sync();});
    box.appendChild(b);});
  box.querySelectorAll('.sw')[key==='w'?1:0].click();
}
chips('wraps',WRAPS,'w');chips('ribbons',RIBBONS,'r');
function sync(){
  ORDER.forEach(function(k){document.getElementById('n_'+k).textContent=B.count(k);});
  var t=B.total();document.getElementById('stems').textContent=t.stems;document.getElementById('price').textContent='$'+t.price.toFixed(2);
  var lines=[];ORDER.forEach(function(k){var n=B.count(k);if(n)lines.push(n+' x '+TYPES[k].name);});
  var body='Bouquet: '+(lines.join(', ')||'empty')+'\nWrap: '+B.wrap+'\nRibbon: '+B.ribbon+'\nEstimated total: $'+t.price.toFixed(2);
  document.getElementById('send').href='mailto:hello@marlowebloom.example?subject='+encodeURIComponent('Bouquet order')+'&body='+encodeURIComponent(body);
  document.getElementById('send').setAttribute('aria-disabled',t.stems?'false':'true');
}
document.getElementById('shuffle').addEventListener('click',function(){
  B.clear();var pool=['rose','rose','peony','tulip','tulip','daisy','lav','euc','euc','fern'];
  var n=9+Math.floor(Math.random()*8);
  for(var i=0;i<n;i++){var k=pool[Math.floor(Math.random()*pool.length)],T=TYPES[k],cs=Object.keys(T.colors);
    (function(k,c,d){setTimeout(function(){B.add(k,c);sync();},d);})(k,cs[Math.floor(Math.random()*cs.length)],i*70);}
  sync();
});
document.getElementById('clear').addEventListener('click',function(){B.clear();sync();});
['rose','peony','tulip','euc'].forEach(function(k,i){B.add(k,Object.keys(TYPES[k].colors)[0],true);});
B.add('rose','Blush',true);B.add('daisy','White',true);B.add('fern','Green',true);
sync();
var f=document.getElementById('f');
if(f)f.addEventListener('submit',function(e){e.preventDefault();var d=new FormData(f);
  location.href='mailto:hello@marlowebloom.example?subject='+encodeURIComponent('Flower enquiry')+'&body='+encodeURIComponent('Name: '+d.get('name')+'\nEmail: '+d.get('email')+'\n\n'+(d.get('msg')||''));});
})();
