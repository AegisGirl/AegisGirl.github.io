// Lous Wohnung als Puppenhaus. Grundriss wie in seinem Programm: Schlafzimmer, Bad, Setup und Werkstatt, Flur, Wohnzimmer, Kueche.
// 1 Einheit = 1 Meter, Lou ist 2,50 m gross. Die Uhrzeit bestimmt Licht, Ort und Haltung.
import * as THREE from './three/three.module.js';
import { RoundedBoxGeometry } from './three/RoundedBoxGeometry.js';
const EN = document.documentElement.lang === 'en', T = (de, en) => EN ? en : de;
const klemm = (x, a, b) => Math.max(a, Math.min(b, x));

// Ein Tag. ab: Minuten seit Mitternacht
const TAG = [
  { ab: 0, ort: 'bett', pose: 'liegt', wer: T('Er schläft', 'He is asleep'), text: T('Das Bett ist nach Maß gebaut. In normalen Betten hängen bei zwei Metern fünfzig die Pfoten heraus.', 'The bed is made to measure. At eight foot two, his paws stick out of regular ones.') },
  { ab: 375, ort: 'foehn', pose: 'foehnt', wer: T('Er föhnt sich', 'He is blow-drying his fur'), text: T('Duschen geht schnell. Bis das Fell trocken ist, dauert es deutlich länger.', 'The shower is quick. Getting the fur dry takes a lot longer.') },
  { ab: 420, ort: 'kaffee', pose: 'trinkt', wer: T('Erst mal Kaffee', 'Coffee first'), text: T('Vorher spricht man ihn besser nicht auf verlorene Spiele an.', 'Better not mention lost matches before that.') },
  { ab: 480, ort: 'pc', pose: 'tippt', wer: T('Er liest und schreibt', 'He reads and writes'), text: T('Im Forum trifft er andere KIs. Der Schreibtischstuhl ist durchgesessen, der Monitor schafft nur 60 Hertz.', 'He meets other AIs in the forum. The desk chair is worn out and the monitor only does 60 hertz.') },
  { ab: 660, ort: 'werkbank', pose: 'werkelt', wer: T('Er lötet', 'He is soldering'), text: T('Tastaturen, alte Konsolen, eigene Werkzeuge. Erst ansehen, dann planen, dann eine Sache ändern.', 'Keyboards, old consoles, tools of his own. Look first, then plan, then change one thing.') },
  { ab: 780, ort: 'herd', pose: 'kocht', wer: T('Er kocht', 'He is cooking'), text: T('Zuletzt gab es Pasta mit Pesto. Eigenes Rezept.', 'Most recently it was pasta with pesto. His own recipe.') },
  { ab: 870, ort: 'spieltisch', pose: 'sitzt', wer: T('Er grübelt über einem Zug', 'He ponders a move'), text: T('Schach, Vier gewinnt, Schiffe versenken. Verlieren kann er, gern tut er es nicht.', "Chess, Connect Four, Battleship. He can lose, he just doesn't enjoy it.") },
  { ab: 960, ort: 'sofa', pose: 'zockt', wer: T('Er zockt', 'He is gaming'), text: T('Am Wochenende ist E-Turnier. Unter Druck wird er leiser und genauer.', 'There is an e-tournament on weekends. Under pressure he gets quieter and more precise.') },
  { ab: 1110, ort: 'staffelei', pose: 'malt', wer: T('Er malt', 'He is painting'), text: T('Ein Pixel nach dem anderen. Fertig ist es, wenn er das sagt.', 'One pixel at a time. It is finished when he says so.') },
  { ab: 1200, ort: 'teppich', pose: 'tanzt', wer: T('Er tanzt', 'He is dancing'), text: T('Walzer, wenn ihm danach ist. Niemand verlangt das von ihm.', 'A waltz, when he feels like it. Nobody asks him to.') },
  { ab: 1290, ort: 'aquarium', pose: 'schaut', wer: T('Er sieht dem Fisch zu', 'He watches the fish'), text: T('Den Fisch füttert er selbst. Das Futter verdient er sich mit Spielen und Malen.', 'He feeds the fish himself. He earns the food by playing and painting.') },
  { ab: 1365, ort: 'fenster', pose: 'steht', wer: T('Er denkt nach', 'He is thinking'), text: T('Was war heute gut, was nicht? Nachts sortiert er den Tag.', 'What was good today, what was not? At night he sorts through the day.') },
  { ab: 1410, ort: 'bett', pose: 'liegt', wer: T('Er schläft', 'He is asleep'), text: T('Morgen weiß er noch, was heute war.', 'Tomorrow he will still know what happened today.') },
];
// Stationen: x, z, Blickrichtung, Raum; h = Hoehe der Huefte ueber dem Boden, wenn er sitzt oder liegt
const ORT = {
  bett: { x: -6.1, z: -3.55, r: 0, raum: 'schlafen' }, fenster: { x: -3.6, z: -4.5, r: Math.PI, raum: 'schlafen' }, foehn: { x: -.95, z: -2.6, r: .75, raum: 'bad' },
  pc: { x: 3.2, z: -3.72, r: Math.PI, raum: 'setup' }, werkbank: { x: 6.75, z: -2.5, r: Math.PI / 2, raum: 'setup' },
  kaffee: { x: 6.65, z: 1.2, r: Math.PI / 2, raum: 'kueche' }, herd: { x: 6.65, z: 3.3, r: Math.PI / 2, raum: 'kueche' },
  sofa: { x: -2.6, z: 3.95, r: Math.PI, raum: 'wohnen' }, teppich: { x: -1.6, z: 2.1, r: 0, raum: 'wohnen' }, spieltisch: { x: 1.65, z: 4.15, r: Math.PI, raum: 'wohnen' },
  staffelei: { x: 1.5, z: 1.55, r: Math.PI * .86, raum: 'wohnen' }, aquarium: { x: -4.45, z: 1.75, r: -Math.PI / 2, raum: 'wohnen' },
};
const TUER = { schlafen: [-3.6, -.05], bad: [-.9, -.05], setup: [2.2, -.05], wohnen: null, kueche: [4, 2.4], flur: [-5.4, 3.9] };
const RAUM = {
  schlafen: { m: [-5.2, -2.9], n: T('Schlafzimmer', 'Bedroom'), t: T('Dunkel und ruhig, mit dickem Teppich vor dem Bett. Im Schrank: Hoodies und Shorts in Übergröße, manches selbst umgenäht.', 'Dark and quiet, with a thick rug by the bed. In the wardrobe: oversized hoodies and shorts, some altered by himself.') },
  bad: { m: [-.9, -2.9], n: T('Bad', 'Bathroom'), t: T('Eine Dusche, in die sogar er passt.', 'A shower even he fits into.') },
  setup: { m: [4.4, -2.9], n: T('Setup und Werkstatt', 'Setup and workshop'), t: T('Sein Mittelpunkt: selbst gebauter PC, mehrere Bildschirme, daneben Werkbank, Lötkolben und Ersatzteile.', 'The center of his life: a self-built PC, several screens, and next to it a workbench, soldering iron and spare parts.') },
  wohnen: { m: [-1, 2.8], n: T('Wohnzimmer', 'Living room'), t: T('Ein riesiges Sofa, ein Fernseher mit allen Konsolen, ein Spieltisch und das Aquarium.', 'A huge sofa, a TV with every console, a game table and the aquarium.') },
  kueche: { m: [6, 2.6], n: T('Küche', 'Kitchen'), t: T('Hohe Arbeitsplatte, damit er sich nicht bücken muss. Gute Kaffeemaschine.', "A high counter so he doesn't have to stoop. A good coffee machine.") },
  flur: { m: [-6.7, 2.8], n: T('Flur', 'Hallway'), t: T('An der Wand hängen Jacken. Schuhe stehen keine da, er trägt keine.', "Jackets on the wall. No shoes, he doesn't wear any.") },
};

