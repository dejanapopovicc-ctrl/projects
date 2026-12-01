/* Procedural but physically shaded flowers: curved petal surfaces with painted petal textures,
   merged into one mesh per flower head. */
import * as THREE from 'three';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';

const GOLD = 2.39996;
let S = 7;
const rnd = () => { S = (S * 16807) % 2147483647; return (S - 1) / 2147483646; };

/* ---------- textures ---------- */
const texCache = {}, matCache = {};
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function mixHex(a, b, t) { return '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString(); }

function petalTex(c0, c1, kind) {
  const key = c0 + c1 + kind;
  if (texCache[key]) return texCache[key];
  const c = canvas(128, 256), x = c.getContext('2d');
  const g = x.createLinearGradient(0, 256, 0, 0);
  g.addColorStop(0, c0); g.addColorStop(.5, mixHex(c0, c1, .55)); g.addColorStop(1, c1);
  x.fillStyle = g; x.fillRect(0, 0, 128, 256);
  x.lineWidth = 1;
  if (kind === 'leaf') {
    x.strokeStyle = 'rgba(255,255,255,.16)'; x.lineWidth = 2; x.beginPath(); x.moveTo(64, 256); x.lineTo(64, 12); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.1)'; x.lineWidth = 1;
    for (let k = 0; k < 9; k++) { const y = 235 - k * 24; x.beginPath(); x.moveTo(64, y); x.quadraticCurveTo(90, y - 18, 120, y - 46); x.moveTo(64, y); x.quadraticCurveTo(38, y - 18, 8, y - 46); x.stroke(); }
  } else {
    for (let k = -7; k <= 7; k++) {
      x.strokeStyle = 'rgba(70,0,20,' + (.05 + rnd() * .05) + ')';
      x.beginPath(); x.moveTo(64 + k * 1.5, 256); x.bezierCurveTo(64 + k * 6, 170, 64 + k * 9, 90, 64 + k * 8.5, 14 + rnd() * 14); x.stroke();
    }
    const t = x.createLinearGradient(0, 40, 0, 0); t.addColorStop(0, 'rgba(255,255,255,0)'); t.addColorStop(1, 'rgba(255,255,255,.16)');
    x.fillStyle = t; x.fillRect(0, 0, 128, 40);
  }
  for (let k = 0; k < 900; k++) { x.fillStyle = rnd() > .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; x.fillRect(rnd() * 128, rnd() * 256, 1 + rnd() * 2, 1 + rnd() * 3); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return (texCache[key] = tex);
}
function petalMat(c0, c1, kind) {
  const key = c0 + c1 + kind;
  if (matCache[key]) return matCache[key];
  const leaf = kind === 'leaf' || kind === 'silver';
  const m = new THREE.MeshPhysicalMaterial({
    map: petalTex(c0, c1, leaf ? 'leaf' : 'petal'), vertexColors: true, side: THREE.DoubleSide,
    roughness: kind === 'leaf' ? .38 : (kind === 'silver' ? .5 : .6), metalness: 0,
    sheen: leaf ? 0 : .9, sheenRoughness: .45, sheenColor: new THREE.Color(c1).lerp(new THREE.Color(1, 1, 1), .45),
    specularIntensity: leaf ? .7 : .45, envMapIntensity: 1
  });
  return (matCache[key] = m);
}
export const stemMat = new THREE.MeshStandardMaterial({color: 0x3f7a4f, roughness: .55});
export const stemMatDark = new THREE.MeshStandardMaterial({color: 0x4f7a62, roughness: .6});
const noiseTex = (() => {
  const c = canvas(64, 64), x = c.getContext('2d');
  for (let i = 0; i < 64; i++) for (let j = 0; j < 64; j++) { const v = 90 + rnd() * 120; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(i, j, 1, 1); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t;
})();
export const centerMat = new THREE.MeshStandardMaterial({color: 0xe5b01c, roughness: .8, bumpMap: noiseTex, bumpScale: 3});

/* ---------- geometry helpers ---------- */
export function petalGeo(L, W, curl, cup, wave, round, shade) {
  const nu = 12, nv = 8, pos = [], uv = [], col = [], idx = [];
  for (let i = 0; i <= nu; i++) {
    const u = i / nu, w = W * Math.pow(Math.sin(Math.PI * Math.pow(Math.max(u, .001), round)), .55);
    for (let j = 0; j <= nv; j++) {
      const s = (j / nv - .5) * 2, x = s * w;
      let y = u * L; const z = curl * u * u * L + cup * s * s * w * .7 + wave * Math.sin(u * 11 + s * 2.5) * w * .18 * u * Math.abs(s);
      y -= wave * .05 * s * s * u * L;
      pos.push(x, y, z); uv.push(j / nv, u);
      const sh = shade * (.78 + .22 * u); col.push(sh, sh, sh);
    }
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = i * (nv + 1) + j, b = a + 1, c = a + nv + 1, d = c + 1; idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const _m = new THREE.Matrix4(), _a = new THREE.Matrix4();
function place(geo, ang, y0, r0, tilt, roll) {
  _m.makeRotationY(ang);
  _m.multiply(_a.makeTranslation(0, y0, r0));
  _m.multiply(_a.makeRotationX(tilt));
  if (roll) _m.multiply(_a.makeRotationY(roll));
  const g = geo.clone(); g.applyMatrix4(_m); return g;
}
const mesh = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; return m; };

/* ---------- flower heads (grow along +Y from the origin) ---------- */
export function rose(c0, c1) {
  const parts = [], n = 20;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), p = Math.pow(t, 1.12);
    const g = petalGeo(.15 + .2 * t, .12 + .13 * t, -.25 + .6 * t, .9 - .5 * t, .08 + t * .25, 1.5, .8 + .25 * t);
    parts.push(place(g, i * GOLD, .04 * (1 - t), .008 + .075 * t, .03 + 1.12 * p, (rnd() - .5) * .15));
  }
  const grp = new THREE.Group();
  grp.add(mesh(mergeGeometries(parts), petalMat(c0, c1, 'petal')));
  const calyx = mesh(new THREE.SphereGeometry(.07, 10, 8), stemMat); calyx.position.y = -.03; calyx.scale.set(1, .8, 1); grp.add(calyx);
  return grp;
}
export function peony(c0, c1) {
  const parts = [], n = 32;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const g = petalGeo(.18 + .24 * t, .14 + .15 * t, -.15 + .5 * t, .75 - .4 * t, .25 + t * .5, 1.4, .82 + .22 * t);
    parts.push(place(g, i * GOLD, .03 * (1 - t), .01 + .1 * t, .05 + 1.3 * Math.pow(t, 1.05), (rnd() - .5) * .3));
  }
  const grp = new THREE.Group();
  grp.add(mesh(mergeGeometries(parts), petalMat(c0, c1, 'petal')));
  const calyx = mesh(new THREE.SphereGeometry(.09, 10, 8), stemMat); calyx.position.y = -.03; calyx.scale.set(1, .8, 1); grp.add(calyx);
  return grp;
}
export function tulip(c0, c1) {
  const parts = [];
  for (let k = 0; k < 3; k++) parts.push(place(petalGeo(.62, .24, -.1, .85, .1, 1.15, .95), k / 3 * Math.PI * 2, 0, .02, .16 + .02 * k, 0));
  for (let k = 0; k < 3; k++) parts.push(place(petalGeo(.6, .24, -.06, .85, .1, 1.15, 1.02), (k + .5) / 3 * Math.PI * 2, .01, .022, .3, 0));
  const grp = new THREE.Group();
  grp.add(mesh(mergeGeometries(parts), petalMat(c0, c1, 'petal')));
  return grp;
}
export function daisy(c0, c1) {
  const parts = [];
  for (let i = 0; i < 24; i++) parts.push(place(petalGeo(.34, .06, .08 + rnd() * .1, .15, .1, 1.1, .96 + rnd() * .06), i * (Math.PI * 2 / 24) + rnd() * .1, .0, .06, 1.34 + rnd() * .08, 0));
  for (let i = 0; i < 18; i++) parts.push(place(petalGeo(.3, .055, .1, .15, .1, 1.1, 1), i * (Math.PI * 2 / 18) + .15, .02, .06, 1.22 + rnd() * .06, 0));
  const grp = new THREE.Group();
  grp.add(mesh(mergeGeometries(parts), petalMat(c0, c1, 'petal')));
  const c = mesh(new THREE.SphereGeometry(.1, 14, 10), centerMat); c.scale.set(1, .5, 1); c.position.y = .05; grp.add(c);
  return grp;
}

