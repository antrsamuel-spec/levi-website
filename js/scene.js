// All 3D: one modelled object per game, plus the live scenes.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const calm = matchMedia("(prefers-reduced-motion: reduce)");
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const material = (color, roughness, extra = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, clearcoat: 1, clearcoatRoughness: .15, ...extra });
const MAT = {
  obsidian: material(0x17151d, .18, { metalness: .55 }),
  violet: material(0x6a35f0, .24, { metalness: .15 }),
  lilac: material(0xb79cff, .3),
  ivory: material(0xf1eef8, .32),
  steel: material(0x9a96a8, .2, { metalness: 1 }),
  glass: material(0xd9ccff, .04, { transparent: true, opacity: .2, depthWrite: false }),
  plinth: new THREE.MeshStandardMaterial({ color: 0x0b0a0e, roughness: .85, envMapIntensity: .25 }),
  spark: new THREE.MeshBasicMaterial({ color: 0xffd9a0 })
};

function mesh(geometry, mat, parent, position, rotation) {
  const m = new THREE.Mesh(geometry, mat);
  if (position) m.position.set(...position);
  if (rotation) m.rotation.set(...rotation);
  parent.add(m);
  return m;
}
const box = (w, h, d, r = .08) => new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2, h / 2, d / 2));
const ball = r => new THREE.SphereGeometry(r, 48, 32);
const rod = (top, bottom, h) => new THREE.CylinderGeometry(top, bottom, h, 48);
const capsule = (r, len) => new THREE.CapsuleGeometry(r, len, 8, 24);
const tube = (points, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => V(...p))), 64, r, 16);
const lathe = profile => new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(...p)), 64);

