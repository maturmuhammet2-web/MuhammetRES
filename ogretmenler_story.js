// ogretmenler-gunu — Okul çıkışı arkadaşlarla futbol tartışması -> Öğretmenler Günü (24 Kasım 1928)
// Built natively on the yumurta-stili three.js + Canvas 2D engine.
// Sets:
//   yard  (x≈0)   school courtyard at golden-to-cobalt dusk, striped arch portal, glowing windows, streetlamps
//   phone (x≈200) close-up of the 3D smartphone held by Ben's Arm3D with animated Turkish search screen
import * as THREE from 'three';
import { stoneTex, woodTex, ciniTex, frizTex, painted, flat } from '/engine/src/paint.js';
import { Toon, Arm3D, flap, blinkAt } from '/engine/src/toon.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { Smoke, beam, glow } from '/engine/src/fx.js';
import { voussoirArch, spandrel } from '/engine/src/props.js';

export const NAME = 'ogretmenler-gunu';
export const FPS = 30;
export let DUR = 41.8;
export const CUES = [];

const S = smoother;
const ramp = (t, a, b) => S((t - a) / (b - a));
const clamp01 = x => Math.max(0, Math.min(1, x));
const lerpN = (a, b, k) => a + (b - a) * k;
const HDR = (r, g, b) => new THREE.Color().setRGB(r, g, b);
const V = (...a) => new THREE.Vector3(...a);

// Cast definitions (exported for engine/faces.mjs)
export const LOOK = {
  ben:      { headW: 274, headH: 256, body: 'coat', cloth: '#1f7a68', clothDark: '#134e44', trim: '#f2c14e', sash: '#c9383c', buttons: true, height: 1.70 },
  ayaz:     { headW: 276, headH: 256, body: 'coat', cloth: '#b8353b', clothDark: '#7a2028', trim: '#f5efe6', hat: 'kulah', hatColor: '#2d467a', height: 1.72 },
  mehmet:   { headW: 272, headH: 254, body: 'coat', cloth: '#c99330', clothDark: '#8c611b', trim: '#324066', collar: true, height: 1.68 },
  ertugrul: { headW: 278, headH: 258, body: 'coat', cloth: '#314f8a', clothDark: '#1f335c', hat: 'kulah', hatColor: '#7a4f34', trim: '#d9a441', height: 1.73 },
  firat:    { headW: 276, headH: 256, body: 'robe', cloth: '#5f3a75', clothDark: '#3d224f', sash: '#d9a441', trim: '#e8d9c0', height: 1.79 },
};

const FACE = { yard: [1.0, 0.99, 1.0], phone: [1.0, 0.99, 1.0] };
const GRADE = { yard: [1.0, 0.97, 1.02], phone: [0.98, 0.97, 1.03] };
const cardTint = set => FACE[set].map((v, i) => v / GRADE[set][i]);

let C, W, cast = {}, sets = {}, dyn = {};

function wordTimes(words) {
  const norm = s => s.toLocaleLowerCase('tr-TR').replace(/[^\p{L}\p{N}]/gu, '');
  return (w, n = 1) => {
    let k = 0;
    for (const x of words) if (norm(x.word) === norm(w) && ++k === n) return x.start;
    throw new Error('word not found: ' + w);
  };
}

function shadows(g) {
  g.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh) return;
    if (o.material.isMeshLambertMaterial) o.receiveShadow = true;
    if (/Box|Cylinder|Extrude|Lathe|Torus/.test(o.geometry.type) && !o.userData.noShadow) o.castShadow = true;
  });
}

