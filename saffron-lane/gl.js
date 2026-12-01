/* Small WebGL engine: indexed meshes, vertex colours, two-sided lighting, orbit camera. */
(function(g){
'use strict';
const M={
  id(){return new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);},
  mul(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s;}return o;},
  ortho(h,n,fa){const o=new Float32Array(16);o[0]=1/h;o[5]=1/h;o[10]=-2/(fa-n);o[14]=-(fa+n)/(fa-n);o[15]=1;return o;},
  persp(f,a,n,fa){const t=1/Math.tan(f/2),o=new Float32Array(16);o[0]=t/a;o[5]=t;o[10]=(fa+n)/(n-fa);o[11]=-1;o[14]=2*fa*n/(n-fa);return o;},
  look(e,c,u){let zx=e[0]-c[0],zy=e[1]-c[1],zz=e[2]-c[2];let l=Math.hypot(zx,zy,zz);zx/=l;zy/=l;zz/=l;
    let xx=u[1]*zz-u[2]*zy,xy=u[2]*zx-u[0]*zz,xz=u[0]*zy-u[1]*zx;l=Math.hypot(xx,xy,xz);xx/=l;xy/=l;xz/=l;
    const yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx;
    return new Float32Array([xx,yx,zx,0,xy,yy,zy,0,xz,yz,zz,0,-(xx*e[0]+xy*e[1]+xz*e[2]),-(yx*e[0]+yy*e[1]+yz*e[2]),-(zx*e[0]+zy*e[1]+zz*e[2]),1]);},
  T(x,y,z){const o=M.id();o[12]=x;o[13]=y;o[14]=z;return o;},
  S(x,y,z){const o=M.id();o[0]=x;o[5]=y===undefined?x:y;o[10]=z===undefined?x:z;return o;},
  RX(a){const c=Math.cos(a),s=Math.sin(a),o=M.id();o[5]=c;o[6]=s;o[9]=-s;o[10]=c;return o;},
  RY(a){const c=Math.cos(a),s=Math.sin(a),o=M.id();o[0]=c;o[2]=-s;o[8]=s;o[10]=c;return o;},
  RZ(a){const c=Math.cos(a),s=Math.sin(a),o=M.id();o[0]=c;o[1]=s;o[4]=-s;o[5]=c;return o;},
  C(...m){return m.reduce((a,b)=>M.mul(a,b));}
};
const hex=h=>{h=h.replace('#','');return [parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255];};
const mixc=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
class Geo{
  constructor(){this.v=[];this.i=[];}
  vert(p,n,c){this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2]);return this.v.length/9-1;}
  add(o,m){m=m||M.id();const b=this.v.length/9;
    for(let k=0;k<o.v.length;k+=9){const x=o.v[k],y=o.v[k+1],z=o.v[k+2],nx=o.v[k+3],ny=o.v[k+4],nz=o.v[k+5];
      let ax=m[0]*nx+m[4]*ny+m[8]*nz,ay=m[1]*nx+m[5]*ny+m[9]*nz,az=m[2]*nx+m[6]*ny+m[10]*nz;const l=Math.hypot(ax,ay,az)||1;
      this.v.push(m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14],ax/l,ay/l,az/l,o.v[k+6],o.v[k+7],o.v[k+8]);}
    for(let k=0;k<o.i.length;k++)this.i.push(o.i[k]+b);return this;}
}
/* surface from a function: pf(u,v)->[x,y,z], cf(u,v)->[r,g,b] */
function grid(nu,nv,pf,cf){
  const o=new Geo(),P=[];
  for(let a=0;a<=nu;a++){P[a]=[];for(let b=0;b<=nv;b++)P[a][b]=pf(a/nu,b/nv);}
  const at=(a,b)=>P[Math.max(0,Math.min(nu,a))][Math.max(0,Math.min(nv,b))];
  for(let a=0;a<=nu;a++)for(let b=0;b<=nv;b++){
    const u0=at(a-1,b),u1=at(a+1,b),v0=at(a,b-1),v1=at(a,b+1);
    const tu=[u1[0]-u0[0],u1[1]-u0[1],u1[2]-u0[2]],tv=[v1[0]-v0[0],v1[1]-v0[1],v1[2]-v0[2]];
    let n=[tu[1]*tv[2]-tu[2]*tv[1],tu[2]*tv[0]-tu[0]*tv[2],tu[0]*tv[1]-tu[1]*tv[0]];const l=Math.hypot(n[0],n[1],n[2])||1;
    o.vert(P[a][b],[n[0]/l,n[1]/l,n[2]/l],cf(a/nu,b/nv));}
  for(let a=0;a<nu;a++)for(let b=0;b<nv;b++){const i0=a*(nv+1)+b,i1=i0+1,i2=i0+nv+1,i3=i2+1;o.i.push(i0,i2,i1,i1,i2,i3);}
  return o;
}
/* revolve profile [[r,y,hard]] around Y between angles a0..a1. col: [r,g,b] or fn(r,y,i) */
function lathe(prof,seg,col,a0,a1){
  a0=a0||0;a1=a1===undefined?Math.PI*2:a1;
  const n=prof.length,sn=[];
  for(let i=0;i<n-1;i++){const dr=prof[i+1][0]-prof[i][0],dy=prof[i+1][1]-prof[i][1],l=Math.hypot(dr,dy)||1;sn.push([dy/l,-dr/l]);}
  const rings=[];
  for(let i=0;i<n;i++){const a=sn[i-1],b=sn[i];
    if(prof[i][2]&&a&&b){rings.push({p:prof[i],n:a,i:i,link:false});rings.push({p:prof[i],n:b,i:i,link:true});}
    else{let nn;if(a&&b){nn=[a[0]+b[0],a[1]+b[1]];const l=Math.hypot(nn[0],nn[1])||1;nn=[nn[0]/l,nn[1]/l];}else nn=a||b;rings.push({p:prof[i],n:nn,i:i,link:true});}}
  const o=new Geo();
  rings.forEach(R=>{const c=typeof col==='function'?col(R.p[0],R.p[1],R.i):col;
    for(let j=0;j<=seg;j++){const an=a0+(a1-a0)*j/seg,cs=Math.cos(an),sn2=Math.sin(an);
      o.vert([R.p[0]*cs,R.p[1],R.p[0]*sn2],[R.n[0]*cs,R.n[1],R.n[0]*sn2],c);}});
  for(let k=0;k<rings.length-1;k++){if(!rings[k].link)continue;
    for(let j=0;j<seg;j++){const i0=k*(seg+1)+j,i1=i0+1,i2=i0+seg+1,i3=i2+1;o.i.push(i0,i2,i1,i1,i2,i3);}}
  return o;
}
function sphere(r,seg,col,sx,sy,sz){
  const prof=[];const rows=Math.max(6,seg>>1);
  for(let i=0;i<=rows;i++){const t=-Math.PI/2+Math.PI*i/rows;prof.push([Math.cos(t)*r,Math.sin(t)*r]);}
  const o=lathe(prof,seg,col);
  return (sx||sy||sz)?new Geo().add(o,M.S(sx||1,sy||1,sz||1)):o;
}
/* tube along points with radius function rf(t) */
function tube(pts,rf,sides,col){
  const o=new Geo(),n=pts.length;
  for(let i=0;i<n;i++){
    const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];
    let t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];let l=Math.hypot(...t)||1;t=[t[0]/l,t[1]/l,t[2]/l];
    let up=Math.abs(t[2])>.9?[1,0,0]:[0,0,1];
    let nx=[t[1]*up[2]-t[2]*up[1],t[2]*up[0]-t[0]*up[2],t[0]*up[1]-t[1]*up[0]];l=Math.hypot(...nx)||1;nx=[nx[0]/l,nx[1]/l,nx[2]/l];
    const bx=[t[1]*nx[2]-t[2]*nx[1],t[2]*nx[0]-t[0]*nx[2],t[0]*nx[1]-t[1]*nx[0]];
    const r=rf(i/(n-1));const c=typeof col==='function'?col(i/(n-1)):col;
    for(let j=0;j<=sides;j++){const an=j/sides*Math.PI*2,cs=Math.cos(an),sn=Math.sin(an);
      const d=[nx[0]*cs+bx[0]*sn,nx[1]*cs+bx[1]*sn,nx[2]*cs+bx[2]*sn];
      o.vert([pts[i][0]+d[0]*r,pts[i][1]+d[1]*r,pts[i][2]+d[2]*r],d,c);}}
  for(let i=0;i<n-1;i++)for(let j=0;j<sides;j++){const i0=i*(sides+1)+j,i1=i0+1,i2=i0+sides+1,i3=i2+1;o.i.push(i0,i2,i1,i1,i2,i3);}
  return o;
}
function quad(a,b,c,d,col){const o=new Geo();
  const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];
  let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=[n[0]/l,n[1]/l,n[2]/l];
  [a,b,c,d].forEach(p=>o.vert(p,n,col));o.i.push(0,1,2,0,2,3);return o;}