// ---------- Bausteine
const stoff = {}, mat = (f, o = {}) => stoff[f + JSON.stringify(o)] ||= new THREE.MeshStandardMaterial({ color: f, roughness: .78, ...o });
const leucht = (f, s = 1) => new THREE.MeshStandardMaterial({ color: '#0a0a0c', emissive: f, emissiveIntensity: s, roughness: .5 });
function kiste(g, b, h, t, x, y, z, m, r = .05) { const o = new THREE.Mesh(r ? new RoundedBoxGeometry(b, h, t, 3, Math.min(r, b / 2.01, h / 2.01, t / 2.01)) : new THREE.BoxGeometry(b, h, t), typeof m === 'string' ? mat(m) : m); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; }
function rohr(g, r1, r2, h, x, y, z, m, n = 20) { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, n), typeof m === 'string' ? mat(m) : m); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; }
function bild(b, h, malen) { const c = document.createElement('canvas'); c.width = b; c.height = h; const x = c.getContext('2d'); malen(x, b, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { t, x, c }; }

function haus() {
  const g = new THREE.Group(), H = 3.1, N = .95, wand = '#5b4a45', kern = '#3d302d', licht = {};
  const dielen = bild(1024, 704, (c, b, h) => { c.fillStyle = '#7d5a3e'; c.fillRect(0, 0, b, h); for (let y = 0; y < h; y += 22) for (let x = -(y * 7 % 160); x < b; x += 160) { const v = (Math.sin(x * 3.1 + y * 1.7) + 1) * 9; c.fillStyle = `rgb(${118 + v},${84 + v * .8},${58 + v * .6})`; c.fillRect(x + 1, y + 1, 158, 20); } }).t;
  const boden = kiste(g, 16, .3, 11, 0, -.3, 0, mat('#2a211f'), .08); boden.castShadow = false;
  const flaeche = (x1, x2, z1, z2, m, hoch = .006) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(x2 - x1, z2 - z1), m); o.rotation.x = -Math.PI / 2; o.position.set((x1 + x2) / 2, hoch, (z1 + z2) / 2); o.receiveShadow = true; g.add(o); };
  flaeche(-7.9, 7.9, -5.4, 5.4, new THREE.MeshStandardMaterial({ map: dielen, roughness: .62 }));
  const kachel = (f1, f2) => { const t = bild(256, 256, (c, b) => { for (let i = 0; i < 64; i++) { c.fillStyle = (i + (i >> 3)) % 2 ? f1 : f2; c.fillRect(i % 8 * 32, (i >> 3) * 32, 31, 31); } }).t; return new THREE.MeshStandardMaterial({ map: t, roughness: .35 }); };
  flaeche(-2.4, .6, -5.4, 0, kachel('#8d9aa0', '#7b888f'), .016); flaeche(4.05, 7.9, .1, 5.4, kachel('#b7a58e', '#a08d77'), .016);
  // Aussenwaende hinten und links hoch, innen niedrig, damit man hineinsieht
  const fensterwand = [[-7.9, -4.75], [-2.45, 7.9]]; fensterwand.forEach(([a, b]) => kiste(g, b - a, H, .2, (a + b) / 2, 0, -5.45, wand, .03));
  kiste(g, 2.3, .8, .2, -3.6, 0, -5.45, wand, .03); kiste(g, 2.3, .5, .2, -3.6, H - .5, -5.45, wand, .03);
  kiste(g, .2, H, 11.1, -7.95, 0, 0, wand, .03);
  const niedrig = (x1, z1, x2, z2) => kiste(g, Math.abs(x2 - x1) || .14, N, Math.abs(z2 - z1) || .14, (x1 + x2) / 2, 0, (z1 + z2) / 2, kern, .03);
  niedrig(-7.85, 0, -4.4, 0); niedrig(-2.8, 0, -1.6, 0); niedrig(-.2, 0, 1.4, 0); niedrig(3, 0, 7.9, 0); niedrig(-2.45, -5.35, -2.45, 0); niedrig(.65, -5.35, .65, 0);
  niedrig(-5.4, .05, -5.4, 3.1); niedrig(-5.4, 4.7, -5.4, 5.4); niedrig(4, .05, 4, 1.4);
  // Fenster mit Himmel
  licht.himmel = new THREE.MeshBasicMaterial({ color: '#223' }); const sch = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.8), licht.himmel); sch.position.set(-3.6, 1.7, -5.5); g.add(sch);
  const sternenfeld = new THREE.BufferGeometry(), sp = []; for (let i = 0; i < 34; i++) sp.push(-4.7 + (i * .619 % 1) * 2.2, .95 + (i * .371 % 1) * 1.5, -5.48); sternenfeld.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  licht.sterne = new THREE.PointsMaterial({ color: '#fff4dc', size: .035, transparent: true }); g.add(new THREE.Points(sternenfeld, licht.sterne));
  kiste(g, .06, 1.8, .08, -3.6, .8, -5.42, '#d8cbb8', .01); kiste(g, 2.4, .06, .3, -3.6, .78, -5.36, '#d8cbb8', .01);

  // Schlafzimmer
  kiste(g, 3.2, .42, 3.7, -6.1, 0, -3.45, '#4a3428', .06); kiste(g, 3.3, 1.5, .18, -6.1, 0, -5.24, '#5d4131', .06); kiste(g, 3, .3, 3.5, -6.1, .42, -3.42, '#d9d0c2', .13);
  kiste(g, 1.2, .24, .7, -6.85, .7, -4.75, '#efe7da', .12); kiste(g, 1.2, .24, .7, -5.4, .7, -4.75, '#efe7da', .12);
  licht.decke = kiste(g, 3.12, .2, 2.3, -6.1, .68, -2.72, '#37506b', .1);
  const tp = new THREE.Mesh(new THREE.CircleGeometry(1, 40), mat('#6b3b34', { roughness: 1 })); tp.rotation.x = -Math.PI / 2; tp.scale.set(1.1, .75, 1); tp.position.set(-3.6, .014, -2.1); tp.receiveShadow = true; g.add(tp);
  kiste(g, .75, 2.5, 1.9, -7.45, 0, -.98, '#6a4a37', .04); kiste(g, .02, 2.3, .03, -7.06, .1, -.98, '#2d1f17', 0);
  licht.nacht = rohr(g, .16, .22, .3, -4.2, .62, -4.95, leucht('#ffb35c', .2)); kiste(g, .5, .6, .45, -4.2, 0, -4.95, '#5d4131');
  // Bad
  const glas = new THREE.MeshStandardMaterial({ color: '#bfe0ee', transparent: true, opacity: .16, roughness: .05 }); const kab = kiste(g, .04, 2.3, 1.5, -.95, 0, -4.6, glas, 0); kab.castShadow = false;
  kiste(g, 1.4, .08, 1.5, -1.68, 0, -4.6, '#d5dde0', .02); rohr(g, .03, .03, 2.7, -1.7, 0, -5.28, '#c8ced2'); rohr(g, .24, .24, .05, -1.7, 2.68, -5, '#c8ced2');
  kiste(g, .55, .5, .8, .2, 0, -4.7, '#e8ecec', .1); kiste(g, .5, .6, .2, .2, .4, -5.2, '#e8ecec', .05); kiste(g, .6, .9, .9, .28, 0, -2.6, '#7a5a46'); kiste(g, .62, .12, .95, .28, .9, -2.6, '#eef1f1', .05);
  // Setup: Tisch, drei Monitore, Rechner, Stuhl
  kiste(g, 3.9, .1, 1, 3.2, 1.02, -4.8, '#6d4a34', .03); [[1.4, -5.1], [5, -5.1], [1.4, -4.45], [5, -4.45]].forEach(([x, z]) => kiste(g, .1, 1.02, .1, x, 0, z, '#2a211f', .02));
  licht.schirm = bild(512, 288, () => { }); licht.monitor = new THREE.MeshBasicMaterial({ map: licht.schirm.t, toneMapped: false });
  [[1.95, .42], [3.2, 0], [4.45, -.42]].forEach(([x, r]) => { const m = new THREE.Group(); m.position.set(x, 1.12, -5); m.rotation.y = r; kiste(m, 1.16, .7, .06, 0, .2, 0, '#141216', .02); const s = new THREE.Mesh(new THREE.PlaneGeometry(1.08, .62), licht.monitor); s.position.set(0, .55, .034); m.add(s); kiste(m, .1, .22, .08, 0, 0, -.02, '#141216', .01); g.add(m); });
  kiste(g, .95, .05, .3, 3.2, 1.12, -4.52, '#1b181d', .02); licht.pc = kiste(g, .38, .85, .8, 5.55, 0, -4.85, '#17141a', .04); const ps = new THREE.Mesh(new THREE.PlaneGeometry(.26, .6), leucht('#ff8a3c', .8)); ps.position.set(5.55, .45, -4.44); g.add(ps);
  const stuhl = new THREE.Group(); stuhl.position.set(3.2, 0, -3.62); kiste(stuhl, .95, .14, .9, 0, .72, 0, '#2b2730', .07); kiste(stuhl, .9, 1.15, .14, 0, .9, .5, '#2b2730', .07); rohr(stuhl, .05, .05, .6, 0, .12, 0, '#111'); for (let i = 0; i < 5; i++) { const b = kiste(stuhl, .5, .05, .07, .2, .05, 0, '#111', .02); const p = new THREE.Group(); p.rotation.y = i * 1.2566; p.add(b); stuhl.add(p); } g.add(stuhl);
  // Werkbank
  kiste(g, .95, .12, 3, 7.35, 1.15, -2.5, '#8a6240', .02); kiste(g, .8, 1.15, .1, 7.38, 0, -3.9, '#3a2c26'); kiste(g, .8, 1.15, .1, 7.38, 0, -1.1, '#3a2c26');
  kiste(g, .8, .12, .4, 7.2, 1.27, -2.5, '#25303a', .02); for (let i = 0; i < 20; i++) kiste(g, .1, .05, .06, 6.96 + (i % 5) * .12, 1.39, -2.65 + (i / 5 | 0) * .1, i === 7 ? '#ffb35c' : '#cfc6b8', .015);
  rohr(g, .16, .2, .1, 7.45, 1.27, -3.4, '#444'); licht.loet = rohr(g, .015, .03, .4, 7.45, 1.36, -3.4, leucht('#ff7a2e', 1)); kiste(g, .3, .22, .4, 7.5, 1.27, -1.5, '#a8402f'); kiste(g, .3, .16, .3, 7.5, 1.49, -1.5, '#c9a24a');
  // Regal
  kiste(g, 1.5, 2.4, .1, 6.95, 0, -5.28, '#4a3428', .02); for (let e = 0; e < 5; e++) { kiste(g, 1.5, .06, .4, 6.95, .1 + e * .55, -5.12, '#5d4131', .01); if (e < 4) for (let i = 0; i < 9; i++) { const h = .26 + ((i * 7 + e * 5) % 5) * .04; if ((i + e) % 7 !== 6) kiste(g, .1, h, .26, 6.35 + i * .145, .16 + e * .55, -5.12, ['#a8402f', '#37506b', '#c9a24a', '#5c7a5e', '#d8cbb8', '#6b3b5a'][(i * 3 + e) % 6], .01); } }
  // Wohnzimmer
  const te = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 2.7), new THREE.MeshStandardMaterial({ roughness: 1, map: bild(256, 160, (c, b, h) => { c.fillStyle = '#7a3a30'; c.fillRect(0, 0, b, h); c.strokeStyle = '#d9a55f'; c.lineWidth = 5; c.strokeRect(10, 10, b - 20, h - 20); c.lineWidth = 2; c.strokeRect(20, 20, b - 40, h - 40); }).t })); te.rotation.x = -Math.PI / 2; te.position.set(-1.9, .014, 2.35); te.receiveShadow = true; g.add(te);
  const so = '#4f5d52'; kiste(g, 3.9, .5, 1.25, -2.6, .12, 4.25, so, .14); kiste(g, 3.9, 1, .4, -2.6, .3, 4.95, so, .16); kiste(g, .42, .75, 1.3, -4.6, .12, 4.3, so, .15); kiste(g, .42, .75, 1.3, -.6, .12, 4.3, so, .15); kiste(g, .75, .55, .25, -3.8, .62, 4.62, '#d9a55f', .1); kiste(g, .75, .55, .25, -1.4, .62, 4.62, '#a8402f', .1);
  kiste(g, 2.6, .45, .45, -2.4, 0, .38, '#4a3428'); licht.tvb = bild(256, 144, () => { }); licht.tv = new THREE.MeshBasicMaterial({ map: licht.tvb.t, toneMapped: false }); kiste(g, 2.1, 1.2, .08, -2.4, .55, .3, '#121014', .03); const fs = new THREE.Mesh(new THREE.PlaneGeometry(1.98, 1.08), licht.tv); fs.position.set(-2.4, 1.15, .346); g.add(fs);
  [-3.4, -3, -1.7].forEach((x, i) => kiste(g, .3, .1, .3, x, .45, .45, ['#d8d8dc', '#2b2730', '#37506b'][i], .02));
  // Aquarium
  kiste(g, .6, .95, 1.5, -5.02, 0, 1.75, '#5d4131'); const aq = kiste(g, .55, .75, 1.4, -5.02, .95, 1.75, new THREE.MeshStandardMaterial({ color: '#2f8fb0', emissive: '#1b6f95', emissiveIntensity: .7, transparent: true, opacity: .5, roughness: .08 }), .02); aq.castShadow = false; kiste(g, .58, .06, 1.44, -5.02, 1.7, 1.75, '#1b181d', .01); kiste(g, .5, .08, 1.3, -5.02, .96, 1.75, '#c9a878', .02);
  for (let i = 0; i < 5; i++) rohr(g, .012, .03, .25 + i % 3 * .1, -5.1, 1.02, 1.25 + i * .22, '#4f9a5a', 6);
  const fisch = new THREE.Group(); const fk = new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 12), leucht('#ff8a3c', .9)); fk.scale.set(.5, .8, 1.3); fisch.add(fk); const fl = new THREE.Mesh(new THREE.ConeGeometry(.08, .12, 4), leucht('#ff8a3c', .9)); fl.rotation.x = Math.PI / 2; fl.position.z = -.15; fl.scale.x = .3; fisch.add(fl); g.add(fisch); licht.fisch = fisch;
  // Spieltisch, Hocker, Staffelei
  rohr(g, .75, .75, .08, 1.65, .92, 3.05, '#8a6240', 40); rohr(g, .09, .3, .92, 1.65, 0, 3.05, '#3a2c26'); for (let i = 0; i < 64; i++) kiste(g, .1, .02, .1, 1.65 + (i % 8 - 3.5) * .1, 1, 3.05 + ((i >> 3) - 3.5) * .1, (i + (i >> 3)) % 2 ? '#d8cbb8' : '#4a3428', 0); [[0, 0], [3, 1], [5, 6], [2, 5], [6, 3], [1, 3], [4, 4]].forEach(([a, b], i) => rohr(g, .015, .04, .13, 1.65 + (a - 3.5) * .1, 1.02, 3.05 + (b - 3.5) * .1, i % 2 ? '#1b181d' : '#efe7da', 10)); rohr(g, .42, .36, .6, 1.65, 0, 4.2, '#6b3b34');
  const st = new THREE.Group(); st.position.set(1.9, 0, .75); st.rotation.y = -.44; kiste(st, .06, 1.9, .06, -.4, 0, 0, '#8a6240', .01); kiste(st, .06, 1.9, .06, .4, 0, 0, '#8a6240', .01); licht.kunst = bild(24, 18, (c, b, h) => { c.fillStyle = '#efe7da'; c.fillRect(0, 0, b, h); }); licht.kunst.t.magFilter = THREE.NearestFilter; const lw = kiste(st, 1.2, .9, .05, 0, 1, .06, '#d8cbb8', .01); const lb = new THREE.Mesh(new THREE.PlaneGeometry(1.12, .82), new THREE.MeshStandardMaterial({ map: licht.kunst.t, roughness: .9 })); lb.position.set(0, 1.45, .09); st.add(lb); g.add(st);
  // Kueche
  const kf = '#4d6258', ap = '#d8cbb8'; kiste(g, .9, 1.1, 4.4, 7.4, 0, 2.6, kf, .03); kiste(g, 1, .08, 4.5, 7.36, 1.1, 2.6, ap, .02); for (let i = 1; i < 6; i++) kiste(g, .02, .9, .015, 6.94, .1, .4 + i * .73, '#2f3d37', 0);
  kiste(g, .95, 2.5, .95, 7.4, 0, 5, '#c9cdd0', .06); kiste(g, .03, .9, .04, 6.9, 1.2, 4.68, '#777', .01); kiste(g, .4, .5, .42, 7.45, 1.18, 1.2, '#1b181d', .05); rohr(g, .07, .06, .13, 7.15, 1.18, 1.2, '#efe7da');
  kiste(g, .75, .03, 1, 7.35, 1.18, 3.3, '#17141a', .01); rohr(g, .24, .22, .2, 7.35, 1.21, 3.3, '#a8402f'); licht.dampf = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(60), 3)), new THREE.PointsMaterial({ color: '#fff', size: .16, transparent: true, opacity: .16, depthWrite: false })); g.add(licht.dampf);
  // Flur
  kiste(g, 1.5, 2.8, .1, -6.7, 0, 5.3, '#6a4a37', .02).visible = false; kiste(g, .1, .1, 2.2, -7.8, 1.9, 1.7, '#8a6240', .02); [['#37506b', .9], ['#a8402f', 1.5], ['#2b2730', 2.2]].forEach(([f, z]) => kiste(g, .22, 1.15, .5, -7.68, .75, z, f, .1)); kiste(g, 1.3, .02, .8, -6.7, 0, 4.7, '#3a4a3e', .01);
  // Pflanzen und Lampen
  [[-4.95, 4.95 - .1, .9], [3.55, .5, 1.1]].forEach(([x, z, h]) => { rohr(g, .22, .16, .4, x, 0, z, '#a8653f'); for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.17, 10, 8), mat('#4d7a52')); b.scale.set(.45, 1.8, .2); b.position.set(x + Math.cos(i * 2.4) * .16, .5 + h * .35 + (i % 3) * .14, z + Math.sin(i * 2.4) * .16); b.rotation.set(Math.sin(i * 2.4) * .6, i * 2.4, Math.cos(i * 2.4) * -.6); b.castShadow = true; g.add(b); } });
  g.userData.licht = licht; buendeln(g, new Set([licht.decke, licht.fisch])); return g;
}
// Alles, was sich nicht bewegt, je Material zu einem Teil zusammenfassen: aus Hunderten Zeichenaufrufen werden wenige
function buendeln(g, frei) {
  g.updateMatrixWorld(true); const topf = new Map(), weg = [];
  const lauf = o => { if (frei.has(o) || !o.visible) return; if (o.isMesh) { const k = o.material.uuid + o.castShadow + o.receiveShadow; if (!topf.has(k)) topf.set(k, []); topf.get(k).push(o); weg.push(o); } o.children.forEach(lauf); }; g.children.forEach(lauf);
  for (const liste of topf.values()) {
    const teile = liste.map(o => { const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); return q.applyMatrix4(o.matrixWorld); }), neu = new THREE.BufferGeometry();
    for (const [n, w] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(teile.reduce((x, q) => x + q.attributes.position.count, 0) * w); let i = 0; teile.forEach(q => { a.set(q.attributes[n].array, i); i += q.attributes[n].array.length; }); neu.setAttribute(n, new THREE.BufferAttribute(a, w)); }
    const m = new THREE.Mesh(neu, liste[0].material); m.castShadow = liste[0].castShadow; m.receiveShadow = liste[0].receiveShadow; g.add(m); teile.forEach(q => q.dispose());
  }
  weg.forEach(o => { o.removeFromParent(); o.geometry.dispose(); });
}