// Painted sky backdrop texture (cool twilight indigo to warm sunset amber horizon)
function makeSkyTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0.0, '#1c2654');
  gr.addColorStop(0.45, '#344787');
  gr.addColorStop(0.76, '#6e649c');
  gr.addColorStop(0.92, '#d48862');
  gr.addColorStop(1.0, '#e8a86b');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  // Subtle twinkling stars in upper sky
  g.fillStyle = '#f2f0ff';
  for (let i = 0; i < 65; i++) {
    const x = (i * 197 + 41) % 512;
    const y = (i * 89 + 17) % 210;
    const r = (i % 4 === 0) ? 2.2 : 1.3;
    g.globalAlpha = 0.55 + (i % 5) * 0.1;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
  // Soft crescent moon glow
  const mg = g.createRadialGradient(110, 120, 8, 110, 120, 68);
  mg.addColorStop(0, 'rgba(255,248,225,0.95)');
  mg.addColorStop(0.35, 'rgba(210,224,255,0.35)');
  mg.addColorStop(1, 'rgba(210,224,255,0)');
  g.fillStyle = mg; g.beginPath(); g.arc(110, 120, 68, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff9ea'; g.beginPath(); g.arc(110, 120, 18, 0, Math.PI * 2); g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Painted school sign canvas ("ATATÜRK OKULU" style generic emblem: "OKUL")
function makeSchoolSignTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 140;
  const g = c.getContext('2d');
  g.fillStyle = '#25355e'; g.fillRect(0, 0, 512, 140);
  g.strokeStyle = '#e5b84b'; g.lineWidth = 10; g.strokeRect(10, 10, 492, 120);
  g.fillStyle = '#fff5d8'; g.font = 'bold 54px "DejaVu Sans", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('ATATÜRK OKULU', 256, 72);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------------------------------------------------------------- SET 1: SCHOOL COURTYARD
function buildYard(scene) {
  const g = new THREE.Group(); scene.add(g);

  // Sky dome wall far behind school
  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 32),
    new THREE.MeshBasicMaterial({ map: makeSkyTex() })
  );
  sky.position.set(0, 11, -18); sky.layers.set(1); g.add(sky);

  // Painted stone courtyard floor
  const cobble = stoneTex({ base: '#7f89ab', bw: 256, bh: 256, rep: [10, 8] });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(36, 26), painted(cobble));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 2); g.add(floor);

  // Warm stone pathway leading from school door toward home (front-right)
  const pathMat = painted(stoneTex({ base: '#c4b08e', bw: 256, bh: 256, rep: [2, 8] }));
  const pathM = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 14), pathMat);
  pathM.rotation.x = -Math.PI / 2; pathM.position.set(0, 0.02, 2.5); g.add(pathM);

  // School building façade (warm-cool balanced stone)
  const facTex = stoneTex({ base: '#cfd6e8', bw: 256, bh: 256, rep: [7, 3] });
  const fac = new THREE.Mesh(new THREE.BoxGeometry(24, 9.2, 1.4), painted(facTex));
  fac.position.set(0, 4.6, -7.2); g.add(fac);

  // Terracotta tiled roof overhanging the building
  const roof = new THREE.Mesh(new THREE.BoxGeometry(25.2, 1.2, 2.6), flat('#9e3c3c'));
  roof.position.set(0, 9.6, -7.0); g.add(roof);
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(25.0, 0.35, 1.9), flat('#e0b34c'));
  cornice.position.set(0, 8.95, -6.9); g.add(cornice);

  // Decorative friz & cini bands proud of the façade (5cm proud so zero flicker!)
  const friz = frizTex(); friz.repeat.set(6, 1);
  const frizM = new THREE.Mesh(new THREE.PlaneGeometry(24, 0.9), painted(friz));
  frizM.position.set(0, 4.55, -6.44); g.add(frizM);
  const strip = (y, col) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(24.2, 0.1, 0.18), flat(col));
    m.position.set(0, y, -6.44); g.add(m);
  };
  strip(5.05, '#d9a441'); strip(4.05, '#d9a441');

  const cini = ciniTex({ kind: 'yildiz', rep: [18, 1] });
  const dado = new THREE.Mesh(new THREE.PlaneGeometry(24, 0.95), painted(cini));
  dado.position.set(0, 0.48, -6.44); g.add(dado);
  strip(0.98, '#d9a441');

  // Entrance striped arch portal (uses engine's voussoirArch & spandrel!)
  const AR = { span: 3.4, rise: 1.6, thick: 0.36, depth: 0.45, n: 13 };
  const archGrp = new THREE.Group(); archGrp.position.set(0, 2.1, -6.38); g.add(archGrp);
  archGrp.add(voussoirArch(AR));
  archGrp.add(spandrel({ width: 3.8, height: 2.3, ...AR, mat: painted(stoneTex({ base: '#e2d7be', rep: [2, 1] }), { side: THREE.DoubleSide }) }));
  const door = new THREE.Mesh(new THREE.BoxGeometry(2.5, 3.0, 0.2), painted(woodTex({ base: '#874e29', rep: [1, 2], vertical: true })));
  door.position.set(0, 1.5, -6.46); g.add(door);

  // School sign above portal
  const sign = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.1, 0.22), new THREE.MeshBasicMaterial({ map: makeSchoolSignTex() }));
  sign.position.set(0, 5.9, -6.28); g.add(sign);

  // Tall glowing arched windows (warm amber HDR interior light so they bloom gently!)
  const winGlowMat = new THREE.MeshBasicMaterial({ color: HDR(1.55, 1.05, 0.45) });
  const winFrameMat = flat('#2c3352');
  for (const wx of [-8.2, -5.0, 5.0, 8.2]) {
    for (const wy of [2.5, 6.7]) {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.35, 0.16), winFrameMat);
      frame.position.set(wx, wy, -6.42); g.add(frame);
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 2.02), winGlowMat);
      pane.position.set(wx, wy, -6.32); pane.layers.set(1); g.add(pane);
      // Mullion crossbars
      const mv = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.06, 0.08), winFrameMat);
      mv.position.set(wx, wy, -6.30); g.add(mv);
      const mh = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.08, 0.08), winFrameMat);
      mh.position.set(wx, wy, -6.30); g.add(mh);
    }
  }

  // Stylized courtyard trees (warm autumn leaves against cool blue night)
  for (const [tx, tz, leafCol] of [[-7.6, -2.5, '#c95c32'], [7.8, -2.8, '#d49a38'], [-9.8, 1.5, '#b54534']]) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 2.9, 10), flat('#5a3927'));
    trunk.position.set(tx, 1.45, tz); g.add(trunk);
    const crown = new THREE.Mesh(new THREE.SphereGeometry(1.65, 16, 12), painted(stoneTex({ base: leafCol, rep: [2, 2] })));
    crown.scale.set(1.15, 0.92, 1.0); crown.position.set(tx, 3.65, tz); g.add(crown);
  }

  // Two classic schoolyard streetlamps with HDR glowing globes + soft halo sprites + PointLights
  const lamps = [];
  for (const lx of [-4.2, 4.2]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 3.8, 10), flat('#26283c'));
    post.position.set(lx, 1.9, -2.2); g.add(post);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), new THREE.MeshBasicMaterial({ color: HDR(2.8, 1.95, 0.8) }));
    bulb.position.set(lx, 3.95, -2.2); bulb.layers.set(1); g.add(bulb);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.24, 12), flat('#26283c'));
    cap.position.set(lx, 4.22, -2.2); g.add(cap);
    const halo = glow(g, '#ffb854', 3.4, 0.55);
    halo.position.set(lx, 3.95, -2.2);
    const pl = new THREE.PointLight('#ffcb7a', 7.2, 0, 1);
    pl.position.set(lx, 3.8, -2.0); g.add(pl);
    lamps.push({ bulb, halo, pl });
  }

  // Volumetric warm light cones descending from the streetlamps
  const bL = beam(g, V(-4.2, 3.9, -2.2), V(-3.8, 0.0, -0.8), { r0: 0.2, r1: 2.3, color: '#ffca78', strength: 0.16 });
  const bR = beam(g, V(4.2, 3.9, -2.2), V(3.8, 0.0, -0.8), { r0: 0.2, r1: 2.3, color: '#ffca78', strength: 0.16 });

  // Soft floating dust specks illuminated by the evening lamps
  const dust = new Smoke(g, {
    n: 48, size: 0.16, color: '#ffe5a8', alpha: 0.42, additive: true, near: 1.5,
    path: (u, t, i) => {
      const a = i * 2.399;
      return V(Math.sin(a + t * 0.18) * 5.8, 0.6 + ((u * 4.5 + t * 0.15 + i * 0.37) % 4.5), -3.5 + Math.cos(a) * 3.8);
    }
  });

  // Low soccer ball sitting on the courtyard near Ben & Ayaz!
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 18, 14),
    new THREE.MeshLambertMaterial({ color: '#f5f5f5' })
  );
  ball.position.set(-0.55, 0.17, 0.65); g.add(ball);

  // Lighting: cool blue twilight fill + warm afternoon SpotLight key casting real shadows
  const hemi = new THREE.HemisphereLight('#7a94d8', '#332f4f', 1.05);
  g.add(hemi);
  const sunKey = new THREE.SpotLight('#ffd096', 2.6, 0, 0.72, 0.45, 0);
  sunKey.position.set(-10, 12, 10); sunKey.target.position.set(0, 0.8, -1.5);
  sunKey.castShadow = true; sunKey.shadow.mapSize.set(2048, 2048); sunKey.shadow.bias = -0.0006; sunKey.shadow.normalBias = 0.03;
  g.add(sunKey); g.add(sunKey.target);

  shadows(g);
  return { g, hemi, sunKey, lamps, bL, bR, dust, ball };
}

