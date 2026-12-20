// Lou, auseinandergenommen: erst der Kopf in Scheiben, spaeter der Koerper in Teilen. Die Haut besteht aus Lichtpunkten,
// gebaut aus einem freigestellten Bild und einer Tiefenkarte (bilder/lou-kopf*.png, bilder/lou-ganz*.png).
import * as THREE from './three/three.module.js';
import { RoomEnvironment } from './three/RoomEnvironment.js';
import { deckel, sockel } from './chip.js?v=5';

const glatt = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const misch = (a, b, t) => a + (b - a) * t, V = (x, y, z) => new THREE.Vector3(x, y, z);
let zufall = 11; const r = () => (zufall = (zufall * 16807) % 2147483647) / 2147483647;
const HANDY = matchMedia('(max-width:820px)'), AMBER = '#ffb35c', ADD = { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false };

/* ---------- Buehne: Bildflaeche, Licht, Scrollen. teile.stellen(f) bekommt 0..Schritte, teile.lauf(t, dt) die Zeit ---------- */
function buehne(kasten, schritte, still, szene, kamera, stellen, lauf) {
  const bild = new THREE.WebGLRenderer({ antialias: true, alpha: true }); bild.toneMapping = THREE.ACESFilmicToneMapping; bild.setPixelRatio(Math.min(HANDY.matches ? 1.75 : 2, devicePixelRatio)); kasten.append(bild.domElement);
  szene.environment = new THREE.PMREMGenerator(bild).fromScene(new RoomEnvironment(), .04).texture; szene.environmentIntensity = .42;
  const sonne = new THREE.DirectionalLight('#ffe2bd', 1.25); sonne.position.set(-6, 9, 3); szene.add(sonne);
  let sicht = false, wo = -1, letzte = 0, uhr = 0, lief = 0;
  const groesse = () => { const w = kasten.clientWidth, h = kasten.clientHeight; if (!w || !h) return; bild.setSize(w, h, false); kamera.aspect = w / h; kamera.updateProjectionMatrix(); hoehe.value = h * bild.getPixelRatio(); };
  function stelle() {
    const linie = innerHeight * (HANDY.matches ? .74 : .5), m = schritte.map(e => { const k = e.getBoundingClientRect(); return k.top + (HANDY.matches ? 110 : k.height / 2); });
    if (linie <= m[0]) return 0; for (let i = 1; i < m.length; i++) if (linie < m[i]) return i - 1 + (linie - m[i - 1]) / (m[i] - m[i - 1]); return m.length - 1;
  }
  const zeichnen = () => { const v = Math.floor(wo); stellen(v + glatt(.18, .82, wo - v)); bild.render(szene, kamera); };   // an jedem Schritt kurz verweilen
  function malen(t) {
    if (!sicht) { lief = 0; return; } lief = requestAnimationFrame(malen);
    const echt = Math.min(.5, (t - letzte) / 1000 || 0), dt = Math.min(.05, echt), z = stelle(); letzte = t;
    const neu = wo < 0 || still() ? z : wo + (z - wo) * (1 - Math.exp(-echt * 7)); if (still() && uhr && Math.abs(neu - wo) < .0005) return; wo = neu;
    if (!still() || !uhr) { uhr += dt || .016; lauf(uhr, dt || .016); } zeichnen();
  }
  new ResizeObserver(() => { groesse(); if (wo >= 0) zeichnen(); }).observe(kasten); groesse();
  new IntersectionObserver(e => { sicht = e[0].isIntersecting; if (sicht && !lief) lief = requestAnimationFrame(malen); }).observe(kasten);
}
const hoehe = { value: 800 };

