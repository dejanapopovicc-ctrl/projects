(function(){
'use strict';
var G=GL,M=G.M,Geo=G.Geo,hx=G.hex,mixc=G.mixc,PI=Math.PI,N=8;
var FLAV={Vanilla:['#F5E0AA','#FBF2E4'],Chocolate:['#6A3A24','#C99B6B'],Strawberry:['#F6B6C2','#D43A5E'],Lemon:['#F8E985','#FFF8C8'],Pistachio:['#CADFAA','#EEF4DE']};
var FROST={Ivory:'#FFF6EA',Rose:'#F5B5C7',Pistachio:'#BEDDA6',Cocoa:'#55301F',Lilac:'#CDB8EC',Saffron:'#F2C14E'};
var GLAZE={Ivory:'#5A3321',Rose:'#B3174F',Pistachio:'#4C7A3A',Cocoa:'#F5B5C7',Lilac:'#6C4BA6',Saffron:'#8A4B16'};
var TOP=['Berries','Macarons','Candles','Flowers','Plain'];
var TIERS={1:[[1.4,.95]],2:[[1.55,.85],[1.0,.8]],3:[[1.6,.8],[1.15,.75],[.78,.7]]};
var BASE={1:48,2:96,3:150},SERVES={1:8,2:20,3:36};
var easeOut=function(x){return 1-Math.pow(1-x,3);};
var bounce=function(x){var n=7.5625,d=2.75;if(x<1/d)return n*x*x;if(x<2/d)return n*(x-=1.5/d)*x+.75;if(x<2.5/d)return n*(x-=2.25/d)*x+.9375;return n*(x-=2.625/d)*x+.984375;};
var clamp=function(x,a,b){return Math.max(a,Math.min(b,x));};
var sectorOf=function(a,n){a=((a%(2*PI))+2*PI)%(2*PI);return Math.floor(a/(2*PI/n))%n;};

var hash=function(i,j){var s=Math.sin(i*12.9898+j*78.233)*43758.5453;return s-Math.floor(s);};
var tint=function(c,k){return [clamp(c[0]*k,0,1),clamp(c[1]*k,0,1),clamp(c[2]*k,0,1)];};
var SB=[[0,0],[.05,.015],[.12,.09],[.15,.2],[.125,.3],[.07,.37],[0,.39]];
var sbR=function(y){for(var i=0;i<SB.length-1;i++){var a=SB[i],b=SB[i+1];if(y<=b[1]||i===SB.length-2){var t=(y-a[1])/((b[1]-a[1])||1);return a[0]+(b[0]-a[0])*clamp(t,0,1);}}return 0;};
function strawberry(){var g=new Geo(),red=hx('#C8102E');
  g.add(G.lathe(SB,20,function(r,y){return mixc(hx('#9E0F26'),mixc(red,hx('#E5384F'),.35),clamp(y*2.6,0,1));}));
  var gr=hx('#3E8A4B');for(var i=0;i<7;i++)g.add(G.sphere(.05,8,mixc(gr,hx('#5CA85F'),i%2*.5),1.8,.16,.45),M.C(M.RY(i*.897),M.T(.045,.385,0),M.RZ(.35-.1*(i%2))));
  g.add(G.sphere(.014,6,hx('#6B8F3A'),.8,3,.8),M.T(0,.41,0));
  for(var k=0;k<34;k++){var y=.04+.32*(k+.5)/34,an=k*2.399,r=sbR(y)*.995;var cx=Math.cos(an),cz=Math.sin(an);
    g.add(G.sphere(.016,6,hx('#8E0C20'),1,.7,1),M.C(M.T(cx*r,y,cz*r),M.RY(-an)));
    g.add(G.sphere(.008,4,hx('#E8CB6E'),.9,1.3,.9),M.C(M.T(cx*(r+.004),y,cz*(r+.004)),M.RY(-an)));}
  return g;}
function berry(){var g=new Geo();g.add(G.sphere(.065,10,hx('#3A4AA0')));g.add(G.sphere(.065,10,hx('#8E9BD6'),.75,.7,.75),M.T(.0,.012,0));g.add(G.sphere(.02,5,hx('#1D2766')),M.T(0,.06,0));return g;}
function macaron(c){var g=new Geo(),col=hx(c);
  g.add(G.sphere(.17,14,col,1,.32,1),M.T(0,.03,0));g.add(G.sphere(.17,14,col,1,.32,1),M.T(0,.15,0));
  g.add(G.sphere(.155,12,hx('#FFF1DA'),1,.22,1),M.T(0,.09,0));
  g.add(G.lathe([[.17,.0],[.18,.02],[.17,.04]],14,tint(col,.82)),M.T(0,.012,0));g.add(G.lathe([[.17,.0],[.18,.02],[.17,.04]],14,tint(col,.82)),M.T(0,.136,0));return g;}
function candle(c){var g=new Geo(),col=hx(c);
  g.add(G.lathe([[.034,0],[.034,.42]],10,col));
  for(var i=0;i<4;i++)g.add(G.lathe([[.0345,i*.1],[.0345,i*.1+.04]],10,hx('#FFFFFF')));
  g.add(G.sphere(.03,6,hx('#3A2A20'),.4,1.4,.4),M.T(0,.43,0));
  g.add(G.sphere(.045,8,hx('#FFB52E'),.85,2.0,.85),M.T(0,.52,0));g.add(G.sphere(.025,6,hx('#FFF0A0'),.8,1.8,.8),M.T(0,.51,0));return g;}
function bloom(c){var g=new Geo(),col=hx(c),N=16;
  for(var k=0;k<N;k++){var t=k/(N-1),rk=.06*(1-t)+.006,h=.06+.05*t,w=.135-.07*t,lean=.5*Math.pow(1-t,1.3)-.16,bul=.024+.012*(1-t),fl=.02*(1-t),th=k*2.4,y0=.004+.014*t;
    g.add(G.grid(9,6,function(u,v){var e=2*u-1,x=bul*v*(1-e*e)+fl*v*v*v,y=v*h-.006*e*e*v,z=e*.5*w*(1-.25*v);return [x,y,z];},
      function(u,v){var e=2*u-1,hi=Math.pow(Math.abs(e),3)*.12*v;return mixc(mixc(col,[0,0,0],.07*(1-v)),[1,1,1],Math.min(.35,.06+.18*v*v+hi));}),
      M.C(M.RY(th),M.T(rk,y0,0),M.RZ(-lean)));}
  g.add(G.sphere(.032,8,mixc(col,[1,1,1],.08),1,1.1,1),M.T(0,.045,0));g.add(G.sphere(.075,10,mixc(col,[0,0,0],.08),1,.45,1),M.T(0,.02,0));
  return g;}
function leaf(){var g=new Geo(),gc=hx('#4B8F58');
  g.add(G.grid(8,8,function(u,v){var e=2*u-1,wd=.5*.11*Math.pow(Math.sin(Math.PI*Math.min(1,v*.97+.015)),.75),x=v*.24,y=.045*Math.sin(v*2.1)-.012*e*e*(0.4+v)-.035*v*v,z=e*wd;return [x,y,z];},
    function(u,v){var e=Math.abs(2*u-1),rib=Math.max(0,1-e*8)*.25;return mixc(mixc(gc,[0,0,0],.15*(1-v)),[1,1,1],rib+.1*v);}));
  return g;}
function rosette(c){var g=new Geo(),col=hx(c);
  for(var i=0;i<4;i++)g.add(G.sphere(.13-.028*i,10,mixc(col,[1,1,1],.1*i),1,.5,1),M.C(M.T(0,.04+.065*i,0),M.RY(i*.8)));
  return g;}
var BEAD=G.sphere(.05,6,[1,1,1],1,.8,1);
function beads(g,R,y,r,n,col,seed){for(var i=0;i<n;i++){var an=i*2*PI/n;
  g.push({an:an,m:M.C(M.T(Math.cos(an)*R,y,Math.sin(an)*R),M.S(r/.05)),c:tint(col,.97+.05*hash(i,seed))});}}
var beadGeo=function(c){var gg=new Geo();gg.add(G.sphere(.05,12,c,1,.8,1));return gg;};

function profile(R,y0,H){var lip=.07,y1=y0+H,pts=[[R,y0]];
  for(var i=1;i<=6;i++)pts.push([R,y0+(H-lip)*i/6]);
  for(var i2=1;i2<=5;i2++){var t=i2/5*PI/2;pts.push([R-lip+Math.cos(t)*lip,y1-lip+Math.sin(t)*lip]);}
  for(var i3=1;i3<=6;i3++)pts.push([(R-lip)*(1-i3/6),y1]);
  return pts;}
function sectorGeo(R,y0,H,k,fc,top,sp,fl,nextR,ti,n){
  var a0=k*2*PI/n,a1=(k+1)*2*PI/n,g=new Geo(),y1=y0+H,pts=profile(R,y0,H),nr=Math.round(R*20);
  var wall=G.grid(pts.length-1,8,function(u,v){var idx=Math.round(u*(pts.length-1)),p=pts[idx],a=a0-.002+(a1-a0+.004)*v;
      var rr=p[0]*(idx<=6?1+.011*Math.sin(a*nr)*(idx===0?.4:1):1);return [rr*Math.cos(a),p[1],rr*Math.sin(a)];},
    function(u,v){var idx=Math.round(u*(pts.length-1)),p=pts[idx],a=a0+(a1-a0)*v,nz=.965+.07*hash(Math.floor(a*40),idx);
      if(idx<=11){var ao=idx<=6?.9+.1*clamp((p[1]-y0)/.3,0,1):1;return tint(fc,nz*ao);}
      var dk=nextR&&p[0]>nextR-.02&&p[0]<nextR+.16?.9:1;return tint(top,(.99+.02*hash(idx,3))*dk);});
  for(var ri=0;ri<=pts.length-1;ri++)for(var ci=0;ci<=8;ci+=8){var ang=a0+(a1-a0)*ci/8,o=(ri*9+ci)*9+3,nn;
    if(ri<=6)nn=[Math.cos(ang),0,Math.sin(ang)];else if(ri<=11){var tt=(ri-6)/5*PI/2;nn=[Math.cos(tt)*Math.cos(ang),Math.sin(tt),Math.cos(tt)*Math.sin(ang)];}else nn=[0,1,0];
    wall.v[o]=nn[0];wall.v[o+1]=nn[1];wall.v[o+2]=nn[2];}
  g.add(wall);
  var f=[0,.28,.36,.64,.72,1],cols=[sp,fl,sp,fl,sp];
  [a0,a1].forEach(function(a,ai){var cs=Math.cos(a),sn=Math.sin(a);
    var P=function(r,y){return [r*cs,y,r*sn];};
    for(var j=0;j<5;j++){var ya=y0+H*f[j],yb=Math.min(y0+H*f[j+1],y1-.06),col=cols[j];
      g.add(G.grid(7,1,function(u,v){return P(u*(R-.075),ya+(yb-ya)*v);},function(u,v){return tint(col,.93+.12*hash(Math.floor(u*40)+ai*7+k,j*3+Math.floor(v*3)));}));
      g.add(G.quad(P(R-.075,ya),P(R,ya),P(R,yb),P(R-.075,yb),fc));}
    g.add(G.quad(P(0,y1-.06),P(R,y1-.06),P(R,y1),P(0,y1),fc));});
  return g;}

function biteScale(s){var N=8,sc=1;for(var b=0;b<N;b++){var tb=1.1+.38*b;if(s>=tb){var u=clamp((s-tb)/.3,0,1);sc=1-(b+easeOut(u))/N;}}return Math.max(sc,0);}

function makeFork(){
  var sil=hx('#D4D8DE'),fk=new Geo();
  var flat=function(pts,rf){return new Geo().add(G.tube(pts,rf,8,sil),M.S(1,.28,1));};
  var handle=[];for(var i=0;i<=10;i++)handle.push([0,0,.55+i*.1]);
  fk.add(flat(handle,function(t){return .035+.06*Math.sin(t*1.5)*t;}));
  var neck=[];for(var i2=0;i2<=6;i2++)neck.push([0,0,.04+i2*.085]);
  fk.add(flat(neck,function(t){return .1-.065*t;}));
  fk.add(flat([[-.12,0,0],[-.06,0,-.01],[.06,0,-.01],[.12,0,0]],function(){return .035;}));
  for(var t=-1.5;t<=1.5;t+=1){var x=t*.085;fk.add(flat([[x,0,-.01],[x,0,-.2],[x,0,-.4]],function(u){return .026-.016*u*u;}));}
  return fk;}

function Cake(canvas,opt){
  opt=opt||{};
  var E=this.E=G.create(canvas,{auto:opt.auto===undefined?.16:opt.auto,amb:.74});
  if(!E){this.fail=true;return;}
  E.cam.dist=opt.dist||8.4;E.cam.target=[0,opt.ty===undefined?.7:opt.ty,0];E.cam.pitch=.3;E.cam.fov=.62;
  E.fit=.8;
  this.cfg={tiers:3,layers:[{flavor:'Vanilla',frost:'Ivory'},{flavor:'Vanilla',frost:'Ivory'},{flavor:'Vanilla',frost:'Ivory'}],topper:'Berries',drip:true};
  this.precut=!!opt.precut;this.loading=!!opt.assets;this.tm=[];this.center=null;this.slices={};this.removed=0;this.born=performance.now()/1000;
  var me=this;
  this.pshadow=E.mesh(G.lathe([[0,-.6],[1.05,-.6]],28,[.12,.04,.08]));
  this.shadow=E.mesh(G.lathe([[0,-.63],[2.45,-.63]],40,[.12,.04,.08]));
  var st=new Geo();
  st.add(G.lathe([[0,-.62],[.95,-.62],[.95,-.55],[.2,-.42],[.2,-.2],[2.1,-.1,1],[2.1,0],[0,0]],56,function(r,y,i){return i>=5?hx('#F6F1F3'):hx('#E8DCE1');}));
  this.stand=E.mesh(st);
  this.dplate=E.mesh(G.lathe([[0,0],[.74,0],[.86,.07],[.86,.08],[.0,.04]],40,hx('#F6F2F4')));
  this.fork=E.mesh(makeFork());
  this.build();
  E.onFrame=function(dt,t){me.frame(dt,t);};
  this.frame(0,0);E.start();
  canvas.addEventListener('click',function(){if(E.moved>6)return;if(me.onTap)me.onTap();});
}
Cake.prototype.free=function(){var E=this.E,gl=E.gl,fr=function(m){if(m){if(E.disposeMesh){E.disposeMesh(m);}else{gl.deleteBuffer(m.vb);gl.deleteBuffer(m.ib);}}};
  this.tm.forEach(function(r){r.forEach(fr);});fr(this.center);this.tm=[];this.center=null;};
Cake.prototype.freeProps=function(){var E=this.E;this.cr=[];if(this.cm)this.cm.count=0;(this.propObjs||[]).forEach(function(o){E.scene.remove(o);});this.propObjs=[];this.props=[];};
Cake.prototype.makeProps=function(){var E=this.E,AS=this.AS||{},me=this;this.propObjs=[];(this.props||[]).forEach(function(p){var t=AS[p.a];if(!t||!E.scene)return;var o=t.clone(true);o.matrixAutoUpdate=false;o.visible=false;E.scene.add(o);p.o=o;me.propObjs.push(o);});};
Cake.prototype.updCrumbs=function(now){var E=this.E,T=E.THREE;if(!E.three||!T)return;var me=this;
  if(!this.cm){this.cm=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:.95,metalness:0}),360);this.cm.count=0;this.cm.frustumCulled=false;this.cm.castShadow=true;this.cm.receiveShadow=true;E.scene.add(this.cm);this.cr=[];this.tmp=new T.Matrix4();this.tcl=new T.Color();}
  var cr=this.cr=this.cr||[];
  for(var key in this.slices){var sl=this.slices[key];if(sl.st||!sl.bites||!sl.pm)continue;var s=now-sl.t0;if(s>sl.end)continue;
    sl.bites.forEach(function(b){if(b.sp||s<b.t+.12)return;b.sp=1;var m=sl.pm,c=b.c,n=6+Math.floor(5*Math.random()),sp=me.tc[sl.tier];
      for(var k=0;k<n;k++){var jx=(Math.random()-.5)*b.r*1.2,jy=(Math.random()-.3)*b.r*.9,jz=(Math.random()-.5)*b.r*1.2,x=c[0]+jx,y=c[1]+jy,z=c[2]+jz;
        var wx=m[0]*x+m[4]*y+m[8]*z+m[12],wy=m[1]*x+m[5]*y+m[9]*z+m[13],wz=m[2]*x+m[6]*y+m[10]*z+m[14];
        if(cr.length>=340)cr.shift();
        var frost=Math.random()<.35,hc=frost?'#FBF6EE':sp[0];
        cr.push({sl:sl,t:now,p:[wx,wy,wz],v:[(Math.random()-.5)*.8,.4+Math.random()*.6,(Math.random()-.5)*.8],s:.022+.04*Math.random()*Math.random()+.01,c:hc,e:s});}});}
  var n=0,tmp=this.tmp,col=this.tcl,floor=PY+.035;
  for(var i=0;i<cr.length;i++){var c=cr[i],sl=c.sl,s=now-sl.t0;if(s>sl.end||sl.st)continue;var u=now-c.t,ex=Math.min(u,.5);
    var x=c.p[0]+c.v[0]*ex,z=c.p[2]+c.v[2]*ex,y=c.p[1]+c.v[1]*u-4.2*u*u,fl=floor+c.s*.5;if(y<fl)y=fl;
    var k=Math.min(1,Math.max(0,(sl.end-.5-s)/.5)*-1+1);var sc=c.s*(s>sl.end-.5?Math.max(0,(sl.end-s)/.5):1);
    tmp.makeScale(sc*1.1,sc*.8,sc);tmp.setPosition(x,y,z);this.cm.setMatrixAt(n,tmp);col.set(c.c);this.cm.setColorAt(n,col);n++;if(n>=360)break;}
  this.cm.count=n;this.cm.instanceMatrix.needsUpdate=true;if(this.cm.instanceColor)this.cm.instanceColor.needsUpdate=true;
  this.cr=cr.filter(function(c){return !c.sl.st&&(now-c.sl.t0)<=c.sl.end;});};