/* stems */
export function taperedTube(pts, r0, r1, seg) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])));
  const n = 24, fr = curve.computeFrenetFrames(n, false), pos = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, p = curve.getPointAt(t), r = r0 + (r1 - r0) * t;
    for (let j = 0; j < seg; j++) {
      const a = j / seg * Math.PI * 2, nx = fr.normals[i], bx = fr.binormals[i];
      pos.push(p.x + (nx.x * Math.cos(a) + bx.x * Math.sin(a)) * r, p.y + (nx.y * Math.cos(a) + bx.y * Math.sin(a)) * r, p.z + (nx.z * Math.cos(a) + bx.z * Math.sin(a)) * r);
    }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < seg; j++) {
    const a = i * seg + j, b = i * seg + (j + 1) % seg, c = (i + 1) * seg + j, d = (i + 1) * seg + (j + 1) % seg; idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return {geo: g, curve};
}
/* leaves attached along a curve; returns merged geometry */
export function leavesAlong(curve, count, t0, t1, geoFn, tilt, roll0) {
  const parts = [], q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), mat = new THREE.Matrix4(), loc = new THREE.Matrix4(), ax = new THREE.Matrix4();
  for (let k = 0; k < count; k++) {
    const t = t0 + (t1 - t0) * (count === 1 ? .5 : k / (count - 1)), p = curve.getPointAt(t), d = curve.getTangentAt(t);
    q.setFromUnitVectors(up, d);
    mat.compose(p, q, new THREE.Vector3(1, 1, 1));
    loc.makeRotationY(roll0 + k * GOLD * 1.0); loc.multiply(ax.makeRotationX(tilt + (rnd() - .5) * .3));
    mat.multiply(loc);
    const g = geoFn(k).clone(); g.applyMatrix4(mat); parts.push(g);
  }
  return mergeGeometries(parts);
}
export function leafGeo() { return petalGeo(.34, .12, .4, .55, .5, 1.2, 1); }