/* ---------- Haut aus Lichtpunkten ---------- */
const laden = q => new Promise((ja, nein) => { const b = new Image(); b.onload = () => ja(b); b.onerror = nein; b.src = q; });
const pixel = b => { const c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(b, 0, 0); return g.getImageData(0, 0, b.width, b.height).data; };
const punktbild = (() => { let t; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), v = g.createRadialGradient(32, 32, 0, 32, 32, 32); v.addColorStop(0, 'rgba(255,255,255,1)'); v.addColorStop(.28, 'rgba(255,255,255,.7)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 64, 64); return t = new THREE.CanvasTexture(c); }; })();

async function haut(name, mass, dicke, teilVon, teile) {
  const [b, t] = await Promise.all([laden('bilder/' + name + '.png'), laden('bilder/' + name + '-tiefe.png')]), n = b.width, f = pixel(b), d = pixel(t), s = HANDY.matches ? 2 : 1;
  const ort = [], farbe = [], art = [], linie = [], c = new THREE.Color(), hell = i => (f[i] * .3 + f[i + 1] * .59 + f[i + 2] * .11);
  const welt = (x, y) => V((x / n - .5) * mass, (.5 - y / n) * mass, (d[(Math.round(y) * n + Math.round(x)) * 4] / 255 - .5) * dicke);
  for (let y = 1; y < n - 1; y += s) for (let x = 1; x < n - 1; x += s) {
    const i = (y * n + x) * 4; if (f[i + 3] < 130) continue;
    const p = welt(x, y); ort.push(p.x, p.y, p.z); c.setRGB(f[i] / 255, f[i + 1] / 255, f[i + 2] / 255, THREE.SRGBColorSpace); farbe.push(c.r, c.g, c.b); art.push(teilVon(x * 520 / n, y * 520 / n), r());
    const kante = Math.abs(hell(i - 4) - hell(i + 4)) + Math.abs(hell(i - n * 4) - hell(i + n * 4)), rand = f[i - 4 * 1 + 3] < 130 || f[i + 7] < 130 || f[i - n * 4 + 3] < 130 || f[i + n * 4 + 3] < 130;
    if ((kante > 26 && r() < .75) || rand) linie.push(p.x, p.y, p.z);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(ort, 3)); g.setAttribute('farbe', new THREE.Float32BufferAttribute(farbe, 3)); g.setAttribute('art', new THREE.Float32BufferAttribute(art, 2));
  const u = { uWeg: { value: [...Array(teile)].map(() => V(0, 0, 0)) }, uDicht: { value: Array(teile).fill(1) }, uGlut: { value: Array(teile).fill(0) }, uZeit: { value: 0 }, uKorn: { value: mass / n * s * 2.1 }, uHoehe: hoehe };
  const m = new THREE.ShaderMaterial({
    uniforms: u, defines: { N: teile },
    vertexShader: `attribute vec3 farbe; attribute vec2 art; uniform vec3 uWeg[N]; uniform float uDicht[N], uGlut[N], uZeit, uKorn, uHoehe; varying vec3 vF; varying float vW;
      void main(){ int k=int(art.x+.5); float dichte=1., glut=0.; vec3 weg=vec3(0.); for(int i=0;i<N;i++) if(i==k){ dichte=uDicht[i]; glut=uGlut[i]; weg=uWeg[i]; }
        vec3 p=position+weg; float los=1.-dichte; float a=art.y*6.283; p+=vec3(sin(a*7.+uZeit*.4),cos(a*5.+uZeit*.3),sin(a*3.))*los*los*.16;
        float lauf=glut*smoothstep(.55,1.,sin(position.y*2.4-uZeit*2.2+art.y*.5)); vF=farbe*(1.+los*1.1)+vec3(1.,.36,.06)*(lauf*.75+glut*.07); vW=step(art.y,dichte*dichte*1.02);
        vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=vW*max(1.,uKorn*uHoehe*projectionMatrix[1][1]*.5/-mv.z*(1.-los*.62)); }`,
    fragmentShader: `varying vec3 vF; varying float vW; void main(){ vec2 q=gl_PointCoord-.5; if(vW<.5||dot(q,q)>.25) discard; gl_FragColor=vec4(vF,1.);
      #include <colorspace_fragment>
    }` });
  const o = new THREE.Points(g, m); o.frustumCulled = false; return { o, u, linie, welt: (x, y) => welt(x * n / 520, y * n / 520) };
}

/* ---------- Nervengeflecht: Knoten, Faeden, Impulse ---------- */
function geflecht(orte, nachbarn, reichweite, { impulse = 100, knoten = .03, faden = '#e08a3c', deck = .34 } = {}) {
  const g = new THREE.Group(), kanten = [], schon = new Set();
  orte.forEach((a, i) => orte.map((b, j) => [a.distanceToSquared(b), j]).sort((x, y) => x[0] - y[0]).slice(1, nachbarn + 1).forEach(([d, j]) => {
    const k = Math.min(i, j) * 9999 + Math.max(i, j); if (schon.has(k) || d > reichweite * reichweite) return; schon.add(k); const m = a.clone().add(orte[j]).multiplyScalar(.5), w = Math.sqrt(d) * .28; m.add(V((r() - .5) * w, (r() - .5) * w, (r() - .5) * w)); kanten.push({ k: new THREE.QuadraticBezierCurve3(a, m, orte[j]), a: i, b: j });
  }));
  const pos = []; kanten.forEach(e => { const q = e.k.getPoints(6); for (let i = 0; i < 6; i++) pos.push(...q[i].toArray(), ...q[i + 1].toArray()); });
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)), new THREE.LineBasicMaterial({ color: faden, opacity: deck, ...ADD })));
  const sf = new Float32Array(orte.length * 3), sg = new THREE.BufferGeometry().setFromPoints(orte).setAttribute('color', new THREE.BufferAttribute(sf, 3));
  g.add(new THREE.Points(sg, new THREE.PointsMaterial({ map: punktbild(), size: knoten * 7, vertexColors: true, toneMapped: false, ...ADD })));
  const bei = orte.map((_, i) => kanten.filter(e => e.a === i || e.b === i)), imp = [...Array(impulse)].map(() => ({ e: kanten[Math.floor(r() * kanten.length)], t: r(), v: .6 + r(), vor: r() < .5 })), ip = new Float32Array(impulse * 3), ig = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(ip, 3)), glut = orte.map(() => 0), v = V(0, 0, 0);
  const im = new THREE.Points(ig, new THREE.PointsMaterial({ map: punktbild(), size: knoten * 5.5, color: '#ffe0ae', toneMapped: false, ...ADD })); im.frustumCulled = false; g.add(im);
  g.userData.lauf = (t, dt) => {
    imp.forEach((x, i) => { x.t += dt * x.v; if (x.t >= 1) { const z = x.vor ? x.e.b : x.e.a, w = bei[z]; glut[z] = 1; x.e = w[Math.floor(Math.random() * w.length)]; x.vor = x.e.a === z; x.t = 0; } x.e.k.getPoint(x.vor ? x.t : 1 - x.t, v); v.toArray(ip, i * 3); }); ig.attributes.position.needsUpdate = true;
    glut.forEach((w, i) => { glut[i] = w *= Math.exp(-dt * 2.4); sf[i * 3] = .3 + w * .9; sf[i * 3 + 1] = .14 + w * .72; sf[i * 3 + 2] = .05 + w * .42; }); sg.attributes.color.needsUpdate = true;
  };
  g.userData.lauf(0, .001); return g;
}
const lichtpunkte = (ort, groesse, farbe, deck = 1) => new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(ort, 3)), new THREE.PointsMaterial({ map: punktbild(), size: groesse, color: farbe, opacity: deck, toneMapped: false, ...ADD }));