Cake.prototype.drawProps=function(now,cakeY,cs,drop){var tl=this.tiers,top=tl.length-1,yt=this.yt,me=this;
  (this.props||[]).forEach(function(p){var o=p.o;if(!o)return;var Pm=null,sc=1;
    if(p.sec<0){if(cs<=.02){o.visible=false;return;}Pm=M.C(M.T(0,cakeY,0),M.S(cs));}
    else{var sl=me.slices[top+'_'+p.sec];if(!sl)Pm=M.T(0,drop(top),0);
      else if(sl.st){o.visible=false;return;}
      else{var END_=sl.end||END;if(sl.ps>END_){o.visible=false;return;}var q=sl.bites?sl.bites[Math.min(p.bi===undefined?0:p.bi,sl.bites.length-1)]:null;
        if(q){var u=(sl.ps-q.t-.2)/.5;if(u>0)sc=Math.max(0,1-u);}if(sc<=.01){o.visible=false;return;}Pm=sl.pm;}}
    if(!Pm){o.visible=false;return;}
    if(!p.sh)p.sh=now;var fi=Math.min(1,(now-p.sh)/.6);fi=1-Math.pow(1-fi,3);
    var L=M.C(M.T(p.x,yt+p.yo,p.z),M.RY(p.ry),M.RZ(p.rz),M.S(p.s*sc*fi));
    o.matrix.fromArray(M.C(Pm,L));o.matrixWorldNeedsUpdate=true;o.visible=true;});};