const VS='attribute vec3 p;attribute vec3 n;attribute vec3 c;uniform mat4 vp;uniform mat4 m;uniform mat4 lvp;varying vec3 vN;varying vec3 vC;varying vec3 vW;varying vec3 vL;varying vec4 vS;void main(){vec4 w=m*vec4(p,1.);vW=w.xyz;vL=p;vN=mat3(m)*n;vC=c;vS=lvp*vec4(w.xyz+normalize(vN)*.05,1.);gl_Position=vp*w;}';
const SVS='attribute vec3 p;uniform mat4 lvp;uniform mat4 m;void main(){gl_Position=lvp*m*vec4(p,1.);}';
const SFS='precision mediump float;void main(){gl_FragColor=vec4(1.);}';
const FS='#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n'+
 'varying vec3 vN;varying vec3 vC;varying vec3 vW;varying vec3 vL;varying vec4 vS;uniform vec3 eye;uniform vec3 l1;uniform vec3 l2;uniform float amb;uniform float alpha;uniform float spec;uniform vec3 tint;uniform float flat1;uniform float bump;uniform float shOn;uniform sampler2D sm;'+
 'float hs(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}'+
 'float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}'+
 'float tx(vec3 x){return vn(x*2.2)*.4+vn(x*7.)*.25+vn(x*24.)*.15+vn(vec3(x.x*3.,x.y*46.,x.z*3.))*.3;}'+
 'void main(){'+
 'if(flat1>.5){gl_FragColor=vec4(vC*tint,alpha);return;}'+
 'vec3 N=normalize(vN);vec3 V=normalize(eye-vW);if(dot(N,V)<0.)N=-N;'+
 'vec3 a0=vC*tint;float mx=max(a0.r,max(a0.g,a0.b)),mn=min(a0.r,min(a0.g,a0.b));float sat=smoothstep(.45,.8,(mx-mn)/(mx+.001)),lum=dot(a0,vec3(.3,.59,.11));float gl2=clamp(sat+(1.-smoothstep(.12,.3,lum))*.9,0.,1.);float bumpK=bump*(1.-.85*gl2);float t0=tx(vL);float e=.04;vec3 g=vec3(tx(vL+vec3(e,0,0))-t0,tx(vL+vec3(0,e,0))-t0,tx(vL+vec3(0,0,e))-t0)/e;'+
 'g-=N*dot(g,N);N=normalize(N-g*.028*bumpK);'+
 'vec3 alb=pow(vC*tint,vec3(2.2));alb*=.9+.2*t0;alb*=.9+.2*vn(vL*70.);alb*=vec3(1.,.985,.95+.05*t0);'+
 'float sh=1.;if(shOn>.5){vec3 sp=vS.xyz/vS.w*.5+.5;float z=sp.z-.0035;sh=0.;for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){float d=texture2D(sm,sp.xy+vec2(float(a),float(b))/1024.).r;sh+=d<z?0.:1.;}sh/=9.;if(sp.x<0.||sp.x>1.||sp.y<0.||sp.y>1.)sh=1.;}'+
 'float nl=dot(N,l1);float dif=max((nl+.3)/1.3,0.);dif*=dif*.6+.4;float d2=max(dot(N,l2),0.);'+
 'float hemi=.5+.5*N.y;vec3 sky=mix(vec3(.5,.4,.36),vec3(.62,.64,.72),hemi);'+
 'vec3 key=vec3(1.,.93,.82)*dif*(.35+.65*sh)*1.25;'+
 'vec3 lit=alb*(sky*amb*.78+key*(sh*.78+.22)+vec3(.9,.8,.85)*d2*.16);'+
 'lit+=alb*vec3(.6,.3,.25)*pow(1.-max(dot(N,V),0.),2.)*.10*sh;'+
 'vec3 H=normalize(l1+V);float nh=max(dot(N,H),0.);float rg=.6+.8*t0;float s=(pow(nh,20.)*.2+pow(nh,70.)*.5+pow(nh,200.)*gl2*.6)*(spec+gl2*.5)*rg*sh*step(0.,nl);'+
 'float fr=pow(1.-max(dot(N,V),0.),4.)*spec*.35;'+
 'vec3 col=lit+vec3(s+fr);col=col/(1.+col*.55)*1.12;col=pow(col,vec3(.4545));gl_FragColor=vec4(col,alpha);}';