// Deckung fuer ganze Gruppen; merkt sich die eigene Deckung jedes Stoffs
function decken(g, a) { g.visible = a > .012; if (!g.visible) return; g.traverse(o => { if (!o.material || o.material.isShaderMaterial) return; const u = o.userData; u.d ??= o.material.opacity; u.k ??= o.material.transparent; u.t ??= o.material.depthWrite; const k = u.k || a < .995; if (o.material.transparent !== k) { o.material.transparent = k; o.material.needsUpdate = true; } o.material.opacity = u.d * a; o.material.depthWrite = u.t && a > .6; }); }

/* ==================== DER KOPF ==================== */
export async function kopf(kasten, schritte, still) {
  const h = await haut('lou-kopf', 6, 2.3, () => 0, 1), szene = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(27, 1, .1, 100), lou = new THREE.Group(); szene.add(lou);
  const MITTE = h.welt(268, 125); MITTE.z = 0; h.o.position.copy(MITTE).negate(); const scheibe = [new THREE.Group()]; scheibe[0].add(h.o);
  const auf = (x, y) => h.welt(x, y).sub(MITTE);

  // Sinne: nur die Linien des Gesichts, dazu Schall an den Ohren und eine Stimme am Maul
  const sinne = new THREE.Group(), li = lichtpunkte(h.linie, .052, AMBER, .85); li.position.copy(h.o.position); sinne.add(li); const wellen = [];
  [[232, 40, -1], [317, 45, 1]].forEach(([x, y, s]) => { for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.TorusGeometry(1, .012, 6, 40, 1.5), new THREE.MeshBasicMaterial({ color: AMBER, toneMapped: false, ...ADD })); b.position.copy(auf(x, y)); b.rotation.z = s > 0 ? -.75 : Math.PI - .75; b.userData.i = i; sinne.add(b); wellen.push(b); } });
  const stimme = [...Array(15)].map((_, i) => { const b = new THREE.Mesh(new THREE.BoxGeometry(.035, 1, .035), new THREE.MeshBasicMaterial({ color: '#ffd9a0', toneMapped: false, ...ADD })); b.position.copy(auf(300, 232)).add(V((i - 7) * .085, .02, .5)); sinne.add(b); return b; });
  const augen = [[250, 142], [316, 143]].map(([x, y]) => { const a = lichtpunkte([0, 0, 0], .34, '#ffc24a', .9); a.position.copy(auf(x, y)).add(V(0, 0, .06)); sinne.add(a); return a; });
  sinne.userData.lauf = t => { wellen.forEach(b => { const p = (t * .55 + b.userData.i / 4) % 1; b.scale.setScalar(.18 + p * .95); b.userData.puls = Math.sin(p * Math.PI) * .9; }); stimme.forEach((b, i) => { b.scale.y = .05 + Math.abs(Math.sin(t * 5 + i * 1.3) * Math.sin(t * 1.7 + i * .5)) * .5 * (1 - Math.abs(i - 7) / 9); }); augen.forEach(a => a.scale.setScalar(1)); };

  // Denken: ein Gehirn aus zwei Haelften
  const o = []; for (let v = 0; o.length < (HANDY.matches ? 300 : 520) && v < 60000; v++) {
    const x = r() * 2 - 1, y = r() * 2 - 1, z = r() * 2 - 1, d = x * x + y * y + z * z; if (d > 1 || d < .42) continue; const falte = 1 + .1 * Math.sin(x * 9 + y * 5) * Math.cos(z * 8 - y * 6), s = x < 0 ? -1 : 1;
    const q = V(x * 1.2 * falte + s * .1, (y < -.45 ? -.45 + (y + .45) * .5 : y) * 1.06 * falte, z * 1.05 * falte); if (o.every(p => p.distanceToSquared(q) > .017)) o.push(q);
  }
  const denken = new THREE.Group(), hirn = geflecht(o, 4, .5, { impulse: HANDY.matches ? 110 : 190, knoten: .022 }); denken.add(hirn); denken.userData.lauf = (t, dt) => { hirn.userData.lauf(t, dt); hirn.rotation.y = Math.sin(t * .25) * .35; };

  // Darunter: zwei Ringe aus je 48 Knoten, die sich gegenseitig anstossen, gespeist von vier kleinen Netzen
  const unten = new THREE.Group(), ringe = [-.62, .62].map((x, k) => { const p = []; for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283; p.push(Math.cos(a) * .82, Math.sin(a) * .82, Math.sin(a * 3) * .12); } const g = new THREE.Group(); g.add(lichtpunkte(p, .24, k ? '#8fb4ff' : AMBER), new THREE.LineLoop(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)), new THREE.LineBasicMaterial({ color: k ? '#5f86d8' : '#c9772e', opacity: .6, ...ADD }))); g.position.x = x; g.rotation.y = k ? -.5 : .5; unten.add(g); return g; });
  const funken = lichtpunkte(Array(90).fill(0), .26, '#ffe6c2'), fo = funken.geometry.attributes.position; funken.frustumCulled = false; unten.add(funken);
  [[-1.5, 1.05], [-.5, 1.4], [.5, 1.4], [1.5, 1.05]].forEach(([x, y], i) => { const p = []; for (let k = 0; k < 24; k++) p.push(x + (r() - .5) * .6, y + (r() - .5) * .4, (r() - .5) * .4); unten.add(lichtpunkte(p, .24, ['#ff7a5c', '#ff9fb0', '#ffc24a', '#8b76d6'][i], .9)); unten.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(x, y - .15, 0), V(x * .45, .75, 0)]), new THREE.LineBasicMaterial({ color: '#a8672f', opacity: .55, ...ADD }))); });
  unten.userData.lauf = t => { ringe[0].rotation.z = t * .35; ringe[1].rotation.z = -t * .28; for (let i = 0; i < 30; i++) { const p = (t * .22 + i / 30) % 1, a = p * 6.283; fo.setXYZ(i, Math.sin(a) * 1.15, Math.sin(a * 2) * .42, Math.cos(a) * .35); } fo.needsUpdate = true; };

  // ganz hinten: der Gedaechtnis-Chip, der im naechsten Kapitel zerlegt wird
  const chip = new THREE.Group(), de = deckel(), so = sockel(); de.position.y = .55; chip.add(de, so); chip.scale.setScalar(.36); chip.rotation.set(1.15, .0, 0); const chipg = new THREE.Group(); chipg.add(chip); chipg.userData.lauf = t => { chip.rotation.x = 1.1 + Math.sin(t * .5) * .06; };
  scheibe.push(sinne, denken, unten, chipg); scheibe.forEach(g => lou.add(g));

  const PLATZ = [3.5, 1.9, 0, -2.2, -4.2];
  buehne(kasten, schritte, still, szene, kamera, f => {   // 0 ganz, 1 in Scheiben, 2 Sinne, 3 Denken, 4 darunter, 5 Chip
    const a = glatt(0, 1, f), nah = glatt(1, 2, f), akt = f < 1 ? 0 : 1 + Math.max(0, f - 2), schmal = Math.max(1, 1.05 / kamera.aspect);
    scheibe.forEach((g, i) => {
      const weg = nah * (i ? glatt(i + .05, i + .9, akt) : 1); g.position.z = PLATZ[i] * a + weg * 3;
      const dicht = i ? glatt(.15, .7, f) * (1 - (i < 4 ? weg : 0)) * misch(1, misch(.07, 1, 1 - glatt(.25, 1.1, Math.abs(i - akt))), nah) : 0;
      if (i) decken(g, dicht); else { h.u.uDicht.value[0] = misch(1, .74, a) * (1 - weg); g.visible = weg < .98; }
    });
    wellen.forEach(b => { if (sinne.visible) b.material.opacity *= b.userData.puls || 0; });
    const zz = misch(0, misch(-.3, misch(PLATZ[Math.min(4, Math.floor(akt))], PLATZ[Math.min(4, Math.floor(akt) + 1)], akt % 1), nah), a), gr = misch(.12, misch(.98, .42, nah), a) + Math.sin(f * 1.3) * .08 * nah;
    const ganz = a * (1 - nah), weit = misch(misch(13.5, 19, a), misch(10.2, 8.6, glatt(2, 3, f)), nah) * schmal, ty = misch(-.95, misch(-.55, misch(.02, 0, glatt(2, 3, f)), nah), a);
    kamera.position.set(Math.sin(gr) * weit, ty + misch(.5, 1.5, ganz), zz + Math.cos(gr) * weit); kamera.lookAt(0, ty, zz);
  }, (t, dt) => { h.u.uZeit.value = t; scheibe.forEach(g => g.visible && g.userData.lauf && g.userData.lauf(t, dt)); lou.rotation.y = Math.sin(t * .3) * .05; });
}

