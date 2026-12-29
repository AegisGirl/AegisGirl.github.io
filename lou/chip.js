// Der zerlegbare Chip: acht Schichten fuer acht Teile von Lous Gedaechtnis. Wird von seite.js erst geladen, wenn man in die Naehe scrollt.
import * as THREE from './three/three.module.js';
import { RoundedBoxGeometry } from './three/RoundedBoxGeometry.js';
import { RoomEnvironment } from './three/RoomEnvironment.js';

const BERNSTEIN = '#ffb35c', DUNKEL = '#15100f';
let zufall = 7; const r = () => (zufall = (zufall * 16807) % 2147483647) / 2147483647;
const glatt = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const misch = (a, b, t) => a + (b - a) * t;

function leinwand(n, male) {
  const c = document.createElement('canvas'); c.width = c.height = n; male(c.getContext('2d'), n);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// Leiterbahnen: rechtwinklig mit schraegen Ecken, wie auf einem echten Chip
function bahnen(g, n, zahl, farbe, breite) {
  g.strokeStyle = farbe; g.fillStyle = farbe; g.lineWidth = breite; g.lineJoin = 'round';
  for (let i = 0; i < zahl; i++) {
    let x = Math.round(r() * 60) * n / 60, y = Math.round(r() * 60) * n / 60, w = Math.floor(r() * 4) * 2;
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 5; k++) { const l = (1 + Math.floor(r() * 7)) * n / 60, a = w * Math.PI / 4; x += Math.cos(a) * l; y += Math.sin(a) * l; g.lineTo(x, y); w += r() < .5 ? 1 : -1; }
    g.stroke(); g.beginPath(); g.arc(x, y, breite * 1.7, 0, 7); g.fill();
  }
}

function platte(b, h, farbe, male, opt = {}) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new RoundedBoxGeometry(b, h, b, 3, Math.min(.09, h * .45)), new THREE.MeshStandardMaterial({ color: farbe, metalness: opt.metall ?? .55, roughness: opt.rau ?? .38 })));
  if (male) {
    const t = leinwand(1024, male);
    const o = new THREE.Mesh(new THREE.PlaneGeometry(b * .965, b * .965), new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: opt.glut ?? .55, metalness: .35, roughness: .5 }));
    o.rotation.x = -Math.PI / 2; o.position.y = h / 2 + .004; g.add(o); g.userData.bild = o;
  }
  return g;
}

export function deckel() {
  const g = platte(4.9, .3, '#b39b80', null, { metall: 1, rau: .3 });
  const rand = new THREE.Mesh(new RoundedBoxGeometry(5.5, .16, 5.5, 3, .07), new THREE.MeshStandardMaterial({ color: '#9b8469', metalness: 1, roughness: .38 }));
  rand.position.y = -.17; g.add(rand);
  const t = leinwand(1024, (c, n) => {
    c.clearRect(0, 0, n, n); c.fillStyle = 'rgba(28,18,10,.86)'; c.textAlign = 'center';
    c.font = '800 250px "Segoe UI",system-ui,sans-serif'; c.fillText('LOU', n / 2, n * .56);
    c.font = '600 46px "Segoe UI",system-ui,sans-serif'; c.fillText(document.documentElement.lang === 'en' ? 'MEMORY' : 'GEDÄCHTNIS', n / 2, n * .66);
    c.beginPath(); c.moveTo(n * .06, n * .94); c.lineTo(n * .13, n * .94); c.lineTo(n * .06, n * .87); c.fill();
  });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), new THREE.MeshStandardMaterial({ map: t, metalness: .6, roughness: .6, transparent: true }));
  s.rotation.x = -Math.PI / 2; s.position.y = .154; g.add(s); return g;
}

