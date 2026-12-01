/* Three.js renderer behind the same small engine interface as gl.js.
   Physical materials, image based lighting, soft shadows, filmic tone mapping. */
import * as THREE from 'three';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {RGBELoader} from './vendor/RGBELoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const G = window.GL;
const lin = v => Math.pow(v, 2.2);

const NOISE = `
float hs(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
float tx(vec3 x){return vn(x*2.2)*.4+vn(x*7.)*.25+vn(x*24.)*.15+vn(vec3(x.x*3.,x.y*46.,x.z*3.))*.3;}
`;

function makeMaterial(kind, bite) {
  const m = new THREE.MeshPhysicalMaterial({
    vertexColors: true, side: THREE.DoubleSide,
    roughness: kind === 'plate' ? .3 : .8, metalness: 0, specularIntensity: kind === 'plate' ? .6 : .35,
    sheen: 0, sheenRoughness: .7, sheenColor: new THREE.Color(1, .95, .92),
    envMapIntensity: kind === 'plate' ? 1 : .9
  });
  const bump = kind === 'cake' ? 1 : (kind === 'stand' ? .25 : .08);
  const NB = 16;
  const U = bite ? {
    bA: {value: Array.from({length: NB}, () => new THREE.Vector4())},
    bB: {value: Array.from({length: NB}, () => new THREE.Vector2())},
    bTime: {value: 0}, bDir: {value: new THREE.Vector3()}, bCol1: {value: new THREE.Color()}, bCol2: {value: new THREE.Color()}, bYH: {value: new THREE.Vector2()}
  } : null;
  m.userData.U = U;
  m.onBeforeCompile = (s) => {
    s.uniforms.bumpK = {value: bump};
    if (U) Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vL;varying vec3 vAx;varying vec3 vAy;varying vec3 vAz;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position;vAx=mat3(modelViewMatrix)[0];vAy=mat3(modelViewMatrix)[1];vAz=mat3(modelViewMatrix)[2];');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vL;varying vec3 vAx;varying vec3 vAy;varying vec3 vAz;uniform float bumpK;\n' + NOISE + (U ? `
uniform vec4 bA[${NB}];uniform vec2 bB[${NB}];uniform float bTime;uniform vec3 bDir;uniform vec3 bCol1;uniform vec3 bCol2;uniform vec2 bYH;
float bEdge=0.;
bool biteGone(vec3 p){
  bEdge=0.;
  { float rho=p.x*bDir.x+p.z*bDir.y; float fr=bDir.z+(vn(p*5.+3.1)-.5)*.55+(vn(p*14.)-.5)*.12-(p.y-bYH.x-bYH.y*.5)*.25;
    if(bDir.z>-5.&&rho<fr)return true; bEdge=max(bEdge,1.-smoothstep(0.,.07,rho-fr)); }
  for(int i=0;i<${NB};i++){
    float t=clamp((bTime-bB[i].x)/bB[i].y,0.,1.);
    if(t<=0.)continue;
    float e=1.-pow(1.-t,3.);
    vec3 q=p-bA[i].xyz;
    float d=length(vec3(q.x,q.y*.55,q.z))+(vn(p*8.+float(i)*3.7)-.5)*.24+(vn(p*21.)-.5)*.07;
    if(d<bA[i].w*e)return true;
    bEdge=max(bEdge,1.-smoothstep(0.,.075,d-bA[i].w*e));
  }
  return false;
}` : ''))
      .replace('void main() {', 'void main() {' + (U ? '\nif(biteGone(vL))discard;\n' : ''))
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${U ? `if(!gl_FrontFacing){float bt_=clamp((vL.y-bYH.x)/bYH.y,0.,1.);float fb_=step(.28,bt_)*(1.-step(.36,bt_))+step(.64,bt_)*(1.-step(.72,bt_));
          float pore_=smoothstep(.34,.2,vn(vL*34.))*.35+smoothstep(.3,.15,vn(vL*13.+4.))*.25;
          diffuseColor.rgb=mix(bCol1,bCol2,fb_)*(.85+.3*vn(vL*55.))*(1.-pore_);}
          else if(bEdge>0.){float cr_=smoothstep(.3,.6,vn(vL*48.));diffuseColor.rgb=mix(diffuseColor.rgb,bCol1*.9,clamp(bEdge*(.55+.45*cr_),0.,1.));}` : ''}
        float mx_=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),mn_=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));
        float sat_=smoothstep(.2,.55,(mx_-mn_)/(mx_+.0001));
        float lum_=dot(diffuseColor.rgb,vec3(.3,.59,.11));
        float gl2=clamp(sat_+(1.-smoothstep(.015,.07,lum_))*.9,0.,1.);
        float t0=tx(vL);
        diffuseColor.rgb*=(.9+.2*t0)*(.9+.2*vn(vL*70.));
        diffuseColor.rgb*=vec3(1.,.985,.95+.05*t0);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor=mix(roughnessFactor,.42,gl2*.7);
        roughnessFactor=clamp(roughnessFactor*(.85+.3*t0),.05,1.);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {float e=.04;float bk=bumpK*(1.-.85*gl2);
         vec3 gg=vec3(tx(vL+vec3(e,0,0))-t0,tx(vL+vec3(0,e,0))-t0,tx(vL+vec3(0,0,e))-t0)/e;
         vec3 gv=gg.x*vAx+gg.y*vAy+gg.z*vAz;
         gv-=normal*dot(gv,normal);
         normal=normalize(normal-gv*.028*bk);}`);
  };
  m.customProgramCacheKey = () => 'cake-' + kind + (bite ? '-bite' : '');
  return m;
}

function create(canvas, opt) {
  opt = opt || {};
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'});
  } catch (e) { return null; }
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = opt.exposure || .85;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = .3;
  const HDRI = 'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/studio_small_09_1k.hdr';
  try { new RGBELoader().load(HDRI, (t) => { t.mapping = THREE.EquirectangularReflectionMapping;
    const env = pm.fromEquirectangular(t).texture; t.dispose(); scene.environment = env; scene.environmentIntensity = .55; E.hdri = true; }, undefined, () => {}); } catch (e) {}

  const key = new THREE.DirectionalLight(0xfff0dc, 1.7);
  key.position.set(6.3, 11.2, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  const sc = key.shadow.camera; sc.left = -6; sc.right = 6; sc.top = 6; sc.bottom = -6; sc.near = 1; sc.far = 30;
  key.shadow.bias = -.0004; key.shadow.normalBias = .03; key.shadow.radius = 3;
  key.target.position.set(0, .6, 0);
  scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(0xffd9e6, .35);
  fill.position.set(-8, 4, -5);
  scene.add(fill);
  scene.add(new THREE.HemisphereLight(0xdfe6ff, 0xb08a78, .3));

  const camera = new THREE.PerspectiveCamera(35, 1, .1, 60);
  const loadGLB = (url, cb) => { try { new GLTFLoader().load(url, (g) => {
    g.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (o.material) { o.material.side = THREE.DoubleSide; o.material.envMapIntensity = 1; } } });
    cb(g.scene); }, undefined, () => {}); } catch (e) {} };
  const E = {
    gl: renderer.getContext(), canvas,
    cam: {yaw: .6, pitch: .28, dist: 6, target: [0, 1, 0], fov: .7},
    auto: opt.auto === undefined ? .25 : opt.auto, drag: true, onFrame: null, q: [], three: true, scene: scene, THREE: THREE, loadGLB: loadGLB
  };

  const mats = {cake: makeMaterial('cake'), stand: makeMaterial('stand'), plate: makeMaterial('plate'),
    bite: Array.from({length: 6}, () => makeMaterial('cake', true)),
    flat: new THREE.MeshBasicMaterial({vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide})};

  E.mesh = function (geo) {
    const me = {count: 0, vb: null, ib: null};
    E.set(me, geo);
    return me;
  };
  E.set = function (me, geo) {
    if (me.geo) me.geo.dispose();
    const n = geo.v.length / 9, src = geo.v;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const o = i * 9;
      pos[i * 3] = src[o]; pos[i * 3 + 1] = src[o + 1]; pos[i * 3 + 2] = src[o + 2];
      nor[i * 3] = src[o + 3]; nor[i * 3 + 1] = src[o + 4]; nor[i * 3 + 2] = src[o + 5];
      col[i * 3] = lin(src[o + 6]); col[i * 3 + 1] = lin(src[o + 7]); col[i * 3 + 2] = lin(src[o + 8]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setIndex(new THREE.BufferAttribute(n > 65000 ? new Uint32Array(geo.i) : new Uint16Array(geo.i), 1));
    me.geo = g; me.count = geo.i.length;
  };
  E.disposeMesh = function (me) { if (me && me.geo) { me.geo.dispose(); me.geo = null; me.count = 0; } };
  E.draw = function (me, model, o) { if (me && me.count) E.q.push([me, model, o || {}]); };

  const pool = [], used = [];
  const take = (i) => {
    if (!pool[i]) {
      const m = new THREE.Mesh();
      m.matrixAutoUpdate = false; m.frustumCulled = false;
      pool[i] = m;
    }
    return pool[i];
  };
  E.resize = function () {
    const d = Math.min(2, window.devicePixelRatio || 1), w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight);
    if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) renderer.setSize(w, h, false), renderer.setPixelRatio(d);
  };
  E.begin = function () { E.resize(); E.q.length = 0; };
  E.flush = function () {
    const c = E.cam, W = canvas.width, H = canvas.height, asp = W / H;
    const dd = c.dist * (E.fit && asp < E.fit ? E.fit / asp : 1), cp = Math.cos(c.pitch);
    camera.fov = c.fov * 180 / Math.PI; camera.aspect = asp; camera.updateProjectionMatrix();
    camera.position.set(c.target[0] + Math.sin(c.yaw) * cp * dd, c.target[1] + Math.sin(c.pitch) * dd, c.target[2] + Math.cos(c.yaw) * cp * dd);
    camera.lookAt(c.target[0], c.target[1], c.target[2]);
    let n = 0;
    for (const [me, model, o] of E.q) {
      const m = take(n++);
      m.geometry = me.geo;
      const spec = o.spec === undefined ? .16 : o.spec;
      if (o.flat) { m.material = mats.flat; m.castShadow = false; m.receiveShadow = false; m.visible = false; continue; }
      else {
        m.material = spec >= .45 ? mats.plate : (spec >= .3 ? mats.stand : mats.cake);
        m.castShadow = !(o.alpha !== undefined && o.alpha < .99);
        if (o.bite) {
          const bm = mats.bite[o.bite.id % mats.bite.length], u = bm.userData.U;
          o.bite.list.forEach((b, i) => { if (i < 16) { u.bA.value[i].set(b.c[0], b.c[1], b.c[2], b.r); u.bB.value[i].set(b.t, b.d); } });
          for (let i = o.bite.list.length; i < 16; i++) u.bB.value[i].set(1e9, 1);
          u.bTime.value = o.bite.time; u.bDir.value.set(o.bite.dx, o.bite.dz, o.bite.fr); u.bYH.value.set(o.bite.y0, o.bite.H);
          u.bCol1.value.setRGB(lin(o.bite.c1[0]), lin(o.bite.c1[1]), lin(o.bite.c1[2]));
          u.bCol2.value.setRGB(lin(o.bite.c2[0]), lin(o.bite.c2[1]), lin(o.bite.c2[2]));
          bm.uniformsNeedUpdate = true; m.material = bm; m.castShadow = false;
        } m.receiveShadow = true; m.renderOrder = 0;
      }
      m.matrix.fromArray(model); m.matrixWorldNeedsUpdate = true;
      if (!m.parent) scene.add(m);
      m.visible = true;
    }
    for (let i = n; i < pool.length; i++) if (pool[i]) pool[i].visible = false;
    // flat translucent blobs: single opacity per draw call is not possible on a shared material, so average
    mats.flat.opacity = .0;
    for (const [, , o] of E.q) if (o.flat) { mats.flat.opacity = Math.max(mats.flat.opacity, Math.min(.18, (o.alpha || 0) * .6)); }
    renderer.render(scene, camera);
  };

  let last = 0, vis = true, run = false;
  const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  E.still = still; if (still) E.auto = 0;
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && !run) tick(performance.now()); }).observe(canvas);
  function tick(t) {
    if (!vis || document.hidden) { run = false; return; }
    run = true; const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    if (!E.dragging) E.cam.yaw += E.auto * dt;
    if (E.onFrame) E.onFrame(dt, t / 1000);
    E.flush();
    requestAnimationFrame(tick);
  }
  E.start = function () { if (!run) { last = performance.now(); requestAnimationFrame(tick); } };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !run) E.start(); });
  let sx = 0; canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', e => { if (!E.drag) return; E.dragging = true; sx = e.clientX; E.moved = 0; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} });
  canvas.addEventListener('pointermove', e => { if (!E.dragging) return; const dx = e.clientX - sx; sx = e.clientX; E.moved += Math.abs(dx); E.cam.yaw -= dx * .008; });
  const up = () => { E.dragging = false; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  return E;
}

G.create3 = create;
const orig = G.create;
G.create = function (canvas, opt) {
  let E = null;
  try { E = create(canvas, opt); } catch (err) { E = null; }
  return E || orig(canvas, opt);
};
window.dispatchEvent(new Event('gl3ready'));