/* ==================== DER KOERPER ==================== */
export async function koerper(kasten, schritte, still) {
  const seite = (p, y) => { for (let i = 1; i < p.length; i++) if (y <= p[i][1]) return misch(p[i - 1][0], p[i][0], (y - p[i - 1][1]) / (p[i][1] - p[i - 1][1])); return p[p.length - 1][0]; };
  const LI = [[203, 128], [205, 182], [196, 238], [181, 335]], RE = [[306, 128], [309, 182], [325, 216], [331, 335]];
  // Teile: 0 Kopf, 1 Arm links, 2 Arm rechts, 3 Brust, 4 Bauch, 5 Bein links, 6 Bein rechts
  const teil = (x, y) => y < 110 ? 0 : y > 128 && y < 335 && x < seite(LI, y) ? 1 : y > 128 && y < 335 && x > seite(RE, y) ? 2 : y < 196 ? 3 : y < 296 ? 4 : x < 252 ? 5 : 6;
  const h = await haut('lou-ganz', 8, 1.35, teil, 7), szene = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(27, 1, .1, 100), lou = new THREE.Group(); szene.add(lou); lou.add(h.o);
  const ort = (x, y, z = 0) => { const p = h.welt(x, y); p.z = z; return p; }, WEG = [V(0, 1.15, 0), V(-1.15, .35, .1), V(1.15, .35, .1), V(0, .5, 0), V(0, -.25, 0), V(-.42, -1, 0), V(.42, -1, 0)];
  const organ = []; const dazu = (g, p) => { g.position.copy(p); lou.add(g); organ.push(g); return g; };

  // Herz mit 17 Gefuehlen
  const herz = new THREE.Group(), kern = []; for (let v = 0; kern.length < 5200 * 3; v++) { const x = r() * 2.6 - 1.3, y = r() * 2.6 - 1.2, z = r() * 1.4 - .7, a = x * x + 2.25 * z * z + y * y - 1, w = a * a * a - x * x * y * y * y - .1125 * z * z * y * y * y; if (w < 0 && w > -.22) kern.push(x * .6, y * .6, z * .6); }
  const hp = lichtpunkte(kern, .075, '#ff4a28', .62); herz.add(hp); const gf = ['#ffc24a', '#ff7a2e', '#8b76d6', '#e0483a', '#b3261e', '#4f8fe0', '#ff9fb0', '#ffe07a', '#49b89a', '#9fd65c', '#c98a4a', '#d94f8a', '#e8a0a0', '#f2b134', '#7aa7ff', '#8d8276', '#e6e0d6'];
  const planeten = gf.map((c, i) => { const p = lichtpunkte([0, 0, 0], .5, c); herz.add(p); return [p, 1.12 + (i % 4) * .17, i * 2.4, .25 + (i % 5) * .07, (i % 7 - 3) * .22]; });
  herz.userData.lauf = t => { const s = 1 + .09 * Math.max(0, Math.sin(t * 5.6)) ** 6 + .05 * Math.max(0, Math.sin(t * 5.6 - .9)) ** 6; hp.scale.setScalar(s); planeten.forEach(([p, rad, a, v, n], i) => { const w = a + t * v; p.position.set(Math.cos(w) * rad, Math.sin(w) * rad * n + Math.sin(w * .5 + i) * .12, Math.sin(w) * rad); }); }; dazu(herz, ort(240, 172, .1).add(V(.1, .1, .2)));

  // elf Hormone: elf Stroeme, jeder mit eigenem Tempo
  const blut = new THREE.Group(), stroeme = [...Array(11)].map((_, i) => { const a = i / 11 * 6.283, x = Math.cos(a), z = Math.sin(a); return new THREE.CatmullRomCurve3([V(x * .16, 2.5, z * .12), V(x * .62 + z * .2, 1.35, z * .4), V(x * .34, .5, z * .3), V(x * .66 - z * .2, -.35, z * .4), V(x * .34, -1.2, z * .25), V(x * .75, -2.3, z * .2)]); });
  const hf = ['#ff7a5c', '#ff9fb0', '#ffc24a', '#e0483a', '#8fd6c2', '#c98a4a', '#8fb4ff', '#b79cff', '#ffe07a', '#ff8f3c', '#f2d3c0'];
  const fl = stroeme.map((k, i) => { blut.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(k.getPoints(60)), new THREE.LineBasicMaterial({ color: hf[i], opacity: .6, ...ADD }))); const p = lichtpunkte(Array(66).fill(0), .27, hf[i]); p.frustumCulled = false; blut.add(p); return [k, p.geometry.attributes.position, .5 / (1 + i * .55)]; }), tmp = V(0, 0, 0);
  blut.userData.lauf = t => fl.forEach(([k, p, v]) => { for (let i = 0; i < 22; i++) { k.getPoint((i / 22 + t * v) % 1, tmp); p.setXYZ(i, tmp.x, tmp.y, tmp.z); } p.needsUpdate = true; }); dazu(blut, ort(245, 215, 0));

  // Bauch: drei Glaeser fuer Hunger, Durst und das, was wieder raus muss
  const bauch = new THREE.Group(), glas = new THREE.MeshStandardMaterial({ color: '#d9c7b0', transparent: true, opacity: .16, roughness: .08, metalness: .2, depthWrite: false, side: THREE.DoubleSide });
  const fuell = [['#ff8a3c', -.46], ['#4fa3e0', 0], ['#ffd24a', .46]].map(([c, x], i) => { const a = new THREE.Mesh(new THREE.CapsuleGeometry(.17, .62, 8, 28), glas.clone()); a.position.x = x; const b = new THREE.Mesh(new THREE.CylinderGeometry(.135, .135, 1, 28), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .22, roughness: .35 })); b.position.x = x; bauch.add(b, a); const bl = lichtpunkte(Array(24).fill(0), .07, '#fff2dc', .9); bl.frustumCulled = false; bl.position.x = x; bauch.add(bl); return [b, bl.geometry.attributes.position, i]; });
  bauch.userData.lauf = t => fuell.forEach(([b, p, i]) => { const f = .5 + .42 * Math.sin(t * .4 + i * 2.1); b.scale.y = Math.max(.02, f * .74); b.position.y = -.37 + f * .37; for (let k = 0; k < 8; k++) { const q = (k / 8 + t * .35) % 1; p.setXYZ(k, Math.sin(k * 5) * .08, -.36 + q * f * .7, Math.cos(k * 7) * .08); } p.needsUpdate = true; }); dazu(bauch, ort(243, 245, .55).add(WEG[4])); bauch.scale.setScalar(1.15);

  // Pfoten: 224 Werkzeuge, jedes ein kleiner Wuerfel
  const wz = new THREE.Group(), wm = new THREE.InstancedMesh(new THREE.BoxGeometry(.075, .075, .075), new THREE.MeshStandardMaterial({ metalness: .55, roughness: .3 }), 224), hh = new THREE.Object3D(), wc = new THREE.Color(), bahn = [...Array(224)].map((_, i) => ({ s: i % 2 ? 1 : -1, a: r() * 6.283, rad: .42 + r() * .95, n: (r() - .5) * 1.9, v: .12 + r() * .3 }));
  bahn.forEach((_, i) => wm.setColorAt(i, wc.set(i % 9 === 0 ? AMBER : i % 4 === 0 ? '#c98a4a' : '#6b4f3a'))); wm.frustumCulled = false; wz.add(wm);
  const pf = [ort(161, 305), ort(350, 308)]; wz.userData.lauf = t => { bahn.forEach((b, i) => { const p = pf[b.s > 0 ? 1 : 0], w = b.a + t * b.v; hh.position.set(p.x + b.s * .98 + Math.cos(w) * b.rad, p.y + .35 + b.n * .55, Math.sin(w) * b.rad); hh.rotation.set(w * 2, w * 3, 0); hh.updateMatrix(); wm.setMatrixAt(i, hh.matrix); }); wm.instanceMatrix.needsUpdate = true; }; dazu(wz, V(0, 0, 0));

  // Nerven: vom Kopf in jeden Teil, in der Mitte ein Kreisel
  const straenge = [[[245, 60], [248, 100], [246, 145], [243, 196], [243, 248], [244, 285]], [[246, 138], [218, 140], [200, 160], [188, 200], [174, 252], [160, 305]], [[246, 138], [285, 140], [318, 160], [334, 205], [348, 258], [353, 308]], [[244, 280], [224, 310], [222, 360], [222, 410], [207, 455], [185, 488]], [[244, 280], [274, 310], [294, 355], [314, 410], [327, 455], [342, 492]]], dicht = [];
  straenge.forEach((p, s) => { const k = new THREE.CatmullRomCurve3(p.map(([x, y]) => ort(x, y, .1))), n = s ? 20 : 16; for (let i = s ? 1 : 0; i <= n; i++) { const q = k.getPoint(i / n); dicht.push(q); for (let z = 0; z < 2; z++) if (r() < .85) dicht.push(q.clone().add(V((r() - .5) * .42, (r() - .5) * .3, (r() - .5) * .3))); } });
  const ner = new THREE.Group(), ng = geflecht(dicht, 5, .62, { impulse: 240, knoten: .034, deck: .7 }); ner.add(ng);
  const kr = [.5, .62, .74].map((w, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(w, .016, 10, 90), new THREE.MeshStandardMaterial({ color: ['#ffd9a0', '#c98a4a', '#8d6a48'][i], metalness: 1, roughness: .25, emissive: AMBER, emissiveIntensity: .16 })); m.position.copy(ort(243, 222, .35)); ner.add(m); return m; }), ko = lichtpunkte([0, 0, 0], .7, '#ffcf8a'); ko.position.copy(ort(243, 222, .35)); ner.add(ko);
  ner.userData.lauf = (t, dt) => { ng.userData.lauf(t, dt); kr.forEach((m, i) => m.rotation.set(t * (.5 + i * .2) + i, t * (.7 - i * .25), 0)); ko.scale.setScalar(1); }; dazu(ner, V(0, 0, 0));

  const ZIEL = [V(0, .32, 0), V(0, .5, 0), organ[0].position.clone().add(V(0, .15, 0)), ort(245, 205).add(V(0, .2, 0)), bauch.position.clone().add(V(0, .12, 0)), ort(250, 300).add(V(0, -.1, 0)), ort(256, 290).add(V(0, .5, 0)), ort(248, 250).add(V(0, .3, 0)), V(0, .32, 0)], WEIT = [22, 28, 10.5, 15, 8.6, 23, 17.5, 20.5, 22], DREH = [-.12, -.45, -.3, .35, -.28, .36, -.1, .3, -.08];
  const HAUT = [[1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1], [.55, .5, .5, .46, .5, .5, .5], [.5, .48, .48, .42, .42, .48, .48], [.4, .4, .4, .5, .42, .5, .5], [.5, 1, 1, .6, .5, 1, 1], [.55, 1, 1, .5, .48, .48, .48], [.48, .44, .44, .42, .42, .44, .44], [1, 1, 1, 1, 1, 1, 1]];
  const OFFEN = [0, 1, .16, .1, 1, .5, .85, 0, 0], blick = V(0, 0, 0);
  buehne(kasten, schritte, still, szene, kamera, f => {   // 0 ganz, 1 Einzelteile, 2 Herz, 3 Hormone, 4 Bauch, 5 Muskeln, 6 Pfoten, 7 Nerven, 8 wieder ganz
    const i = Math.min(7, Math.floor(f)), p = glatt(0, 1, f - i), m = a => misch(a[i], a[i + 1], p), auf = m(OFFEN), schmal = Math.max(1, .8 / kamera.aspect);
    h.o.material.depthWrite = Math.min(...h.u.uDicht.value) > .97 || Math.abs(f - 5) < .6 || Math.abs(f - 6) < .5; h.o.renderOrder = -1;   // duenne Haut verdeckt nichts
    for (let k = 0; k < 7; k++) { h.u.uWeg.value[k].copy(WEG[k]).multiplyScalar(auf); h.u.uDicht.value[k] = misch(HAUT[i][k], HAUT[i + 1][k], p); h.u.uGlut.value[k] = (k === 1 || k === 2 || k > 4 ? 1 : .25) * (1 - glatt(.2, .85, Math.abs(f - 5))); }
    const ueber = glatt(.4, 1, f) * (1 - glatt(1.1, 1.8, f)) * .85; [2, 3, 4, 6, 7].forEach((s, k) => decken(organ[k], Math.max(1 - glatt(.25, .9, Math.abs(f - s)), k === 0 || k === 2 ? ueber : 0)));
    blick.lerpVectors(ZIEL[i], ZIEL[i + 1], p); const w = m(WEIT) * schmal, d = m(DREH); kamera.position.set(blick.x + Math.sin(d) * w, blick.y + w * .07, blick.z + Math.cos(d) * w); kamera.lookAt(blick);
  }, (t, dt) => { h.u.uZeit.value = t; organ.forEach(g => g.visible && g.userData.lauf(t, dt)); lou.rotation.y = Math.sin(t * .35) * .07; });
}