// Every model fits roughly inside a 2 x 2 x 2 space centred on the origin.
const MODELS = {
  rather(g) { // balance scale
    mesh(rod(.55, .65, .16), MAT.obsidian, g, [0, -.92, 0]);
    mesh(rod(.07, .1, 1.6), MAT.steel, g, [0, -.1, 0]);
    const beam = new THREE.Group(); beam.position.y = .72; beam.rotation.z = .16; g.add(beam);
    mesh(box(1.9, .11, .14), MAT.obsidian, beam);
    mesh(ball(.13), MAT.ivory, beam);
    for (const [side, mat] of [[-1, MAT.violet], [1, MAT.ivory]]) {
      const x = side * .88, drop = side < 0 ? -.82 : -.6;
      mesh(rod(.012, .012, -drop), MAT.steel, beam, [x, drop / 2, 0]);
      mesh(rod(.38, .3, .08), MAT.obsidian, beam, [x, drop, 0]);
      mesh(ball(.25), mat, beam, [x, drop + .28, 0]);
    }
  },
  imposter(g) { // pawns, one of them is not like the others
    const body = lathe([[0, 0], [.42, 0], [.42, .08], [.3, .16], [.17, .62], [.27, .7], [.15, .76], [0, .76]]);
    for (const [x, z, mat, s] of [[-.72, -.3, MAT.obsidian, .95], [.72, -.3, MAT.obsidian, .95], [-.05, -.75, MAT.obsidian, .9], [0, .3, MAT.violet, 1.25]]) {
      const pawn = new THREE.Group(); pawn.position.set(x, -.85, z); pawn.scale.setScalar(s); g.add(pawn);
      mesh(body, mat, pawn);
      mesh(ball(.25), mat, pawn, [0, .96, 0]);
    }
  },
  charades(g) { // hourglass
    for (const y of [-.95, .95]) mesh(rod(.68, .68, .16), MAT.obsidian, g, [0, y, 0]);
    for (const a of [0, 2.094, 4.189]) mesh(rod(.045, .045, 1.8), MAT.steel, g, [Math.sin(a) * .6, 0, Math.cos(a) * .6]);
    mesh(new THREE.ConeGeometry(.36, .45, 48), MAT.violet, g, [0, -.64, 0]);
    mesh(new THREE.ConeGeometry(.3, .36, 48), MAT.violet, g, [0, .25, 0], [Math.PI, 0, 0]);
    mesh(rod(.015, .015, .6), MAT.violet, g, [0, -.14, 0]);
    mesh(lathe([[.42, -.87], [.48, -.6], [.34, -.3], [.06, 0], [.34, .3], [.48, .6], [.42, .87]]), MAT.glass, g);
  },
  bomb(g) {
    mesh(ball(.72), MAT.obsidian, g, [0, -.18, 0]);
    const neck = new THREE.Group(); neck.position.set(.36, .42, 0); neck.rotation.z = -.6; g.add(neck);
    mesh(rod(.23, .23, .26), MAT.steel, neck);
    mesh(tube([[0, .1, 0], [.02, .38, 0], [.22, .55, .05], [.3, .46, .1]], .045), MAT.ivory, neck);
    const spark = new THREE.Group(); spark.name = "spark"; spark.position.set(.3, .46, .1); neck.add(spark);
    mesh(ball(.07), MAT.spark, spark);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      mesh(capsule(.014, .1), MAT.spark, spark, [Math.cos(a) * .17, Math.sin(a) * .17, 0], [0, 0, a - Math.PI / 2]);
    }
  },
  wheel(g) {
    const disc = new THREE.Group(); disc.position.y = .15; disc.rotation.x = Math.PI / 2; g.add(disc);
    for (let i = 0; i < 8; i++)
      mesh(new THREE.CylinderGeometry(.85, .85, .2, 12, 1, false, i * Math.PI / 4, Math.PI / 4), i % 2 ? MAT.violet : MAT.obsidian, disc);
    mesh(new THREE.TorusGeometry(.87, .07, 16, 80), MAT.steel, disc, [0, 0, 0], [Math.PI / 2, 0, 0]);
    mesh(ball(.16), MAT.ivory, disc, [0, .12, 0]);
    mesh(new THREE.ConeGeometry(.14, .3, 32), MAT.ivory, g, [0, 1.08, .15], [Math.PI, 0, 0]);
    for (const s of [-1, 1]) mesh(capsule(.06, .65), MAT.steel, g, [s * .3, -.66, -.2], [0, 0, s * .45]);
  },
  trivia(g) { // question mark
    mesh(tube([[-.46, .42, 0], [-.34, .82, 0], [.05, .96, 0], [.44, .78, 0], [.45, .4, 0], [.08, .13, 0], [0, -.12, 0], [0, -.35, 0]], .17), MAT.violet, g);
    for (const p of [[-.46, .42, 0], [0, -.35, 0]]) mesh(ball(.17), MAT.violet, g, p);
    mesh(ball(.22), MAT.ivory, g, [0, -.82, 0]);
  },
  never(g) { // open hand, five fingers to put down
    mesh(box(.92, .9, .34, .17), MAT.obsidian, g, [0, -.35, 0]);
    [[-.33, .52], [-.11, .66], [.11, .62], [.33, .45]].forEach(([x, len], i) =>
      mesh(capsule(.1, len), i === 1 ? MAT.violet : MAT.obsidian, g, [x * 1.04, .1 + len / 2, 0], [0, 0, -x * .18]));
    mesh(capsule(.115, .48), MAT.obsidian, g, [-.6, -.2, .02], [0, 0, .82]);
    mesh(rod(.3, .33, .3), MAT.steel, g, [0, -.92, 0]);
  },
  likely(g) { // target with an arrow in it
    const face = new THREE.Group(); face.rotation.x = Math.PI / 2; g.add(face);
    [[.95, MAT.obsidian], [.72, MAT.ivory], [.49, MAT.violet], [.24, MAT.ivory]].forEach(([r, m], i) =>
      mesh(rod(r, r, .18), m, face, [0, i * .025, 0]));
    const arrow = new THREE.Group(); arrow.position.set(.05, .04, .2); arrow.rotation.set(.95, 0, -.6); g.add(arrow);
    mesh(rod(.04, .04, 1.1), MAT.steel, arrow, [0, .55, 0]);
    for (const a of [0, Math.PI / 2]) mesh(box(.32, .3, .025, .01), MAT.violet, arrow, [0, 1.02, 0], [0, a, 0]);
  }
};