// ---------------------------------------------------------------- SET 2: PHONE CLOSE-UP
function makePhoneScreenCanvas() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 960;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return { c, g, tex, key: '' };
}

function drawPhoneScreen(sc, queryProg, showResult) {
  const fullQ = "Neden Öğretmenler Günü'nü kutluyoruz?";
  const nChars = Math.round(queryProg * fullQ.length);
  const key = `${nChars}|${showResult ? 1 : 0}`;
  if (key === sc.key) return;
  sc.key = key;
  const g = sc.g;
  // Clean dark-blue-to-white mobile UI (no real brand logos!)
  g.fillStyle = '#f4f7fc'; g.fillRect(0, 0, 512, 960);
  // Top status bar
  g.fillStyle = '#25355e'; g.fillRect(0, 0, 512, 68);
  g.fillStyle = '#ffffff'; g.font = 'bold 26px "DejaVu Sans", sans-serif';
  g.textAlign = 'left'; g.fillText('16:42', 28, 43);
  g.textAlign = 'right'; g.fillText('4G  86%', 484, 43);

  // Search bar
  g.fillStyle = '#ffffff';
  g.strokeStyle = '#2d467a'; g.lineWidth = 5;
  g.beginPath(); g.roundRect(26, 108, 460, 128, 28); g.fill(); g.stroke();
  g.fillStyle = '#2a1a2c'; g.font = 'bold 28px "DejaVu Sans", sans-serif'; g.textAlign = 'left';
  const shown = fullQ.slice(0, nChars);
  // Wrap into 2 lines inside search bar
  const mid = shown.length > 21 ? shown.lastIndexOf(' ', 21) : -1;
  if (mid > 0) {
    g.fillText(shown.slice(0, mid), 48, 158);
    g.fillText(shown.slice(mid + 1) + (showResult ? '' : '|'), 48, 200);
  } else {
    g.fillText(shown + (showResult ? '' : '|'), 48, 178);
  }

  if (showResult) {
    // Highlighted answer card
    g.fillStyle = '#ffffff';
    g.strokeStyle = '#d9a441'; g.lineWidth = 6;
    g.beginPath(); g.roundRect(26, 276, 460, 480, 32); g.fill(); g.stroke();

    // Accent header ribbon
    g.fillStyle = '#1f7a68';
    g.beginPath(); g.roundRect(26, 276, 460, 96, 32); g.fill();
    g.fillRect(26, 340, 460, 32);
    g.fillStyle = '#ffffff'; g.font = 'bold 34px "DejaVu Sans", sans-serif'; g.textAlign = 'center';
    g.fillText('24 Kasım 1928', 256, 330);

    g.fillStyle = '#1c2654'; g.font = 'bold 29px "DejaVu Sans", sans-serif';
    g.fillText('Öğretmenler Günü', 256, 435);

    g.fillStyle = '#333044'; g.font = '26px "DejaVu Sans", sans-serif';
    const lines = [
      "Mustafa Kemal Atatürk'ün",
      "Millet Mektepleri",
      "Başöğretmenliği unvanını",
      "kabul etmesinin anısına",
      "her yıl 24 Kasım'da",
      "kutlanmaktadır."
    ];
    lines.forEach((ln, idx) => g.fillText(ln, 256, 495 + idx * 40));

    // Soft star icon
    g.fillStyle = '#f2c14e'; g.font = 'bold 42px "DejaVu Sans", sans-serif';
    g.fillText('★', 256, 825);
  } else {
    // Soft hint keyboard blocks
    g.fillStyle = '#dfe6f2';
    for (let r = 0; r < 3; r++) {
      for (let k = 0; k < 8; k++) {
        g.beginPath(); g.roundRect(30 + k * 57, 650 + r * 72, 48, 56, 10); g.fill();
      }
    }
  }
  sc.tex.needsUpdate = true;
}