// Vier Suchwege: vier Bloecke, jeder mit eigenem Muster (Wort, Sinn, Frage gegen Frage, Thema)
function suchwege() {
  const g = platte(5.5, .16, DUNKEL, (c, n) => { c.fillStyle = '#120d0c'; c.fillRect(0, 0, n, n); bahnen(c, n, 90, 'rgba(255,179,92,.28)', 2); });
  const hell = 'rgba(255,200,140,.36)';
  const muster = [
    (c, n) => {
      c.font = '600 40px "Segoe UI",sans-serif'; const w = document.documentElement.lang === 'en' ? ['vacation', 'dance', 'sea', 'rain', 'game', 'night', 'friend', 'house'] : ['Urlaub', 'Tanz', 'Meer', 'Regen', 'Spiel', 'Nacht', 'Freund', 'Haus'];
      for (let y = 0; y < 9; y++) { let x = 26; while (x < n - 130) { const s = w[Math.floor(r() * 8)]; c.fillStyle = s === w[2] ? BERNSTEIN : hell; c.fillText(s, x, 72 + y * 54); x += c.measureText(s).width + 24; } }
    },
    (c, n) => {
      const p = [...Array(70)].map(() => [30 + r() * (n - 60), 30 + r() * (n - 60)]); c.strokeStyle = 'rgba(255,179,92,.3)'; c.lineWidth = 2;
      p.forEach((a, i) => p.slice(i + 1).forEach(b => { if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 74) { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } }));
      p.forEach((a, i) => { c.fillStyle = i % 6 ? 'rgba(255,200,140,.7)' : BERNSTEIN; c.beginPath(); c.arc(...a, i % 6 ? 5 : 10, 0, 7); c.fill(); });
    },
    (c, n) => {
      c.textAlign = 'center';
      for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { const an = (x * 5 + y * 3) % 11 === 0; c.font = (an ? '800 ' : '600 ') + '66px "Segoe UI",sans-serif'; c.fillStyle = an ? BERNSTEIN : hell; c.fillText('?', 52 + x * 81, 74 + y * 81); }
    },
    (c, n) => {
      [[.3, .3, .2], [.72, .26, .15], [.68, .7, .23], [.24, .73, .16]].forEach(([x, y, g0], i) => {
        c.strokeStyle = i === 2 ? BERNSTEIN : 'rgba(255,179,92,.45)'; c.lineWidth = i === 2 ? 5 : 3; c.beginPath(); c.arc(x * n, y * n, g0 * n, 0, 7); c.stroke();
        for (let k = 0; k < 22; k++) { const a = r() * 7, d = Math.sqrt(r()) * g0 * n * .84; c.fillStyle = i === 2 ? BERNSTEIN : 'rgba(255,200,140,.55)'; c.beginPath(); c.arc(x * n + Math.cos(a) * d, y * n + Math.sin(a) * d, 6, 0, 7); c.fill(); }
      });
    }];
  const bloecke = muster.map((m, i) => {
    const b = platte(2.15, .3, '#241a16', (c, n) => { c.fillStyle = '#1b1310'; c.fillRect(0, 0, n, n); c.scale(2, 2); m(c, n / 2); }, { glut: .8 });
    b.position.set(i % 2 ? 1.2 : -1.2, .23, i > 1 ? 1.2 : -1.2); g.add(b); return b;
  });
  g.userData.lauf = t => bloecke.forEach((b, i) => { b.userData.bild.material.emissiveIntensity = .55 + .75 * Math.max(0, Math.sin(t * 1.1 - i * 1.57)) ** 4; });
  return g;
}

// Archiv: ein Feld aus kleinen Speicherzellen, einzelne leuchten auf
function archiv() {
  const g = platte(5.5, .16, DUNKEL, (c, n) => { c.fillStyle = '#0f0b0b'; c.fillRect(0, 0, n, n); });
  const s = 34, h = new THREE.Object3D(), f = new THREE.Color(), grund = new THREE.Color('#4a372a'), hell = new THREE.Color(2.6, 1.25, .38);
  const m = new THREE.InstancedMesh(new THREE.BoxGeometry(.105, 1, .105), new THREE.MeshStandardMaterial({ metalness: .3, roughness: .45 }), s * s);
  for (let i = 0; i < s * s; i++) {
    const x = i % s, y = Math.floor(i / s), ho = .07 + r() ** 3 * .34;
    h.position.set((x - s / 2 + .5) * .15 + (Math.floor(x / 17) - .5) * .12, .08 + ho / 2, (y - s / 2 + .5) * .15 + (Math.floor(y / 17) - .5) * .12);
    h.scale.set(1, ho, 1); h.updateMatrix(); m.setMatrixAt(i, h.matrix); m.setColorAt(i, grund);
  }
  g.add(m); const an = [...Array(40)].map(() => ({ i: Math.floor(r() * s * s), p: r() * 3 }));
  g.userData.lauf = (t, dt) => {
    an.forEach(a => { a.p += dt * .5; if (a.p > 3) { m.setColorAt(a.i, grund); a.i = Math.floor(Math.random() * s * s); a.p = 0; } m.setColorAt(a.i, f.copy(grund).lerp(hell, Math.sin(Math.min(1, a.p / 2) * Math.PI))); });
    m.instanceColor.needsUpdate = true;
  };
  return g;
}