function model(id) {
  const g = new THREE.Group();
  MODELS[id](g);
  return g;
}

let environment;
function studio(renderer) {
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  pmrem.dispose();
  scene.environment = environment;
  scene.environmentIntensity = .75;
  const key = new THREE.DirectionalLight(0xffffff, 2); key.position.set(3, 5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0x8a5bff, 5); rim.position.set(-5, 2, -3); scene.add(rim);
  return scene;
}

function createRenderer() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  return renderer;
}

// A canvas that fills its element, renders only while visible, and cleans up after itself.
function live(el, { fov = 30, position = [0, .6, 6], target = [0, 0, 0], frame }) {
  let renderer;
  try { renderer = createRenderer(); } catch { el.classList.add("no3d"); return null; }
  const scene = studio(renderer), camera = new THREE.PerspectiveCamera(fov, 1, .1, 100);
  const canvas = renderer.domElement;
  el.append(canvas);
  let visible = true, raf, last = 0;
  const resize = () => {
    const w = el.clientWidth || 1, h = el.clientHeight || 1;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Pull back on narrow screens so nothing gets cropped.
    const back = Math.max(1, 1.25 / camera.aspect);
    camera.position.set(...position).sub(V(...target)).multiplyScalar(back).add(V(...target));
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize); ro.observe(el); resize();
  const io = new IntersectionObserver(([e]) => visible = e.isIntersecting); io.observe(el);
  const loop = now => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, .05); last = now;
    if (!visible) return;
    frame(dt, now / 1000);
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(loop);
  return {
    scene, camera, canvas,
    dispose() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      scene.traverse(o => o.geometry?.dispose());
      scene.environment?.dispose(); renderer.dispose(); renderer.forceContextLoss(); canvas.remove();
    }
  };
}

// Still renders of every model, used as card artwork.
function stills(ids, size = 640) {
  const out = {};
  let renderer;
  try { renderer = createRenderer(); } catch { return out; }
  renderer.setSize(size, size, false);
  const scene = studio(renderer), camera = new THREE.PerspectiveCamera(28, 1, .1, 50);
  camera.position.set(1.6, 1.1, 4.8); camera.lookAt(0, 0, 0);
  for (const id of ids) {
    const m = model(id); scene.add(m);
    renderer.render(scene, camera);
    out[id] = renderer.domElement.toDataURL("image/png");
    scene.remove(m);
    m.traverse(o => o.geometry?.dispose());
  }
  scene.environment?.dispose(); renderer.dispose(); renderer.forceContextLoss();
  return out;
}

// One object that turns slowly and leans towards the pointer.
function single(el, id) {
  const m = model(id);
  let px = 0, py = 0;
  const move = e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; };
  const view = live(el, {
    position: [0, .5, 5.2],
    frame: (dt, t) => {
      m.rotation.y += ((calm.matches ? -.3 : Math.sin(t * .5) * .5) + px * 1.2 - m.rotation.y) * .06;
      m.rotation.x += (py * .4 - m.rotation.x) * .06;
      const spark = m.getObjectByName("spark");
      if (spark) spark.scale.setScalar(1 + Math.sin(t * 25) * .25);
    }
  });
  if (!view) return () => {};
  view.scene.add(m);
  addEventListener("pointermove", move);
  return () => { removeEventListener("pointermove", move); view.dispose(); };
}

