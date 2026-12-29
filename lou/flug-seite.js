/* Bedienung des Flugs: Start, Ton, Pause, Springen. Die Musik ist die Uhr. */
(() => {
const $ = i => document.getElementById(i), D = document.body.dataset, B = document.body, bild = $('bild'), start = $('start'), leiste = $('leiste'), pause = $('pause'), stelle = $('stelle'), ton = $('ton'), voll = $('voll'), worte = $('worte');
const F = window.LouFlug, tippen = matchMedia('(pointer:coarse)').matches, wenig = matchMedia('(prefers-reduced-motion:reduce)').matches;
const f = F && F.starte(bild, {guete: tippen ? .55 : .8});
if (!f) { worte.textContent = D.nix; start.remove(); $('warnung').remove(); return; }
const klang = new Audio(); klang.preload = 'auto'; klang.src = 'klang/bergkoenig.mp4';
let laeuft = false, uhr = 0, zuletzt = 0, schlaf = 0, mess = [], ruhe = 0, geladen = false, vorschau = 72;
/* Die Tonuhr springt in Stufen, das Bild soll gleiten: eigene Uhr, sanft nachgezogen */
function ticken(jetzt) {
  const d = Math.min(.1, (jetzt - zuletzt) / 1000); zuletzt = jetzt;
  if (!laeuft) return;
  if (!klang.paused && !klang.ended) { uhr += d; const ab = klang.currentTime - uhr; uhr += Math.abs(ab) > .25 ? ab : ab * .06; }
  else if (klang.ended) uhr += d;
}
/* Haelt das Bild fluessig: weniger Punkte, wenn die Karte nicht nachkommt */
function messen(ms) {
  if (ms > 250) return; mess.push(ms); if (mess.length < 24) return; const m = mess.sort((a, b) => a - b)[12]; mess = [];
  if (ruhe > 0) { ruhe--; return; }
  if (m > 24) { f.guete *= m > 40 ? .72 : .87; ruhe = 1; } else if (m < 17.6 && f.guete < (tippen ? .8 : 1.1)) { f.guete *= 1.06; ruhe = 5; }
}
let vor = 0;
function lauf(jetzt) {
  requestAnimationFrame(lauf); ticken(jetzt);
  if (!geladen) { const b = f.bereit(); if (b < 1) return; f.pruefe(); geladen = true; start.disabled = false; start.textContent = D.start; if (!wenig) start.focus({preventScroll: true}); f.bild(vorschau); }
  if (laeuft) {
    messen(jetzt - vor); vor = jetzt; f.bild(uhr); if (B.classList.contains('wach') && document.activeElement !== stelle) stelle.value = uhr;
    if (uhr >= F.DAUER) schluss();
  } else if (!B.classList.contains('fliegt') && !wenig && !document.hidden && jetzt - vor > 33) { vor = jetzt; vorschau += .010; if (vorschau > 79) vorschau = 72; f.bild(vorschau); }
}
function wach() { if (!B.classList.contains('fliegt')) return; B.classList.add('wach'); clearTimeout(schlaf); schlaf = setTimeout(() => laeuft && B.classList.remove('wach'), 2600); }
function knopf() { pause.textContent = laeuft ? D.pause : D.weiter; }
async function los() { try { await klang.play(); } catch (e) { return false; } laeuft = true; vor = performance.now(); mess = []; knopf(); wach(); return true; }
function halt() { klang.pause(); laeuft = false; knopf(); wach(); }
function schluss() { laeuft = false; klang.pause(); B.classList.remove('fliegt', 'wach'); leiste.hidden = true; worte.textContent = D.ende; start.textContent = D.noch; vorschau = 72; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); start.focus({preventScroll: true}); }
start.addEventListener('click', async () => { uhr = 0; klang.currentTime = 0; B.classList.add('fliegt'); leiste.hidden = false; if (!await los()) { B.classList.remove('fliegt'); leiste.hidden = true; } });
pause.addEventListener('click', () => laeuft ? halt() : los());
function spring(t) { uhr = Math.min(151, Math.max(0, t)); klang.currentTime = uhr; stelle.value = uhr; f.bild(uhr); wach(); }
stelle.addEventListener('input', () => spring(+stelle.value));
ton.addEventListener('click', () => { klang.muted = !klang.muted; ton.textContent = klang.muted ? D.tonan : D.ton; });
if (!document.documentElement.requestFullscreen) voll.remove(); else voll.addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}));
for (const e of ['pointermove', 'pointerdown', 'keydown']) addEventListener(e, wach, {passive: true});
bild.addEventListener('click', () => { if (!tippen && B.classList.contains('fliegt')) laeuft ? halt() : los(); });
addEventListener('keydown', e => { if (!B.classList.contains('fliegt')) return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); laeuft ? halt() : los(); } if (e.target !== stelle && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) spring(uhr + (e.key === 'ArrowRight' ? 5 : -5)); if (e.key.toLowerCase() === 'f' && voll.isConnected) voll.click(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && laeuft) halt(); });
addEventListener('resize', () => { if (geladen && !laeuft) f.bild(B.classList.contains('fliegt') ? uhr : vorschau); });
bild.addEventListener('webglcontextlost', e => { e.preventDefault(); halt(); location.reload(); });
window.LouFlugSeite = {f, get uhr() { return uhr; }, spring, klang};
requestAnimationFrame(t => { zuletzt = vor = t; lauf(t); });
})();