(function(){var URLS=window.ASSET_URLS={strawberry:'https://d8j0ntlcm91z4.cloudfront.net/user_3JVJYgOyfeESnaacGGPFdJYvyqQ/hf_20261201_102112_ad91fae1-7504-402f-976f-510c39508f7b.glb',blueberry:'https://d8j0ntlcm91z4.cloudfront.net/user_3JVJYgOyfeESnaacGGPFdJYvyqQ/hf_20261201_102923_a595db60-0987-4eb0-963c-7450da2ba146.glb'};
Cake.loadAssets=function(C){var E=C.E;if(!E.loadGLB)return;C.AS=C.AS||{};var keys=Object.keys(URLS),pend=keys.length,done=false;C.loading=true;
  var fin=function(){if(done)return;done=true;C.loading=false;C.build(true);};
  setTimeout(fin,7000);
  keys.forEach(function(k){E.loadGLB(URLS[k],function(o){var T3=E.THREE,bb=new T3.Box3().setFromObject(o),sz=bb.getSize(new T3.Vector3()),ct=bb.getCenter(new T3.Vector3()),kk=1/Math.max(sz.x,sz.y,sz.z,1e-4);
    o.scale.setScalar(kk);o.position.set(-ct.x*kk,-bb.min.y*kk,-ct.z*kk);var g=new T3.Group();g.add(o);C.AS[k]=g;if(--pend<=0)fin();});});};})();