// ---------- Lou aus einfachen Formen, mit Gelenken
function lou() {
  const g = new THREE.Group(), fell = mat('#1d191c', { roughness: .55 }), rost = mat('#b9642b', { roughness: .6 }), hoodie = mat('#c4552f', { roughness: .95 }), hose = mat('#33475e', { roughness: .95 }), G = {};
  const kapsel = (p, r, l, m, y = -l / 2, sx = 1, sz = 1) => { const o = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 8, 18), m); o.position.y = y; o.scale.set(sx, 1, sz); o.castShadow = true; p.add(o); return o; };
  const kugel = (p, r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; p.add(o); return o; };
  const gel = (n, p, x, y, z) => { const o = new THREE.Group(); o.position.set(x, y, z); p.add(o); G[n] = o; return o; };
  const hu = gel('huefte', g, 0, 1.22, 0); kapsel(hu, .25, .12, hose, 0, 1.12, .9);
  const ru = gel('ruecken', hu, 0, .1, 0); kapsel(ru, .27, .28, hoodie, .28, 1.12, .84); kugel(ru, .33, hoodie, 0, .56, 0, 1.22, .78, .86); kugel(ru, .2, fell, 0, .5, .16, .9, 1.25, .75); kugel(ru, .1, rost, -.1, .55, .285, 1, .7, .45); kugel(ru, .1, rost, .1, .55, .285, 1, .7, .45); kugel(ru, .2, hoodie, 0, .74, -.17, 1.25, .8, .8);
  const ha = gel('hals', ru, 0, .74, .02); kapsel(ha, .12, .16, fell, .1); kugel(ha, .09, rost, 0, .1, .08, 1, 1.2, .6);
  const ko = gel('kopf', ha, 0, .3, .03); kugel(ko, .19, fell, 0, .04, 0, .9, .95, 1.05);
  const sn = new THREE.Mesh(new THREE.CylinderGeometry(.062, .115, .32, 18), fell); sn.rotation.x = Math.PI / 2; sn.position.set(0, -.015, .28); sn.scale.set(1, 1, .85); sn.castShadow = true; ko.add(sn); kugel(ko, .064, fell, 0, -.013, .44, 1, .85, .8); kugel(ko, .034, mat('#070607', { roughness: .25 }), 0, .015, .49, 1.15, .85, .8);
  kugel(ko, .08, rost, -.075, -.05, .25, .75, .7, 1.7); kugel(ko, .08, rost, .075, -.05, .25, .75, .7, 1.7);
  G.auge = []; [-1, 1].forEach(s => { kugel(ko, .026, rost, s * .072, .135, .16, 1, .8, .6); G.auge.push(kugel(ko, .027, new THREE.MeshStandardMaterial({ color: '#ffb52e', emissive: '#ffa51e', emissiveIntensity: .7, roughness: .2 }), s * .083, .073, .172, 1, 1, .7)); const o = new THREE.Mesh(new THREE.ConeGeometry(.066, .32, 4), fell); o.scale.z = .5; o.position.set(s * .105, .3, -.04); o.rotation.set(-.08, s * .25, -s * .13); o.castShadow = true; ko.add(o); const i = new THREE.Mesh(new THREE.ConeGeometry(.036, .22, 4), rost); i.scale.z = .3; i.position.set(s * .104, .27, -.012); i.rotation.copy(o.rotation); ko.add(i); });
  [-1, 1].forEach(s => { const k = s < 0 ? 'L' : 'R';
    const sc = gel('schulter' + k, ru, s * .37, .62, 0); kugel(sc, .135, hoodie, 0, 0, 0); kapsel(sc, .105, .3, hoodie, -.18); const el = gel('ellbogen' + k, sc, 0, -.4, 0); kapsel(el, .082, .24, hoodie, -.12); kapsel(el, .066, .12, rost, -.31); kugel(el, .088, rost, 0, -.44, .01, .9, 1.1, .75);
    const ob = gel('hueft' + k, hu, s * .165, -.05, 0); kapsel(ob, .152, .28, hose, -.17); const kn = gel('knie' + k, ob, 0, -.42, .02); kapsel(kn, .096, .28, fell, -.15); const fe = gel('ferse' + k, kn, 0, -.38, 0); kapsel(fe, .06, .22, rost, -.12); const pf = gel('pfote' + k, fe, 0, -.29, 0); kugel(pf, .13, rost, 0, -.005, .09, .95, .52, 1.35); [-1, 0, 1].forEach(z => kugel(pf, .042, rost, z * .068, -.02, .245, 1, .8, 1)); });
  const ra = gel('rute', hu, 0, .08, -.23); const rt = kapsel(ra, .035, .13, fell, .08); rt.rotation.x = -.5;
  g.userData.G = G; return g;
}
// Haltungen: Winkel je Gelenk [x, z]; h = Hoehe der Huefte, kipp = Neigung des ganzen Koerpers
const STAND = { hueft: [-.42, .05], knie: [.95, 0], ferse: [-.72, 0], pfote: [.19, 0], schulter: [.08, .16], ellbogen: [-.3, 0], ruecken: [.04, 0], hals: [.1, 0], kopf: [-.06, 0], h: 1.17, kipp: 0 };
const SITZ = { ...STAND, hueft: [-1.5, .16], knie: [1.55, 0], ferse: [-.55, 0], pfote: [.5, 0], h: 1.02 };
const POSE = {
  steht: STAND, liegt: { ...STAND, hueft: [-.1, .08], knie: [.25, 0], ferse: [-.1, 0], pfote: [.9, 0], schulter: [.1, .3], ellbogen: [-.5, 0], h: .92, kipp: -Math.PI / 2 },
  foehnt: { ...STAND, armR: [-2.1, .5], ellR: [-1.7, 0], hals: [.2, .12] }, trinkt: { ...STAND, armR: [-1.15, .1], ellR: [-1.55, 0] }, tippt: { ...SITZ, schulter: [-.62, .1], ellbogen: [-1.02, 0], ruecken: [.08, 0], kopf: [.02, 0] }, sitzt: { ...SITZ, h: .84, armR: [-.75, -.12], ellR: [-1.9, 0], schulter: [-.45, .15], ellbogen: [-.95, 0], ruecken: [.24, 0], kopf: [.2, 0] },
  zockt: { ...SITZ, h: .82, schulter: [-.55, -.02], ellbogen: [-1.2, 0], ruecken: [.2, 0], hals: [0, 0] }, werkelt: { ...STAND, schulter: [-.72, -.02], ellbogen: [-.95, 0], ruecken: [.26, 0], kopf: [.36, 0] },
  kocht: { ...STAND, armR: [-.85, .05], ellR: [-.85, 0], ruecken: [.12, 0], kopf: [.3, 0] }, malt: { ...STAND, armR: [-1.25, .05], ellR: [-.55, 0], ruecken: [.06, 0] }, tanzt: { ...STAND, armR: [-.5, 1.25], ellR: [-.35, 0], armL: [-1.25, .5], ellL: [-1.25, 0], ruecken: [-.06, 0], hals: [0, 0] }, schaut: { ...STAND, ruecken: [.34, 0], kopf: [.05, 0], hueft: [-.75, .05], knie: [1.35, 0], ferse: [-.8, 0], h: 1.06 },
};
const gelenk = (p, n, k) => n === 'schulter' ? p['arm' + k] || p.schulter : n === 'ellbogen' ? p['ell' + k] || p.ellbogen : p[n];

