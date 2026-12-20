// Die Messung: jeder Punkt ist eine echte Frage aus dem Test. Vier Durchgaenge, dieselben 214 Fragen.
import { FRAGEN, ARTEN as ARTEN_DE } from './messung-daten.js?v=1';
const EN = document.documentElement.lang === 'en', ARTEN = EN ? ['Who|said it?', 'What was|decided?', 'True for all|or just one?'] : ARTEN_DE;
const AN = [255, 179, 92], AUS = [74, 64, 55], TEXT = '#f3ece2', LEISE = '#b1a597';
const weich = t => t * t * (3 - 2 * t);
// Schritt -> welcher Durchgang leuchtet (Bit 0 ohne, 1 einfache Suche, 2 voller Suchweg) und welche Anordnung
const PLAN = [{ bit: -1, form: 'platte' }, { bit: 0, form: 'fuell', name: EN ? 'no memory' : 'ohne Gedächtnis' }, { bit: 1, form: 'fuell', name: EN ? 'simple search' : 'einfache Suche' }, { bit: 2, form: 'fuell', name: EN ? 'full search' : 'voller Suchweg' }, { bit: 2, form: 'arten' }, { bit: 2, form: 'platte' }];
const hat = (f, bit) => bit >= 0 && (f[1] >> bit & 1) === 1;
const prozent = (a, b) => EN ? (100 * a / b).toFixed(1) + '%' : (100 * a / b).toFixed(1).replace('.', ',') + ' %';