Cake.prototype.build=function(keep){
  var me2=this;me2.tc=[];var c=this.cfg,E=this.E,dims=TIERS[c.tiers],LY=function(i){return c.layers[i]||c.layers[0];};
  this.free();
  var y=0,tiers=[];
  dims.forEach(function(d){tiers.push({R:d[0],H:d[1],y0:y});y+=d[1];});
  var topT=tiers[tiers.length-1],yt=topT.y0+topT.H,Rt=topT.R;
  var ns=tiers.map(function(t){return Math.round(t.R*7.5);}),geos=tiers.map(function(t,i){var a=[];for(var k=0;k<ns[i];k++)a.push(new Geo());return a;});
  tiers.forEach(function(t,i){
    var fl=FLAV[LY(i).flavor];me2.tc[i]=[hx(fl[0]),hx(fl[1])];var fc=hx(FROST[LY(i).frost]),gz=hx(GLAZE[LY(i).frost]),light=mixc(fc,[1,1,1],.25);
    var topc=c.drip?gz:mixc(fc,[1,1,1],.3),nextR=tiers[i+1]?tiers[i+1].R:0;
    for(var k=0;k<ns[i];k++)geos[i][k].add(sectorGeo(t.R,t.y0,t.H,k,fc,topc,hx(fl[0]),hx(fl[1]),nextR,i,ns[i]));
    var put=function(arr,sec){arr.forEach(function(b){geos[i][sectorOf(b.an,ns[i])].add(beadGeo(b.c),b.m);});};
    var bb=[];beads(bb,t.R+.012,t.y0+.05,.075,Math.round(t.R*2*PI/.13),light,i);put(bb);
    if(!c.drip){var tb=[];beads(tb,t.R-.075,t.y0+t.H+.012,.055,Math.round((t.R-.075)*2*PI/.1),light,i+9);put(tb);}
    else{var tR=t.R,yT=t.y0+t.H,ph=i*1.7;
    var Lh=function(an){return .07+.035*Math.sin(an*7+ph)+.025*Math.sin(an*17+ph*2);};
    for(var kk=0;kk<ns[i];kk++){var b0=kk*2*PI/ns[i],b1=(kk+1)*2*PI/ns[i];
      geos[i][kk].add(G.grid(28,6,function(u,v){var an=b0+(b1-b0)*u,r=tR+.016+.004*Math.sin(an*60);return [r*Math.cos(an),yT+.02-v*(Lh(an)+.03),r*Math.sin(an)];},function(u,v){return tint(gz,1.02-.12*v);}));}
    var n=Math.round(t.R*13);for(var j=0;j<n;j++){var an=(j+.37*Math.sin(j*2.3))*2*PI/n,L=.14+.3*Math.pow(Math.sin(j*1.9+i*1.3),2)+.07*(j%3),w=.06+.035*Math.abs(Math.sin(j*3.1));
      var dg=new Geo();dg.add(G.sphere(w,14,gz,.2,L/w,1));dg.add(G.sphere(w*1.3,14,gz,.28,1,1),M.T(0,-L+.005,0));
      geos[i][sectorOf(an,ns[i])].add(dg,M.C(M.T(Math.cos(an)*(t.R+.012),t.y0+t.H-L+.01,Math.sin(an)*(t.R+.012)),M.RY(-an)));}}
  });
  var cg=new Geo(),topGeo=geos[geos.length-1];
  var put2=function(g,ang,r,pos,m){var gx=Math.cos(ang)*r,gz2=Math.sin(ang)*r;topGeo[sectorOf(ang,ns[ns.length-1])].add(g,M.C(M.T(gx,yt+(pos||0),gz2),m||M.id()));};
  var ring=function(n,r,fn){for(var j=0;j<n;j++){var an=j*2*PI/n+.2;fn(j,an,r);}};
  var tp=c.topper,cr=FROST[LY(tiers.length-1).frost];
  this.freeProps();var AS=this.AS||{},pr=this.props=[],nT=ns[ns.length-1];
  var P=function(name,an,r,yo,s,ry,rz,sec){pr.push({bi:pr.filter(function(q){return q.sec===sec;}).length,a:name,x:Math.cos(an)*r,z:Math.sin(an)*r,yo:yo,s:s,ry:ry||0,rz:rz||0,sec:sec});};
  var Pc=function(name,x,z,yo,s,ry,rz){pr.push({a:name,x:x,z:z,yo:yo,s:s,ry:ry||0,rz:rz||0,sec:-1});};
  var SC=function(an){return sectorOf(an,nT);};
  var gl3=!!(this.E.three&&AS.strawberry);
  if(tp==='Berries'&&this.loading){cg.add(rosette(cr),M.T(0,yt,0));for(var li=0;li<3;li++)cg.add(leaf(),M.C(M.T(Math.cos(li*2.1)*.26,yt+.02,Math.sin(li*2.1)*.26),M.RY(-li*2.1)));
  }else if(tp==='Berries'&&gl3){
    ring(9,Rt-.2,function(j,an,r){var s=j%2;if(s&&!AS.blueberry){put2(berry(),an,r,.06,M.RY(j));return;}P(s?'blueberry':'strawberry',an,r,s?.02:.0,s?.15:(j%4?.32:.26),j*1.7,s?0:.35+.2*hash(j,4),SC(an));});
    cg.add(rosette(cr),M.T(0,yt,0));
    [[0,0,.34],[.16,.1,.3],[-.14,.12,.28]].forEach(function(p,i){Pc('strawberry',p[0]*.7,p[1]*.7,.0,p[2]+.02*i,i*2.3,.15*i);});
    for(var i=0;i<3;i++)cg.add(leaf(),M.C(M.T(Math.cos(i*2.1)*.26,yt+.02,Math.sin(i*2.1)*.26),M.RY(-i*2.1)));
    if(AS.blueberry)Pc('blueberry',.0,.3,.02,.15,0,0);else cg.add(berry(),M.T(.0,yt+.08,.3));Pc('strawberry',-.2,-.15,.0,.24,1,.3);
  }else if(tp==='Macarons'&&this.E.three&&AS.macaron){
    ring(8,Rt-.22,function(j,an,r){P('macaron',an,r,.0,.34,-an,0,SC(an));});
    Pc('macaron',0,0,0,.4,0.3,0);Pc('macaron',0,0,.2,.32,1.1,0);Pc('macaron',0,0,.38,.25,2,0);
  }else if(tp==='Flowers'&&this.E.three&&AS.rose){
    ring(9,Rt-.22,function(j,an,r){P('rose',an,r,.0,.26+.04*hash(j,2),j,0,SC(an));});
    ring(9,Rt-.22,function(j,an,r){put2(leaf(),an+.2,r+.02,.0,M.RY(-an));});
    Pc('rose',0,0,0,.42,0,0);Pc('rose',.2,.12,0,.3,1,0);Pc('rose',-.18,.1,0,.3,2,0);
  }else if(tp==='Berries'){
    ring(9,Rt-.2,function(j,an,r){put2(j%2?berry():strawberry(),an,r,j%2?.06:.1,j%2?M.RY(j):M.C(M.RY(j*1.7),M.RZ(1.25+.25*hash(j,4)),M.T(-.1,-.02,0),M.S(.75+.2*hash(j,5))));});
    cg.add(rosette(cr),M.T(0,yt,0));
    [[0,0,.3],[.16,.1,0],[-.14,.12,0]].forEach(function(p,i){cg.add(strawberry(),M.C(M.T(p[0]*.7,yt+.11,p[1]*.7),M.RY(i*2.3),M.RZ(1.1+.2*i),M.T(-.1,-.02,0),M.S(.85)));});
    for(var i=0;i<3;i++)cg.add(leaf(),M.C(M.T(Math.cos(i*2.1)*.26,yt+.02,Math.sin(i*2.1)*.26),M.RY(-i*2.1)));
    cg.add(berry(),M.T(.0,yt+.08,.3));
  }else if(tp==='Macarons'&&!(this.E.three&&AS.macaron)){
    var mc=['#F4A1BE','#B7D99A','#F7D77A','#BFA8EA','#F7B58B'];
    ring(8,Rt-.22,function(j,an,r){put2(macaron(mc[j%5]),an,r,.0,M.C(M.RY(-an),M.RZ(0)));});
    cg.add(macaron('#F4A1BE'),M.T(0,yt,0));cg.add(macaron('#B7D99A'),M.C(M.T(0,yt+.2,0),M.S(.8)));cg.add(macaron('#F7D77A'),M.C(M.T(0,yt+.38,0),M.S(.6)));
  }else if(tp==='Candles'){
    var cc=['#F5B5C7','#FFF6EA','#BFA8EA','#B7D99A','#F7D77A'];
    ring(5,Rt-.28,function(j,an,r){put2(candle(cc[j]),an,r,0);});
    cg.add(candle('#B3174F'),M.T(0,yt,0));
  }else if(tp==='Flowers'&&!(this.E.three&&AS.rose)){
    var fcs=['#FFFFFF','#F7B8CF','#E9D3FF'];
    ring(8,Rt-.3,function(j,an,r){put2(bloom(fcs[j%3]),an,r,.0,M.C(M.RY(j*1.9),M.S(.85+.25*hash(j,3))));});
    ring(16,Rt-.1,function(j,an,r){put2(G.sphere(.022,6,hx('#FFFFFF')),an,r,.02+.02*hash(j,6));});
    ring(9,Rt-.22,function(j,an,r){put2(leaf(),an+.2,r+.02,.0,M.RY(-an));});
    cg.add(bloom('#F7B8CF'),M.C(M.T(0,yt,0),M.S(1.55)));cg.add(bloom('#FFFFFF'),M.C(M.T(.3,yt,.14),M.RY(1),M.S(1.05)));cg.add(bloom('#E9D3FF'),M.C(M.T(-.27,yt,.12),M.RY(2),M.S(1.0)));cg.add(bloom('#FFF3E6'),M.C(M.T(.02,yt,-.3),M.RY(3),M.S(.9)));
  }
  this.makeProps();
  this.tm=geos.map(function(row){return row.map(function(g){return E.mesh(g);});});
  this.center=E.mesh(cg);this.tiers=tiers;this.ns=ns;this.yt=yt;this.total=ns.reduce(function(a,b){return a+b;},0);
  if(!keep||!this.born){this.slices={};this.removed=0;this.cutT=0;this.born=performance.now()/1000;}
  if(this.precut){var me=this;if(!this.pcSet){this.pcSet=1;this.E.cam.yaw=1.25;}
    tiers.forEach(function(t,i){var best=0;me.slices[i+'_'+best]={st:1,tier:i};me.total--;});}
  if(this.onChange)this.onChange();
};
Cake.prototype.remaining=function(){return this.total-this.removed;};
Cake.prototype.slice=function(){
  if(this.removed>=this.total)return false;
  var c=this.E.cam,phi=Math.atan2(Math.cos(c.yaw),Math.sin(c.yaw)),best=-1,bt=-1,bd=9;
  for(var i=this.tiers.length-1;i>=0&&bt<0;i--){
    for(var k=0;k<this.ns[i];k++){if(this.slices[i+'_'+k])continue;var mid=(k+.5)*2*PI/this.ns[i],d=Math.abs(Math.atan2(Math.sin(mid-phi),Math.cos(mid-phi)));if(d<bd){bd=d;best=k;bt=i;}}}
  if(bt<0)return false;
  var sa=(best+.5)*2*PI/this.ns[bt],sr=Math.random,Tt=this.tiers[bt],NB=12,bt0=1.2,bites=[];
  for(var q=0;q<NB;q++){var f=(q+.5)/NB,rho=Tt.R*(.1+.82*f)+(sr()-.5)*.12*Tt.R,wid=Math.max(.2,rho*Math.sin(PI/this.ns[bt])),lam=(sr()-.5)*1.1*wid,yy=Tt.y0+Tt.H*(.25+.6*sr()),rad=(q>=NB-2?.5:.26)+.22*sr()+.1*f,dur=.4+.4*sr();
    bites.push({c:[Math.cos(sa)*rho-Math.sin(sa)*lam,yy,Math.sin(sa)*rho+Math.cos(sa)*lam],r:rad,t:bt0,d:dur});bt0+=dur*.75+.12+.3*sr();}
   for(var q2=0;q2<3;q2++){var rr=Tt.R*(.92+.1*sr()),lm=(sr()-.5)*.9*Math.max(.2,rr*Math.sin(PI/this.ns[bt])),y2=Tt.y0+Tt.H*(q2<3?(.1+.4*q2+.2*sr()):1.15),d2=.35+.3*sr();bites.push({c:[Math.cos(sa)*rr-Math.sin(sa)*lm,y2,Math.sin(sa)*rr+Math.cos(sa)*lm],r:.55+.25*sr(),t:bt0,d:d2});bt0+=d2*.7+.1;}
  this.slices[bt+'_'+best]={t0:performance.now()/1000,a:sa,tier:bt,bites:bites,end:bt0+.7};this.removed++;
  var topGone=0;for(var kk=0;kk<this.ns[this.tiers.length-1];kk++)if(this.slices[(this.tiers.length-1)+'_'+kk]&&!this.slices[(this.tiers.length-1)+'_'+kk].st)topGone++;
  if(topGone>=3&&!this.cutT)this.cutT=performance.now()/1000;
  if(this.onChange)this.onChange();return true;
};
var PL=3.0,PY=-.53,END=1.1+.38*8+.4;
Cake.prototype.frame=function(dt,t){
  var E=this.E,now=performance.now()/1000;
  E.begin();
  E.draw(this.shadow,M.id(),{alpha:.22,flat:true,spec:0});
  E.draw(this.stand,M.id(),{spec:.35});
  var age=now-this.born,tl=this.tiers;
  var drop=function(i){var x=clamp((age-.22*i)/.8,0,1);return x<=0?6:(1-bounce(x))*5;};
  var cakeY=drop(tl.length-1),live=[];
  for(var i=0;i<tl.length;i++){var dy=drop(i),mt=M.T(0,dy,0),T=tl[i],R=T.R,r0=R*.55,cy=T.y0+T.H*.5,ro=R-r0;
    for(var k=0;k<this.ns[i];k++){
      var sl=this.slices[i+'_'+k];
      if(sl&&sl.st)continue;
      if(!sl){E.draw(this.tm[i][k],mt,{spec:.14});continue;}
      var s=now-sl.t0,a=sl.a,cx=Math.cos(a),cz=Math.sin(a);
      var END_=this.E.three?sl.end:END;if(s>END_)continue;live.push(sl);
      var pm=easeOut(clamp(s/.7,0,1)),cr=r0+(PL-r0)*pm,lower=easeOut(clamp((s-.4)/.5,0,1))*(PY-T.y0),lift=Math.sin(PI*pm)*.5;
      var sx=this.E.three?1:biteScale(s);
      if(sx<.02)continue;
      var m=M.C(M.T(cx*cr,cy+lift+lower+dy,cz*cr),M.RY(-a),M.T(ro,0,0),M.S(sx,1,1),M.T(-ro,0,0),M.RY(a),M.T(-cx*r0,-cy,-cz*r0));sl.pm=m;sl.ps=s;
      E.draw(this.tm[i][k],m,this.E.three?{spec:.14,bite:{id:i*10+k,time:s,dx:cx,dz:cz,fr:(function(){var pr=clamp((s-1.3)/(sl.end-2.0),0,1);pr=pr*pr*(3-2*pr);return pr<=0?-9:-.15+pr*T.R*1.25;})(),list:sl.bites,y0:T.y0,H:T.H,c1:this.tc[i][0],c2:this.tc[i][1]}}:{spec:.14});
    }}
  var cs=this.cutT?Math.max(0,1-(now-this.cutT)*3):1;
  this.drawProps(now,cakeY,cs,drop);this.updCrumbs(now);
  if(cs>.01)E.draw(this.center,M.C(M.T(0,cakeY,0),M.S(cs)),{spec:.2});
  for(var key in this.slices){var s2=this.slices[key];if(s2.st)continue;
    var ENDs=this.E.three?s2.end:END;var u=now-s2.t0;if(u>ENDs)continue;
    var T2=tl[s2.tier],R2=T2.R,r02=R2*.55,cx2=Math.cos(s2.a),cz2=Math.sin(s2.a),ps=Math.max(1,R2*.8);
    var pa=clamp(u/.5,0,1)*(1-clamp((u-(ENDs-.3))/.3,0,1));
    E.draw(this.pshadow,M.C(M.T(cx2*PL,0,cz2*PL),M.S(pa*ps,1,pa*ps)),{alpha:.3,flat:true,spec:0});
    E.draw(this.dplate,M.C(M.T(cx2*PL,PY-.05,cz2*PL),M.S(pa*ps,1,pa*ps)),{spec:.5});
      }
};
window.Cake=Cake;window.CK={FLAV:FLAV,FROST:FROST,TOP:TOP,BASE:BASE,SERVES:SERVES,N:N};

