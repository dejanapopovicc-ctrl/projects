import * as THREE from 'three';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {RGBELoader} from './vendor/RGBELoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import * as F from './flowers.js';

const HDRI = 'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/studio_small_09_1k.hdr';
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hx = (h) => new THREE.Color(h);

const TYPES = {
  rose:{name:'Rose',price:5.5,green:false,drop:0,colors:{Red:['#6E0620','#C92C45'],Blush:['#C45C73','#F2B8C6'],Cream:['#CDAE6C','#F6E4B8']},make:F.rose,leaves:true},
  tulip:{name:'Tulip',price:3.5,green:false,drop:.1,colors:{Pink:['#C42E66','#F7A8C2'],Yellow:['#D49A12','#F8DD7A'],Plum:['#4A1C58','#A765B5']},make:F.tulip,leaves:true,long:true},
  peony:{name:'Peony',price:7,green:false,drop:.05,colors:{Pink:['#C94F7E','#F4A9C4'],Coral:['#E06C4E','#FAC2A8']},make:F.peony,leaves:true},
  daisy:{name:'Daisy',price:2.5,green:false,drop:.15,colors:{White:['#E4E4DC','#FFFFFF'],Peach:['#EE9466','#FFD9BD']},make:F.daisy},
  lav:{name:'Lavender',price:3,green:false,drop:.05,colors:{Purple:['#5A3B94','#B79BE0']},make:F.lav,sprig:true},
  euc:{name:'Eucalyptus',price:2.5,green:true,drop:0,colors:{Silver:['#5F8776','#A9C4B6']},make:F.euc,sprig:true},
  fern:{name:'Ruscus',price:2,green:true,drop:0,colors:{Green:['#17472F','#3A7F5A']},make:F.fern,sprig:true}
};
const ORDER = ['rose','peony','tulip','daisy','lav','euc','fern'];
const WRAPS = {Kraft:['#C89F6B','#E8CFA6'],Lilac:['#9E86C9','#D9CCF0'],Ink:['#2B2540','#5A5178'],Blush:['#E8B7C4','#F9E2E8'],Vase:['#E9E4DC','#E9E4DC']};
const RIBBONS = {Pink:'#C2255C',Green:'#2F6B4F',Gold:'#D4A63C',White:'#F6F3F0'};

/* shared environment light, loaded once */
let hdrP = null;
const loadHDR = () => hdrP || (hdrP = new Promise((res) => { try { new RGBELoader().load(HDRI, (t) => { t.mapping = THREE.EquirectangularReflectionMapping; res(t); }, undefined, () => res(null)); } catch (e) { res(null); } }));

/* Poly Haven (CC0) model by id, resolved through their file manifest */
const phCache = {};
function loadPH(id) {
  return phCache[id] || (phCache[id] = (async () => {
    const f = await (await fetch('https://api.polyhaven.com/files/' + id)).json();
    const g = f.gltf['1k'].gltf, map = {};
    for (const v of Object.entries(g.include)) map[v[0]] = v[1].url;
    const mgr = new THREE.LoadingManager();
    mgr.setURLModifier((u) => { const n = decodeURIComponent(u.split('/').pop().split('?')[0]); return map[n] || map['textures/' + n] || u; });
    return await new Promise((res, rej) => new GLTFLoader(mgr).load(g.url, (x) => res(x.scene), undefined, rej));
  })());
}

const paperBump = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#808080'; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 70; i++) { x.strokeStyle = 'rgba(' + (Math.random() > .5 ? '255,255,255' : '0,0,0') + ',.07)'; x.lineWidth = 1 + Math.random() * 2; x.beginPath(); x.moveTo(Math.random() * 128, Math.random() * 128); x.lineTo(Math.random() * 128, Math.random() * 128); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 3); return t;
})();

