// "B × P": a mouse-reactive 3D scene for the Billel × Positiv collaboration.
// Two block letters built from code (no imported mesh) that follow the cursor, light up on hover,
// spin on click and push a particle field around. Scroll brings them together (setProgress).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const { PI } = Math;
const rnd = (a, b) => a + Math.random() * (b - a);
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = t => t * t * (3 - 2 * t);

/* block letters drawn as 2D shapes (arcs + stems) and extruded */
function hole(pts) {
  const h = new THREE.Path();
  h.moveTo(pts.x0, pts.y0); h.lineTo(pts.cx, pts.y0);
  h.absarc(pts.cx, pts.cy, pts.r, -PI / 2, PI / 2, false);
  h.lineTo(pts.x0, pts.cy + pts.r); h.closePath();
  return h;
}
function letterB() {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.lineTo(.95, 0);
  s.absarc(.95, .7, .7, -PI / 2, PI / 2, false);
  s.absarc(.95, 2.15, .75, -PI / 2, PI / 2, false);
  s.lineTo(0, 2.9); s.closePath();
  s.holes.push(hole({ x0: .5, y0: .3, cx: .95, cy: .7, r: .4 }));
  s.holes.push(hole({ x0: .5, y0: 1.7, cx: .95, cy: 2.15, r: .45 }));
  return s;
}
function letterP() {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.lineTo(.5, 0); s.lineTo(.5, 1.3); s.lineTo(.95, 1.3);
  s.absarc(.95, 2.1, .8, -PI / 2, PI / 2, false);
  s.lineTo(0, 2.9); s.closePath();
  s.holes.push(hole({ x0: .5, y0: 1.6, cx: .95, cy: 2.1, r: .5 }));
  return s;
}
function extrude(shape) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: .62, bevelEnabled: true, bevelThickness: .08, bevelSize: .07, bevelSegments: 5, curveSegments: 30 });
  g.center();
  return g;
}