/* ---------- page wiring ---------- */
var hc=document.getElementById('heroCanvas');
var H=hc&&new Cake(hc,{dist:10.4,ty:.35,auto:.14,assets:true});
var btn=document.getElementById('slice'),left=document.getElementById('left');
if(H&&H.fail){hc.hidden=true;H=null;}
if(H){
  window.__hero=H;
  var upd=function(){var r=H.remaining();left.textContent=r+' of '+H.total+' slices left';btn.textContent=r?'Take a slice':'Bake another';};
  H.onChange=upd;upd();
  var act=function(){if(H.remaining()){H.slice();}else{H.build();}};
  btn.addEventListener('click',act);H.onTap=act;
}

var cv=document.getElementById('cfgCanvas');
if(!cv)return;
var C=new Cake(cv,{dist:8.6,auto:.2,precut:true,assets:true});
if(H)Cake.loadAssets(H);Cake.loadAssets(C);
if(C.fail){document.getElementById('nogl').hidden=false;cv.hidden=true;return;}
window.__cfg=C;
var SEL=0;
function targets(){return SEL<0?C.cfg.layers:[C.cfg.layers[SEL]];}
function chips(id,map,key,fmt){
  var box=document.getElementById(id);
  Object.keys(map).forEach(function(n){
    var b=document.createElement('button');b.type='button';b.className='sw';b.setAttribute('role','radio');b.setAttribute('aria-label',n);b.title=n;b.dataset.v=n;
    b.style.setProperty('--c',fmt(map[n]));
    b.addEventListener('click',function(){targets().forEach(function(l){l[key]=n;});C.build();sync();});box.appendChild(b);});
}
chips('flav',FLAV,'flavor',function(v){return v[0];});
chips('frost',FROST,'frost',function(v){return v;});
function tierBtns(){document.querySelectorAll('#tiers button').forEach(function(b){b.addEventListener('click',function(){C.cfg.tiers=+b.dataset.v;SEL=SEL<0?-1:Math.min(SEL,C.cfg.tiers-1);C.build();sync();});});}
function topBtns(){var box=document.getElementById('topper');TOP.forEach(function(n){var b=document.createElement('button');b.type='button';b.className='pill';b.setAttribute('role','radio');b.textContent=n;b.dataset.v=n;b.addEventListener('click',function(){C.cfg.topper=n;C.build();sync();});box.appendChild(b);});}
tierBtns();topBtns();
var LAB={1:['Whole cake'],2:['Bottom','Top'],3:['Bottom','Middle','Top']};
function layerBtns(){var box=document.getElementById('layers');box.textContent='';var names=LAB[C.cfg.tiers].map(function(n,i){return [n,i];});if(C.cfg.tiers>1)names.push(['All layers',-1]);
  names.forEach(function(p){var b=document.createElement('button');b.type='button';b.className='pill';b.setAttribute('role','radio');b.textContent=p[0];b.dataset.v=p[1];b.addEventListener('click',function(){SEL=p[1];sync();});box.appendChild(b);});}

