/* Three.js renderer behind the same small engine interface as gl.js.
   Physical materials, image based lighting, soft shadows, filmic tone mapping. */
import * as THREE from 'three';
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

function makeMaterial(kind) {
  const m = new THREE.MeshPhysicalMaterial({
    vertexColors: true, side: THREE.DoubleSide,
    roughness: kind === 'plate' ? .3 : .8, metalness: 0, specularIntensity: kind === 'plate' ? .6 : .35,
    sheen: 0, sheenRoughness: .7, sheenColor: new THREE.Color(1, .95, .92),
    envMapIntensity: kind === 'plate' ? 1 : .9
  });
  const bump = kind === 'cake' ? 1 : (kind === 'stand' ? .25 : .08);
  m.onBeforeCompile = (s) => {
    s.uniforms.bumpK = {value: bump};
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vL;varying vec3 vAx;varying vec3 vAy;varying vec3 vAz;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position;vAx=mat3(modelViewMatrix)[0];vAy=mat3(modelViewMatrix)[1];vAz=mat3(modelViewMatrix)[2];');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vL;varying vec3 vAx;varying vec3 vAy;varying vec3 vAz;uniform float bumpK;\n' + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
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
  m.customProgramCacheKey = () => 'cake-' + kind;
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
  const E = {
    gl: renderer.getContext(), canvas,
    cam: {yaw: .6, pitch: .28, dist: 6, target: [0, 1, 0], fov: .7},
    auto: opt.auto === undefined ? .25 : opt.auto, drag: true, onFrame: null, q: [], three: true
  };

  const mats = {cake: makeMaterial('cake'), stand: makeMaterial('stand'), plate: makeMaterial('plate'),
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
        m.castShadow = !(o.alpha !== undefined && o.alpha < .99); m.receiveShadow = true; m.renderOrder = 0;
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