// Auswahl: viele Spuren laufen zu wenigen zusammen, eine bleibt
function auswahl() {
  const g = platte(5.5, .16, DUNKEL, (c, n) => {
    c.fillStyle = '#120d0c'; c.fillRect(0, 0, n, n); c.lineCap = 'round'; let nr = 0;
    for (let i = 0; i < 20; i++) {
      const a = n * (.07 + .86 * i / 19), weiter = i % 5 < 3, z = weiter ? n * (.2 + .6 * nr++ / 11) : 0, sieg = i === 7;
      c.strokeStyle = c.fillStyle = sieg ? BERNSTEIN : weiter ? 'rgba(255,179,92,.5)' : 'rgba(255,179,92,.2)'; c.lineWidth = sieg ? 9 : 4;
      c.beginPath(); c.moveTo(a, n * .05); c.lineTo(a, n * .2);
      if (!weiter) c.lineTo(a, n * .27);
      else { c.bezierCurveTo(a, n * .34, z, n * .3, z, n * .45); c.lineTo(z, n * .55); if (sieg) { c.bezierCurveTo(z, n * .7, n * .5, n * .66, n * .5, n * .8); c.lineTo(n * .5, n * .95); } else c.lineTo(z, n * .62); }
      c.stroke(); c.beginPath(); c.arc(a, n * .05, 11, 0, 7); c.fill();
    }
  }, { glut: .8 });
  const quer = new THREE.Mesh(new RoundedBoxGeometry(3.9, .26, .5, 2, .05), new THREE.MeshStandardMaterial({ color: '#33251d', metalness: .6, roughness: .35 })); quer.position.set(0, .2, 0); g.add(quer);
  const ziel = new THREE.Mesh(new RoundedBoxGeometry(.6, .34, .6, 2, .06), new THREE.MeshStandardMaterial({ color: BERNSTEIN, emissive: BERNSTEIN, emissiveIntensity: .6, roughness: .4 })); ziel.position.set(0, .22, 2.1); g.add(ziel);
  g.userData.lauf = t => { ziel.material.emissiveIntensity = .5 + .5 * Math.sin(t * 2) ** 2; };
  return g;
}

// Stimmung: acht Farben
function stimmung() {
  const g = platte(5.5, .16, DUNKEL, (c, n) => {
    c.fillStyle = '#120d0c'; c.fillRect(0, 0, n, n); c.strokeStyle = 'rgba(255,220,180,.2)'; c.lineWidth = 3;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(n / 2, n / 2); c.lineTo(n / 2 + Math.cos(a) * n * .34, n / 2 + Math.sin(a) * n * .34); c.stroke(); }
    for (let k = 1; k < 9; k++) { c.beginPath(); c.arc(n / 2, n / 2, k * n * .055, 0, 7); c.stroke(); }
  });
  const farben = ['#ff8f7a', '#e0567a', '#ff7a2e', '#4f8fe0', '#c23b2e', '#ffc24a', '#49b89a', '#8b76d6'];
  const z = farben.map((f, i) => {
    const a = i * Math.PI / 4, m = new THREE.Mesh(new THREE.SphereGeometry(.42, 32, 20), new THREE.MeshStandardMaterial({ color: f, emissive: f, emissiveIntensity: .5, roughness: .25, metalness: .1 }));
    m.position.set(Math.cos(a) * 1.86, .1, Math.sin(a) * 1.86); g.add(m); return m;
  });
  g.userData.lauf = t => z.forEach((m, i) => { const p = .5 + .5 * Math.sin(t * .8 + i * 2.1); m.material.emissiveIntensity = .06 + p * .42; m.scale.set(.85 + p * .25, .4 + p * .22, .85 + p * .25); });
  return g;
}