export function createCollab(canvas, ui = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  canvas.style.touchAction = 'pan-y';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 60);
  camera.position.set(0, 0, 9);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .75;
  const key = new THREE.DirectionalLight(0xffffff, 1.2); key.position.set(3, 4, 6); scene.add(key);
  const lamp = new THREE.PointLight(0x3de0ff, 45, 14); scene.add(lamp);

  const world = new THREE.Group(); scene.add(world);

  /* the two letters */
  const mk = (shape, color, emissive) => new THREE.Mesh(extrude(shape), new THREE.MeshPhysicalMaterial({
    color, metalness: .85, roughness: .2, clearcoat: 1, clearcoatRoughness: .08, emissive, emissiveIntensity: .3
  }));
  const glyphs = [
    { mesh: mk(letterB(), 0x2f6bff, 0x0a2f9a), side: -1, name: 'Billel: builds the products, sites and 3D' },
    { mesh: mk(letterP(), 0x8b5cff, 0x3d1d99), side: 1, name: 'Positiv: the embedded creative team that ships them' }
  ];
  glyphs.forEach(g => {
    Object.assign(g, { hover: 0, spin: 0, spinNow: 0, px: 0, py: 0, ry: 0, rx: 0, group: new THREE.Group() });
    g.group.add(g.mesh); world.add(g.group);
  });

  /* the "×" between them */
  const cross = new THREE.Group();
  const barMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x3de0ff, emissiveIntensity: 1.6, roughness: .3 });
  [PI / 4, -PI / 4].forEach(a => { const b = new THREE.Mesh(new THREE.BoxGeometry(1.05, .1, .1), barMat); b.rotation.z = a; cross.add(b); });
  const halo = new THREE.Mesh(new THREE.TorusGeometry(.78, .012, 8, 100), new THREE.MeshBasicMaterial({ color: 0x3de0ff, transparent: true, opacity: .45 }));
  cross.add(halo); world.add(cross);

  /* ambient particle field, pushed away by the cursor */
  const N = 520, base = new Float32Array(N * 3), off = new Float32Array(N * 3), pos = new Float32Array(N * 3);
  const ang = new Float32Array(N), rad = new Float32Array(N), spd = new Float32Array(N), zz = new Float32Array(N);
  for (let i = 0; i < N; i++) { ang[i] = rnd(0, 2 * PI); rad[i] = rnd(2.0, 5.4); spd[i] = rnd(.03, .15) * (Math.random() < .5 ? -1 : 1); zz[i] = rnd(-2.2, 1.6); }
  const fGeo = new THREE.BufferGeometry(); fGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const field = new THREE.Points(fGeo, new THREE.PointsMaterial({ size: .045, color: 0x9fbaff, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending }));
  field.frustumCulled = false; scene.add(field);

  /* two streams of light moving between the letters */
  const M = 90;
  function makeStream(color, dir) {
    const p = new Float32Array(M * 3), u = new Float32Array(M).map(() => Math.random());
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: .07, color, transparent: true, opacity: .95, depthWrite: false, blending: THREE.AdditiveBlending }));
    pts.frustumCulled = false; scene.add(pts);
    return { p, u, pts, dir, geo };
  }
  const streams = [makeStream(0x3de0ff, 1), makeStream(0xb79dff, -1)];

  /* click shock-waves */
  const rings = [0, 1, 2].map(() => {
    const m = new THREE.Mesh(new THREE.RingGeometry(.94, 1, 80), new THREE.MeshBasicMaterial({ color: 0x3de0ff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
    m.visible = false; scene.add(m); return { m, t: -1 };
  });
  let ringI = 0;

  /* pointer: tracked on the window so the letters keep following the cursor near the canvas */
  const ptr = { x: 0, y: 0, tx: 0, ty: 0, inside: false, near: false };
  addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    ptr.tx = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1.4, 1.4);
    ptr.ty = clamp(-(((e.clientY - r.top) / r.height) * 2 - 1), -1.4, 1.4);
    ptr.inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    ptr.near = Math.abs(ptr.tx) < 1.35 && Math.abs(ptr.ty) < 1.35;
  }, { passive: true });
  canvas.addEventListener('pointerleave', () => { ptr.inside = false; });

  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), mw = new THREE.Vector3(), v2 = new THREE.Vector2();
  function cursorWorld() { v2.set(ptr.x, ptr.y); ray.setFromCamera(v2, camera); ray.ray.intersectPlane(plane, mw); }

  function shock() {
    cursorWorld();
    const r = rings[ringI++ % rings.length]; r.t = 0; r.m.visible = true; r.m.position.set(mw.x, mw.y, 0);
    glyphs.forEach(g => { g.spin += PI * 2 * g.side * -1; });
    boost = 1;
  }
  canvas.addEventListener('pointerdown', shock);

  /* state */
  let prog = 0, w = 1, h = 1, boost = 0, hovered = -1, scl = 1;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function resize() {
    w = canvas.clientWidth || 600; h = canvas.clientHeight || 480;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    const vh = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 9, vw = vh * camera.aspect;
    scl = clamp(vw / 7.2, .5, 1.12);
  }
  new ResizeObserver(resize).observe(canvas); resize();

  let visible = false;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: 0 }).observe(canvas);
  const clock = new THREE.Clock();

  function frame() {
    if (!visible) { clock.getDelta(); return; }
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
    const k = 1 - Math.pow(.002, dt);
    ptr.x = lerp(ptr.x, ptr.tx, 1 - Math.pow(.01, dt)); ptr.y = lerp(ptr.y, ptr.ty, 1 - Math.pow(.01, dt));
    boost = lerp(boost, 0, 1 - Math.pow(.15, dt));
    cursorWorld();

    /* hover test */
    let hit = -1;
    if (ptr.inside) {
      v2.set(ptr.tx, ptr.ty); ray.setFromCamera(v2, camera);
      const r = ray.intersectObjects(glyphs.map(g => g.mesh), false)[0];
      if (r) hit = glyphs.findIndex(g => g.mesh === r.object);
    }
    if (hit !== hovered) {
      hovered = hit;
      canvas.style.cursor = hit >= 0 ? 'pointer' : 'default';
      ui.onHover && ui.onHover(hit >= 0 ? glyphs[hit].name : null);
    }

    /* letters */
    const sep = lerp(4.3, 2.2, ease(prog)) * scl, fly = 1 - ease(prog);
    glyphs.forEach((g, i) => {
      g.hover = lerp(g.hover, hovered === i ? 1 : 0, k);
      g.spinNow = lerp(g.spinNow, g.spin, 1 - Math.pow(.0008, dt));
      const idle = reduced ? 0 : Math.sin(t * .6 + i * 1.9);
      const follow = ptr.near ? ptr.x * .75 : idle * .35;
      g.ry = lerp(g.ry, follow + g.side * -fly * 1.3 + g.spinNow, k);
      g.rx = lerp(g.rx, (ptr.near ? -ptr.y * .45 : Math.cos(t * .5 + i) * .12) + fly * .5, k);
      const tx = g.side * sep + (ptr.inside ? (mw.x - g.side * sep) * .07 : 0);
      const ty = (reduced ? 0 : Math.sin(t * .8 + i * 2.3) * .09) + (ptr.inside ? mw.y * .1 : 0);
      g.px = lerp(g.px, tx, k); g.py = lerp(g.py, ty, k);
      g.group.position.set(g.px, g.py, 0);
      g.group.rotation.set(g.rx, g.ry, 0);
      g.group.scale.setScalar(scl * (1 + g.hover * .1));
      g.mesh.material.emissiveIntensity = .3 + g.hover * 1.1;
    });

    /* cross */
    cross.position.set(0, (reduced ? 0 : Math.sin(t * .8) * .09), 0);
    cross.rotation.y = t * .7; cross.rotation.z = t * .25 + boost * 2;
    cross.scale.setScalar(scl * (.85 + boost * .7 + (hovered >= 0 ? .12 : 0)) * lerp(.4, 1, ease(prog)));
    barMat.emissiveIntensity = 1.4 + boost * 3;
    lamp.position.set(mw.x * .6, mw.y * .6, 3.2); lamp.intensity = ptr.inside ? 70 : 40;

    /* field: orbits slowly, shoved by the cursor, springs back */
    const R = 1.5 * scl + .2;
    for (let i = 0; i < N; i++) {
      const a = ang[i] + t * spd[i], i3 = i * 3;
      const bx = Math.cos(a) * rad[i] * 1.3 * scl, by = Math.sin(a) * rad[i] * .72 * scl;
      if (ptr.inside) {
        const dx = bx + off[i3] - mw.x, dy = by + off[i3 + 1] - mw.y, d = Math.hypot(dx, dy);
        if (d < R) { const f = (1 - d / R); const kf = f * f * .22 / (d + .02); off[i3] += dx * kf; off[i3 + 1] += dy * kf; }
      }
      off[i3] *= .94; off[i3 + 1] *= .94;
      pos[i3] = bx + off[i3]; pos[i3 + 1] = by + off[i3 + 1]; pos[i3 + 2] = zz[i];
    }
    fGeo.attributes.position.needsUpdate = true;

    /* streams between B and P: faster when you hover or click */
    const speed = .12 + (hovered >= 0 ? .12 : 0) + boost * .9;
    streams.forEach((s, si) => {
      for (let i = 0; i < M; i++) {
        s.u[i] += dt * speed * (.6 + (i % 7) * .09);
        if (s.u[i] > 1) s.u[i] -= 1;
        const u = s.dir > 0 ? s.u[i] : 1 - s.u[i], e = Math.sin(u * PI);
        s.p[i * 3] = lerp(-sep * .7, sep * .7, u);
        s.p[i * 3 + 1] = Math.sin(u * PI * 3 + t * 2.2 + i + si * 2) * .28 * e + (si ? -.18 : .18) * e;
        s.p[i * 3 + 2] = .5 + Math.cos(u * PI * 2 + i) * .3;
      }
      s.geo.attributes.position.needsUpdate = true;
    });

    /* shock-waves */
    rings.forEach(r => {
      if (r.t < 0) return;
      r.t += dt / 1.0;
      if (r.t >= 1) { r.t = -1; r.m.visible = false; return; }
      r.m.scale.setScalar(.2 + r.t * 3.4); r.m.material.opacity = (1 - r.t) * .7;
    });

    renderer.render(scene, camera);
  }

  return {
    frame, resize,
    setProgress(p) { prog = clamp(p, 0, 1); },
    poke() { shock(); }
  };
}
