import * as THREE from 'three';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {RGBELoader} from './vendor/RGBELoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const box = document.getElementById('cakeV');
if (box) {
  const MODEL = 'https://dl.polyhaven.org/file/ph-assets/Models/gltf/1k/strawberry_chocolate_cake/strawberry_chocolate_cake_1k.gltf';
  const HDRI = 'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/studio_small_09_1k.hdr';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let started = false;
  const start = () => {
    if (started) return; started = true;
    try {
      const renderer = new THREE.WebGLRenderer({antialias: true, alpha: true});
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .9;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      const cv = renderer.domElement; cv.style.cssText = 'width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab';
      cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', '3D scan of a strawberry chocolate cake. Drag to turn it.');
      const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 3 / 4, .01, 50);
      const pm = new THREE.PMREMGenerator(renderer);
      scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .8;
      new RGBELoader().load(HDRI, (t) => { t.mapping = THREE.EquirectangularReflectionMapping; scene.environment = pm.fromEquirectangular(t).texture; t.dispose(); }, undefined, () => {});
      const key = new THREE.DirectionalLight(0xfff0dc, 1.4); key.position.set(2, 4, 3); scene.add(key);
      const pivot = new THREE.Group(); scene.add(pivot);
      let yaw = .6, pitch = .55, dist = 3, drag = false, lx = 0, ly = 0, last = performance.now();
      const size = () => { const w = box.clientWidth, h = box.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
      const mgr = new THREE.LoadingManager();
      mgr.setURLModifier((u) => { const f = u.split('/').pop().split('?')[0], B = 'https://dl.polyhaven.org/file/ph-assets/Models/';
        if (/\.jpg$/.test(f)) return B + 'jpg/1k/strawberry_chocolate_cake/' + f;
        if (/\.bin$/.test(f)) return B + 'gltf/8k/strawberry_chocolate_cake/' + f; return u; });
      new GLTFLoader(mgr).load(MODEL, (g) => {
        const o = g.scene, bb = new THREE.Box3().setFromObject(o), sz = bb.getSize(new THREE.Vector3()), ct = bb.getCenter(new THREE.Vector3());
        const k = 1 / Math.max(sz.x, sz.z); o.scale.setScalar(k); o.position.set(-ct.x * k, -ct.y * k, -ct.z * k);
        pivot.add(o); box.appendChild(cv); box.classList.add('on'); size();
      }, undefined, () => {});
      cv.addEventListener('pointerdown', (e) => { drag = true; lx = e.clientX; ly = e.clientY; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; });
      cv.addEventListener('pointerup', () => { drag = false; cv.style.cursor = 'grab'; });
      cv.addEventListener('pointermove', (e) => { if (!drag) return; yaw -= (e.clientX - lx) * .008; pitch = Math.max(.15, Math.min(1.35, pitch + (e.clientY - ly) * .006)); lx = e.clientX; ly = e.clientY; });
      addEventListener('resize', size);
      const loop = (now) => {
        const dt = Math.min(.05, (now - last) / 1000); last = now;
        if (!drag && !reduce) yaw += dt * .35;
        cam.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist); cam.lookAt(0, 0, 0);
        if (box.classList.contains('on')) renderer.render(scene, cam);
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    } catch (e) {}
  };
  if ('IntersectionObserver' in window) new IntersectionObserver((en, ob) => { if (en.some((x) => x.isIntersecting)) { start(); ob.disconnect(); } }, {rootMargin: '300px'}).observe(box); else start();
}