function create(canvas,opt){
  opt=opt||{};
  const gl=canvas.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:!!opt.keep});
  if(!gl)return null;
  const u32=gl.getExtension('OES_element_index_uint');
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x;};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
  const loc=n=>gl.getUniformLocation(pr,n),A={p:gl.getAttribLocation(pr,'p'),n:gl.getAttribLocation(pr,'n'),c:gl.getAttribLocation(pr,'c')};
  const U={vp:loc('vp'),m:loc('m'),eye:loc('eye'),l1:loc('l1'),l2:loc('l2'),amb:loc('amb'),alpha:loc('alpha'),spec:loc('spec'),tint:loc('tint'),flat1:loc('flat1'),lvp:loc('lvp'),bump:loc('bump'),shOn:loc('shOn'),sm:loc('sm')};
  const dt=gl.getExtension('WEBGL_depth_texture'),SZ=1024;let SP=null,SU=null,fbo=null,dtex=null;
  if(dt){try{
    SP=gl.createProgram();gl.attachShader(SP,sh(gl.VERTEX_SHADER,SVS));gl.attachShader(SP,sh(gl.FRAGMENT_SHADER,SFS));gl.linkProgram(SP);
    SU={lvp:gl.getUniformLocation(SP,'lvp'),m:gl.getUniformLocation(SP,'m'),p:gl.getAttribLocation(SP,'p')};
    dtex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,dtex);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT,SZ,SZ,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_SHORT,null);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    const ct=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,ct);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,SZ,SZ,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,ct,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,dtex,0);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)fbo=null;
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  }catch(_){fbo=null;}}
  gl.useProgram(pr);
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  const E={gl,canvas,cam:{yaw:.6,pitch:.28,dist:6,target:[0,1,0],fov:.7},bg:opt.bg||[0,0,0,0],amb:opt.amb||.78,
    l1:[.45,.8,.5],l2:[-.6,.3,-.4],auto:opt.auto===undefined?0.25:opt.auto,drag:true,onFrame:null};
  const nrm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l);};E.l1=nrm(E.l1);E.l2=nrm(E.l2);
  E.mesh=function(geo){const me={vb:gl.createBuffer(),ib:gl.createBuffer(),count:0};E.set(me,geo);return me;};
  E.set=function(me,geo){const big=geo.v.length/9>65000;
    gl.bindBuffer(gl.ARRAY_BUFFER,me.vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(geo.v),gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,me.ib);
    if(big&&u32){gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(geo.i),gl.STATIC_DRAW);me.type=gl.UNSIGNED_INT;}
    else{gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(geo.i),gl.STATIC_DRAW);me.type=gl.UNSIGNED_SHORT;}
    me.count=geo.i.length;};
  E.q=[];
  E.draw=function(me,model,o){if(me.count)E.q.push([me,model||M.id(),o||{}]);};
  const drawNow=function(me,model,o){o=o||{};
    if(!me.count)return;
    gl.bindBuffer(gl.ARRAY_BUFFER,me.vb);
    gl.enableVertexAttribArray(A.p);gl.vertexAttribPointer(A.p,3,gl.FLOAT,false,36,0);
    gl.enableVertexAttribArray(A.n);gl.vertexAttribPointer(A.n,3,gl.FLOAT,false,36,12);
    gl.enableVertexAttribArray(A.c);gl.vertexAttribPointer(A.c,3,gl.FLOAT,false,36,24);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,me.ib);
    gl.uniformMatrix4fv(U.m,false,model||M.id());
    gl.uniform1f(U.alpha,o.alpha===undefined?1:o.alpha);gl.uniform1f(U.spec,o.spec===undefined?.16:o.spec);
    const t=o.tint||[1,1,1];gl.uniform3f(U.tint,t[0],t[1],t[2]);gl.uniform1f(U.flat1,o.flat?1:0);gl.uniform1f(U.bump,o.bump!==undefined?o.bump:((o.spec===undefined?.16:o.spec)<.3?1:.12));
    gl.depthMask(o.alpha===undefined||o.alpha>.99);
    gl.drawElements(gl.TRIANGLES,me.count,me.type,0);};
  E.resize=function(){const d=Math.min(2,g.devicePixelRatio||1),w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);}};
  let CV=null;
  E.begin=function(){E.resize();E.q.length=0;const c=E.cam,W=canvas.width,H=canvas.height;
    const asp=W/H,dd=c.dist*(E.fit&&asp<E.fit?E.fit/asp:1),cp=Math.cos(c.pitch),eye=[c.target[0]+Math.sin(c.yaw)*cp*dd,c.target[1]+Math.sin(c.pitch)*dd,c.target[2]+Math.cos(c.yaw)*cp*dd];
    const view=M.look(eye,c.target,[0,1,0]);CV={W,H,eye,vp:M.mul(M.persp(c.fov,W/H,.1,60),view)};};
  E.flush=function(){if(!CV)return;const {W,H,eye,vp}=CV;
    const L=E.l1,lt=[0,.6,0],le=[lt[0]+L[0]*14,lt[1]+L[1]*14,lt[2]+L[2]*14];
    const lvp=M.mul(M.ortho(6,1,30),M.look(le,lt,[0,1,0]));
    const on=!!(fbo&&SP);
    if(on){gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,SZ,SZ);gl.disable(gl.BLEND);gl.depthMask(true);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.useProgram(SP);gl.uniformMatrix4fv(SU.lvp,false,lvp);gl.disableVertexAttribArray(A.n);gl.disableVertexAttribArray(A.c);
      for(const [me,model,o] of E.q){if(o.flat||(o.alpha!==undefined&&o.alpha<.99)||o.noshadow)continue;
        gl.bindBuffer(gl.ARRAY_BUFFER,me.vb);gl.enableVertexAttribArray(SU.p);gl.vertexAttribPointer(SU.p,3,gl.FLOAT,false,36,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,me.ib);
        gl.uniformMatrix4fv(SU.m,false,model);gl.drawElements(gl.TRIANGLES,me.count,me.type,0);}
      gl.disableVertexAttribArray(SU.p);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.BLEND);}
    gl.useProgram(pr);gl.viewport(0,0,W,H);
    gl.clearColor(E.bg[0],E.bg[1],E.bg[2],E.bg[3]);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(U.vp,false,vp);gl.uniformMatrix4fv(U.lvp,false,lvp);gl.uniform3f(U.eye,eye[0],eye[1],eye[2]);
    gl.uniform3f(U.l1,E.l1[0],E.l1[1],E.l1[2]);gl.uniform3f(U.l2,E.l2[0],E.l2[1],E.l2[2]);gl.uniform1f(U.amb,E.amb);gl.uniform1f(U.shOn,on?1:0);
    if(on){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,dtex);gl.uniform1i(U.sm,0);}
    for(const [me,model,o] of E.q)drawNow(me,model,o);};
  /* loop with visibility pause, drag orbit (horizontal only, vertical scroll stays native) */
  let last=0,vis=true,run=false,still=g.matchMedia&&g.matchMedia('(prefers-reduced-motion: reduce)').matches;
  E.still=still;
  if(still)E.auto=0;
  if('IntersectionObserver' in g)new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis&&!run)tick(performance.now());}).observe(canvas);
  function tick(t){if(!vis||document.hidden){run=false;return;}run=true;const dt=Math.min(.05,(t-last)/1000||0);last=t;
    if(!E.dragging)E.cam.yaw+=E.auto*dt;
    if(E.onFrame)E.onFrame(dt,t/1000);E.flush();requestAnimationFrame(tick);}
  E.start=function(){if(!run){last=performance.now();requestAnimationFrame(tick);}};
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!run)E.start();});
  let sx=0;canvas.style.touchAction='pan-y';
  canvas.addEventListener('pointerdown',e=>{if(!E.drag)return;E.dragging=true;sx=e.clientX;E.moved=0;try{canvas.setPointerCapture(e.pointerId);}catch(_){}});
  canvas.addEventListener('pointermove',e=>{if(!E.dragging)return;const dx=e.clientX-sx;sx=e.clientX;E.moved+=Math.abs(dx);E.cam.yaw-=dx*.008;});
  const up=()=>{E.dragging=false;};canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
  return E;
}
g.GL={M,Geo,grid,lathe,sphere,tube,quad,create,hex,mixc};
})(window);