export function starten(kasten, schritte, still) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); kasten.append(c);
  const N = FRAGEN.length, summe = bit => FRAGEN.filter(f => hat(f, bit)).length;
  const P = FRAGEN.map((f, i) => ({ x: 0, y: 0, r: 1, an: 0, vx: 0, vy: 0, vr: 1, va: 0, zx: 0, zy: 0, zr: 1, za: 0, warte: (i * 37 % N) / N }));
  let b = 0, h = 0, jetzt = -1, start = 0, zahl = 0, vzahl = 0, erste = true, da = false, lauf = 0;

  function raster() {   // Platz fuer das Fuellbild: links die Punkte, rechts die Marken
    const schmal = b < 560, oben = schmal ? 84 : Math.max(190, h * .25), unten = schmal ? 22 : h * .09, links = schmal ? 22 : Math.max(48, b * .1), rechts = schmal ? 128 : 250;
    const bb = b - links - rechts, hh = h - oben - unten; let best = { z: 0 };
    for (let s = 8; s <= 30; s++) { const r = Math.ceil(N / s), z = Math.min(bb / s, hh / r); if (z > best.z) best = { z, s, r }; }
    return { ...best, links, unten: h - unten, schmal };
  }
  function ordne(plan) {
    const g = raster(), an = FRAGEN.map(f => hat(f, plan.bit));
    if (plan.form === 'fuell') {
      const reihe = [...P.keys()].sort((i, j) => an[j] - an[i] || i - j);
      reihe.forEach((i, n) => { P[i].zx = g.links + (n % g.s + .5) * g.z; P[i].zy = g.unten - (Math.floor(n / g.s) + .5) * g.z; P[i].zr = g.z * .36; });
    } else if (plan.form === 'arten') {
      const l = g.schmal ? 22 : g.links * .8, sp = (b - l - (g.schmal ? 22 : b * .1)) / 3, s = 6, rmax = Math.max(...ARTEN.map((_, a) => Math.ceil(FRAGEN.filter(f => f[0] === a).length / s)));
      const un = g.unten - (g.schmal ? 34 : 56), z = Math.min(sp * .82 / s, (un - (g.schmal ? 70 : Math.max(150, h * .22))) / rmax);
      ARTEN.forEach((_, a) => [...P.keys()].filter(i => FRAGEN[i][0] === a).sort((i, j) => an[j] - an[i] || i - j)
        .forEach((i, n) => { P[i].zx = l + a * sp + (n % s + .5) * z; P[i].zy = un - (Math.floor(n / s) + .5) * z; P[i].zr = z * .36; }));
      plan.ort = { l, sp, un, z, s };
    } else {   // die Platte liegt schraeg im Raum wie der Chip darueber
      const s = 15, m = Math.min(b, h * 1.1) * (g.schmal ? .039 : .038);
      P.forEach((p, i) => { const u = i % s - 7, v = Math.floor(i / s) - 7; p.zx = b * (g.schmal ? .5 : .47) + (u - v) * m * .78; p.zy = h * .53 + (u + v) * m * .46; p.zr = m * .3; });
    }
    P.forEach((p, i) => { p.za = an[i] ? 1 : 0; });
  }
  function wechsel(n, t) {
    jetzt = n; start = t; vzahl = zahl; P.forEach(p => { p.vx = p.x; p.vy = p.y; p.vr = p.r; p.va = p.an; });
    ordne(PLAN[n]); if (erste || still()) { P.forEach(p => { p.x = p.zx; p.y = p.zy; p.r = p.zr; p.an = p.za; }); start = -1e9; erste = false; }
  }
  const schrift = (gr, dick) => { x.font = (dick || 400) + ' ' + gr + 'px "Segoe UI Variable Display","Segoe UI",system-ui,sans-serif'; };

  function bild(t) {
    lauf = da ? requestAnimationFrame(bild) : 0;
    const n = Math.max(0, schritte.findIndex(l => l.classList.contains('da'))); if (n !== jetzt) wechsel(n, t);
    const plan = PLAN[n], g = raster(), alt = t - start, ganz = Math.min(1, alt / 1700);
    x.clearRect(0, 0, b, h);
    P.forEach((p, i) => {
      const k = weich(Math.max(0, Math.min(1, (alt - p.warte * 700) / 1000)));
      p.x = p.vx + (p.zx - p.vx) * k; p.y = p.vy + (p.zy - p.vy) * k - Math.sin(k * Math.PI) * 26 * (Math.abs(p.zx - p.vx) > 2 ? 1 : 0); p.r = p.vr + (p.zr - p.vr) * k; p.an = p.va + (p.za - p.va) * k;
      const puls = still() ? 1 : .9 + .1 * Math.sin(t / 900 + i), hub = plan.form === 'platte' && !still() ? Math.sin(t / 1300 + i % 15 * .45 + Math.floor(i / 15) * .3) * 5 * k : 0;
      if (p.an > .05) { x.globalAlpha = .11 * p.an * puls; x.fillStyle = 'rgb(255,179,92)'; x.beginPath(); x.arc(p.x, p.y + hub, p.r * 1.55, 0, 7); x.fill(); }
      x.globalAlpha = 1; x.fillStyle = 'rgb(' + AUS.map((v, j) => Math.round(v + (AN[j] - v) * p.an * puls)).join(',') + ')';
      x.beginPath(); x.arc(p.x, p.y + hub, p.r * (.78 + .22 * p.an), 0, 7); x.fill();
    });
    zahl = vzahl + ((plan.bit < 0 ? 0 : summe(plan.bit)) - vzahl) * weich(ganz);
    const l = g.schmal ? 22 : g.links; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    if (plan.form === 'fuell') {
      x.fillStyle = TEXT; schrift(g.schmal ? 40 : Math.min(84, b * .12), 700); const w = Math.round(zahl) + (EN ? ' correct' : ' richtig'), oy = g.schmal ? 58 : Math.max(158, h * .21); x.fillText(w, l, oy);
      let frei = 1e9; const luft = g.schmal ? 37 : 52;
      for (let j = 1; j <= n; j++) {   // Pegelmarken bleiben stehen, damit man die Durchgaenge vergleichen kann
        const s = summe(PLAN[j].bit), y = g.unten - s / g.s * g.z, r = g.links + g.s * g.z, ty = Math.min(y, frei - luft), sicht = j < n ? 1 : weich(Math.max(0, ganz * 2 - 1));
        x.globalAlpha = sicht; x.strokeStyle = j === n ? '#ffb35c' : '#8d8276'; x.lineWidth = 2; x.beginPath(); x.moveTo(r + 4, y); x.lineTo(r + 10, y); x.lineTo(r + 20, ty); x.stroke(); frei = ty;
        x.fillStyle = j === n ? TEXT : LEISE; schrift(g.schmal ? 17 : 22, 650); x.fillText(prozent(s, N), r + 27, ty + (g.schmal ? 2 : 3));
        schrift(g.schmal ? 12.5 : 15); x.fillStyle = LEISE; x.fillText(PLAN[j].name, r + 27, ty + (g.schmal ? 16 : 22)); x.globalAlpha = 1;
      }
    } else if (plan.form === 'arten') {
      const o = plan.ort; x.globalAlpha = weich(Math.max(0, ganz * 2 - 1));
      ARTEN.forEach((name, a) => {
        const f = FRAGEN.filter(q => q[0] === a), s = f.filter(q => hat(q, 2)).length, px = o.l + a * o.sp, hoch = Math.ceil(f.length / o.s) * o.z;
        x.fillStyle = TEXT; schrift(g.schmal ? 22 : 34, 700); x.fillText(Math.round(100 * s / f.length) + (EN ? '%' : ' %'), px, o.un - hoch - 14);
        x.fillStyle = LEISE; schrift(g.schmal ? 13 : 17); name.split('|').forEach((z, i) => x.fillText(z, px, o.un + (g.schmal ? 17 : 26) + i * (g.schmal ? 15 : 21)));
      }); x.globalAlpha = 1;
    }
  }
  function mass() { const d = Math.min(2, devicePixelRatio || 1); b = kasten.clientWidth; h = kasten.clientHeight; c.width = b * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); if (jetzt >= 0) { ordne(PLAN[jetzt]); P.forEach(p => { p.vx = p.zx; p.vy = p.zy; p.vr = p.zr; }); } }
  new ResizeObserver(mass).observe(kasten); mass();
  new IntersectionObserver(e => { da = e[0].isIntersecting; if (da && !lauf) lauf = requestAnimationFrame(bild); }).observe(kasten);
}
