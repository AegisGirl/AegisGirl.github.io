(() => {
  'use strict';
  const wenig = matchMedia('(prefers-reduced-motion: reduce)');
  const knopf = document.getElementById('ruhe');
  let still = wenig.matches;
  const sichtbar = new Set();

  // Filme laden erst, wenn sie gebraucht werden
  function laden(v) {
    if (v.dataset.geladen) return;
    v.dataset.geladen = '1';
    for (const [endung, art] of [['webm', 'video/webm'], ['mp4', 'video/mp4']]) {
      const s = document.createElement('source'); s.src = 'bilder/' + v.dataset.film + '.' + endung; s.type = art; v.append(s);
    }
    v.load();
  }
  function spielen(v) {
    const darf = !still && sichtbar.has(v) && (!v.parentElement.matches('#buehne,#gesicht') || v.classList.contains('da'));
    if (darf) { laden(v); v.play().catch(() => {}); } else v.pause();
  }
  const alle = () => document.querySelectorAll('video').forEach(spielen);
  const blick = new IntersectionObserver(e => { e.forEach(x => { x.isIntersecting ? sichtbar.add(x.target) : sichtbar.delete(x.target); spielen(x.target); }); }, { rootMargin: '10%' });

  function film(name) {
    const v = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.poster = 'bilder/' + name + '.jpg'; v.dataset.film = name;
    return v;
  }

  // Ein Tag: der Film wechselt mit dem Abschnitt
  const buehne = document.getElementById('buehne'), stunden = [...document.querySelectorAll('.tag .stunden li')];
  stunden.forEach((li, i) => { const v = film(li.dataset.zeigt); if (!i) { v.classList.add('da'); li.classList.add('da'); } buehne.append(v); });
  const uhr = new IntersectionObserver(e => e.forEach(x => {
    if (!x.isIntersecting) return;
    stunden.forEach((li, i) => { const an = li === x.target; li.classList.toggle('da', an); buehne.children[i].classList.toggle('da', an); });
    alle();
  }), { rootMargin: matchMedia('(max-width:820px)').matches ? '-66% 0px -33% 0px' : '-50% 0px -49% 0px' });
  stunden.forEach(li => uhr.observe(li));

  // Kopf, Chip und Koerper in 3D. Jedes Bild wird erst geladen, wenn man in die Naehe kommt; ohne 3D bleiben die Texte.
  const bauen = { kopf: () => import('./zerlegt.js?v=5').then(m => m.kopf), koerper: () => import('./zerlegt.js?v=5').then(m => m.koerper), flux: () => import('./zerlegt.js?v=5').then(m => m.flux), chip: () => import('./chip.js?v=4').then(m => m.starten), messung: () => import('./messung.js?v=1').then(m => m.starten) };
  document.querySelectorAll('[data-baut]').forEach(kasten => {
    const schritte = [...kasten.parentElement.querySelectorAll('.schichten li')];
    const lese = new IntersectionObserver(e => e.forEach(x => { if (x.isIntersecting) schritte.forEach(li => li.classList.toggle('da', li === x.target)); }),
      { rootMargin: matchMedia('(max-width:820px)').matches ? '-73% 0px -26% 0px' : '-50% 0px -49% 0px' });
    schritte.forEach(li => lese.observe(li)); schritte[0].classList.add('da');
    const naehe = new IntersectionObserver(e => {
      if (!e[0].isIntersecting) return; naehe.disconnect();
      bauen[kasten.dataset.baut]().then(los => los(kasten, schritte, () => still)).catch(() => kasten.classList.add('leer'));
    }, { rootMargin: '1200px' });
    naehe.observe(kasten);
  });

  // Gefuehle
  const gesicht = document.getElementById('gesicht'), launen = [...document.querySelectorAll('[data-laune]')];
  launen.forEach(b => b.addEventListener('click', () => {
    const name = 'gesicht-' + b.dataset.laune;
    launen.forEach(x => x.setAttribute('aria-pressed', x === b));
    let neu = gesicht.querySelector('[data-film="' + name + '"]');
    if (!neu) { neu = film(name); gesicht.append(neu); blick.observe(neu); neu.offsetWidth; }
    gesicht.querySelectorAll('video').forEach(v => { v.classList.toggle('da', v === neu); v.setAttribute('aria-hidden', v !== neu); });
    neu.setAttribute('aria-label', 'Lous Gesicht, ' + b.textContent);
    alle();
  }));

  // Kopfzeile bekommt einen Grund, sobald man unter Lous Bild ist
  const kopf = document.querySelector('header');
  new IntersectionObserver(e => kopf.classList.toggle('fest', !e[0].isIntersecting), { rootMargin: '-72px 0px 0px' }).observe(document.getElementById('oben'));

  function zeigen() { knopf.setAttribute('aria-pressed', still); knopf.textContent = still ? 'Bewegung starten' : 'Bewegung anhalten'; alle(); }
  knopf.addEventListener('click', () => { still = !still; zeigen(); });
  wenig.addEventListener('change', () => { still = wenig.matches; zeigen(); });
  document.querySelectorAll('video').forEach(v => blick.observe(v));
  zeigen();
})();
