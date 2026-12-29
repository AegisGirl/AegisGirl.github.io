// Der Durchflug: beim Scrollen tief ueber eine Platine, vorbei an den Teilen, mit denen Lous Gedaechtnis vermutet, zweifelt, prueft und traeumt.
// Ein Bild fuer die Idee, kein Bauplan. Wird von seite.js erst geladen, wenn man in die Naehe scrollt.
import * as THREE from './three/three.module.js';
import { RoundedBoxGeometry } from './three/RoundedBoxGeometry.js';
import { RoomEnvironment } from './three/RoomEnvironment.js';

const EN = document.documentElement.lang === 'en', BERNSTEIN = '#ffb35c', BLAU = '#5aa2ff', NACHT = '#0b0a0d';
let zufall = 11; const r = () => (zufall = (zufall * 16807) % 2147483647) / 2147483647;
const glatt = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function leinwand(b, h, male) {
  const c = document.createElement('canvas'); c.width = b; c.height = h; male(c.getContext('2d'), b, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const stoff = (farbe, metall = .5, rau = .42, mehr = {}) => new THREE.MeshStandardMaterial({ color: farbe, metalness: metall, roughness: rau, ...mehr });
const glut = (farbe, staerke = 1) => new THREE.MeshStandardMaterial({ color: farbe, emissive: farbe, emissiveIntensity: staerke, roughness: .4 });
const quader = (b, h, t, m, x = 0, y = 0, z = 0, rund = .06) => { const o = new THREE.Mesh(new RoundedBoxGeometry(b, h, t, 2, Math.min(rund, h * .45, b * .45, t * .45)), m); o.position.set(x, y, z); return o; };

// Baustein mit Beinchen und Aufschrift
function baustein(b, t, h, name, farbe = '#1d1817') {
  const g = new THREE.Group(); g.add(quader(b, h, t, stoff(farbe, .35, .5), 0, h / 2 + .06, 0, .08));
  const n = Math.max(3, Math.floor(t / .34)), m = new THREE.InstancedMesh(new THREE.BoxGeometry(.3, .07, .13), stoff('#c9a071', .9, .35), n * 2), o = new THREE.Object3D();
  for (let i = 0; i < n * 2; i++) { o.position.set((i % 2 ? 1 : -1) * (b / 2 + .1), .07, -t / 2 + (Math.floor(i / 2) + .5) * t / n); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
  g.add(m);
  if (name) {
    const tx = leinwand(1024, 256, (c, w, k) => { c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(255,214,165,.92)'; let s = 150; do c.font = '700 ' + (s -= 6) + 'px "Segoe UI",system-ui,sans-serif'; while (c.measureText(name).width > w * .92); c.fillText(name, w / 2, k / 2); });
    const s = new THREE.Mesh(new THREE.PlaneGeometry(b * .92, b * .23), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.set(0, h + .066, t * .3); g.add(s);
  }
  return g;
}

function zahnrad() {
  const f = new THREE.Shape(), z = 14;
  for (let i = 0; i < z * 4; i++) { const a = i / (z * 4) * Math.PI * 2, q = i % 4 < 2 ? 1.5 : 1.22; f[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
  f.closePath(); const loch = new THREE.Path(); loch.absarc(0, 0, .5, 0, 7, true); f.holes.push(loch);
  const g = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: .24, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 2, curveSegments: 24 }), stoff('#2c66c4', .75, .28, { emissive: '#1f5fd0', emissiveIntensity: .55 }));
  return g;
}

export function starten(kasten, schritte, still) {
  const bild = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  bild.toneMapping = THREE.ACESFilmicToneMapping; bild.toneMappingExposure = 1.12; bild.setPixelRatio(Math.min(1.75, devicePixelRatio)); kasten.append(bild.domElement);
  const szene = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(46, 1, .1, 120); szene.fog = new THREE.Fog(NACHT, 9, 34);
  szene.environment = new THREE.PMREMGenerator(bild).fromScene(new RoomEnvironment(), .04).texture; szene.environmentIntensity = .3;
  const mond = new THREE.DirectionalLight('#9db8ff', .9); mond.position.set(8, 12, -10); szene.add(mond);
  const warm = new THREE.DirectionalLight('#ffd9ad', 1.1); warm.position.set(-7, 9, 8); szene.add(warm);
  const laterne = new THREE.PointLight('#ffb35c', 26, 11, 1.8); szene.add(laterne);
  const lauf = [];   // was sich bewegt: (Zeit, Schritt) => ...

  // --- die Platine: Leiterbahnen als Bild, Bauteile als viele kleine Koerper
  const L = 100, B = 26, tafel = leinwand(1024, 3072, (c, w, h) => {
    c.fillStyle = '#0f1413'; c.fillRect(0, 0, w, h); c.lineJoin = 'round';
    for (let i = 0; i < 520; i++) {
      const hell = r() < .12; c.strokeStyle = c.fillStyle = hell ? 'rgba(255,179,92,.55)' : 'rgba(196,140,82,.2)'; c.lineWidth = hell ? 3 : 2.4;
      let x = Math.round(r() * 84) * w / 84, y = Math.round(r() * 250) * h / 250, a = Math.floor(r() * 4) * 2; c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < 5; k++) { const l = (2 + Math.floor(r() * 9)) * w / 84; x += Math.cos(a * Math.PI / 4) * l; y += Math.sin(a * Math.PI / 4) * l; c.lineTo(x, y); a += r() < .5 ? 1 : -1; }
      c.stroke(); c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill();
    }
  });
  const boden = new THREE.Mesh(new THREE.PlaneGeometry(B, L), new THREE.MeshStandardMaterial({ map: tafel, emissiveMap: tafel, emissive: 0xffffff, emissiveIntensity: .42, metalness: .3, roughness: .55 }));
  boden.rotation.x = -Math.PI / 2; boden.position.set(0, 0, -L / 2 + 26); szene.add(boden);

  // --- der Weg: eine leuchtende Hauptleitung von Halt zu Halt
  const halt = [V(0, 0, 4), V(-1.6, 0, -8), V(2.2, 0, -21), V(-1.8, 0, -34), V(0, 0, -47), V(1.6, 0, -60)];
  const weg = new THREE.CatmullRomCurve3([V(0, 0, 24), ...halt, V(0, 0, -72)], false, 'catmullrom', .4);
  const frei = (x, z) => { for (let i = 0; i <= 60; i++) { const p = weg.getPoint(i / 60); if (Math.hypot(p.x - x, p.z - z) < 1.75) return false; } return halt.slice(1).every(p => Math.hypot(p.x - x, (p.z - z) * .9) > 4.3); };
  [-.36, -.12, .12, .36].forEach((v, i) => {
    const k = new THREE.CatmullRomCurve3(weg.getPoints(90).map((p, j) => { const t = weg.getTangent(j / 90); return V(p.x - t.z * v, .03, p.z + t.x * v); }));
    szene.add(new THREE.Mesh(new THREE.TubeGeometry(k, 260, .028, 5), new THREE.MeshBasicMaterial({ color: i === 1 ? '#ffb35c' : '#8a5a2c' })));
  });
  const saaten = (n, geo, mat, stelle) => { const m = new THREE.InstancedMesh(geo, mat, n), o = new THREE.Object3D(); let i = 0; for (let v = 0; i < n && v < n * 30; v++) { const x = (r() - .5) * (B - 2), z = 12 - r() * (L - 18); if (!frei(x, z)) continue; o.rotation.set(0, r() < .5 ? 0 : Math.PI / 2, 0); o.scale.set(1, 1, 1); stelle(o, x, z); o.updateMatrix(); m.setMatrixAt(i++, o.matrix); } m.count = i; szene.add(m); return m; };
  saaten(420, new RoundedBoxGeometry(.52, .2, .28, 1, .03), stoff('#2a2422', .3, .5), (o, x, z) => o.position.set(x, .1, z));
  saaten(300, new RoundedBoxGeometry(.42, .24, .26, 1, .03), stoff('#a87f55', .5, .45), (o, x, z) => o.position.set(x, .12, z));
  saaten(64, new THREE.CylinderGeometry(.42, .42, 1.3, 24), stoff('#26304a', .55, .35), (o, x, z) => { const h = .7 + r() * 1.1; o.scale.y = h; o.position.set(x, .65 * h, z); });
  saaten(54, new RoundedBoxGeometry(1.9, .34, 1.3, 2, .05), stoff('#171314', .35, .45), (o, x, z) => o.position.set(x, .17, z));
  const lampen = saaten(90, new THREE.BoxGeometry(.16, .12, .16), new THREE.MeshBasicMaterial({ toneMapped: false }), (o, x, z) => o.position.set(x, .06, z)), lf = new THREE.Color();
  const lp = [...Array(lampen.count)].map(() => [r() * 7, .4 + r() * 1.4, r() < .2]);
  lauf.push(t => { lp.forEach(([p, v, b], i) => { const s = .15 + .85 * Math.max(0, Math.sin(t * v + p)) ** 3; lampen.setColorAt(i, lf.set(b ? BLAU : BERNSTEIN).multiplyScalar(s * 1.4)); }); lampen.instanceColor.needsUpdate = true; });

  // Funken, die auf der Hauptleitung vorauslaufen
  const punkt = leinwand(64, 64, c => { const v = c.createRadialGradient(32, 32, 0, 32, 32, 32); v.addColorStop(0, 'rgba(255,248,230,1)'); v.addColorStop(.3, 'rgba(255,190,105,.75)'); v.addColorStop(1, 'rgba(255,140,40,0)'); c.fillStyle = v; c.fillRect(0, 0, 64, 64); });
  const kuehl = leinwand(64, 64, c => { const v = c.createRadialGradient(32, 32, 0, 32, 32, 32); v.addColorStop(0, 'rgba(255,255,255,1)'); v.addColorStop(.35, 'rgba(255,255,255,.6)'); v.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = v; c.fillRect(0, 0, 64, 64); });
  const funken = (n, groesse, farbe = '#ffffff') => { const f = new Float32Array(n * 3), g = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(f, 3)), m = new THREE.Points(g, new THREE.PointsMaterial({ map: farbe === '#ffffff' ? punkt : kuehl, size: groesse, color: farbe, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); m.frustumCulled = false; return { f, g, m }; };
  const z = funken(70, .42), zp = [...Array(70)].map(() => [r(), .012 + r() * .02, (Math.floor(r() * 4) - 1.5) * .24]), p = V(), ta = V(); szene.add(z.m);
  lauf.push(t => { zp.forEach(([a, v, q], i) => { const u = (a + t * v) % 1; weg.getPoint(u, p); weg.getTangent(u, ta); z.f[i * 3] = p.x - ta.z * q; z.f[i * 3 + 1] = .1; z.f[i * 3 + 2] = p.z + ta.x * q; }); z.g.attributes.position.needsUpdate = true; });

  const stelle = (i, g, x = 0, zz = 0) => { g.position.set(halt[i].x + x, 0, halt[i].z + zz); szene.add(g); return g; };

  // 1 Vermutung: ein Turm, ueber dem sich moegliche Wege faechern; einer leuchtet auf
  { const g = stelle(1, baustein(3.4, 3.4, .7, EN ? 'GUESS' : 'VERMUTUNG')); g.add(quader(1.5, .5, 1.5, stoff('#33251d', .6, .35), 0, 1, -.5));
    const kern = quader(.7, .3, .7, glut(BERNSTEIN, 1), 0, 1.4, -.5); g.add(kern);
    const f = [...Array(7)].map((_, i) => { const a = (i - 3) * .36, k = new THREE.QuadraticBezierCurve3(V(0, 1.5, -.5), V(Math.sin(a) * 1.2, 3, -1.2), V(Math.sin(a) * 3.4, 2.3 + Math.cos(a) * .9, -3.4)), m = new THREE.MeshBasicMaterial({ color: BERNSTEIN, transparent: true, opacity: .2, depthWrite: false }); g.add(new THREE.Mesh(new THREE.TubeGeometry(k, 30, .022, 5), m)); const e = new THREE.Mesh(new THREE.SphereGeometry(.13, 18, 12), glut(BERNSTEIN, .4)); e.position.copy(k.getPoint(1)); g.add(e); return [m, e.material]; });
    lauf.push(t => { const an = Math.floor(t * .6) * 5 % 7, w = Math.sin((t * .6 % 1) * Math.PI); f.forEach(([m, e], i) => { m.opacity = i === an ? .2 + .8 * w : .16; e.emissiveIntensity = i === an ? .3 + 2.2 * w : .25; }); kern.material.emissiveIntensity = .7 + .6 * w; }); }

  // 2 Zweifel: zwei Bausteine reden miteinander, Frage hin, Antwort zurueck
  { const a = stelle(2, baustein(2.3, 2.6, .6, EN ? 'QUESTION' : 'FRAGE'), -1.75), b = stelle(2, baustein(2.3, 2.6, .6, EN ? 'ANSWER' : 'ANTWORT'), 1.75);
    const zeichen = (s, farbe) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: leinwand(128, 128, c => { c.font = '800 112px "Segoe UI",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = farbe; c.fillText(s, 64, 68); }), transparent: true, depthWrite: false })); szene.add(m); return m; };
    const q = zeichen('?', '#ffd9a6'), w = zeichen('…', '#9cc4ff'), k = new THREE.QuadraticBezierCurve3(V(halt[2].x - 1.75, 1, halt[2].z - .3), V(halt[2].x, 3.1, halt[2].z - .3), V(halt[2].x + 1.75, 1, halt[2].z - .3));
    lauf.push(t => { const u = t * .32 % 1, hin = u < .5, v = glatt(0, 1, (u % .5) * 2), s = .2 + .75 * Math.sin(v * Math.PI); k.getPoint(v, q.position); k.getPoint(1 - v, w.position); q.visible = hin; w.visible = !hin; q.scale.setScalar(s); w.scale.setScalar(s); }); void a; void b; }

  // 3 Pruefung: ein Lichtbalken faehrt ueber die Originale
  { const g = stelle(3, baustein(4.4, 3.6, .42, '')); const n = 9 * 6, o = new THREE.Object3D(), m = new THREE.InstancedMesh(new THREE.BoxGeometry(.32, .34, .36), stoff('#5b4431', .4, .45), n), f = new THREE.Color(), ruhig = new THREE.Color('#4a382b'), hell = new THREE.Color(2.4, 1.3, .5);
    for (let i = 0; i < n; i++) { o.position.set(-1.72 + (i % 9) * .43, .62, -1.35 + Math.floor(i / 9) * .54); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, ruhig); } g.add(m);
    const balken = quader(.06, .06, 3.5, new THREE.MeshBasicMaterial({ color: '#bcd8ff', toneMapped: false }), 0, .98, 0, .02), schein = new THREE.PointLight(BLAU, 9, 4, 1.6); schein.position.y = 1.3; g.add(balken, schein); const beleg = new Set([12, 31, 40, 6]);
    lauf.push(t => { const x = Math.sin(t * .7) * 1.9; balken.position.x = schein.position.x = x; for (let i = 0; i < n; i++) { const d = Math.abs(-1.72 + (i % 9) * .43 - x); m.setColorAt(i, f.copy(ruhig).lerp(hell, (beleg.has(i) ? 1 : .22) * Math.exp(-d * d * 5))); } m.instanceColor.needsUpdate = true; }); }

  // 4 Drei Faecher: belegt, unbekannt, widerlegt. Das Unbekannte dreht am blauen Rad weiter
  { const g = new THREE.Group(); stelle(4, g); [['1', BERNSTEIN, -2.5], ['?', BLAU, 0], ['0', '#a34a3a', 2.5]].forEach(([s, farbe, x]) => {
      g.add(quader(1.9, .16, 1.9, stoff('#1d1817', .4, .45), x, .12, 1)); [[-.9, 0, .1, 1.9], [.9, 0, .1, 1.9], [0, -.9, 1.9, .1], [0, .9, 1.9, .1]].forEach(([a, b, c, d]) => g.add(quader(c, .5, d, stoff('#3a2c22', .6, .4), x + a, .35, 1 + b, .03)));
      const t = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: leinwand(256, 256, c => { c.font = '800 210px "Segoe UI",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = farbe; c.fillText(s, 128, 138); }) })); t.rotation.x = -Math.PI / 2; t.position.set(x, .215, 1); g.add(t); });
    const rad = zahnrad(), klein = zahnrad(); rad.position.set(0, 2.15, -1.7); klein.position.set(2.02, 3.4, -1.7); klein.scale.set(.62, .62, 1); g.add(rad, klein);
    const k = [...Array(6)].map((_, i) => { const e = new THREE.Mesh(new THREE.SphereGeometry(.15, 18, 12), glut(i % 3 ? BLAU : BERNSTEIN, 1.1)); g.add(e); return e; });
    lauf.push(t => { rad.rotation.z = t * .45; klein.rotation.z = -t * .45 / .62 + .22; k.forEach((e, i) => { const u = (t * .11 + i / 6) % 1, a = u * Math.PI * 2 - Math.PI / 2; e.position.set(Math.cos(a) * 1.95, 2.15 + Math.sin(a) * 1.75, -1.7 + 2.5 * Math.max(0, -Math.sin(a)) ** 3); }); }); }

  // 5 Traum: was offen blieb, steigt als blauer Schwarm auf und kommt als Funke zurueck
  { const g = stelle(5, baustein(3.2, 3.2, .5, EN ? 'DREAM' : 'TRAUM')); const kuppel = new THREE.Mesh(new THREE.SphereGeometry(1.5, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#7f8dff', transparent: true, opacity: .16, roughness: .08, metalness: 0, side: THREE.DoubleSide, depthWrite: false })); kuppel.position.set(0, .57, -.35); g.add(kuppel);
    const n = 170, w = funken(n, .24, '#8fa8ff'), q = [...Array(n)].map(() => [r() * 7, .2 + r() * .8, r() * 6.28, .3 + r() * .7]); g.add(w.m); const licht = new THREE.PointLight('#7c86ff', 14, 7, 1.7); licht.position.set(0, 1.6, -.3); g.add(licht); const funke = funken(1, 1.1); g.add(funke.m);
    lauf.push(t => { q.forEach(([a, v, b, d], i) => { const u = (t * .07 * v + a) % 1, R = d * (1.25 + 1.3 * u); w.f[i * 3] = Math.cos(b + t * .25 * v + u * 3) * R; w.f[i * 3 + 1] = .65 + u * 3.6; w.f[i * 3 + 2] = -.35 + Math.sin(b + t * .25 * v + u * 3) * R; }); w.g.attributes.position.needsUpdate = true; licht.intensity = 11 + 6 * Math.sin(t * .8); const u = t * .16 % 1; funke.f[0] = Math.sin(u * 5) * .5; funke.f[1] = 4.2 - 3.4 * u; funke.f[2] = -.35; funke.g.attributes.position.needsUpdate = true; funke.m.material.opacity = Math.sin(u * Math.PI); }); }

  // Der Kreis: am Schluss sieht man von oben, dass die Leitung wieder am Anfang ankommt
  const ringweg = new THREE.CatmullRomCurve3([V(0, .5, 8), V(-6.6, .5, 0), V(-7.6, .5, -28), V(-6.4, .5, -58), V(0, .5, -67), V(6.4, .5, -58), V(7.6, .5, -28), V(6.6, .5, 0)], true, 'catmullrom', .5), ringstoff = new THREE.MeshBasicMaterial({ color: BLAU, transparent: true, opacity: 0, depthWrite: false, fog: false }), rk = funken(140, 1.5, '#9cc4ff');
  szene.add(new THREE.Mesh(new THREE.TubeGeometry(ringweg, 300, .07, 6, true), ringstoff)); rk.m.material.fog = false; szene.add(rk.m);
  lauf.push(t => { if (ringstoff.opacity < .01) return; for (let i = 0; i < 140; i++) { ringweg.getPointAt((((t * .05 + Math.floor(i / 20) / 7 - (i % 20) * .0035) % 1) + 1) % 1, p).toArray(rk.f, i * 3); } rk.g.attributes.position.needsUpdate = true; });

  // --- Kamera: je Schritt ein Standort und ein Blickpunkt; dazwischen fliegt sie tief ueber die Leitung
  const ort = [[V(0, 5.6, 17), V(0, .4, 2)]], bei = (i, x, y, zz, by = .9) => ort.push([V(halt[i].x + x, y, halt[i].z + zz), V(halt[i].x, by, halt[i].z - .4)]);
  bei(1, 2.4, 2.9, 7.4, 1.5); bei(2, -2.2, 3.3, 7.2, 1.1); bei(3, 2.6, 3.7, 6.6, .5); bei(4, -1.4, 4.1, 9.2, 1.35); bei(5, 2, 3, 8, 1.5); ort.push([V(0, 17, 1), V(0, 0, -27)]);
  const schmal = matchMedia('(max-width:820px)'), auge = V(), blick = V();
  let sicht = false, wo = -1, letzte = 0, uhr = 0, lief = 0;
  function groesse() { const w = kasten.clientWidth, h = kasten.clientHeight; if (!w || !h) return; bild.setSize(w, h, false); kamera.aspect = w / h; kamera.updateProjectionMatrix(); }
  function lesen() {
    const linie = innerHeight * (schmal.matches ? .74 : .5), m = schritte.map(e => { const k = e.getBoundingClientRect(); return k.top + (schmal.matches ? 110 : k.height / 2); });
    if (linie <= m[0]) return 0;
    for (let i = 1; i < m.length; i++) if (linie < m[i]) return i - 1 + (linie - m[i - 1]) / (m[i] - m[i - 1]);
    return m.length - 1;
  }
  function stellen(x) {
    const i = Math.min(ort.length - 2, Math.floor(x)), u = glatt(.12, .88, x - i), [a, b] = ort[i], [c, d] = ort[i + 1], tief = i > 0 && i < ort.length - 2 ? Math.sin(u * Math.PI) : 0;
    auge.lerpVectors(a, c, u); blick.lerpVectors(b, d, glatt(0, .8, u)); auge.y -= tief * 1.5; blick.z -= tief * 3;
    const eng = Math.max(1, 1.05 / kamera.aspect); auge.sub(blick).multiplyScalar(eng).add(blick);   // schmale Bilder: etwas weiter weg
    kamera.position.copy(auge); kamera.lookAt(blick); laterne.position.set(auge.x * .4, 2.6, auge.z - 6); const oben = glatt(ort.length - 2, ort.length - 1, x); szene.fog.near = 9 + oben * 22; szene.fog.far = 34 + oben * 50; ringstoff.opacity = oben * .7; rk.m.material.opacity = oben; rk.m.visible = oben > .01;
  }
  const zeichnen = () => { stellen(wo); bild.render(szene, kamera); };
  function malen(t) {
    if (!sicht) { lief = 0; return; }
    lief = requestAnimationFrame(malen); const echt = Math.min(.5, (t - letzte) / 1000 || 0), dt = Math.min(.05, echt), zi = lesen(); letzte = t;
    const neu = wo < 0 || still() ? zi : wo + (zi - wo) * (1 - Math.exp(-echt * 5)); if (still() && uhr && Math.abs(neu - wo) < .0005) return; wo = neu;
    if (!still() || !uhr) { uhr += dt || .016; lauf.forEach(f => f(uhr)); }
    zeichnen();
  }
  new ResizeObserver(() => { groesse(); if (wo >= 0) zeichnen(); }).observe(kasten); groesse();
  new IntersectionObserver(e => { sicht = e[0].isIntersecting; if (sicht && !lief) lief = requestAnimationFrame(malen); }).observe(kasten);
}