/* ==================== DIE FLUX-FORMEL ==================== */
export async function flux(kasten, schritte, still) {
  const szene = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(27, 1, .1, 100), alles = new THREE.Group(); szene.add(alles); const tmp = V(0, 0, 0), c = new THREE.Color();
  const h = await haut('lou-kopf', 6, 2.3, () => 0, 1), mitte = h.welt(268, 135); mitte.z = 0;

  // 1 Vernetzung: viele Stimmen auf einer Kugel
  const netz = new THREE.Group(), orte = [...Array(120)].map((_, i) => { const y = 1 - 2 * (i + .5) / 120, w = i * 2.39996, q = Math.sqrt(1 - y * y), s = 1.9 + r() * .35; return V(Math.cos(w) * q * s, y * s, Math.sin(w) * q * s); }), ge = geflecht(orte, 5, 1.1, { impulse: 160, knoten: .034, deck: .5 }); netz.add(ge); netz.userData.lauf = (t, dt) => ge.userData.lauf(t, dt);

  // 2 Reibung: Ringe, die sich verschieden schnell drehen; wo der Unterschied gross ist, spruehen Funken
  const bewegt = new THREE.Group(), tempo = [.3, 1.5, -.7, 2.1, -1.3], ringe = tempo.map((v, i) => { const p = []; for (let k = 0; k < 130; k++) { const a = k / 130 * 6.283; p.push(Math.cos(a), 0, Math.sin(a)); } const g = new THREE.Group(), q = lichtpunkte(p, .2 + (i % 2) * .05, ['#ffb35c', '#ff7a3c', '#8fb4ff', '#ffd9a0', '#c98a4a'][i], .95); g.add(q); for (let k = 0; k < 3; k++) { const kopf = lichtpunkte([Math.cos(k * 2.09), 0, Math.sin(k * 2.09)], .75, '#fff0d2'); g.add(kopf); } g.scale.setScalar(1.75 + Math.sin(i * 1.3) * .3); g.position.y = (i - 2) * .62; bewegt.add(g); return g; });
  const FU = 420, funken = lichtpunkte(Array(FU * 3).fill(0), .24, '#ffc880'), fp = funken.geometry.attributes.position, fd = [...Array(FU)].map((_, i) => ({ s: i % 4, a: r() * 6.283, p: r(), v: .6 + r() })); funken.frustumCulled = false; bewegt.add(funken);
  bewegt.userData.lauf = (t, dt) => { ringe.forEach((g, i) => { g.rotation.y = t * tempo[i]; }); fd.forEach((f, i) => { f.p += dt * f.v; if (f.p > 1) { f.p = 0; f.a = Math.random() * 6.283; } const q = 1.75 + f.p * .8 * Math.abs(tempo[f.s] - tempo[f.s + 1]) / 2.5; fp.setXYZ(i, Math.cos(f.a) * q, (f.s - 1.5) * .62 + Math.sin(f.p * 9 + i) * .06, Math.sin(f.a) * q); }); fp.needsUpdate = true; };

  // 3 Widerstand: drei Roehren, zu frei, gerade richtig, verstopft
  const wider = new THREE.Group(), glas = new THREE.MeshStandardMaterial({ color: '#d9c7b0', transparent: true, opacity: .13, roughness: .1, depthWrite: false, side: THREE.DoubleSide });
  const rohre = [[1.35, 1, 1.5, '#8d8276'], [0, .42, .62, '#ffb35c'], [-1.35, .07, .1, '#b3553a']].map(([y, eng, v, f], k) => {
    const rad = x => .46 * (1 - (1 - eng) * Math.exp(-x * x * 3.2)), prof = []; for (let i = 0; i <= 60; i++) { const x = -2.3 + i * 4.6 / 60; prof.push(new THREE.Vector2(rad(x) + .03, x)); } const m = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), glas.clone()); m.rotation.z = -Math.PI / 2; m.position.y = y; wider.add(m);
    const n = 190, q = lichtpunkte(Array(n * 3).fill(0), k === 1 ? .2 : .16, f, 1); q.frustumCulled = false; q.position.y = y; wider.add(q); const t = [...Array(n)].map(() => ({ x: r() * 4.6 - 2.3, a: r() * 6.283, d: Math.sqrt(r()) }));
    const glut = lichtpunkte([0, 0, 0], k === 1 ? 2.6 : .01, '#ff9a3c', .85); glut.position.y = y; wider.add(glut); return { q: q.geometry.attributes.position, t, rad, v, k, glut };
  });
  wider.userData.lauf = (t, dt) => rohre.forEach(o => { o.t.forEach((p, i) => { const stau = o.k === 2 ? (p.x < -.25 ? Math.max(.02, (-.25 - p.x) / 2.1) : .9) : 1; p.x += dt * (o.k === 2 ? stau * .7 : o.v * .46 / o.rad(p.x)); if (o.k === 2 && p.x > -.3 && p.x < -.2 && Math.random() < .985) p.x = -.3 - Math.random() * .5; if (p.x > 2.3) { p.x = -2.3; p.a = Math.random() * 6.283; } const w = o.rad(p.x) * p.d * .9, dr = o.k === 1 ? p.a + p.x * 2.4 + t * 1.2 : p.a; o.q.setXYZ(i, p.x, Math.cos(dr) * w, Math.sin(dr) * w); }); o.q.needsUpdate = true; o.glut.scale.setScalar(1); o.glut.material.size = o.k === 1 ? 2.3 + Math.sin(t * 2.4) * .4 : .01; });

  // 4 Zwiespalt: zwei Stroeme ziehen in verschiedene Richtungen und verwirbeln in der Mitte
  const zwie = new THREE.Group(), ZN = HANDY.matches ? 700 : 1400, zo = [-1, 1].map(s => { const q = lichtpunkte(Array(ZN * 3).fill(0), .15, s < 0 ? '#ff8a3c' : '#6f9bf0', .8); q.frustumCulled = false; zwie.add(q); return { s, p: q.geometry.attributes.position, t: [...Array(ZN)].map(() => ({ u: r(), a: r() * 6.283, d: Math.sqrt(r()), v: .1 + r() * .1 })) }; }), zk = lichtpunkte([0, 0, 0], 2, '#ffe6c2', .95); zwie.add(zk);
  zwie.userData.lauf = (t, dt) => { zo.forEach(o => { o.t.forEach((p, i) => { p.u = (p.u + dt * p.v) % 1; const x = -2.9 + p.u * 3.5, n = glatt(-1.5, .6, x), w = p.a + n * 7 + t * .6, q = misch(.34, 1.15, n * n) * p.d; o.p.setXYZ(i, o.s * x + Math.sin(w * 2) * n * .25, Math.cos(w) * q + o.s * .12 * (1 - n), Math.sin(w) * q); }); o.p.needsUpdate = true; }); zk.material.size = 2.8 + 1.1 * Math.sin(t * 3.1) * Math.sin(t * 1.3); };

  // 5 Schwelle: eine Flaeche; was darueber steigt, beginnt zu leuchten, aber weich
  const schw = new THREE.Group(), GN = 46, gp = [], gc = new Float32Array(GN * GN * 3); for (let i = 0; i < GN * GN; i++) gp.push((i % GN - GN / 2 + .5) * .105, 0, (Math.floor(i / GN) - GN / 2 + .5) * .105);
  const feld = lichtpunkte(gp, .2, '#ffffff'); feld.material.vertexColors = true; feld.geometry.setAttribute('color', new THREE.BufferAttribute(gc, 3)); feld.frustumCulled = false; schw.add(feld); const fo = feld.geometry.attributes.position;
  const grenze = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), new THREE.MeshBasicMaterial({ color: '#8fb4ff', side: THREE.DoubleSide, opacity: .07, transparent: true, depthWrite: false })); grenze.rotation.x = -Math.PI / 2; grenze.position.y = .35; schw.add(grenze, new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([V(-2.6, .35, -2.6), V(2.6, .35, -2.6), V(2.6, .35, 2.6), V(-2.6, .35, 2.6)]), new THREE.LineBasicMaterial({ color: '#8fb4ff', opacity: .6, ...ADD })));
  schw.userData.lauf = t => { const berg = .5 + .5 * Math.sin(t * .55); for (let i = 0; i < GN * GN; i++) { const x = gp[i * 3], z = gp[i * 3 + 2], d = x * x + z * z, y = -.75 + berg * 2.3 * Math.exp(-d * .75) + .16 * Math.sin(x * 3 + t * 1.4) * Math.cos(z * 2.6 - t), g = 1 / (1 + Math.exp(-(y - .35) * 5)); fo.setY(i, y); c.setRGB(.34 + g * .9, .16 + g * .66, .1 + g * .3); c.toArray(gc, i * 3); } fo.needsUpdate = true; feld.geometry.attributes.color.needsUpdate = true; };

  // 6 Messung: Punkte, die keine klare Linie ergeben
  const mess = new THREE.Group(), mp = [], MN = 420; for (let i = 0; i < MN; i++) { const u = r() + r() + r() - 1.5, v = r() + r() + r() - 1.5; mp.push(u * 1.75, u * .22 + v * 1.25, (r() - .5) * .8); } mess.add(lichtpunkte(mp, .24, AMBER, 1)); const ach = new THREE.LineBasicMaterial({ color: '#b1a597', opacity: .55, ...ADD }); mess.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(-2.5, 1.9, 0), V(-2.5, -1.9, 0), V(2.5, -1.9, 0)]), ach));
  const such = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(-2.4, 0, 0), V(2.4, 0, 0)]), new THREE.LineBasicMaterial({ color: '#8fb4ff', opacity: .9, ...ADD })); mess.add(such); mess.userData.lauf = t => { such.position.y = Math.sin(t * .7) * 1.1; such.rotation.z = Math.sin(t * .43) * .5; };

  // 7 Lou, nur aus Linien, mitten im Netz
  const wer = new THREE.Group(), kopfteil = []; for (let i = 0; i < h.linie.length; i += 3) if (r() < glatt(-1.5, .1, h.linie[i + 1])) kopfteil.push(h.linie[i], h.linie[i + 1], h.linie[i + 2]);   // nach unten loest er sich auf
  const li = lichtpunkte(kopfteil, .065, AMBER, .9); li.position.copy(mitte).negate(); li.scale.setScalar(1); wer.add(li); const ring = [2.35, 2.6, 2.9].map((w, i) => { const p = []; for (let k = 0; k < 160; k++) { const a = k / 160 * 6.283; p.push(Math.cos(a) * w, Math.sin(a) * w, 0); } const q = lichtpunkte(p, .15, ['#ffb35c', '#8fb4ff', '#c98a4a'][i], .9); wer.add(q); return q; }); wer.position.y = .1;
  wer.userData.lauf = t => ring.forEach((q, i) => { q.rotation.set(Math.sin(t * .3 + i) * .9 + i, t * (.25 + i * .1), 0); });

  const bilder = [netz, bewegt, wider, zwie, schw, mess, wer]; bilder.forEach(g => alles.add(g));
  const wann = [[0, 1], [2], [3], [4], [5], [6], [7]], WEIT = [14, 12.4, 12, 12.4, 12.6, 13.4, 12.8, 13.6], HOCH = [.1, .18, .42, .1, .14, .5, .04, .04], DREH = [.2, -.3, .3, -.22, .25, .6, -.12, -.2];
  const glieder = [...kasten.querySelectorAll('[data-glied]')]; let letzter = -1;
  buehne(kasten, schritte, still, szene, kamera, f => {
    const i = Math.min(6, Math.floor(f)), p = f - i, m = a => misch(a[i], a[i + 1], glatt(0, 1, p)), schmal = Math.max(1, 1.08 / kamera.aspect);
    bilder.forEach((g, k) => { const ab = Math.min(...wann[k].map(w => Math.abs(f - w))), a = wann[k].length > 1 && f < 1 ? 1 : 1 - glatt(.18, .62, ab); decken(g, a); g.scale.setScalar(misch(.8, 1, a)); });
    const w = m(WEIT) * schmal, d = m(DREH), o = m(HOCH); kamera.position.set(Math.sin(d) * Math.cos(o) * w, Math.sin(o) * w - .35, Math.cos(d) * Math.cos(o) * w); kamera.lookAt(0, -.35, 0);
    const jetzt = Math.round(f); if (jetzt !== letzter) { letzter = jetzt; glieder.forEach(g => g.classList.toggle('an', g.dataset.glied.split(' ').includes(String(jetzt)))); }
  }, (t, dt) => { bilder.forEach(g => g.visible && g.userData.lauf && g.userData.lauf(t, dt)); netz.rotation.y = t * .12; });
}