document.getElementById('drip').addEventListener('click',function(){C.cfg.drip=!C.cfg.drip;C.build();sync();});
var PRE={'Pistachio rose':['Pistachio','Rose'],'Midnight cocoa':['Chocolate','Cocoa'],'Lemon berry':['Lemon','Ivory'],'Strawberry cloud':['Strawberry','Rose'],'Lilac vanilla':['Vanilla','Lilac']};
var pb=document.getElementById('presets');
Object.keys(PRE).forEach(function(n){var b=document.createElement('button');b.type='button';b.className='pill alt';b.textContent=n;b.addEventListener('click',function(){targets().forEach(function(l){l.flavor=PRE[n][0];l.frost=PRE[n][1];});C.build();sync();});pb.appendChild(b);});
function sync(){
  var c=C.cfg;
  var mark=function(sel,test){document.querySelectorAll(sel).forEach(function(b){b.setAttribute('aria-checked',test(b)?'true':'false');});};
  layerBtns();var ly=c.layers[Math.max(SEL,0)];mark('#layers .pill',function(b){return +b.dataset.v===SEL;});document.getElementById('layerwrap').hidden=c.tiers<2;
  mark('#flav .sw',function(b){return b.dataset.v===ly.flavor;});mark('#frost .sw',function(b){return b.dataset.v===ly.frost;});
  mark('#tiers button',function(b){return +b.dataset.v===c.tiers;});mark('#topper .pill',function(b){return b.dataset.v===c.topper;});
  var dr=document.getElementById('drip');dr.setAttribute('aria-pressed',c.drip?'true':'false');dr.textContent=c.drip?'Glaze drip: on':'Glaze drip: off';
  var price=CK.BASE[c.tiers]+(c.drip?8:0)+(c.topper==='Plain'?0:12);
  document.getElementById('price').textContent='$'+price;document.getElementById('serves').textContent='Serves about '+CK.SERVES[c.tiers];
  var body='Cake: '+c.tiers+' tier(s): '+LAB[c.tiers].map(function(n,i){return n+' '+c.layers[i].flavor+' sponge with '+c.layers[i].frost+' frosting';}).join('; ')+'; '+c.topper+' topper, glaze drip '+(c.drip?'yes':'no')+'\nEstimated price: $'+price;
  var nt=document.querySelector('#bf textarea[name=note]');if(nt&&!nt.dataset.dirty)nt.value=body+'\nDate and guests: ';
  document.getElementById('order').href='mailto:orders@saffronlane.example?subject='+encodeURIComponent('Cake order')+'&body='+encodeURIComponent(body);
}
C.cfg.tiers=2;C.cfg.layers=[{flavor:'Strawberry',frost:'Rose'},{flavor:'Vanilla',frost:'Rose'},{flavor:'Vanilla',frost:'Ivory'}];C.cfg.topper='Berries';C.cfg.drip=true;C.build();sync();
var f=document.getElementById('bf');var nz=document.querySelector('#bf textarea[name=note]');if(nz)nz.addEventListener('input',function(){nz.dataset.dirty='1';});
if(f)f.addEventListener('submit',function(e){e.preventDefault();var d=new FormData(f);
  location.href='mailto:orders@saffronlane.example?subject='+encodeURIComponent('Order enquiry')+'&body='+encodeURIComponent('Name: '+d.get('name')+'\nEmail: '+d.get('email')+'\n\n'+(d.get('note')||''));});
})();