class Bouquet {
  constructor(canvas, opt) {
    opt = opt || {};
    this.items = []; this.wrap = 'Lilac'; this.ribbon = 'Pink'; this.auto = opt.auto === undefined ? .3 : opt.auto;
    let r;
    try { r = this.r = new THREE.WebGLRenderer({canvas, antialias: true, alpha: !opt.bg}); if (opt.bg) r.setClearColor(opt.bg, 1); } catch (e) { this.fail = true; return; }
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .82;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    const sc = this.scene = new THREE.Scene();
    const pm = this.pm = new THREE.PMREMGenerator(r);
    sc.environment = pm.fromScene(new RoomEnvironment(), .04).texture; sc.environmentIntensity = .65;
    loadHDR().then((t) => { if (t) { sc.environment = pm.fromEquirectangular(t).texture; sc.environmentIntensity = .7; } });
    const key = new THREE.DirectionalLight(0xfff1e0, 2.1); key.position.set(1.6, 8, 3); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024); const sh = key.shadow.camera; sh.left = -2.6; sh.right = 2.6; sh.top = 4; sh.bottom = -2; sh.near = 1; sh.far = 16; key.shadow.bias = -.0006; key.shadow.radius = 5;
    sc.add(key); sc.add(new THREE.HemisphereLight(0xffffff, 0xd8cde8, .35));
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({opacity: .24}));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -.36; ground.receiveShadow = true; sc.add(ground);
    this.cam = new THREE.PerspectiveCamera(35, 1, .1, 60);
    this.yaw = .4; this.pitch = .2; this.dist = opt.dist || 7.4; this.tgt = new THREE.Vector3(0, 1.3, 0);
    this.buildStatic();
    this.setStyle();
    const me = this; let drag = false, lx = 0;
    canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('pointerdown', (e) => { drag = true; lx = e.clientX; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointerup', () => { drag = false; });
    canvas.addEventListener('pointercancel', () => { drag = false; });
    canvas.addEventListener('pointermove', (e) => { if (!drag) return; me.yaw -= (e.clientX - lx) * .008; lx = e.clientX; });
    const size = () => { const w = opt.fixed ? opt.fixed[0] : (canvas.clientWidth || 300), h = opt.fixed ? opt.fixed[1] : (canvas.clientHeight || 300); r.setSize(w, h, false); me.cam.aspect = w / h; me.cam.updateProjectionMatrix(); me.k = Math.max(1, .8 / (w / h)); };
    this.size = size; size(); if (opt.fixed) { this.k = 1; return; } if (window.ResizeObserver) new ResizeObserver(size).observe(canvas); else addEventListener('resize', size);
    let vis = true; if (window.IntersectionObserver) new IntersectionObserver((en) => { vis = en[0].isIntersecting; }).observe(canvas);
    let last = performance.now();
    const loop = (now) => { requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now; if (!vis) return; if (!drag && !REDUCE) me.yaw += dt * me.auto; me.frame(); };
    requestAnimationFrame(loop);
  }
  buildStatic() {
    const prof = [[.05,-.35],[.3,.45],[.55,.95],[.74,1.18],[.7,1.19],[.52,.93],[.27,.44],[.03,-.33]];
    const geo = new THREE.LatheGeometry(prof.map((p) => new THREE.Vector2(p[0], p[1])), 56);
    const pos = geo.attributes.position, n = prof.length;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), a = Math.atan2(z, x), f = 1 + .05 * Math.sin(a * 7 + y * 2.2) * ((y + .35) / 1.55) + .02 * Math.sin(a * 13 - y * 3);
      pos.setX(i, x * f); pos.setZ(i, z * f);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(pos.count * 3), 3));
    geo.computeVertexNormals(); geo.userData.n = n;
    this.paperGeo = geo;
    this.paperMat = new THREE.MeshStandardMaterial({vertexColors: true, roughness: .9, side: THREE.DoubleSide, bumpMap: paperBump, bumpScale: 1.4});
    this.cone = new THREE.Mesh(geo, this.paperMat); this.cone.castShadow = true; this.cone.receiveShadow = true; this.scene.add(this.cone);
    this.ribMat = new THREE.MeshPhysicalMaterial({color: 0xc2255c, roughness: .28, sheen: 1, sheenColor: new THREE.Color(1, .8, .85), sheenRoughness: .4});
    const bow = this.bow = new THREE.Group(), ry = .3, rr = .05 + (ry + .35) * .3 + .01, M = this.ribMat;
    const add = (g, x, y, z, rz, sx, sy, sz) => { const m = new THREE.Mesh(g, M); m.position.set(x, y, z); m.rotation.z = rz || 0; m.scale.set(sx || 1, sy || 1, sz || 1); m.castShadow = true; bow.add(m); };
    const tor = new THREE.Mesh(new THREE.TorusGeometry(rr + .02, .04, 10, 56), M); tor.rotation.x = Math.PI / 2; tor.position.y = ry; tor.castShadow = true; bow.add(tor);
    const ball = new THREE.SphereGeometry(1, 16, 12);
    add(ball, 0, ry, rr + .07, 0, .07, .07, .07);
    add(ball, -.15, ry, rr + .1, .45, .15, .06, .035); add(ball, .15, ry, rr + .1, -.45, .15, .06, .035);
    add(ball, -.05, ry - .2, rr + .09, .15, .025, .13, .02); add(ball, .05, ry - .2, rr + .09, -.15, .025, .13, .02);
    this.scene.add(bow);
  }
  paint(c0, c1) {
    const prof_n = 8, g = this.paperGeo, col = g.attributes.color, pos = g.attributes.position, a = hx(c0), b = hx(c1), t = new THREE.Color();
    const n = prof_n;
    for (let i = 0; i < pos.count; i++) { const ring = i % n, inner = ring >= 4; t.copy(a).lerp(b, inner ? .5 : .1 + Math.max(0, pos.getY(i)) * .22); col.setXYZ(i, t.r, t.g, t.b); }
    col.needsUpdate = true;
  }
  setStyle(wrap, ribbon) {
    if (wrap) this.wrap = wrap; if (ribbon) this.ribbon = ribbon;
    const w = WRAPS[this.wrap === 'Vase' ? 'Lilac' : this.wrap];
    this.paint(w[0], w[1]); this.ribMat.color.set(RIBBONS[this.ribbon]);
    if (this.wrap === 'Vase' && !this.vase && !this.vaseTried) {
      this.vaseTried = true;
      loadPH('ceramic_vase_02').then((o) => {
        const bb = new THREE.Box3().setFromObject(o), sz = bb.getSize(new THREE.Vector3()), k = 1.45 / sz.y, g = new THREE.Group();
        o.scale.setScalar(k); o.position.set(-(bb.min.x + sz.x / 2) * k, -bb.min.y * k - .35, -(bb.min.z + sz.z / 2) * k);
        o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
        g.add(o); this.vase = g; this.scene.add(g); this.showStyle();
      }).catch(() => {});
    }
    this.showStyle();
  }
  showStyle() {
    const useVase = this.wrap === 'Vase' && !!this.vase;
    this.cone.visible = !useVase; this.bow.visible = !useVase; if (this.vase) this.vase.visible = useVase;
  }
  async snap(p) {
    this.items.forEach((it) => { this.scene.remove(it.g); it.g.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); }); this.items = [];
    this.setStyle(p.wrap, p.ribbon || 'Pink');
    p.stems.forEach((s) => { for (let i = 0; i < (s[2] || 1); i++) this.add(s[0], s[1], true); });
    if (p.wrap === 'Vase') { for (let i = 0; i < 60 && !this.vase; i++) await new Promise((r) => setTimeout(r, 150)); this.showStyle(); }
    this.yaw = p.yaw || .5; this.frame();
    return this.r.domElement.toDataURL('image/jpeg', .9);
  }
  place(type, slot) {
    const T = TYPES[type], ga = 2.39996;
    if (!T.green) { const r = .27 * Math.sqrt(slot + .45), an = slot * ga, y = 2.28 - .5 * r * r - T.drop; return [Math.cos(an) * r, y, Math.sin(an) * r]; }
    const an2 = slot * ga + .6, r2 = .78 + (slot % 3) * .1, y2 = 1.35 + (slot % 2) * .18; return [Math.cos(an2) * r2, y2, Math.sin(an2) * r2];
  }
  slotFor(green) { const used = {}; this.items.forEach((it) => { if (it.green === green && !it.dead) used[it.slot] = 1; }); let s = 0; while (used[s]) s++; return s; }
  buildItem(type, color, slot) {
    const T = TYPES[type], H = this.place(type, slot), col = T.colors[color] || T.colors[Object.keys(T.colors)[0]];
    const ctrl = [H[0] * .12, H[1] * .5, H[2] * .12], pts = [];
    for (let i = 0; i <= 8; i++) { const t = i / 8, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t; pts.push([ctrl[0] * b + H[0] * c, ctrl[1] * b + H[1] * c, ctrl[2] * b + H[2] * c]); }
    const grp = new THREE.Group();
    const st = F.taperedTube(pts, T.green ? .026 : .03, T.green ? .018 : .02, 6);
    const sm = new THREE.Mesh(st.geo, T.green ? F.stemMatDark : F.stemMat); sm.castShadow = true; grp.add(sm);
    if (T.leaves) {
      const lg = F.leavesAlong(st.curve, 2, .38, .58, () => F.leafGeo(), .9, slot * 1.7);
      const lm = new THREE.Mesh(lg, F.leafMaterial()); lm.castShadow = true; grp.add(lm);
    }
    const d = new THREE.Vector3(H[0] - ctrl[0], H[1] - ctrl[1], H[2] - ctrl[2]).normalize();
    const head = T.make(col[0], col[1]); head.position.set(H[0], H[1], H[2]);
    head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); head.rotateY(slot * 2.1); head.scale.setScalar(T.sprig ? 1.35 : (T.long ? 1.2 : 1.35));
    grp.add(head); return grp;
  }
  add(type, color, instant) {
    const T = TYPES[type]; if (!T || this.items.length >= 30) return false;
    const slot = this.slotFor(T.green), g = this.buildItem(type, color, slot); g.scale.setScalar(.001); this.scene.add(g);
    this.items.push({type, color, green: T.green, slot, g, born: instant ? -9 : performance.now() / 1000, dead: 0});
    if (instant) g.scale.setScalar(1); return true;
  }
  removeLast(type) { for (let i = this.items.length - 1; i >= 0; i--) { const it = this.items[i]; if (it.type === type && !it.dead) { it.dead = performance.now() / 1000; return true; } } return false; }
  count(type) { let n = 0; this.items.forEach((it) => { if (it.type === type && !it.dead) n++; }); return n; }
  clear() { this.items.forEach((it) => { if (!it.dead) it.dead = performance.now() / 1000; }); }
  total() { let s = 0, n = 0; this.items.forEach((it) => { if (!it.dead) { s += TYPES[it.type].price; n++; } }); return {stems: n, price: s + (n ? 8 : 0)}; }
  frame() {
    const now = performance.now() / 1000, back = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
    const live = [];
    for (const it of this.items) {
      let s = Math.min(1, (now - it.born) / .7); s = s <= 0 ? .001 : back(s);
      if (it.dead) { const k = Math.min(1, (now - it.dead) / .35); s *= 1 - k; if (k >= 1) { this.scene.remove(it.g); it.g.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); continue; } }
      live.push(it); it.g.scale.setScalar(Math.max(.001, s));
    }
    this.items = live;
    const d = this.dist * this.k, c = this.cam, cp = Math.cos(this.pitch);
    c.position.set(this.tgt.x + Math.sin(this.yaw) * cp * d, this.tgt.y + Math.sin(this.pitch) * d, this.tgt.z + Math.cos(this.yaw) * cp * d); c.lookAt(this.tgt);
    this.r.render(this.scene, c);
  }
}
Bouquet.ready = () => loadHDR();
window.Bouquet = Bouquet; window.BQ = {TYPES, ORDER, WRAPS, RIBBONS};