// The home turntable: every game on a ring. Drag to turn, tap the front one to play.
function turntable(el, ids, { onFocus, onOpen }) {
  const ring = new THREE.Group(), step = Math.PI * 2 / ids.length, radius = 3.7;
  let angle = 0, goal = 0, dragging = false, travelled = 0, lastX = 0, focus = -1;
  const items = ids.map((id, i) => {
    const holder = new THREE.Group();
    holder.position.set(Math.sin(i * step) * radius, 0, Math.cos(i * step) * radius);
    const object = model(id);
    holder.add(object);
    mesh(rod(1.05, 1.12, .12), MAT.plinth, holder, [0, -1.12, 0]);
    mesh(new THREE.TorusGeometry(1.06, .012, 8, 96), MAT.violet, holder, [0, -1.05, 0], [Math.PI / 2, 0, 0]);
    holder.userData.index = i;
    ring.add(holder);
    return { holder, object };
  });
  const view = live(el, {
    fov: 29, position: [0, 2.3, 12.6], target: [0, -.1, 1.4],
    frame: (dt, t) => {
      angle += (goal - angle) * (dragging ? .5 : .09);
      ring.rotation.y = angle;
      const front = ((Math.round(-goal / step) % ids.length) + ids.length) % ids.length;
      if (front !== focus) { focus = front; onFocus(focus); }
      items.forEach(({ holder, object }, i) => {
        holder.rotation.y = -angle; // keep every object facing the viewer
        const big = i === focus ? 1.18 : .78;
        holder.scale.lerp(V(big, big, big), .1);
        object.position.y = i === focus && !calm.matches ? .1 + Math.sin(t * 1.6) * .07 : 0;
        object.rotation.y = i === focus && !calm.matches ? Math.sin(t * .7) * .55 : -.25;
      });
    }
  });
  if (!view) { onFocus(0); return { turn() {}, dispose() {} }; }
  view.scene.add(ring);
  const ray = new THREE.Raycaster(), c = view.canvas;
  const pickAt = e => {
    const b = c.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), view.camera);
    let o = ray.intersectObject(ring, true)[0]?.object;
    while (o && o.userData.index === undefined) o = o.parent;
    return o?.userData.index;
  };
  // Turn the short way round to bring item i to the front.
  const show = i => { const d = -i * step - goal; goal += Math.atan2(Math.sin(d), Math.cos(d)); };
  c.onpointerdown = e => { dragging = true; travelled = 0; lastX = e.clientX; c.setPointerCapture(e.pointerId); };
  c.onpointermove = e => {
    if (!dragging) { c.style.cursor = pickAt(e) === undefined ? "grab" : "pointer"; return; }
    const dx = e.clientX - lastX; lastX = e.clientX;
    travelled += Math.abs(dx); goal += dx * .006;
  };
  c.onpointerup = e => {
    if (!dragging) return;
    dragging = false;
    const i = pickAt(e);
    if (travelled < 6 && i !== undefined) i === focus ? onOpen(i) : show(i);
    else goal = Math.round(goal / step) * step;
  };
  c.onpointercancel = () => { dragging = false; goal = Math.round(goal / step) * step; };
  return { turn: n => { goal = Math.round(goal / step - n) * step; }, dispose: view.dispose };
}

function label(text, angle) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 128;
  const x = c.getContext("2d");
  x.font = "600 68px Grotesk, system-ui, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#fff";
  x.fillText(text, 256, 68, 490);
  const texture = new THREE.CanvasTexture(c); texture.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .4), new THREE.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false }));
  m.position.set(Math.cos(angle) * 1.15, Math.sin(angle) * 1.15, .19);
  m.rotation.z = Math.cos(angle) < 0 ? angle + Math.PI : angle;
  return m;
}