// Synapsen: Knoten, gebogene Verbindungen, laufende Impulse
function synapsen() {
  const g = platte(5.5, .16, '#100c0d', (c, n) => { c.fillStyle = '#0c090b'; c.fillRect(0, 0, n, n); bahnen(c, n, 60, 'rgba(255,179,92,.13)', 2); });
  const N = 230, p = [];
  for (let v = 0; p.length < N && v < 9000; v++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * 2.45, q = new THREE.Vector3(Math.cos(a) * d, .35 + r() * 1.5 * (1 - (d / 2.9) ** 2), Math.sin(a) * d);
    if (p.every(x => x.distanceTo(q) > .23)) p.push(q);
  }
  const kanten = [], schon = new Set();
  p.forEach((a, i) => p.map((b, j) => [a.distanceTo(b), j]).sort((x, y) => x[0] - y[0]).slice(1, 5).forEach(([d, j]) => {
    const k = Math.min(i, j) * 999 + Math.max(i, j); if (schon.has(k) || d > 1.3) return; schon.add(k);
    const m = a.clone().add(p[j]).multiplyScalar(.5); m.x += (r() - .5) * .35; m.y += (r() - .3) * .3; m.z += (r() - .5) * .35;
    kanten.push({ k: new THREE.QuadraticBezierCurve3(a, m, p[j]), a: i, b: j });
  }));
  const pos = []; kanten.forEach(e => { const q = e.k.getPoints(10); for (let i = 0; i < 10; i++) pos.push(...q[i].toArray(), ...q[i + 1].toArray()); });
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)), new THREE.LineBasicMaterial({ color: '#e08a3c', transparent: true, opacity: .42, blending: THREE.AdditiveBlending, depthWrite: false })));
  const kn = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshBasicMaterial({ toneMapped: false }), p.length); g.add(kn);
  const h = new THREE.Object3D(), f = new THREE.Color(), glut = p.map(() => 0), gr = p.map(() => .017 + r() ** 3 * .04), ruhe = new THREE.Color('#8a4f22'), hell = new THREE.Color('#fff0d2');
  const punkt = leinwand(64, c => { const v = c.createRadialGradient(32, 32, 0, 32, 32, 32); v.addColorStop(0, 'rgba(255,246,225,1)'); v.addColorStop(.25, 'rgba(255,190,105,.8)'); v.addColorStop(1, 'rgba(255,140,40,0)'); c.fillStyle = v; c.fillRect(0, 0, 64, 64); });
  const imp = [...Array(120)].map(() => ({ e: kanten[Math.floor(r() * kanten.length)], t: r(), v: .5 + r() * .8, vor: r() < .5 })), ip = new Float32Array(imp.length * 3);
  const ig = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(ip, 3));
  const im = new THREE.Points(ig, new THREE.PointsMaterial({ map: punkt, size: .2, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); im.frustumCulled = false; g.add(im);
  // Schein um jeden Knoten; hell, wenn gerade ein Impuls ankam
  const sf = new Float32Array(p.length * 3), sg = new THREE.BufferGeometry().setFromPoints(p).setAttribute('color', new THREE.BufferAttribute(sf, 3));
  g.add(new THREE.Points(sg, new THREE.PointsMaterial({ map: punkt, size: .42, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })));
  const bei = p.map((_, i) => kanten.filter(e => e.a === i || e.b === i)), v = new THREE.Vector3();
  g.userData.lauf = (t, dt) => {
    imp.forEach((x, i) => {
      x.t += dt * x.v;
      if (x.t >= 1) { const z = x.vor ? x.e.b : x.e.a, w = bei[z]; glut[z] = 1; x.e = w[Math.floor(Math.random() * w.length)]; x.vor = x.e.a === z; x.t = 0; }
      x.e.k.getPoint(x.vor ? x.t : 1 - x.t, v); v.toArray(ip, i * 3);
    });
    ig.attributes.position.needsUpdate = true;
    p.forEach((q, i) => { glut[i] *= Math.exp(-dt * 2.6); h.position.copy(q); h.scale.setScalar(gr[i] * (1 + glut[i] * .9)); h.updateMatrix(); kn.setMatrixAt(i, h.matrix); kn.setColorAt(i, f.copy(ruhe).lerp(hell, glut[i])); sf.fill(.16 + glut[i] * .84, i * 3, i * 3 + 3); });
    sg.attributes.color.needsUpdate = true;
    kn.instanceMatrix.needsUpdate = true; kn.instanceColor.needsUpdate = true;
  };
  g.userData.lauf(0, .001); return g;
}

// Fachleute: 128 Zellen, von denen immer nur acht arbeiten; was von oben hereinfaellt, waehlt mit aus, welche
function fachleute() {
  const g = platte(5.5, .16, DUNKEL, (c, n) => { c.fillStyle = '#100c0c'; c.fillRect(0, 0, n, n); bahnen(c, n, 70, 'rgba(255,179,92,.16)', 2); });
  const ort = i => [(i % 16 - 7.5) * .325, (Math.floor(i / 16) - 3.5) * .62], h = new THREE.Object3D(), f = new THREE.Color(), grund = new THREE.Color('#3b2a21'), warm = new THREE.Color('#7a4a26'), hell = new THREE.Color(5, 2.5, .8);
  const m = new THREE.InstancedMesh(new RoundedBoxGeometry(.24, 1, .46, 2, .04), new THREE.MeshStandardMaterial({ metalness: .35, roughness: .4 }), 128); g.add(m);
  const runde = [...Array(6)].map(() => { const w = new Set(); while (w.size < 8) w.add(Math.floor(r() * 128)); return [...w]; }), stamm = new Set(runde.map(w => w[0]));   // wer oft dabei ist, bleibt ein wenig warm
  const n = 8 * 5, sp = new Float32Array(n * 3), sg = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const punkt = leinwand(64, c => { const v = c.createRadialGradient(32, 32, 0, 32, 32, 32); v.addColorStop(0, 'rgba(255,246,225,1)'); v.addColorStop(.3, 'rgba(255,190,105,.7)'); v.addColorStop(1, 'rgba(255,140,40,0)'); c.fillStyle = v; c.fillRect(0, 0, 64, 64); });
  const regen = new THREE.Points(sg, new THREE.PointsMaterial({ map: punkt, size: .34, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); regen.frustumCulled = false; g.add(regen);
  g.userData.lauf = t => {
    const u = t * .42, w = runde[Math.floor(u) % runde.length], p = u % 1, an = glatt(.3, .42, p) * (1 - glatt(.84, 1, p));
    for (let i = 0; i < 128; i++) { const a = w.includes(i) ? an : 0, ho = .16 + a * .42, [x, z] = ort(i); h.position.set(x, .08 + ho / 2, z); h.scale.set(1, ho, 1); h.updateMatrix(); m.setMatrixAt(i, h.matrix); m.setColorAt(i, f.copy(stamm.has(i) ? warm : grund).lerp(hell, a)); }
    m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true;
    w.forEach((z, i) => { const [x, y] = ort(z); for (let k = 0; k < 5; k++) { const q = Math.min(1, Math.max(0, p / .36 - k * .05 - i * .02)), j = (i * 5 + k) * 3; sp[j] = x * q; sp[j + 1] = q <= 0 || q >= 1 ? -999 : 2.6 - 2.35 * q * q; sp[j + 2] = y * q; } });
    sg.attributes.position.needsUpdate = true;
  };
  g.userData.lauf(0); return g;
}

// Der Kreis: ein Lichtband um den ganzen Chip, auf dem alles wieder oben ankommt
function kreis() {
  const g = new THREE.Group(), n = 9 * 26, sp = new Float32Array(n * 3), weg = new THREE.EllipseCurve(0, 0, 4.75, 6.1), q = weg.getPoints(160).map(p => new THREE.Vector3(p.x, p.y, 0));
  const band = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q.slice(0, -1), true), 260, .022, 6, true), new THREE.MeshBasicMaterial({ color: BERNSTEIN, transparent: true, opacity: .45, depthWrite: false })); g.add(band);
  const sg = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(sp, 3)), punkt = leinwand(64, c => { const v = c.createRadialGradient(32, 32, 0, 32, 32, 32); v.addColorStop(0, 'rgba(255,246,225,1)'); v.addColorStop(.3, 'rgba(255,190,105,.6)'); v.addColorStop(1, 'rgba(255,140,40,0)'); c.fillStyle = v; c.fillRect(0, 0, 64, 64); });
  const lichter = new THREE.Points(sg, new THREE.PointsMaterial({ map: punkt, size: .46, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); lichter.frustumCulled = false; g.add(lichter); g.rotation.y = -.5;
  g.userData.lauf = t => { for (let i = 0; i < n; i++) { const a = Math.PI / 2 - t * .55 - Math.floor(i / 26) * Math.PI * 2 / 9 + (i % 26) * .011; sp[i * 3] = Math.cos(a) * 4.75; sp[i * 3 + 1] = Math.sin(a) * 6.1; sp[i * 3 + 2] = 0; } sg.attributes.position.needsUpdate = true; };
  g.userData.lauf(0); return g;
}

export function sockel() {
  const g = platte(7, .26, '#1a1513', (c, n) => {
    c.fillStyle = '#16110f'; c.fillRect(0, 0, n, n); bahnen(c, n, 190, 'rgba(255,179,92,.22)', 2.5); c.fillStyle = '#d99a4e';
    for (let i = 0; i < 34; i++) for (const b of [n * .035, n * .965]) { const a = n * (.035 + .93 * i / 33); c.fillRect(a - 8, b - 14, 16, 28); c.fillRect(b - 14, a - 8, 28, 16); }
  }, { metall: .2, rau: .6, glut: .4 });
  const m = new THREE.InstancedMesh(new THREE.BoxGeometry(.17, .1, .1), new THREE.MeshStandardMaterial({ color: '#b98d62', metalness: .5, roughness: .4 }), 36), h = new THREE.Object3D();
  for (let i = 0; i < 36; i++) { const s = Math.floor(i / 9), q = -2 + (i % 9) * .5; h.position.set(s < 2 ? q : (s === 2 ? 3 : -3), .18, s < 2 ? (s ? 3 : -3) : q); h.rotation.y = s < 2 ? 0 : Math.PI / 2; h.updateMatrix(); m.setMatrixAt(i, h.matrix); }
  g.add(m); return g;
}

export function starten(kasten, schritte, still) {
  const bild = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  bild.toneMapping = THREE.ACESFilmicToneMapping; bild.toneMappingExposure = 1.05; bild.setPixelRatio(Math.min(2, devicePixelRatio)); kasten.append(bild.domElement);
  const szene = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(27, 1, .1, 100);
  szene.environment = new THREE.PMREMGenerator(bild).fromScene(new RoomEnvironment(), .04).texture; szene.environmentIntensity = .42;
  const sonne = new THREE.DirectionalLight('#ffe2bd', 2.1); sonne.position.set(-5, 9, 4); szene.add(sonne);
  const kante = new THREE.DirectionalLight('#6f8fd8', 1.1); kante.position.set(6, 3, -7); szene.add(kante);
  const chip = new THREE.Group(); szene.add(chip);

  // von oben nach unten; 'zu' ist der Platz im geschlossenen Chip, 'flach' die gestauchte Hoehe darin
  const s = [deckel(), suchwege(), archiv(), auswahl(), stimmung(), synapsen(), fachleute(), sockel()], ring = kreis(), OBEN = s.length - 1; szene.add(ring);
  const zu = [.7, .52, .44, .36, .28, .2, .12, 0], flach = [1, .3, .3, .4, .3, .06, .3, 1], STUFE = 1.18;
  s.forEach(g => chip.add(g)); [...s, ring].forEach(g => { g.traverse(o => { if (o.material) { o.userData.deckung = o.material.opacity; o.userData.tief = o.material.depthWrite; o.userData.klar = o.material.transparent; } }); });
  const decken = (g, a) => { g.visible = a > .015; if (g.visible) g.traverse(o => { if (o.material) { const klar = o.userData.klar || a < .995; if (o.material.transparent !== klar) { o.material.transparent = klar; o.material.needsUpdate = true; } o.material.opacity = o.userData.deckung * a; o.material.depthWrite = o.userData.tief && a > .6; } }); };

  let sicht = false, wo = -1, letzte = 0, uhr = 0, lief = 0;
  const schmal = matchMedia('(max-width:820px)');
  function groesse() { const w = kasten.clientWidth, h = kasten.clientHeight; if (!w || !h) return; bild.setSize(w, h, false); kamera.aspect = w / h; kamera.updateProjectionMatrix(); }
  function stelle() {   // welcher Schritt steht auf der Leselinie? Gleitend zwischen zwei Schritten
    const linie = innerHeight * (schmal.matches ? .74 : .5), m = schritte.map(e => { const k = e.getBoundingClientRect(); return k.top + (schmal.matches ? 110 : k.height / 2); });   // am Handy steht der Text oben im Abschnitt
    if (linie <= m[0]) return 0;
    for (let i = 1; i < m.length; i++) if (linie < m[i]) return i - 1 + (linie - m[i - 1]) / (m[i] - m[i - 1]);
    return m.length - 1;
  }
  const ziel = new THREE.Vector3();
  function stellen(x) {   // 0 = geschlossen, 1 = ganz zerlegt, dann eine Schicht nach der anderen
    const voll = Math.floor(x), f = voll + glatt(.18, .82, x - voll), rund = glatt(OBEN + 1, OBEN + 2, f), auf = glatt(0, 1, f), nah = glatt(1, 2, f) * (1 - rund), aktiv = Math.min(OBEN, Math.max(0, f - 1));   // am Schluss steht wieder alles da, und der Kreis laeuft
    s.forEach((g, i) => {
      const vorbei = i < OBEN ? glatt(i + .05, i + .95, aktiv) * (1 - rund) : 0;
      g.position.y = misch(zu[i], (OBEN - i) * STUFE, auf) + vorbei * 3.2; g.scale.y = misch(flach[i], i === 5 ? misch(.5, 1, glatt(4.2, 4.95, aktiv)) : 1, auf);
      decken(g, (1 - vorbei) * misch(1, misch(.35, 1, 1 - glatt(.3, 1.7, Math.abs(i - aktiv))), nah));
    });
    const syn = glatt(4.3, 5, aktiv) * (1 - glatt(5.1, 5.9, aktiv)), ganz = auf * (1 - nah), breit = Math.max(1, 1.12 / kamera.aspect);
    const weit = (misch(19.5, 17.5, nah) + ganz * 9 + rund * 3.2 - syn * 6.6) * breit, hoch = misch(.62, .78, nah) - syn * .3 - ganz * .26;
    ziel.y = misch(misch(.3, 4.2, auf), (OBEN - aktiv) * STUFE, nah) + syn * .75;
    kamera.position.set(0, ziel.y + Math.sin(hoch) * weit, Math.cos(hoch) * weit); kamera.lookAt(ziel); chip.rotation.y = Math.PI / 4 + (f - 1) * .2 + rund * (Math.PI * 2 - 1.6); decken(ring, rund); ring.position.y = 4.2;
  }
  const zeichnen = () => { stellen(wo); bild.render(szene, kamera); };
  function malen(t) {
    if (!sicht) { lief = 0; return; }
    lief = requestAnimationFrame(malen); const echt = Math.min(.5, (t - letzte) / 1000 || 0), dt = Math.min(.05, echt), z = stelle(); letzte = t;
    const neu = wo < 0 || still() ? z : wo + (z - wo) * (1 - Math.exp(-echt * 7)); if (still() && uhr && Math.abs(neu - wo) < .0005) return; wo = neu;
    if (!still() || !uhr) { uhr += dt || .016; [...s, ring].forEach(g => { if (g.visible && g.userData.lauf) g.userData.lauf(uhr, dt || .016); }); }
    zeichnen();
  }
  new ResizeObserver(() => { groesse(); if (wo >= 0) zeichnen(); }).observe(kasten); groesse();
  new IntersectionObserver(e => { sicht = e[0].isIntersecting; if (sicht && !lief) lief = requestAnimationFrame(malen); }).observe(kasten);
}