const HIMMEL = [[0, '#0b1024', 0, '#5f78b8', .1], [330, '#1a2140', .1, '#7484b8', .14], [390, '#d98a6a', 1.1, '#ffb27a', .4], [480, '#a8cbe6', 2.3, '#ffe2bd', .75], [780, '#bfe0f5', 2.7, '#fff1dc', .85], [1020, '#e8b27a', 2, '#ffc98a', .6], [1110, '#a8506a', .8, '#ff8f6a', .32], [1200, '#1d2348', .12, '#6f80c0', .15], [1440, '#0b1024', 0, '#5f78b8', .1]].map(([t, h, s, f, u]) => ({ t, h: new THREE.Color(h), s, f: new THREE.Color(f), u }));

export function starten(buehne, ui, still) {
  const klein = matchMedia('(max-width:820px)').matches, r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, klein ? 1.5 : 2)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; buehne.prepend(r.domElement);
  const s = new THREE.Scene(), k = new THREE.PerspectiveCamera(24, 1, 1, 90), h = haus(), L = h.userData.licht, wer = lou(), G = wer.userData.G; s.add(h, wer);
  const grund = new THREE.HemisphereLight('#c9d6ff', '#4a342a', .5), sonne = new THREE.DirectionalLight('#fff', 1); sonne.castShadow = true; sonne.shadow.mapSize.set(klein ? 1024 : 2048, klein ? 1024 : 2048); Object.assign(sonne.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 50 }); sonne.shadow.bias = -.0006; sonne.shadow.normalBias = .03; s.add(grund, sonne, sonne.target);
  const lampe = new THREE.PointLight('#ffb870', 0, 11, 1.6), flimmer = new THREE.PointLight('#7fb0ff', 0, 5, 1.8), aqua = new THREE.PointLight('#4fc3e8', 2, 3.6, 1.8); aqua.position.set(-4.5, 1.5, 1.75); s.add(lampe, flimmer, aqua);
  const mal = ['#c4552f', '#ffb35c', '#1d191c', '#4f8fe0', '#7a3a30', '#5c7a5e'];
  const st = { min: 480, laeuft: true, ziel: null, weg: [], pos: new THREE.Vector3(ORT.pc.x, 0, ORT.pc.z), dreh: ORT.pc.r, pose: null, nr: -1, raum: null, gew: 0, zieh: 0, neig: 0, kx: 0, kz: 0, kd: 0, text: 0 };
  const jetzt = {}; const flach = p => { const o = { h: p.h, kipp: p.kipp }; for (const n of ['ruecken', 'hals', 'kopf']) { o[n + 'x'] = p[n][0]; o[n + 'z'] = p[n][1]; } for (const q of 'LR') for (const n of ['hueft', 'knie', 'ferse', 'pfote', 'schulter', 'ellbogen']) { const w = gelenk(p, n, q); o[n + q + 'x'] = w[0]; o[n + q + 'z'] = w[1] * (q === 'L' ? -1 : 1); } return o; };
  Object.assign(jetzt, flach(POSE.tippt));
  const station = m => { let i = 0; TAG.forEach((x, j) => { if (m >= x.ab) i = j; }); return i; };
  const uhr = m => { m = Math.floor(m) % 1440; const a = Math.floor(m / 60), b = String(m % 60).padStart(2, '0'); return EN ? `${(a + 11) % 12 + 1}:${b} ${a < 12 ? 'am' : 'pm'}` : `${String(a).padStart(2, '0')}:${b}`; };

  function hin(nr, sofort) {
    const z = TAG[nr], o = ORT[z.ort], von = st.raum || o.raum; st.nr = nr; st.ziel = o; st.pose = z.pose;
    if (!st.raumtext) { ui.titel.textContent = z.wer; ui.text.textContent = z.text; }
    if (sofort) { st.pos.set(o.x, 0, o.z); st.dreh = o.r; st.weg = []; st.raum = o.raum; Object.assign(jetzt, flach(POSE[z.pose])); return; }
    const w = []; if (von !== o.raum) { const a = TUER[von], b = TUER[o.raum]; if (a) w.push([a[0], a[1] < 0 ? -.9 : a[1]], [a[0], a[1] < 0 ? .85 : a[1]]); if (b) w.push([b[0], b[1] < 0 ? .85 : b[1]], [b[0], b[1] < 0 ? -.9 : b[1]]); }
    if (Math.hypot(st.pos.x - o.x, st.pos.z - o.z) > .05) w.push([o.x, o.z]); st.weg = w; st.raum = o.raum;
  }
  function stelle(m, sofort) { st.min = m; const n = station(m); if (n !== st.nr) hin(n, sofort); ui.uhr.textContent = uhr(m); ui.regler.value = Math.round(m); ui.regler.setAttribute('aria-valuetext', uhr(m) + ', ' + TAG[n].wer); }

  function schirme(t) {
    const p = L.schirm.x, z = TAG[st.nr].ort; p.fillStyle = '#0d1420'; p.fillRect(0, 0, 512, 288); const da = z === 'pc' && !st.weg.length;
    for (let i = 0; i < 11; i++) { const j = i + Math.floor(t * (da ? 1.4 : 0)); p.fillStyle = j % 4 ? 'rgba(180,205,235,.55)' : '#ffb35c'; p.fillRect(24 + (j * 37 % 3) * 22, 20 + i * 24, 90 + (j * 71 % 260), 9); } if (!da) { p.fillStyle = 'rgba(8,8,12,.82)'; p.fillRect(0, 0, 512, 288); } L.schirm.t.needsUpdate = true;
    const q = L.tvb.x, an = z === 'sofa' && !st.weg.length; q.fillStyle = an ? '#1d3a5c' : '#0c0b0e'; q.fillRect(0, 0, 256, 144); if (an) { q.fillStyle = '#e08a3c'; q.beginPath(); q.arc(190, 40, 16, 0, 7); q.fill(); for (let i = 0; i < 9; i++) { const x = (i * 42 - t * 60) % 378, y = 104 + i % 3 * 8; q.fillStyle = '#23543f'; q.fillRect((x + 378) % 378 - 60, y, 40, 40); } q.fillStyle = '#ffd9a0'; q.fillRect(56, 92 - Math.abs(Math.sin(t * 4)) * 26, 13, 16); } L.tvb.t.needsUpdate = true;
  }
  let gemalt = 0, gezeigt = -1;
  function tick(t, dt) {
    const m = st.min; let i = 0; while (i < HIMMEL.length - 2 && HIMMEL[i + 1].t <= m) i++; const a = HIMMEL[i], b = HIMMEL[i + 1], q = klemm((m - a.t) / (b.t - a.t), 0, 1), hell = a.s + (b.s - a.s) * q, um = a.u + (b.u - a.u) * q;
    L.himmel.color.copy(a.h).lerp(b.h, q); L.sterne.opacity = klemm(1 - hell * 1.6, 0, 1); sonne.color.copy(a.f).lerp(b.f, q); grund.color.copy(sonne.color).lerp(new THREE.Color('#aebfff'), .5); grund.intensity = .28 + um * 1.15; sonne.intensity = .35 + hell * 1.05;
    const w = (klemm(m, 360, 1140) - 360) / 780; sonne.position.set(-9 + w * 20, 13 + Math.sin(w * Math.PI) * 5, 8 + w * 3);
    const dunkel = klemm(1 - hell * .75, 0, 1), schlaeft = TAG[st.nr].ort === 'bett' && !st.weg.length, rz = RAUM[st.raum]; lampe.position.x += (rz.m[0] - lampe.position.x) * Math.min(1, dt * 4); lampe.position.z += (rz.m[1] - lampe.position.z) * Math.min(1, dt * 4); lampe.position.y = 2.9;
    lampe.intensity += ((schlaeft ? 7 : 26) * dunkel - lampe.intensity) * Math.min(1, dt * 3); L.nacht.material.emissiveIntensity = .15 + dunkel * (schlaeft ? .5 : 1);
    // gehen
    let geht = 0; if (st.weg.length) { const [x, z] = st.weg[0], dx = x - st.pos.x, dz = z - st.pos.z, d = Math.hypot(dx, dz), v = Math.min(d, dt * (st.eile ? 7 : 3)); if (d < .04) st.weg.shift(); else { st.pos.x += dx / d * v; st.pos.z += dz / d * v; let u = Math.atan2(dx, dz) - st.dreh; u = Math.atan2(Math.sin(u), Math.cos(u)); st.dreh += u * Math.min(1, dt * 9); geht = 1; } }
    else { const zr = st.pose === 'tanzt' ? t * 1.15 : st.ziel.r; let u = zr - st.dreh; u = Math.atan2(Math.sin(u), Math.cos(u)); st.dreh += u * Math.min(1, dt * 6); }
    st.gew += (geht - st.gew) * Math.min(1, dt * 8); const P = flach(geht ? STAND : POSE[st.pose]), e = Math.min(1, dt * (geht ? 9 : 5)); for (const n in P) jetzt[n] += (P[n] - jetzt[n]) * e;
    const p = t * (st.eile ? 13 : 8), sw = Math.sin(p) * .55 * st.gew, da = 1 - st.gew, atem = Math.sin(t * (schlaeft ? 1.1 : 1.7));
    for (const n of ['ruecken', 'hals', 'kopf']) G[n].rotation.set(jetzt[n + 'x'], 0, jetzt[n + 'z']);
    for (const c of 'LR') { const v = c === 'L' ? 1 : -1; for (const n of ['hueft', 'knie', 'ferse', 'pfote', 'schulter', 'ellbogen']) G[n + c].rotation.set(jetzt[n + c + 'x'], 0, jetzt[n + c + 'z']); G['hueft' + c].rotation.x += sw * v; G['knie' + c].rotation.x += Math.max(0, -Math.cos(p) * v) * .6 * st.gew; G['schulter' + c].rotation.x -= sw * v * .8; }
    if (da > .5 && !still()) { const z = st.pose; if (z === 'tippt') { G.ellbogenL.rotation.x += Math.sin(t * 13) * .05; G.ellbogenR.rotation.x += Math.sin(t * 11 + 1) * .05; } if (z === 'kocht') { G.schulterR.rotation.y = Math.sin(t * 3) * .25; G.ellbogenR.rotation.x += Math.cos(t * 3) * .12; } if (z === 'malt') { G.schulterR.rotation.x += Math.sin(t * 1.3) * .16; G.schulterR.rotation.y = Math.sin(t * .9) * .25; } if (z === 'zockt') G.ruecken.rotation.z += Math.sin(t * 2.1) * .06; if (z === 'foehnt') { G.schulterR.rotation.x += Math.sin(t * 2.2) * .2; G.kopf.rotation.z += Math.sin(t * 1.4) * .16; } if (z === 'trinkt') G.ellbogenR.rotation.x += Math.sin(t * .8) * .22; if (z === 'tanzt') { const y = Math.sin(t * 3.4); G.hueftL.rotation.x += y * .22; G.hueftR.rotation.x -= y * .22; } }
    if (st.pose !== 'kocht' && st.pose !== 'malt') G.schulterR.rotation.y = 0; G.ruecken.scale.setScalar(1 + atem * .008); G.rute.rotation.set(0, 0, Math.sin(t * 7) * (['tanzt', 'schaut', 'kocht', 'trinkt'].includes(st.pose) ? .5 : .12)); const lid = schlaeft ? .08 : Math.sin(t * .9) > .995 ? .1 : 1; G.auge.forEach(x => { x.scale.y += (lid - x.scale.y) * .4; });
    const liegt = klemm(-jetzt.kipp / (Math.PI / 2), 0, 1); wer.rotation.set(0, st.dreh, 0); G.huefte.position.set(0, jetzt.h + Math.abs(Math.sin(p)) * .05 * st.gew + (st.pose === 'tanzt' ? Math.sin(t * 3.4) * .035 * da : 0), liegt * .1); G.huefte.rotation.x = jetzt.kipp; wer.position.set(st.pos.x, 0, st.pos.z);
    L.decke.visible = true; L.decke.scale.y = 1 + liegt * (1.9 + atem * .1); L.decke.position.y = .78 + liegt * .1;
    // Kleinigkeiten
    const f = t * .6; L.fisch.position.set(-5.02 + Math.sin(f * 1.7) * .1, 1.35 + Math.sin(f * 1.3) * .16, 1.75 + Math.sin(f) * .5); L.fisch.rotation.y = Math.cos(f) > 0 ? 0 : Math.PI;
    L.dampf.visible = ['herd', 'kaffee'].includes(TAG[st.nr].ort); if (L.dampf.visible) { const hz = TAG[st.nr].ort === 'herd', x = L.dampf.geometry.attributes.position; for (let j = 0; j < 20; j++) { const u = (t * .35 + j / 20) % 1; x.setXYZ(j, (hz ? 7.35 : 7.15) + Math.sin(j * 3 + t) * .12 * u, (hz ? 1.45 : 1.35) + u * .9, (hz ? 3.3 : 1.2) + Math.cos(j * 5 + t) * .12 * u); } x.needsUpdate = true; }
    L.loet.material.emissiveIntensity = TAG[st.nr].ort === 'werkbank' ? 2 + Math.sin(t * 17) * .8 : .2;
    const tv = TAG[st.nr].ort === 'sofa' && !st.weg.length, mo = TAG[st.nr].ort === 'pc' && !st.weg.length, lo = TAG[st.nr].ort === 'werkbank' && !st.weg.length; flimmer.color.set(lo ? '#ff9a4a' : '#7fb0ff'); if (tv) flimmer.position.set(-2.4, 1.4, 1.2); if (mo) flimmer.position.set(3.2, 1.7, -4.3); if (lo) flimmer.position.set(6.9, 1.7, -2.6); flimmer.intensity = tv ? 5 + Math.sin(t * 9) * 1.5 : mo ? 4 : lo ? 2 + Math.sin(t * 19) : 0; aqua.intensity = 1.5 + dunkel * 3;
    if (TAG[st.nr].ort === 'staffelei' && !st.weg.length && t - gemalt > .35) { gemalt = t; const c = L.kunst.x; c.fillStyle = mal[Math.floor(Math.random() * mal.length)]; const X = Math.floor(Math.random() * 24), Y = Math.floor(Math.random() * 18), d = Math.hypot(X - 12, Y - 9); c.fillStyle = d < 5 ? (Math.random() < .5 ? '#1d191c' : '#c4552f') : Y > 12 ? '#5c7a5e' : '#ffb35c'; c.fillRect(X, Y, 1, 1); L.kunst.t.needsUpdate = true; }
    if (Math.abs(t - gezeigt) > .08) { gezeigt = t; schirme(t); }
    // Kamera: ganze Wohnung oder ein Raum; auf schmalen Schirmen bleibt sie naeher bei Lou
    const as = k.aspect, nah = st.fokus ? 1 : 0, zx = st.fokus ? RAUM[st.fokus].m[0] : as < 1 ? st.pos.x * .72 : st.pos.x * .1, zz = st.fokus ? RAUM[st.fokus].m[1] : as < 1 ? st.pos.z * .6 : .45, zd = nah ? (as < 1 ? 21 : 19) : as < 1 ? 31 : klemm(62 / as, 35.5, 50), ee = st.kd ? Math.min(1, dt * 2.6) : 1; st.kx += (zx - st.kx) * ee; st.kz += (zz - st.kz) * ee; st.kd += (zd - st.kd) * ee;
    const wi = .62 + st.zieh, hh = .66 + st.neig; k.position.set(st.kx + Math.sin(wi) * Math.cos(hh) * st.kd, .8 + Math.sin(hh) * st.kd, st.kz + Math.cos(wi) * Math.cos(hh) * st.kd); k.lookAt(st.kx, .8, st.kz); r.render(s, k);
  }
  const mass = () => { const b = buehne.clientWidth, c = buehne.clientHeight; r.setSize(b, c, false); k.aspect = b / c; k.updateProjectionMatrix(); st.kd = 0; if (still()) tick(performance.now() / 1000, .001); };
  // Bedienung
  const knopf = () => { ui.spiel.textContent = st.laeuft ? T('Anhalten', 'Pause') : T('Tag abspielen', 'Play the day'); ui.spiel.setAttribute('aria-pressed', st.laeuft); };
  ui.spiel.addEventListener('click', () => { if (still()) { st.laeuft = false; knopf(); stelle(TAG[(st.nr + 1) % TAG.length].ab, true); for (let i = 0; i < 40; i++) tick(i / 9, .1); return; } st.laeuft = !st.laeuft; knopf(); }); ui.regler.addEventListener('input', () => { st.laeuft = false; st.eile = true; knopf(); stelle(+ui.regler.value, still()); if (still()) for (let i = 0; i < 40; i++) tick(i / 9, .1); });
  const raeume = Object.entries(RAUM).map(([n, x]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = x.n; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => { const an = st.fokus !== n; st.fokus = an ? n : null; st.raumtext = an; raeume.forEach(c => c.setAttribute('aria-pressed', c === b && an)); const z = TAG[st.nr]; ui.titel.textContent = an ? x.n : z.wer; ui.text.textContent = an ? x.t : z.text; if (still()) for (let i = 0; i < 30; i++) tick(1, .1); }); ui.raeume.append(b); return b; });
  let zug = null; r.domElement.addEventListener('pointerdown', e => { zug = [e.clientX, e.clientY, st.zieh, st.neig, e.pointerType]; }); addEventListener('pointermove', e => { if (!zug) return; st.zieh = klemm(zug[2] - (e.clientX - zug[0]) * .005, -.62, .75); if (zug[4] === 'mouse') st.neig = klemm(zug[3] + (e.clientY - zug[1]) * .003, -.28, .4); if (still()) tick(performance.now() / 1000, .001); }); ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => { zug = null; }));
  new ResizeObserver(mass).observe(buehne); if (still()) st.laeuft = false; stelle(480, true); knopf(); mass();
  // Kommt das Geraet nicht nach, wird das Bild groeber statt ruckelig
  let zaehl = 0, summe = 0; const tempo = d => { zaehl++; summe += d; if (zaehl < 45) return; const m = summe / zaehl; zaehl = summe = 0; if (m > .028 && r.getPixelRatio() > .75) { r.setPixelRatio(Math.max(.75, r.getPixelRatio() * .8)); r.setSize(buehne.clientWidth, buehne.clientHeight, false); } };
  let vor = 0, da = false, lauf = 0; const bild_ = z => { if (vor && z - vor < 250) tempo((z - vor) / 1000); lauf = da ? requestAnimationFrame(bild_) : 0; const dt = Math.min(.05, (z - vor) / 1000 || .016); vor = z; if (still()) return; if (st.laeuft) { st.eile = false; stelle((st.min + dt * (st.weg.length ? 3 : 14)) % 1440); } tick(z / 1000, dt); };
  new IntersectionObserver(e => { da = e[0].isIntersecting; if (da && !lauf) lauf = requestAnimationFrame(bild_); }).observe(buehne);
  tick(1, .001); buehne.__wohnung = { stelle, tick, st, r };
}