function buildPhoneSet(scene) {
  const g = new THREE.Group(); g.position.set(200, 0, 0); scene.add(g);

  // Soft evening backdrop matching courtyard sky
  const bg = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 26),
    new THREE.MeshBasicMaterial({ map: makeSkyTex() })
  );
  bg.position.set(0, 3, -8); bg.layers.set(1); g.add(bg);

  // Bokeh glowing lamp orbs behind phone
  for (const [bx, by, br, col] of [[-3.2, 3.8, 2.2, '#ffb854'], [3.5, 2.6, 2.8, '#ffca78'], [0.4, 5.2, 1.9, '#8aa8ff']]) {
    const o = glow(g, col, br, 0.38); o.position.set(bx, by, -5);
  }

  // 3D Smartphone body
  const sc = makePhoneScreenCanvas();
  const phoneGrp = new THREE.Group(); phoneGrp.position.set(0, 1.85, 0); g.add(phoneGrp);
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.15, 0.09), flat('#1e2236'));
  phoneGrp.add(body);
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.22, 2.19, 0.07), flat('#3a4262'));
  bezel.position.z = -0.02; phoneGrp.add(bezel);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.98), new THREE.MeshBasicMaterial({ map: sc.tex }));
  screen.position.z = 0.052; screen.layers.set(1); phoneGrp.add(screen);

  const hemi = new THREE.HemisphereLight('#8ca6e8', '#332f4f', 1.2);
  g.add(hemi);
  return { g, phoneGrp, sc };
}