/* whole sprigs (own stem), grow along +Y from the origin */
export function lav(c0, c1) {
  const grp = new THREE.Group(), pts = [];
  for (let i = 0; i <= 6; i++) pts.push([Math.sin(i * .4) * .01, i * .11, 0]);
  const st = taperedTube(pts, .016, .011, 5); const sm = mesh(st.geo, new THREE.MeshStandardMaterial({color: 0x5e8a57, roughness: .6})); grp.add(sm);
  const parts = [], col = [], base = new THREE.Color(c0), tip = new THREE.Color(c1), tmp = new THREE.Color();
  const ico = new THREE.IcosahedronGeometry(.036, 1);
  for (let k = 0; k < 46; k++) {
    const t = k / 45, y = .24 + t * .5, an = k * 2.4, r = .042 * (1 - t * .55), sc = 1 - t * .45;
    const g = ico.clone(); g.scale(.8 * sc, 1.3 * sc, .8 * sc); g.translate(Math.cos(an) * r, y, Math.sin(an) * r);
    tmp.copy(base).lerp(tip, t * .8 + rnd() * .2); const arr = []; for (let v = 0; v < g.attributes.position.count; v++) arr.push(tmp.r, tmp.g, tmp.b);
    g.setAttribute('color', new THREE.Float32BufferAttribute(arr, 3)); g.deleteAttribute('uv'); parts.push(g);
  }
  const merged = mergeGeometries(parts.map(g => { g.deleteAttribute('uv'); return g; }));
  grp.add(mesh(merged, new THREE.MeshStandardMaterial({vertexColors: true, roughness: .7})));
  return grp;
}
export function euc(c0, c1) {
  const grp = new THREE.Group(), pts = [];
  for (let i = 0; i <= 8; i++) pts.push([0, i * .105, Math.sin(i * .5) * .05]);
  const st = taperedTube(pts, .016, .008, 5); grp.add(mesh(st.geo, stemMatDark));
  const g = leavesAlong(st.curve, 12, .14, .98, () => petalGeo(.16, .085, .1, .2, .05, 1.2, 1), .95, .3);
  grp.add(mesh(g, petalMat(c0, c1, 'silver')));
  return grp;
}
export function fern(c0, c1) {
  const grp = new THREE.Group(), pts = [];
  for (let i = 0; i <= 7; i++) pts.push([0, i * .085, Math.sin(i * .55) * .07 + i * i * .004]);
  const st = taperedTube(pts, .012, .007, 5); grp.add(mesh(st.geo, stemMatDark));
  const g = leavesAlong(st.curve, 14, .1, .98, k => petalGeo(.3 - k * .011, .07, .25, .35, .1, 1.1, 1), .75, 0);
  grp.add(mesh(g, petalMat(c0, c1, 'leaf')));
  return grp;
}

export const leafMaterial = () => petalMat('#1d4f31', '#3f8458', 'leaf');