// Name wheel. spin(i) lands player i under the pointer.
function fateWheel(el, names) {
  const disc = new THREE.Group(), slice = Math.PI * 2 / names.length, R = 2;
  const matte = color => new THREE.MeshStandardMaterial({ color, roughness: .9, envMapIntensity: .3 });
  const colours = [matte(0x4b22c4), matte(0x0d0c11), matte(0x261c45)];
  names.forEach((name, i) => {
    // Avoid two neighbours sharing a colour where the wheel joins up.
    const c = names.length % 3 === 1 && i === names.length - 1 ? 1 : i % 3;
    const shape = new THREE.Shape().moveTo(0, 0).absarc(0, 0, R, i * slice, (i + 1) * slice).lineTo(0, 0);
    mesh(new THREE.ExtrudeGeometry(shape, { depth: .3, bevelEnabled: false, curveSegments: 48 }), colours[c], disc, [0, 0, -.15]);
    disc.add(label(name, (i + .5) * slice));
  });
  mesh(new THREE.TorusGeometry(R + .05, .11, 24, 120), MAT.steel, disc);
  mesh(ball(.3), MAT.ivory, disc, [0, 0, .2]);
  for (let i = 0; i < 24; i++) mesh(ball(.045), MAT.ivory, disc, [Math.cos(i / 24 * 6.283) * (R + .05), Math.sin(i / 24 * 6.283) * (R + .05), .11]);
  let from = 0, to = 0, started = -1, length = 3.2, done;
  const view = live(el, {
    position: [0, -.9, 8.6],
    frame: (dt, t) => {
      if (started === null) started = t;
      if (started < 0) return;
      const k = Math.min((t - started) / length, 1);
      disc.rotation.z = from + (to - from) * (1 - (1 - k) ** 4);
      if (k === 1) { started = -1; done?.(); }
    }
  });
  if (view) {
    view.scene.add(disc);
    mesh(new THREE.ConeGeometry(.2, .55, 32), MAT.ivory, view.scene, [0, R + .2, .45], [Math.PI, 0, 0]);
  }
  return {
    spin(i, callback) {
      if (!view) return callback();
      const want = Math.PI / 2 - (i + .5) * slice, turn = Math.PI * 2;
      from = disc.rotation.z;
      to = from + turn * 5 + (((want - from) % turn) + turn) % turn;
      length = calm.matches ? .01 : 3.2;
      done = callback; started = null;
    },
    dispose: () => view?.dispose()
  };
}

// The live bomb. It throbs faster as time passes, then bursts into pieces.
function bombScene(el) {
  const m = model("bomb"), shards = new THREE.Group();
  let mode = "idle", age = 0;
  const view = live(el, {
    position: [0, .4, 6.2],
    frame: (dt, t) => {
      age += dt;
      const spark = m.getObjectByName("spark");
      spark.scale.setScalar(mode === "lit" ? 1.3 + Math.sin(t * 30) * .4 : .8);
      const rate = mode === "lit" ? Math.min(5 + age * .25, 13) : 1.5;
      m.scale.setScalar(1.15 * (1 + (calm.matches ? 0 : Math.max(0, Math.sin(t * rate)) * (mode === "lit" ? .07 : .02))));
      m.rotation.y = Math.sin(t * .6) * .35;
      for (const s of shards.children) {
        s.userData.v.y -= 6 * dt;
        s.position.addScaledVector(s.userData.v, dt);
        s.rotation.x += dt * 5; s.rotation.y += dt * 3;
      }
    }
  });
  view?.scene.add(m, shards);
  return {
    set(next) {
      mode = next; age = 0;
      m.visible = next !== "boom";
      shards.traverse(o => o.geometry?.dispose());
      shards.clear();
      if (next !== "boom" || calm.matches) return;
      for (let i = 0; i < 110; i++) {
        const size = .06 + Math.random() * .18;
        const s = mesh(box(size, size, size, .02), [MAT.obsidian, MAT.violet, MAT.spark][i % 3], shards);
        s.userData.v = V(Math.random() - .5, Math.random() - .35, Math.random() - .5).normalize().multiplyScalar(2 + Math.random() * 5);
      }
    },
    dispose: () => view?.dispose()
  };
}

export const Scene = { stills, single, turntable, fateWheel, bombScene };
