// "Gyro Core": an interactive model built only from code (no imported mesh). Drag to orbit.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function createLab(canvas, ui) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, .1, 100);
  camera.position.set(5.6, 3, 8.8);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .7;

  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(4, 6, 5); scene.add(key);
  const lightA = new THREE.PointLight(0x3d7bff, 70, 16); lightA.position.set(3.5, 2, 3); scene.add(lightA);
  const lightB = new THREE.PointLight(0x3d7bff, 40, 16); lightB.position.set(-3.5, -1, -3); scene.add(lightB);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = .07;
  controls.enablePan = false; controls.enableZoom = false;
  controls.minPolarAngle = .35; controls.maxPolarAngle = 2.5;
  controls.autoRotate = true; controls.autoRotateSpeed = 1.4;
  canvas.style.touchAction = 'pan-y'; // let the page scroll vertically on touch screens

  /* materials */
  const matMain = new THREE.MeshPhysicalMaterial({ color: 0xcfd8ff, metalness: 1, roughness: .14, clearcoat: 1, clearcoatRoughness: .08 });
  const matCore = new THREE.MeshPhysicalMaterial({ color: 0x9fb4ff, metalness: 1, roughness: .08, clearcoat: 1 });
  const matGlow = new THREE.MeshBasicMaterial({ color: 0x3de0ff });
  const matOrb = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x3de0ff, emissiveIntensity: 1.6 });
  const wireMats = [];

  const root = new THREE.Group(); scene.add(root);
  const parts = []; // { obj, dir:Vector3, spin }

  // core + inner glow
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(.72, 3), matCore);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(.38, 32, 32), matGlow);
  const coreGrp = new THREE.Group(); coreGrp.add(core, glow); root.add(coreGrp);
  parts.push({ obj: coreGrp, dir: new THREE.Vector3(0, 0, 0) });

  // three gimbal rings, each in its own group so it can spin on a different axis
  const ringDefs = [
    { r: 1.2, t: .06, axis: 'x', speed: .6, dir: [0, 1.5, 0] },
    { r: 1.6, t: .07, axis: 'y', speed: -.45, dir: [0, -1.5, 0] },
    { r: 2.0, t: .08, axis: 'z', speed: .3, dir: [0, 2.7, 0] },
  ];
  const rings = ringDefs.map(d => {
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.TorusGeometry(d.r, d.t, 28, 140), matMain);
    g.add(m);
    // notches around the ring
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const n = new THREE.Mesh(new THREE.BoxGeometry(.05, d.t * 2.6, d.t * 2.6), matMain);
      n.position.set(Math.cos(a) * d.r, Math.sin(a) * d.r, 0); n.rotation.z = a; g.add(n);
    }
    if (d.axis === 'x') g.rotation.y = Math.PI / 2;
    if (d.axis === 'y') g.rotation.x = Math.PI / 2;
    const holder = new THREE.Group(); holder.add(g); root.add(holder);
    parts.push({ obj: holder, dir: new THREE.Vector3(...d.dir) });
    return { holder, ...d };
  });

  // turbine blades
  const BL = 28;
  const blades = new THREE.InstancedMesh(new THREE.BoxGeometry(.06, .5, .26), matMain, BL);
  const tmp = new THREE.Object3D();
  for (let i = 0; i < BL; i++) {
    const a = (i / BL) * Math.PI * 2;
    tmp.position.set(Math.cos(a) * 2.6, 0, Math.sin(a) * 2.6);
    tmp.rotation.set(0, -a, .5); tmp.updateMatrix(); blades.setMatrixAt(i, tmp.matrix);
  }
  const bladeGrp = new THREE.Group(); bladeGrp.add(blades); root.add(bladeGrp);
  parts.push({ obj: bladeGrp, dir: new THREE.Vector3(0, -2.9, 0) });

  // orbiters
  const orbiters = [0, 1, 2].map(i => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(.11, 24, 24), matOrb);
    const holder = new THREE.Group(); holder.rotation.set(i * 1.05, i * .7, i * .4);
    m.position.x = 3.15; holder.add(m); root.add(holder);
    parts.push({ obj: m, dir: new THREE.Vector3(1.4, 0, 0), local: true });
    return { holder, m, speed: .9 + i * .35 };
  });

  // base rings (floor)
  const floor = new THREE.Group(); floor.position.y = -2.7;
  [2.6, 3.4, 4.4].forEach((r, i) => {
    const m = new THREE.MeshBasicMaterial({ color: 0x3d7bff, transparent: true, opacity: .5 - i * .13, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(r, r + .02, 160), m); ring.rotation.x = -Math.PI / 2; floor.add(ring); wireMats.push(m);
  });
  scene.add(floor);

  /* behaviours */
  const state = { explode: 0, explodeTarget: 0, scrollExplode: 1, btnExplode: false };
  function setMaterial(mode) {
    if (mode === 'chrome') {
      matMain.color.set(0xcfd8ff); matMain.metalness = 1; matMain.roughness = .14; matMain.emissive.set(0x000000); matMain.emissiveIntensity = 0;
      matCore.color.set(0x9fb4ff); matCore.metalness = 1; matCore.roughness = .08; matCore.emissive.set(0x000000);
    } else if (mode === 'matte') {
      matMain.color.set(0x7d8fc9); matMain.metalness = .15; matMain.roughness = .8; matMain.emissive.set(0x000000); matMain.emissiveIntensity = 0;
      matCore.color.set(0xe9edff); matCore.metalness = .1; matCore.roughness = .7; matCore.emissive.set(0x000000);
    } else {
      matMain.color.set(0x0a1030); matMain.metalness = .6; matMain.roughness = .3; matMain.emissive.set(0x3d7bff); matMain.emissiveIntensity = 1.5;
      matCore.color.set(0x0a1030); matCore.metalness = .6; matCore.roughness = .3; matCore.emissive.set(0x8b5cff); matCore.emissiveIntensity = 1.6;
    }
    matMain.needsUpdate = matCore.needsUpdate = true;
  }
  function setLight(hex) {
    lightA.color.set(hex); lightB.color.set(hex); matGlow.color.set(hex); matOrb.emissive.set(hex);
    wireMats.forEach(m => m.color.set(hex));
  }
  function setWire(on) { matMain.wireframe = matCore.wireframe = on; }
  function setSpin(on) { controls.autoRotate = on; }
  function setExplode(on) { state.btnExplode = on; }
  function setScrollExplode(v) { state.scrollExplode = v; }

  function resize() {
    const w = canvas.clientWidth || 600, h = canvas.clientHeight || 600;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas); resize();

  /* render only while visible */
  let visible = false, frames = 0, last = performance.now(), fpsT = 0;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: 0 }).observe(canvas);

  const clock = new THREE.Clock();
  function frame() {
    if (!visible) { clock.getDelta(); return; }
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
    state.explodeTarget = state.btnExplode ? 1 : state.scrollExplode;
    state.explode += (state.explodeTarget - state.explode) * (1 - Math.pow(.003, dt));
    const e = state.explode, ee = e * e * (3 - 2 * e) * (e > .01 ? 1 : 0);

    parts.forEach(p => {
      if (p.local) p.obj.position.x = 3.15 + p.dir.x * ee; else p.obj.position.copy(p.dir).multiplyScalar(ee);
    });
    coreGrp.rotation.y = t * .5; coreGrp.rotation.x = t * .3; core.scale.setScalar(1 + Math.sin(t * 2) * .02);
    rings.forEach(r => { r.holder.rotation[r.axis] += r.speed * dt * (1 + ee * 1.5); });
    bladeGrp.rotation.y += dt * .5 * (1 + ee * 2);
    orbiters.forEach(o => { o.holder.rotation.y += dt * o.speed; });

    controls.update(dt);
    renderer.render(scene, camera);

    frames++; fpsT += dt;
    if (fpsT > .6 && ui && ui.fps) { ui.fps.textContent = Math.round(frames / fpsT) + ' fps'; frames = 0; fpsT = 0; }
  }

  canvas.addEventListener('pointerdown', () => ui && ui.onFirstDrag && ui.onFirstDrag(), { once: true });
  setLight('#3d7bff');

  return { frame, setMaterial, setLight, setWire, setSpin, setExplode, setScrollExplode, resize, controls, camera };
}