// ---------------------------------------------------------------- SETUP & FRAME
let camPath;

export async function setup(ctx) {
  C = ctx;
  W = wordTimes(ctx.words);
  const last = ctx.words[ctx.words.length - 1];
  DUR = last.end + 0.85;

  // Build sets
  sets.yard = buildYard(ctx.scene);
  sets.phone = buildPhoneSet(ctx.scene);

  // Build cast
  for (const [k, L] of Object.entries(LOOK)) cast[k] = new Toon(L, ctx.scene);
  dyn.armPhone = new Arm3D(ctx.scene, cast.ben);

  // Key story timestamps pinned to exact words!
  const T = {
    start: 0.0,
    messi: W('Messi'),
    ronaldo: W('Ronaldo'),
    mehmet: W('Mehmet'),
    nedenQ: W('Öğretmenler'),
    phoneIn: W('Elin'),
    phoneHold: W('Telefonunu'),
    phoneDone: W('yazdın'),
    listen: W('Arkadaşlar'),
    ataturk: W('Atatürkün'),
    date24: W('24'),
    ertugrul: W('Ertuğrul'),
    firat: W('Fırat'),
    home: W('evin'),
  };
  dyn.T = T;

  // Dynamic camera path (never stands still — every hold creeps in + trucks smoothly)
  camPath = new CamPath([
    { t: 0.0,            pos: [0.0, 2.35, 10.6],  look: [0.0, 1.95, -1.2], fov: 52, move: 'glide', creep: 0.0018 },
    { t: T.messi - 0.3,  pos: [-1.1, 1.65, 5.2],  look: [-0.95, 1.48, 0.0], fov: 46, move: 'glide', dur: 0.65, creep: 0.0022 },
    { t: T.ronaldo - 0.2,pos: [1.05, 1.68, 5.2],  look: [0.95, 1.48, 0.0],  fov: 46, move: 'whip',  dur: 0.28, creep: 0.0022 },
    { t: T.mehmet - 0.2, pos: [0.0, 1.78, 6.8],   look: [0.0, 1.54, -0.6],  fov: 48, move: 'glide', dur: 0.55, creep: 0.0018 },
    { t: T.phoneIn,      pos: [-0.6, 1.58, 4.6],  look: [-0.85, 1.38, 0.1], fov: 46, move: 'glide', dur: 0.50, creep: 0.0018 },
    { t: T.phoneHold,    pos: [200.0, 1.85, 4.6], look: [200.0, 1.85, 0.0], fov: 48, move: 'whip',  dur: 0.32, creep: 0.0008 },
    { t: T.listen - 0.2, pos: [0.0, 2.15, 8.8],   look: [0.0, 1.75, -0.8],  fov: 50, move: 'whip',  dur: 0.32, creep: 0.0018 },
    { t: T.date24 - 0.2, pos: [-0.5, 1.62, 5.1],  look: [-0.4, 1.48, -0.2], fov: 46, move: 'glide', dur: 0.65, creep: 0.0020 },
    { t: T.ertugrul - 0.2, pos: [1.3, 1.68, 5.4], look: [1.55, 1.48, -0.4], fov: 46, move: 'glide', dur: 0.55, creep: 0.0020 },
    { t: T.firat - 0.2,  pos: [0.1, 1.92, 7.6],   look: [0.1, 1.60, -0.6],  fov: 49, move: 'glide', dur: 0.60, creep: 0.0018 },
    { t: T.home,         pos: [0.0, 2.45, 10.2],  look: [0.0, 2.15, -2.5],  fov: 52, move: 'glide', dur: 1.40, creep: 0.0020 },
  ]);
  camPath.kick(T.messi);
  camPath.kick(T.ronaldo);

  // Sound cues metadata
  CUES.push(
    { t: T.phoneHold, type: 'whoosh', dur: 0.3 },
    { t: T.listen,    type: 'whoosh', dur: 0.3 },
    { t: T.date24,    type: 'shimmer', dur: 1.5 },
  );
}

