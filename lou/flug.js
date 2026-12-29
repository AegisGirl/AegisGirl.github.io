/* Flug durch Lous Systeme: Regie. Taktuhr, Kamera, Uebergaenge, Leuchten. (c) 2026 Lars Oliver Benner
   Musik: Edvard Grieg, In der Halle des Bergkoenigs (Musopen, gemeinfrei). Die Schlaege sind aus der Aufnahme gemessen (Hundertstel, Abstaende). */
(() => {
const TAKT = [6,58,53,61,70,56,69,62,69,52,62,54,58,55,59,57,55,55,57,55,58,53,59,53,59,53,58,54,59,52,57,56,56,53,53,54,55,56,55,60,55,52,57,58,54,54,58,52,57,53,56,52,58,50,64,54,58,52,59,52,61,53,58,56,56,53,57,51,62,55,63,54,57,56,57,53,62,51,58,57,55,54,57,53,57,55,59,53,60,52,59,52,62,50,60,55,56,55,55,54,53,57,51,62,55,51,52,51,54,52,53,55,52,55,49,49,53,54,51,51,50,50,52,49,51,50,51,50,50,40,58,49,48,51,51,50,50,47,48,48,49,49,48,48,50,44,48,45,50,43,47,48,48,47,45,44,48,44,48,43,43,45,45,42,45,43,48,42,42,40,44,43,44,40,43,42,40,42,43,42,39,46,36,45,36,37,37,47,33,34,38,37,38,41,40,39,32,38,36,40,33,36,36,43,34,37,36,36,32,36,36,36,35,37,36,40,33,41,30,41,29,37,32,35,34,37,34,37,31,33,38,37,33,32,37,36,33,31,35,34,31,30,34,35,30,38,32,38,30,28,38,36,33,30,34,28,36,34,31,33,34,36,30,41,28,27,34,34,29,33,30,34,30,36,30,31,34,27,35,34,27,32,30,29,33,31,30,31,31,32,28,28,31,31,30,29,28,32,30].reduce((a, d) => (a.push((a.length ? a[a.length - 1] : 0) + d / 100), a), []);
const DAUER = 153.2, W = window.FLUG_WELTEN, SCHLAEGE = [135.1, 136.1, 139.1, 140.02, 143.02, 143.92, 144.82, 149.2, 149.85];
const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), weich = (a, b, x) => { x = klemm((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const misch = (a, b, x) => a + (b - a) * x;
/* Schlagzahl als stetige Uhr: laeuft mit dem Orchester schneller */
function schlag(t) {
  const n = TAKT.length - 1; if (t <= TAKT[0]) return (t - TAKT[0]) / .58; if (t >= TAKT[n]) return n + (t - TAKT[n]) * 3.3;
  let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; TAKT[m] <= t ? a = m : b = m; }
  return a + (t - TAKT[a]) / (TAKT[b] - TAKT[a]);
}
/* weiche Fassung fuer Kamerafahrten, sonst ruckelt jeder kleine Messfehler */
const fahrt = t => { let s = 0; for (let i = -4; i <= 4; i++) s += schlag(t + i * .28); return s / 9; };

/* Drehbuch: von, bis, Welt, Uebergang dahin (Dauer, Art 0 blenden, 1 hinein, 2 hinaus), Werte je Zeitpunkt */
const SZENEN = [
  {a: 0, w: 'PLATINE', x: (t, k) => [k * .42 + .4, 0, 0, 0]},
  {a: 30.0, u: 1.5, art: 1, w: 'KARTE', x: (t, k) => [k * .62 + Math.pow(Math.max(0, t - 40), 2) * .02, 0, 0, 0]},
  {a: 48.0, u: .9, art: 1, w: 'PROZESSOR', x: (t, k, s) => [s * 4.2 + s * s * .34, 0, 0, 0]},
  {a: 65.4, u: 1.4, art: 1, w: 'STROM', x: (t, k, s) => [s * 3.2 + s * s * .18, 0, 0, 0]},
  {a: 81.1, u: 2.2, art: 0, w: 'STERNE', x: (t, k, s) => { const z = weich(85.4, 88.3, t), n = weich(93.2, 95.1, t); return [Math.pow(z, 4) * (1 - n), weich(88.25, 88.6, t) * (1 - weich(93.6, 94.9, t)), s * .012 + Math.pow(z, 5) * 1.2 + Math.max(0, t - 88.3) * 1.5, weich(81.6, 84.5, t) * (1 - weich(94, 95.1, t))]; }},
  {a: 95.15, u: .5, art: 0, w: 'WELT', x: (t, k, s) => [t, 0, 0, 0]},
  {a: 111.4, u: 1.7, art: 2, w: 'SYNAPSE', x: (t, k, s) => [s * 2.3 + s * s * .16, weich(118.0, 123.0, t), 0, 0]},
  {a: 121.4, u: 1.7, art: 2, w: 'GALAXIE', x: (t, k, s) => [s, 0, 0, 0]},
  {a: 126.2, u: 1.2, art: 2, w: 'PLATINE', x: (t, k, s) => [s * .62 + .4, .55 + Math.pow(s, 2.1) * .42, 1.7 * weich(.9, 2.6, s) * (1 - weich(3, 4.8, s)), 1]},
  {a: 131.2, u: .8, art: 2, w: 'STERNE', x: (t, k, s) => { const z = weich(130.6, 132.2, t); return [Math.pow(z, 2), weich(131.6, 132.6, t), -s * 2.2, 1]; }},
  {a: 134.75, u: .5, art: 2, w: 'WURM', x: (t, k, s) => [-(s * 5 + s * s * .75) - SCHLAEGE.reduce((a, b) => a + 2.2 * (1 - Math.exp(-Math.max(0, t - b) * 3)), 0), weich(139.5, 142.8, t), 0, 0]},
  {a: 142.95, u: .16, art: 2, w: 'LOU', x: (t, k, s) => [t, 0, 0, 0]},
];
SZENEN.forEach((s, i) => s.b = i + 1 < SZENEN.length ? SZENEN[i + 1].a + SZENEN[i + 1].u : DAUER);

const NACH = `
uniform sampler2D uA,uC,uD;uniform vec4 uM,uN;`;
const MISCHER = NACH + `
vec3 hol(sampler2D s,vec2 v,float z){v=(v-.5)*z+.5;return texture(s,v).rgb;}
void main(){vec2 v=gl_FragCoord.xy/uR;vec3 c;float m=uM.x;
 // Fahrtwind: beim Lichtsprung ziehen die Bildraender mit
 float zug=uM.z;vec3 s=vec3(0);int n=zug>.002?7:1;float j=h21(gl_FragCoord.xy+fract(uT)*61.);
 for(int i=0;i<n;i++){float q=(float(i)+j)/float(n)*zug;vec2 w=(v-.5)*(1.-q)+.5;
  if(m<=0.)c=texture(uA,w).rgb;else{float e=m*m*(3.-2.*m);float za=1.,zb=1.;if(uM.y>.5&&uM.y<1.5){za=1.-.55*e*e;zb=1.+.9*(1.-e)*(1.-e)*.45;}else if(uM.y>1.5){za=1.+.0*e;zb=1.-.5*(1.-e)*(1.-e);}
   vec3 a=hol(uA,w,za),b=hol(uC,w,zb);if(uM.y>1.5){float r=length((w-.5)*vec2(uR.x/uR.y,1.))/(.02+1.35*(1.-e));float sc=max(1.-e*.94,.04);vec2 qa=(w-.5)/sc;float rr=length(qa);a=texture(uA,qa+.5).rgb;float kr=mix(1.,ss(.50,.24,rr),ss(0.,.18,m));c=mix(b,a+b*.25*m,kr*(1.-e*e*e));c+=vec3(.5,.75,1.2)*exp(-pow((rr-.40)*34.,2.))*.28*sin(m*PI)*(1.-m);}
   else c=mix(a,b,e)*(1.+.8*sin(e*PI)*step(.5,uM.y));}
  s+=c;}
 O=vec4(s/float(n),1.);}`;
/* Kanten glaetten: entlang der staerksten Kante mitteln (Verfahren FXAA, hier knapp gefasst) */
const GLATT = NACH + `
float hl(vec3 c){c=c/(1.+c);return dot(c,vec3(.3,.59,.11));}
void main(){vec2 v=gl_FragCoord.xy/uR,e=1./uR;vec3 m=texture(uA,v).rgb;float M=hl(m),a=hl(texture(uA,v+vec2(-1,-1)*e).rgb),b=hl(texture(uA,v+vec2(1,-1)*e).rgb),c=hl(texture(uA,v+vec2(-1,1)*e).rgb),d=hl(texture(uA,v+vec2(1,1)*e).rgb);
 float lo=min(M,min(min(a,b),min(c,d))),hi=max(M,max(max(a,b),max(c,d)));if(hi-lo<max(.02,hi*.07)){O=vec4(m,1.);return;}
 vec2 r=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float k=1./(min(abs(r.x),abs(r.y))+max((a+b+c+d)*.03,.004));r=clamp(r*k,-8.,8.)*e;
 vec3 p=.5*(texture(uA,v+r*(1./3.-.5)).rgb+texture(uA,v+r*(2./3.-.5)).rgb),q=p*.5+.25*(texture(uA,v-r*.5).rgb+texture(uA,v+r*.5).rgb);float s=hl(q);O=vec4(s<lo||s>hi?p:q,1.);}`;
const HELL = NACH + `
void main(){vec2 v=gl_FragCoord.xy/uR,e=uM.xy;vec3 c=vec3(0);for(int i=0;i<4;i++){vec2 o=vec2(i&1,i>>1)*2.-1.;c+=min(texture(uA,v+o*e).rgb,vec3(12.));}c*=.25;float l=max(c.r,max(c.g,c.b));O=vec4(c*(uM.z>.5?ss(.55,1.7,l):1.),1.);}`;
const WEICH = NACH + `
void main(){vec2 v=gl_FragCoord.xy/uR;vec3 c=texture(uA,v).rgb*.196;vec2 e=uM.xy;c+=(texture(uA,v+e*1.41).rgb+texture(uA,v-e*1.41).rgb)*.297;c+=(texture(uA,v+e*3.29).rgb+texture(uA,v-e*3.29).rgb)*.094;c+=(texture(uA,v+e*5.2).rgb+texture(uA,v-e*5.2).rgb)*.011;O=vec4(c,1.);}`;
const ENDE = NACH + `
vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 v=gl_FragCoord.xy/uR,d=v-.5;float r=dot(d,d);vec2 ca=d*(.0035*r*4.+uN.x*.012*r*4.);
 vec3 c=vec3(texture(uA,v+ca).r,texture(uA,v).g,texture(uA,v-ca).b);
 vec3 b=texture(uC,v).rgb*.55+texture(uD,v).rgb*.75;c+=b*(.42+uN.y*.5);
 // waagerechter Lichtstreif wie bei einer Filmlinse
 vec3 st=vec3(0);for(int i=-5;i<=5;i++)st+=texture(uD,v+vec2(float(i)*.035,0)).rgb*exp(-float(i*i)*.10);c+=st*vec3(.25,.5,1.)*.018;
 c=mix(c,vec3(2.6,2.9,3.4)*uN.z,clamp(uN.z,0.,1.)*.85);c*=1.-1.15*r;c=film(c*1.12);c=pow(c,vec3(.4545));c=mix(c,c*c*(3.-2.*c),.35);
 c*=uN.w;c+=(h21(gl_FragCoord.xy+fract(uT*7.)*99.)-.5)*.022;O=vec4(c,1.);}`;

/* Zeichenvorrat: Bits, Sedezimalzahlen und selbst gezeichnete Hieroglyphen */
function zeichen() {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), q = 128; g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = g.strokeStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineCap = g.lineJoin = 'round';
  const setz = (n, f) => { g.save(); g.translate(n % 8 * q, (n >> 3) * q); g.beginPath(); g.rect(0, 0, q, q); g.clip(); g.scale(q / 64, q / 64); g.lineWidth = 4; f(); g.restore(); };
  const text = (n, s, d = 46) => setz(n, () => { g.font = `600 ${d}px Consolas,Menlo,monospace`; g.fillText(s, 32, 34); });
  for (let i = 0; i < 8; i++) text(i, String(i & 1)); '0123456789ABCDEF'.split('').forEach((s, i) => text(8 + i, s));
  const p = d => { const w = new Path2D(d); g.stroke(w); }, v = d => g.fill(new Path2D(d));
  const kreis = (x, y, r, f) => { g.beginPath(); g.arc(x, y, r, 0, 7); f ? g.fill() : g.stroke(); };
  [() => { p('M32 30C16 22 20 6 32 6S48 22 32 30V58M16 32H48'); },                                                          // Anch
   () => { p('M6 30C16 16 42 14 56 26M8 32C20 44 40 44 52 30M30 40L28 56M40 38C44 52 58 52 56 44C54 40 48 44 51 47M8 20C22 8 44 8 58 16'); kreis(31, 29, 6.5, 1); }, // Auge
   () => { p('M32 60V10C22 14 20 30 24 44M32 10C42 6 46 16 42 24M32 22L42 24M32 30L41 32M32 38L38 40M24 22L32 28M23 32L32 36'); },   // Feder der Maat
   () => { kreis(32, 32, 20); kreis(32, 32, 5, 1); },                                                                         // Sonne
   () => { for (const y of [18, 32, 46]) p(`M6 ${y}L13 ${y - 7}L20 ${y}L27 ${y - 7}L34 ${y}L41 ${y - 7}L48 ${y}L57 ${y - 7}`); }, // Wasser
   () => { g.beginPath(); g.ellipse(32, 36, 13, 17, 0, 0, 7); g.stroke(); p('M32 20V53M20 28H44M19 34L8 26M19 42L8 50M45 34L56 26M45 42L56 50M24 21C20 10 26 6 30 8M40 21C44 10 38 6 34 8'); }, // Skarabaeus
   () => { p('M6 54L32 10L58 54ZM32 10L40 54M14 40H50M22 27H42'); },                                                          // Pyramide
   () => { p('M30 58V14M30 14L16 20M30 14L44 6L40 18M24 60L30 54L36 60'); },                                                   // Was-Zepter
   () => { p('M24 58H40M28 58V24M36 58V24M18 24H46M20 17H44M22 10H42M18 31H46'); },                                            // Djed
   () => { v('M20 28L16 4C24 8 28 14 29 20L36 20C36 13 40 7 47 3L45 26C49 30 52 34 60 40C62 43 60 47 55 47L44 46C40 47 39 50 40 60H18C16 48 16 38 20 28Z'); g.fillStyle = '#000'; v('M38 29L47 32L40 34Z'); g.fillStyle = '#fff'; }, // Anubis
   () => { p('M44 58V48M34 58V48M20 24C28 12 34 16 36 22C48 26 54 38 58 46C44 50 26 50 24 34C24 28 22 26 8 34'); kreis(27, 21, 2, 1); }, // Ibis
   () => { p('M26 60V20C26 6 46 6 46 18C46 26 38 26 38 20'); p('M20 34H32M20 44H32'); },                                         // Krummstab
   () => { p('M8 44C14 34 20 54 28 44S40 34 46 44S58 40 56 26C54 16 46 18 46 24'); kreis(49, 21, 2.5, 1); },                      // Schlange
   () => { kreis(32, 42, 12, 1); for (const [x, y] of [[13, 29], [25, 17], [39, 17], [51, 29]]) kreis(x, y, 6.2, 1); },          // Pfote
   () => { v('M32 4L38 26L60 26L42 38L49 60L32 46L15 60L22 38L4 26L26 26Z'); },                                                // Stern
   () => { p('M6 32H58M12 32C12 12 52 12 52 32M20 32V52M44 32V52M14 52H50'); kreis(32, 24, 3, 1); }                              // Barke
  ].forEach((f, i) => setz(32 + i, f));
  'LOU'.split('').forEach((s, i) => setz(56 + i, () => { g.font = '700 58px "Segoe UI",Arial,sans-serif'; g.fillText(s, 32, 35); }));
  return c;
}

const ECK = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}`;
const NAMEN = ['uR', 'uT', 'uS', 'uP', 'uB', 'uK', 'uQ', 'uX', 'uG', 'uA', 'uC', 'uD', 'uM', 'uN'];

function starte(flaeche, wahl = {}) {
  const gl = flaeche.getContext('webgl2', {antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!wahl.probe});
  if (!gl) return null;
  const hdr = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_float_linear');
  const parallel = gl.getExtension('KHR_parallel_shader_compile'), prog = {}, fehler = [];
  const teil = (art, q) => { const s = gl.createShader(art); gl.shaderSource(s, q); gl.compileShader(s); return s; };
  const ecke = teil(gl.VERTEX_SHADER, ECK); gl.bindVertexArray(gl.createVertexArray());
  function baue(n) {
    const q = {MISCHER, GLATT, HELL, WEICH, ENDE}[n], f = teil(gl.FRAGMENT_SHADER, q ? W.KOPF + q : W[n]), p = gl.createProgram(); gl.attachShader(p, ecke); gl.attachShader(p, f); gl.linkProgram(p); prog[n] = {p, f, u: null, n};
  }
  function fertig(o) {
    if (o.u) return true;
    if (!gl.getProgramParameter(o.p, gl.LINK_STATUS)) { if (!o.kaputt) { o.kaputt = true; fehler.push(o.n + ': ' + (gl.getShaderInfoLog(o.f) || gl.getProgramInfoLog(o.p))); console.error(fehler[fehler.length - 1]); } return false; }
    o.u = {}; NAMEN.forEach(k => o.u[k] = gl.getUniformLocation(o.p, k)); return true;
  }
  const alle = ['MISCHER', 'GLATT', 'HELL', 'WEICH', 'ENDE', ...new Set(SZENEN.map(s => s.w))];
  alle.forEach(baue);
  const bereit = () => alle.filter(n => prog[n].kaputt || prog[n].u || !parallel || gl.getProgramParameter(prog[n].p, parallel.COMPLETION_STATUS_KHR)).length / alle.length;
  const tz = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tz); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, zeichen()); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const F = {}; let guete = wahl.guete || .75, br = 0, ho = 0;
  function ziel(n, b, h) {
    b = Math.max(2, b | 0); h = Math.max(2, h | 0); let f = F[n]; if (f && f.b === b && f.h === h) return f;
    if (f) { gl.deleteTexture(f.t); gl.deleteFramebuffer(f.f); } f = F[n] = {t: gl.createTexture(), f: gl.createFramebuffer(), b, h};
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, f.t); hdr ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, b, h, 0, gl.RGBA, gl.HALF_FLOAT, null) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, b, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, f.t, 0); return f;
  }
  function mal(n, z, w) {
    const o = prog[n]; gl.bindFramebuffer(gl.FRAMEBUFFER, z ? z.f : null); gl.viewport(0, 0, z ? z.b : br, z ? z.h : ho);
    if (!o || !fertig(o)) { gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return; }
    gl.useProgram(o.p); const u = o.u; gl.uniform2f(u.uR, z ? z.b : br, z ? z.h : ho); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tz); gl.uniform1i(u.uG, 0);
    for (const k in w) { const v = w[k]; if (u[k] == null) continue; if (v && v.t) { const e = {uA: 1, uC: 2, uD: 3}[k]; gl.activeTexture(gl.TEXTURE0 + e); gl.bindTexture(gl.TEXTURE_2D, v.t); gl.uniform1i(u[k], e); } else Array.isArray(v) ? gl.uniform4fv(u[k], v) : gl.uniform1f(u[k], v); }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function bild(t) {
    const b0 = flaeche.clientWidth || innerWidth, h0 = flaeche.clientHeight || innerHeight, dpr = Math.min(devicePixelRatio || 1, 1.5);
    br = Math.min(1920, Math.round(b0 * dpr)); ho = Math.round(br * h0 / b0); if (flaeche.width !== br || flaeche.height !== ho) { flaeche.width = br; flaeche.height = ho; }
    const leicht = t > 111.2 && t < 123.2 ? .70 : t < 30 ? .92 : 1, b = br * guete * leicht, h = ho * guete * leicht, s = schlag(t), k = fahrt(t), ph = s - Math.floor(s), pf = Math.max(Math.exp(-ph * 4.2), weich(.78, 1, ph)) * weich(1, 4, t);
    let i = SZENEN.length - 1; while (i > 0 && SZENEN[i].a > t) i--;
    const gib = (j, n) => { const z = SZENEN[j], v = t - z.a; mal(z.w, ziel(n, b, h), {uT: t, uS: v, uP: klemm(v / (z.b - z.a)), uB: pf, uK: s, uQ: guete, uX: z.x(t, k, v)}); return F[n]; };
    const S = SZENEN[i], m = i && t < S.a + S.u ? Math.max(1e-4, (t - S.a) / S.u) : 0; let A, C;
    if (m > 0) { A = gib(i - 1, 'a'); C = gib(i, 'b'); } else A = C = gib(i, 'a');
    let blitz = 0, zug = 0, stoss = 0; for (const x of SCHLAEGE) { const d = t - x; if (d >= 0) stoss += Math.exp(-d * 5); }
    blitz += .9 * Math.exp(-Math.abs(t - 88.38) * (t < 88.38 ? 9 : 2.6)) + .75 * Math.exp(-Math.abs(t - 143.0) * (t < 143 ? 14 : 5)) + .22 * Math.exp(-Math.abs(t - 101.3) * 4) + .30 * Math.exp(-Math.abs(t - 135.1) * 6) + .4 * weich(131.9, 132.5, t) * (1 - weich(132.5, 133.6, t));
    zug = .05 * weich(56, 65, t) * (1 - weich(65, 67, t)) + .22 * weich(87.2, 88.3, t) * (1 - weich(88.4, 90, t)) + .10 * weich(103, 106, t) * (1 - weich(109, 111, t)) + .07 * weich(118, 121, t) * (1 - weich(122, 124, t)) + .16 * weich(129.5, 131.5, t) * (1 - weich(133.5, 135, t)) + .09 * stoss * (t < 149 ? 1 : 0);
    mal('MISCHER', ziel('m', b, h), {uA: A, uC: C, uM: [m, S.art || 0, zug, 0], uT: t});
    mal('GLATT', ziel('g', b, h), {uA: F.m});
    const v4 = ziel('h1', b / 4, h / 4), v4b = ziel('h2', b / 4, h / 4), v16 = ziel('w1', b / 16, h / 16), v16b = ziel('w2', b / 16, h / 16);
    mal('HELL', v4, {uA: F.m, uM: [1 / b, 1 / h, 1, 0]}); mal('WEICH', v4b, {uA: v4, uM: [1 / v4.b, 0, 0, 0]}); mal('WEICH', v4, {uA: v4b, uM: [0, 1 / v4.h, 0, 0]});
    mal('HELL', v16, {uA: v4, uM: [1 / v4.b, 1 / v4.h, 0, 0]}); for (let r = 0; r < 2; r++) { mal('WEICH', v16b, {uA: v16, uM: [1.3 / v16.b, 0, 0, 0]}); mal('WEICH', v16, {uA: v16b, uM: [0, 1.3 / v16.h, 0, 0]}); }
    mal('ENDE', null, {uA: F.g, uC: v4, uD: v16, uT: t, uN: [klemm(stoss + zug * 3, 0, 1.5), pf * .25 + stoss * .4, klemm(blitz), weich(.1, 3.2, t) * (1 - weich(152.0, 153.1, t))]});
  }
  return {gl, bild, bereit, fehler, prog, get guete() { return guete; }, set guete(x) { guete = klemm(x, .35, 1.3); }, pruefe() { alle.forEach(n => fertig(prog[n])); return fehler; },
    ende() { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }};
}
window.LouFlug = {starte, DAUER, SZENEN, schlag, fahrt};
})();