(function(){
/* ------- page wiring ------- */
function seed(b){
  [['peony','Pink'],['peony','Pink'],['rose','Blush'],['rose','Blush'],['rose','Cream'],['tulip','Pink'],['tulip','Pink'],['tulip','Plum'],
   ['daisy','White'],['daisy','White'],['lav','Purple'],['lav','Purple'],['euc','Silver'],['euc','Silver'],['euc','Silver'],['fern','Green'],['fern','Green']]
   .forEach(function(p){b.add(p[0],p[1],true);});
}
const hero=document.getElementById('heroCanvas');
if(hero){const hb=new Bouquet(hero,{dist:7.4,auto:.28});if(!hb.fail){seed(hb);window.__hero=hb;}else hero.hidden=true;}

const cv=document.getElementById('buildCanvas');
if(!cv)return;
const B=new Bouquet(cv,{dist:7.4,auto:.2});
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
var dirty=false;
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
  var note=document.querySelector('#bf textarea[name=note]');
  if(note&&!dirty&&t.stems)note.value=body+'\nDelivery or pickup: ';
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
var f=document.getElementById('bf');
if(f){var nt=f.querySelector('textarea[name=note]');if(nt)nt.addEventListener('input',function(){dirty=true;});}
if(f)f.addEventListener('submit',function(e){e.preventDefault();var d=new FormData(f);
  location.href='mailto:hello@marlowebloom.example?subject='+encodeURIComponent('Flower enquiry')+'&body='+encodeURIComponent('Name: '+d.get('name')+'\nEmail: '+d.get('email')+'\n\n'+(d.get('note')||''));});


/* ---- gallery, price list, custom form ---- */
const PRESETS = [
  {name:'Garden morning',wrap:'Lilac',ribbon:'Pink',yaw:.5,stems:[['peony','Pink',2],['rose','Blush',2],['tulip','Pink',2],['daisy','White',2],['lav','Purple',2],['euc','Silver',3],['fern','Green',2]]},
  {name:'Wedding cream',wrap:'Blush',ribbon:'White',yaw:-.3,stems:[['rose','Cream',4],['peony','Pink',2],['daisy','White',2],['euc','Silver',3],['fern','Green',1]]},
  {name:'Midnight plum',wrap:'Ink',ribbon:'Gold',yaw:.9,stems:[['tulip','Plum',4],['rose','Red',3],['fern','Green',3],['euc','Silver',1]]},
  {name:'Sunny tulips',wrap:'Kraft',ribbon:'Green',yaw:-.6,stems:[['tulip','Yellow',4],['daisy','Peach',3],['daisy','White',2],['fern','Green',2],['lav','Purple',1]]},
  {name:'Lavender porch',wrap:'Kraft',ribbon:'White',yaw:.2,stems:[['lav','Purple',6],['daisy','White',3],['euc','Silver',3],['rose','Cream',1]]},
  {name:'Vase classic',wrap:'Vase',ribbon:'Pink',yaw:.6,stems:[['peony','Coral',3],['rose','Red',2],['tulip','Pink',2],['euc','Silver',3],['fern','Green',2]]}
];
const flat = (p) => { const o = []; p.stems.forEach((s) => { for (let i = 0; i < s[2]; i++) o.push([s[0], s[1]]); }); return o; };
const cost = (p) => flat(p).reduce((s, x) => s + TYPES[x[0]].price, 0) + 8;
const sp = document.getElementById('stemPrices');
if (sp) ORDER.forEach((k) => { const d = document.createElement('div'); d.innerHTML = '<dt>' + TYPES[k].name + '</dt><dd>$' + TYPES[k].price.toFixed(2) + '</dd>'; sp.appendChild(d); });
const gal = document.getElementById('gal');
if (gal) {
  PRESETS.forEach((p, i) => {
    const li = document.createElement('li');
    li.innerHTML = '<figure><div class="ph"><img alt="' + p.name + ' bouquet" width="720" height="840" hidden></div><figcaption><b>' + p.name + '</b><span>' + flat(p).length + ' stems, $' + cost(p).toFixed(2) + '</span></figcaption></figure><button class="btn line" type="button">Start from this</button>';
    li.querySelector('button').addEventListener('click', () => {
      const bw = document.querySelector('#wraps .sw[data-n="' + p.wrap + '"]'), br = document.querySelector('#ribbons .sw[data-n="' + p.ribbon + '"]');
      if (br) br.click(); if (bw) bw.click(); B.clear();
      flat(p).forEach((s, n) => setTimeout(() => { B.add(s[0], s[1]); sync(); }, 200 + n * 70)); sync();
      document.getElementById('build').scrollIntoView();
    });
    gal.appendChild(li);
  });
  const start = async () => {
    try {
      const c = document.createElement('canvas'), S = new Bouquet(c, {fixed: [720, 840], bg: 0xf1eaf6, dist: 7.0});
      if (S.fail) return; await Bouquet.ready();
      const imgs = gal.querySelectorAll('img');
      for (let i = 0; i < PRESETS.length; i++) { const u = await S.snap(PRESETS[i]); imgs[i].src = u; imgs[i].hidden = false; await new Promise((r) => setTimeout(r, 30)); }
      S.r.dispose();
    } catch (e) {}
  };
  if ('IntersectionObserver' in window) new IntersectionObserver((en, ob) => { if (en.some((x) => x.isIntersecting)) { ob.disconnect(); start(); } }, {rootMargin: '400px'}).observe(gal); else start();
}
const cf = document.getElementById('cf');
if (cf) cf.addEventListener('submit', (e) => { e.preventDefault(); const d = new FormData(cf);
  location.href = 'mailto:hello@marlowebloom.example?subject=' + encodeURIComponent('Custom order: ' + d.get('occ')) + '&body=' + encodeURIComponent('Name: ' + d.get('name') + '\nEmail: ' + d.get('email') + '\nFor: ' + d.get('occ') + '\nDate: ' + (d.get('date') || 'open') + '\nBudget: ' + d.get('budget') + '\nColours and flowers: ' + (d.get('colours') || '-') + '\nDelivery or pickup: ' + d.get('how') + '\n\n' + (d.get('msg') || '')); });
})();