export function frame(t, ctx) {
  const T = dyn.T;
  const inPhone = t >= T.phoneHold - 0.16 && t < T.listen - 0.16;
  sets.yard.g.visible = !inPhone;
  sets.phone.g.visible = inPhone;

  camPath.apply(ctx.cam, t);
  const envV = flap(ctx.env, t);

  // Default: hide 3D arm
  dyn.armPhone.hide();

  if (!inPhone) {
    // Smooth transition from golden afternoon -> rich cobalt dusk across the story
    const dusk = ramp(t, T.listen, DUR - 0.5);
    sets.yard.hemi.intensity = lerpN(1.12, 0.85, dusk);
    sets.yard.sunKey.intensity = lerpN(2.8, 1.15, dusk);
    sets.yard.lamps.forEach(L => {
      L.pl.intensity = lerpN(4.5, 9.5, dusk);
      L.halo.material.opacity = lerpN(0.35, 0.68, dusk);
    });
    sets.yard.bL.material.opacity = lerpN(0.10, 0.24, dusk);
    sets.yard.bR.material.opacity = lerpN(0.10, 0.24, dusk);

    // Update dust specks
    sets.yard.dust.update(t);

    // Place 5 friends in courtyard semicircle
    const tint = cardTint('yard');
    const walkK = ramp(t, T.home, DUR);
    const benZ = lerpN(0.15, -4.6, walkK);
    const benX = lerpN(-1.05, -0.25, walkK);

    // Character positions
    const pos = {
      ben:      [benX, 0, benZ],
      ayaz:     [1.05, 0, 0.1],
      mehmet:   [0.0,  0, -0.95],
      ertugrul: [1.95, 0, -0.85],
      firat:    [-2.05, 0, -0.95],
    };

    const speaking =
      (t >= T.messi - 0.4 && t < T.ronaldo - 0.4) || (t >= T.listen && t < T.ertugrul - 0.3) ? 'ben' :
      (t >= T.ronaldo - 0.1 && t < T.mehmet - 0.3) ? 'ayaz' :
      (t >= T.mehmet && t < T.phoneIn - 0.2) ? 'mehmet' :
      (t >= T.ertugrul && t < T.firat - 0.3) ? 'ertugrul' :
      (t >= T.firat && t < T.home - 0.2) ? 'firat' : null;

    const exprs = {
      ben:      t >= T.messi - 0.2 && t < T.ronaldo ? 'grin' : (t >= T.listen && t < T.ertugrul ? 'proud' : (t >= T.home ? 'smile' : 'neutral')),
      ayaz:     t >= T.ronaldo - 0.2 && t < T.mehmet ? 'angry' : (t >= T.date24 ? 'surprised' : 'smug'),
      mehmet:   t >= T.mehmet && t < T.phoneIn ? 'surprised' : (t >= T.date24 ? 'smile' : 'neutral'),
      ertugrul: t >= T.ertugrul && t < T.firat ? 'smile' : 'neutral',
      firat:    t >= T.firat && t < T.home ? 'focused' : 'neutral',
    };

    for (const [name, p] of Object.entries(pos)) {
      const toon = cast[name];
      toon.show();
      const bob = name === 'ben' && walkK > 0.01 ? Math.abs(Math.sin(t * 9.0)) * 18 : 0;
      toon.place(p[0], p[1], p[2], ctx.cam, tint, 1.0);
      toon.castFrom(sets.yard.sunKey.position);
      const seed = name.length * 1.7 + p[0];
      const look = name === 'ben' ? 0.28 : name === 'ayaz' ? -0.35 : (name === 'firat' ? 0.25 : -0.15);
      const armR = (speaking === name) ? [52 + Math.sin(t * 7) * 14, -22] : [18, -10];
      const armL = (name === 'ben' && t >= T.listen && t < T.ertugrul) ? [60, -25] : [16, -8];
      toon.draw({
        mouth: speaking === name ? envV : 0,
        blink: blinkAt(t, seed, [T.messi, T.ronaldo, T.mehmet, T.date24, T.ertugrul, T.firat]),
        expr: exprs[name],
        look,
        bob,
        armL, armR,
        lit: -1,
        shade: '#cfc9e0',
        rim: { color: '#ffc97a', a: 0.28 },
      });
    }

    // Subtle whip blur on transitions
    const whip = (Math.abs(t - (T.ronaldo - 0.2)) < 0.14 || Math.abs(t - (T.listen - 0.16)) < 0.14);
    return {
      focus: 6.2, coc: 0.0, range: 6, sat: 1.08,
      lift: [0.04, 0.04, 0.09], tint: GRADE.yard,
      bloom: lerpN(0.32, 0.48, dusk), vignette: 0.28,
      blur: whip ? 14 : 0,
    };
  } else {
    // Hide yard characters when on phone close-up
    for (const toon of Object.values(cast)) toon.hide();

    // Animate phone typing & result reveal!
    const qProg = clamp01((t - (T.phoneHold + 0.15)) / Math.max(0.8, (T.phoneDone - T.phoneHold - 0.2)));
    const showRes = t >= T.phoneDone - 0.1;
    drawPhoneScreen(sets.phone.sc, qProg, showRes);

    // Subtle gentle hand sway on phone
    sets.phone.phoneGrp.position.y = 1.85 + Math.sin(t * 2.2) * 0.03;
    sets.phone.phoneGrp.rotation.y = Math.sin(t * 1.1) * 0.06;
    sets.phone.phoneGrp.rotation.z = -0.04;

    return {
      focus: 3.6, coc: 0.0, range: 4, sat: 1.05,
      lift: [0.04, 0.04, 0.09], tint: GRADE.phone,
      bloom: 0.26, vignette: 0.24,
      blur: Math.abs(t - (T.phoneHold - 0.16)) < 0.14 ? 14 : 0,
    };
  }
}
