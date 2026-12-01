(function(){
'use strict';
var G=GL,M=G.M,Geo=G.Geo,hx=G.hex,mixc=G.mixc,PI=Math.PI,N=8;
var FLAV={Vanilla:['#F0D79B','#FBF2E4'],Chocolate:['#6A3A24','#C99B6B'],Strawberry:['#F3A6B4','#D43A5E'],Lemon:['#F6E170','#FFF8C8'],Pistachio:['#B4D197','#EEF4DE']};
var FROST={Ivory:'#FFF6EA',Rose:'#F5B5C7',Pistachio:'#BEDDA6',Cocoa:'#55301F',Lilac:'#CDB8EC',Saffron:'#F2C14E'};
var GLAZE={Ivory:'#5A3321',Rose:'#B3174F',Pistachio:'#4C7A3A',Cocoa:'#F5B5C7',Lilac:'#6C4BA6',Saffron:'#8A4B16'};
var TOP=['Berries','Macarons','Candles','Flowers','Plain'];
var TIERS={1:[[1.4,.95]],2:[[1.55,.85],[1.0,.8]],3:[[1.6,.8],[1.15,.75],[.78,.7]]};
var BASE={1:48,2:96,3:150},SERVES={1:8,2:20,3:36};
var easeOut=function(x){return 1-Math.pow(1-x,3);};
var bounce=function(x){var n=7.5625,d=2.75;if(x<1/d)return n*x*x;if(x<2/d)return n*(x-=1.5/d)*x+.75;if(x<2.5/d)return n*(x-=2.25/d)*x+.9375;return n*(x-=2.625/d)*x+.984375;};
var clamp=function(x,a,b){return Math.max(a,Math.min(b,x));};
var sectorOf=function(a){a=((a%(2*PI))+2*PI)%(2*PI);return Math.floor(a/(2*PI/N))%N;};

function strawberry(){var g=new Geo(),red=hx('#D3243F');
  g.add(G.lathe([[0,0],[.05,.015],[.12,.09],[.15,.2],[.125,.3],[.07,.37],[0,.39]],10,function(r,y){return mixc(hx('#B5152D'),red,y*2.2);}));
  var gr=hx('#3E8A4B');for(var i=0;i<5;i++)g.add(G.sphere(.05,6,gr,1.7,.2,.55),M.C(M.RY(i*1.2566),M.T(.045,.385,0),M.RZ(.25)));
  return g;}
function berry(){var g=new Geo();g.add(G.sphere(.065,8,hx('#37479A')));g.add(G.sphere(.02,5,hx('#1F2A66')),M.T(0,.062,0));return g;}
function macaron(c){var g=new Geo(),col=hx(c);
  g.add(G.sphere(.17,10,col,1,.34,1),M.T(0,.03,0));g.add(G.sphere(.17,10,col,1,.34,1),M.T(0,.14,0));
  g.add(G.sphere(.15,10,hx('#FFF4E2'),1,.2,1),M.T(0,.085,0));return g;}
function candle(c){var g=new Geo(),col=hx(c);
  g.add(G.lathe([[.035,0],[.035,.42]],8,col));g.add(G.sphere(.04,6,hx('#FFD43F'),.8,1.9,.8),M.T(0,.5,0));return g;}
function bloom(c){var g=new Geo(),col=hx(c);
  for(var i=0;i<5;i++)g.add(G.sphere(.07,6,col,1,.28,1.5),M.C(M.RY(i*1.2566),M.T(.07,0,0)));
  g.add(G.sphere(.04,6,hx('#F2B31C'),1,.8,1),M.T(0,.02,0));return g;}
function leaf(){return G.sphere(.06,6,hx('#4B8F58'),1.8,.22,.8);}

function sectorGeo(R,y0,H,k,fc,top,sp,fl){
  var a0=k*2*PI/N,a1=(k+1)*2*PI/N,g=new Geo(),y1=y0+H;
  g.add(G.lathe([[R,y0],[R,y1-.05],[R-.06,y1],[0,y1]],4,function(r,y,i){return i<=1?fc:top;},a0,a1));
  var f=[0,.28,.36,.64,.72,1],cols=[sp,fl,sp,fl,sp];
  [a0,a1].forEach(function(a){var cs=Math.cos(a),sn=Math.sin(a);
    var P=function(r,y){return [r*cs,y,r*sn];};
    for(var j=0;j<5;j++){var ya=y0+H*f[j],yb=Math.min(y0+H*f[j+1],y1-.05);
      g.add(G.quad(P(0,ya),P(R-.07,ya),P(R-.07,yb),P(0,yb),cols[j]));
      g.add(G.quad(P(R-.07,ya),P(R,ya),P(R,yb),P(R-.07,yb),fc));}
    g.add(G.quad(P(0,y1-.05),P(R,y1-.05),P(R,y1),P(0,y1),fc));});
  return g;}

function biteScale(s){var sizes=[1,.72,.48,.24,0],sc=1;for(var b=0;b<4;b++){var tb=1.15+.55*b;if(s>=tb){var u=clamp((s-tb)/.2,0,1);sc=sizes[b]+(sizes[b+1]-sizes[b])*easeOut(u);}}return sc;}

function Cake(canvas,opt){
  opt=opt||{};
  var E=this.E=G.create(canvas,{auto:opt.auto===undefined?.16:opt.auto,amb:.8});
  if(!E){this.fail=true;return;}
  E.cam.dist=opt.dist||8.4;E.cam.target=[0,.9,0];E.cam.pitch=.3;E.cam.fov=.62;
  this.cfg={tiers:3,flavor:'Vanilla',frost:'Ivory',topper:'Berries',drip:true};
  this.tm=[];this.center=null;this.slices={};this.removed=0;this.born=performance.now()/1000;
  var me=this;
  var sh=G.lathe([[0,-.64],[2.9,-.64]],40,[.2,.1,.15]);this.shadow=E.mesh(sh);
  var st=new Geo();
  st.add(G.lathe([[0,-.62],[.95,-.62],[.95,-.55],[.16,-.4],[.16,-.2],[2.1,-.1,1],[2.1,0],[0,0]],48,function(r,y,i){return i>=5?hx('#E9BFCD'):hx('#D9A9BA');}));
  this.stand=E.mesh(st);
  var dp=G.lathe([[0,0],[.78,0],[.86,.05],[.0,.05]],32,hx('#F4F0F2'));this.dplate=E.mesh(dp);
  var fk=new Geo(),sil=hx('#CDD2DA');
  var neck=[];for(var i=0;i<=8;i++)neck.push([0,i*.07,i*.14*(1+i*.05)]);
  fk.add(G.tube(neck,function(){return .022;},6,sil));
  for(var t=-1;t<=1;t++)fk.add(G.tube([[t*.065,0,0],[t*.065,-.2,0],[t*.065,-.4,0]],function(u){return .016*(1-u*.4);},5,sil));
  fk.add(G.tube([[-.065,0,0],[.065,0,0]],function(){return .02;},5,sil));
  this.fork=E.mesh(fk);
  this.build();
  E.onFrame=function(dt,t){me.frame(dt,t);};
  this.frame(0,0);E.start();
  canvas.addEventListener('click',function(){if(E.moved>6)return;if(me.onTap)me.onTap();});
}
Cake.prototype.free=function(){var gl=this.E.gl,fr=function(m){if(m){gl.deleteBuffer(m.vb);gl.deleteBuffer(m.ib);}};
  this.tm.forEach(function(r){r.forEach(fr);});fr(this.center);this.tm=[];this.center=null;};
Cake.prototype.build=function(opt){
  var c=this.cfg,E=this.E,dims=TIERS[c.tiers],fl=FLAV[c.flavor],fc=hx(FROST[c.frost]),gz=hx(GLAZE[c.frost]);
  this.free();
  var y=0,tiers=[],tops=[];
  dims.forEach(function(d){tiers.push({R:d[0],H:d[1],y0:y});y+=d[1];});
  var topT=tiers[tiers.length-1],yt=topT.y0+topT.H;
  var geos=tiers.map(function(){var a=[];for(var k=0;k<N;k++)a.push(new Geo());return a;});
  tiers.forEach(function(t,i){
    var topc=c.drip?gz:mixc(fc,[1,1,1],.35);
    for(var k=0;k<N;k++)geos[i][k].add(sectorGeo(t.R,t.y0,t.H,k,fc,topc,hx(fl[0]),hx(fl[1])));
    if(c.drip){var n=16;for(var j=0;j<n;j++){var an=(j+.5)*2*PI/n,L=.1+.17*Math.pow(Math.sin(j*1.9+i),2)+.05*(j%2);
      geos[i][sectorOf(an)].add(G.sphere(.06,6,gz,1,L/.06,.8),M.T(Math.cos(an)*(t.R+.008),t.y0+t.H-L+.02,Math.sin(an)*(t.R+.008)));}}
  });
  var cg=new Geo(),topGeo=geos[geos.length-1],Rt=topT.R;
  var put=function(g,ang,r,pos,m){var gx=Math.cos(ang)*r,gz2=Math.sin(ang)*r;topGeo[sectorOf(ang)].add(g,M.C(M.T(gx,yt+(pos||0),gz2),m||M.id()));};
  var ring=function(n,r,fn){for(var j=0;j<n;j++){var an=j*2*PI/n+.2;fn(j,an,r);}};
  var tp=c.topper;
  if(tp==='Berries'){
    ring(10,Rt-.2,function(j,an,r){put(j%2?berry():strawberry(),an,r,j%2?.06:0,M.RZ(j%2?0:.2));});
    [[0,0],[.16,.1],[-.14,.12]].forEach(function(p,i){cg.add(strawberry(),M.C(M.T(p[0],yt,p[1]),M.RY(i*2),M.RZ(.15)));});
    for(var i=0;i<3;i++)cg.add(leaf(),M.C(M.T(Math.cos(i*2.1)*.22,yt+.02,Math.sin(i*2.1)*.22),M.RY(-i*2.1)));
    cg.add(berry(),M.T(.0,yt+.06,.26));
  }else if(tp==='Macarons'){
    var mc=['#F4A1BE','#B7D99A','#F7D77A','#BFA8EA','#F7B58B'];
    ring(8,Rt-.22,function(j,an,r){put(macaron(mc[j%5]),an,r,.0,M.C(M.RY(-an),M.RZ(0)));});
    cg.add(macaron('#F4A1BE'),M.T(0,yt,0));cg.add(macaron('#B7D99A'),M.C(M.T(0,yt+.22,0),M.S(.8)));cg.add(macaron('#F7D77A'),M.C(M.T(0,yt+.42,0),M.S(.6)));
  }else if(tp==='Candles'){
    var cc=['#F5B5C7','#FFF6EA','#BFA8EA','#B7D99A','#F7D77A'];
    ring(5,Rt-.28,function(j,an,r){put(candle(cc[j]),an,r,0);});
    cg.add(candle('#B3174F'),M.T(0,yt,0));
  }else if(tp==='Flowers'){
    var fcs=['#FFFFFF','#F7B8CF','#E9D3FF'];
    ring(9,Rt-.22,function(j,an,r){put(bloom(fcs[j%3]),an,r,.01,M.RY(j));});
    ring(9,Rt-.22,function(j,an,r){put(leaf(),an+.2,r+.02,.0,M.RY(-an));});
    cg.add(bloom('#FFFFFF'),M.C(M.T(0,yt+.01,0),M.S(1.4)));cg.add(bloom('#F7B8CF'),M.T(.2,yt+.01,.12));cg.add(bloom('#E9D3FF'),M.T(-.18,yt+.01,.1));
  }
  var me=this;
  this.tm=geos.map(function(row){return row.map(function(g){return E.mesh(g);});});
  this.center=E.mesh(cg);this.tiers=tiers;this.yt=yt;
  this.slices={};this.removed=0;this.cutT=0;this.born=performance.now()/1000;
  if(this.onChange)this.onChange();
};
Cake.prototype.remaining=function(){return N-this.removed;};
Cake.prototype.slice=function(){
  if(this.removed>=N)return false;
  var c=this.E.cam,phi=Math.atan2(Math.cos(c.yaw),Math.sin(c.yaw)),best=-1,bd=9;
  for(var k=0;k<N;k++){if(this.slices[k])continue;var mid=(k+.5)*2*PI/N,d=Math.abs(Math.atan2(Math.sin(mid-phi),Math.cos(mid-phi)));if(d<bd){bd=d;best=k;}}
  if(best<0)return false;
  this.slices[best]={t0:performance.now()/1000,a:(best+.5)*2*PI/N};this.removed++;
  if(this.removed===3)this.cutT=performance.now()/1000;
  if(this.onChange)this.onChange();return true;
};
Cake.prototype.frame=function(dt,t){
  var E=this.E,now=performance.now()/1000,me=this;
  E.begin();
  E.draw(this.shadow,M.id(),{alpha:.22,flat:true,spec:0});
  E.draw(this.stand,M.id(),{spec:.3});
  var age=now-this.born,tl=this.tiers,done=true;
  var drop=function(i){var x=clamp((age-.22*i)/.8,0,1);if(x<1)done=false;return x<=0?6:(1-bounce(x))*5;};
  var cakeY=drop(tl.length-1);
  for(var i=0;i<tl.length;i++){var dy=drop(i),mt=M.T(0,dy,0);
    for(var k=0;k<N;k++){
      var sl=this.slices[k];
      if(!sl){E.draw(this.tm[i][k],mt,{spec:.12});continue;}
      var r0=(tl[0].R)*.55,mid=sl.a,cx=Math.cos(mid),cz=Math.sin(mid),cy=this.yt*.5;
      var s=now-sl.t0,pmove=easeOut(clamp(s/.7,0,1)),P=2.6;
      var tx=cx*(r0+(P-r0)*pmove),tz=cz*(r0+(P-r0)*pmove),ty=cy+Math.sin(Math.PI*pmove)*.5-pmove*0;
      var sc2=biteScale(s);
      var m=M.C(M.T(tx,ty+dy,tz),M.S(sc2),M.T(-cx*r0,-cy,-cz*r0));
      if(sc2>.01)E.draw(this.tm[i][k],m,{spec:.12});
    }}
  var cs=this.cutT?Math.max(0,1-(now-this.cutT)*3):1;
  if(cs>.01)E.draw(this.center,M.C(M.T(0,cakeY,0),M.S(cs)),{spec:.15});
  /* dessert plate and fork for each slice in progress */
  var lastP=null;
  for(var q=0;q<N;q++){var sl2=this.slices[q];if(!sl2)continue;
    var s2=now-sl2.t0,cx2=Math.cos(sl2.a),cz2=Math.sin(sl2.a),end=1.15+.55*3+.45;
    if(s2>end){continue;}
    var pa=clamp(s2/.5,0,1)*(1-clamp((s2-(end-.3))/.3,0,1));
    E.draw(this.dplate,M.C(M.T(cx2*2.6,.0,cz2*2.6),M.S(pa,1,pa)),{spec:.4});
    var d=0;for(var b3=0;b3<4;b3++){var tb3=1.15+.55*b3-.28,u3=(s2-tb3)/.58;if(u3>0&&u3<1)d=Math.sin(Math.PI*u3);}
    var fy=.0+.95-.7*d+ (1-clamp((s2-.5)/.4,0,1))*.8;
    E.draw(this.fork,M.C(M.T(cx2*2.6,fy,cz2*2.6),M.RY(Math.PI/2-sl2.a),M.S(clamp((s2-.4)/.3,0,1)*(1-clamp((s2-(end-.2))/.2,0,1)))),{spec:.7});
  }
  /* settle: free finished slices to keep the removed state */
};
window.Cake=Cake;window.CK={FLAV:FLAV,FROST:FROST,TOP:TOP,BASE:BASE,SERVES:SERVES,N:N};

/* ---------- page wiring ---------- */
var hc=document.getElementById('heroCanvas');
var H=hc&&new Cake(hc,{dist:9.6,auto:.14});
var btn=document.getElementById('slice'),left=document.getElementById('left');
if(H&&H.fail){hc.hidden=true;H=null;}
if(H){
  window.__hero=H;
  var upd=function(){var r=H.remaining();left.textContent=r+' of '+CK.N+' slices left';btn.textContent=r?'Take a slice':'Bake another';};
  H.onChange=upd;upd();
  var act=function(){if(H.remaining()){H.slice();}else{H.build();}};
  btn.addEventListener('click',act);H.onTap=act;
}

var cv=document.getElementById('cfgCanvas');
if(!cv)return;
var C=new Cake(cv,{dist:8.6,auto:.2});
if(C.fail){document.getElementById('nogl').hidden=false;cv.hidden=true;return;}
window.__cfg=C;
function chips(id,map,key,fmt){
  var box=document.getElementById(id);
  Object.keys(map).forEach(function(n){
    var b=document.createElement('button');b.type='button';b.className='sw';b.setAttribute('role','radio');b.setAttribute('aria-label',n);b.title=n;b.dataset.v=n;
    b.style.setProperty('--c',fmt(map[n]));
    b.addEventListener('click',function(){C.cfg[key]=n;C.build();sync();});box.appendChild(b);});
}
chips('flav',FLAV,'flavor',function(v){return v[0];});
chips('frost',FROST,'frost',function(v){return v;});
function tierBtns(){document.querySelectorAll('#tiers button').forEach(function(b){b.addEventListener('click',function(){C.cfg.tiers=+b.dataset.v;C.build();sync();});});}
function topBtns(){var box=document.getElementById('topper');TOP.forEach(function(n){var b=document.createElement('button');b.type='button';b.className='pill';b.setAttribute('role','radio');b.textContent=n;b.dataset.v=n;b.addEventListener('click',function(){C.cfg.topper=n;C.build();sync();});box.appendChild(b);});}
tierBtns();topBtns();
document.getElementById('drip').addEventListener('click',function(){C.cfg.drip=!C.cfg.drip;C.build();sync();});
var PRE={'Pistachio rose':{tiers:3,flavor:'Pistachio',frost:'Rose',topper:'Flowers',drip:false},'Midnight cocoa':{tiers:2,flavor:'Chocolate',frost:'Cocoa',topper:'Berries',drip:true},'Lemon berry':{tiers:2,flavor:'Lemon',frost:'Ivory',topper:'Berries',drip:false},'Strawberry cloud':{tiers:3,flavor:'Strawberry',frost:'Rose',topper:'Macarons',drip:true},'Lilac candles':{tiers:1,flavor:'Vanilla',frost:'Lilac',topper:'Candles',drip:false}};
var pb=document.getElementById('presets');
Object.keys(PRE).forEach(function(n){var b=document.createElement('button');b.type='button';b.className='pill alt';b.textContent=n;b.addEventListener('click',function(){Object.assign(C.cfg,PRE[n]);C.build();sync();});pb.appendChild(b);});
function sync(){
  var c=C.cfg;
  var mark=function(sel,test){document.querySelectorAll(sel).forEach(function(b){b.setAttribute('aria-checked',test(b)?'true':'false');});};
  mark('#flav .sw',function(b){return b.dataset.v===c.flavor;});mark('#frost .sw',function(b){return b.dataset.v===c.frost;});
  mark('#tiers button',function(b){return +b.dataset.v===c.tiers;});mark('#topper .pill',function(b){return b.dataset.v===c.topper;});
  var dr=document.getElementById('drip');dr.setAttribute('aria-pressed',c.drip?'true':'false');dr.textContent=c.drip?'Glaze drip: on':'Glaze drip: off';
  var price=CK.BASE[c.tiers]+(c.drip?8:0)+(c.topper==='Plain'?0:12);
  document.getElementById('price').textContent='$'+price;document.getElementById('serves').textContent='Serves about '+CK.SERVES[c.tiers];
  var body='Cake: '+c.tiers+' tier(s), '+c.flavor+' sponge, '+c.frost+' frosting, '+c.topper+' topper, glaze drip '+(c.drip?'yes':'no')+'\nEstimated price: $'+price;
  document.getElementById('order').href='mailto:orders@saffronlane.example?subject='+encodeURIComponent('Cake order')+'&body='+encodeURIComponent(body);
}
C.cfg.tiers=2;C.cfg.flavor='Strawberry';C.cfg.frost='Rose';C.cfg.topper='Berries';C.cfg.drip=true;C.build();sync();
var f=document.getElementById('f');
if(f)f.addEventListener('submit',function(e){e.preventDefault();var d=new FormData(f);
  location.href='mailto:orders@saffronlane.example?subject='+encodeURIComponent('Order enquiry')+'&body='+encodeURIComponent('Name: '+d.get('name')+'\nEmail: '+d.get('email')+'\n\n'+(d.get('msg')||''));});
})();
