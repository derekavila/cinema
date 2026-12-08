// La entrada: taquilla, sello del idioma y rasgado del talón (afinado en sitio/pruebas/boleto).
import { sonido } from './sonido.js?v=11';
import { TEXTOS } from './datos.js?v=11';

const W = 640, H = 260, PX = 468;
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function svgBoleto(numero) {
  return `
<svg viewBox="-40 -40 720 340" role="img" aria-label="CINEMA">
  <defs>
    <filter id="fibra" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7" result="t"/>
      <feColorMatrix in="t" type="matrix" values="0 0 0 0 .16  0 0 0 0 .13  0 0 0 0 .1  0 0 0 .55 0"/>
      <feComposite in2="SourceGraphic" operator="in"/>
    </filter>
    <filter id="sombraT" x="-20%" y="-20%" width="140%" height="160%">
      <feDropShadow id="sombraF" dx="0" dy="2" stdDeviation="2" flood-color="#000" flood-opacity=".25"/>
    </filter>
    <mask id="mPapel" maskUnits="userSpaceOnUse" x="-10" y="-10" width="700" height="290">
      <rect x="-10" y="-10" width="700" height="290" fill="#fff"/>
      <circle cx="${PX}" cy="0" r="12" fill="#000"/><circle cx="${PX}" cy="${H}" r="12" fill="#000"/>
    </mask>
    <clipPath id="cCuerpo" clipPathUnits="userSpaceOnUse"><path id="cCuerpoP"/></clipPath>
    <clipPath id="cTalon" clipPathUnits="userSpaceOnUse"><path id="cTalonP"/></clipPath>
  </defs>
  <g id="cuerpo">
    <g mask="url(#mPapel)"><g clip-path="url(#cCuerpo)">
      <rect width="${PX}" height="${H}" fill="var(--papel)"/>
      <rect width="${PX}" height="${H}" filter="url(#fibra)" opacity=".5"/>
      <rect x="10" y="10" width="448" height="240" fill="none" stroke="var(--tinta)" stroke-opacity=".55" stroke-width=".8"/>
      <rect x="15" y="15" width="438" height="230" fill="none" stroke="var(--tinta)" stroke-opacity=".3" stroke-width=".8"/>
      <text x="234" y="52" text-anchor="middle" font-family="Jost" font-weight="500" font-size="11" letter-spacing="1.8" dx="0.9" fill="var(--tinta)" id="tAdmision"></text>
      <text x="234" y="118" text-anchor="middle" font-family="Jost" font-weight="500" font-size="52" letter-spacing="15.6" dx="7.8" fill="var(--tinta)">CINEMA</text>
      <text x="234" y="158" text-anchor="middle" font-family="Spectral" font-weight="300" font-style="italic" font-size="16" fill="var(--tinta)" fill-opacity=".85" id="tLema"></text>
      <path d="M144 184 H224 M244 184 H324" stroke="var(--tinta)" stroke-opacity=".5"/>
      <path d="M234 178 L240 184 L234 190 L228 184 Z" fill="var(--tinta)" fill-opacity=".7"/>
      <text x="234" y="218" text-anchor="middle" font-family="Jost" font-size="13" letter-spacing="1" fill="var(--tinta)" fill-opacity=".8">Nº ${numero}</text>
      <g id="sello" opacity="0" transform="translate(372 196) rotate(-14)">
        <circle r="58" fill="none" stroke="var(--sello)" stroke-opacity=".75" stroke-width="1.5"/>
        <circle r="51" fill="none" stroke="var(--sello)" stroke-opacity=".75" stroke-width=".8"/>
        <text y="2" text-anchor="middle" font-family="Jost" font-weight="500" font-size="13" letter-spacing="1.6" dx=".8" fill="var(--sello)" fill-opacity=".85" id="tIdioma"></text>
        <text y="20" text-anchor="middle" font-family="Jost" font-size="9" letter-spacing=".6" fill="var(--sello)" fill-opacity=".75" id="tFecha"></text>
      </g>
      <path id="fibraCuerpo" fill="none" stroke="#EFE6D3" stroke-width="2.6" stroke-linejoin="round" opacity=".9"/>
    </g></g>
    <path id="perfo" stroke="var(--tinta)" stroke-opacity=".45" stroke-width="1.2" stroke-dasharray="2 5" stroke-linecap="round"/>
  </g>
  <g id="talon"><g filter="url(#sombraT)">
    <g mask="url(#mPapel)"><g clip-path="url(#cTalon)">
      <rect x="${PX}" width="${W - PX}" height="${H}" fill="var(--papel)"/>
      <rect x="${PX}" width="${W - PX}" height="${H}" filter="url(#fibra)" opacity=".5"/>
      <rect x="478" y="10" width="152" height="240" fill="none" stroke="var(--tinta)" stroke-opacity=".55" stroke-width=".8"/>
      <rect x="483" y="15" width="142" height="230" fill="none" stroke="var(--tinta)" stroke-opacity=".3" stroke-width=".8"/>
      <text x="554" y="62" text-anchor="middle" font-family="Spectral" font-weight="300" font-style="italic" font-size="14" fill="var(--tinta)" fill-opacity=".85" id="tEntrada"></text>
      <text x="554" y="118" text-anchor="middle" font-family="Jost" font-weight="500" font-size="18" letter-spacing="5.4" dx="2.7" fill="var(--tinta)">CINEMA</text>
      <text x="554" y="218" text-anchor="middle" font-family="Jost" font-size="12" letter-spacing="1" fill="var(--tinta)" fill-opacity=".8">Nº ${numero}</text>
      <path id="fibraTalon" fill="none" stroke="#EFE6D3" stroke-width="2.6" stroke-linejoin="round" opacity=".9"/>
    </g></g>
  </g></g>
</svg>`;
}

// Monta la entrada en `raiz`. Llama a `alEntrar(lang)` cuando el talón se rasgó y la sala se abre.
export function montarEntrada(raiz, { numero, alEntrar }) {
  raiz.innerHTML = `
    <div class="luz"></div><div class="haz-e"></div>
    <main>
      <p class="t1"></p><p class="t2"></p>
      ${svgBoleto(numero)}
      <div class="acciones">
        <div class="botones"><button type="button" data-l="es">Español</button><button type="button" data-l="en">English</button></div>
        <p class="pista-e esconder"></p>
      </div>
    </main>`;
  const $ = s => raiz.querySelector(s), svg = $('svg');
  const ponerTextos = l => {
    const T = TEXTOS[l];
    $('#tAdmision').textContent = T.admision; $('#tLema').textContent = T.lema; $('#tEntrada').textContent = T.entrada;
  };
  $('.t1').textContent = TEXTOS.es.eligeIdioma; $('.t2').textContent = TEXTOS.en.eligeIdioma; ponerTextos('es');

  // Borde roto: ondulación suave, fibras y una mordida en cada agujero de la perforación.
  let borde = [];
  const f = [Math.random() * 6, Math.random() * 6, Math.random() * 6];
  for (let y = 0; y <= H; y += 2.5) {
    let x = PX + Math.sin(y * 0.045 + f[0]) * 1.2 + Math.sin(y * 0.13 + f[1]) * 0.7 + Math.sin(y * 0.37 + f[2]) * 0.4;
    x += (Math.random() - 0.5) * 1.6;
    if (y % 7.5 < 2.5) x += (Math.random() < 0.5 ? -1 : 1) * 1.2;
    if (Math.random() < 0.05) x += (Math.random() - 0.5) * 4;
    borde.push([x, y]);
  }
  const ruta = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join(' ');

  let p = 0, listo = false, terminado = false, lang = 'es', tactil = false, anim = 0;
  const dibujar = () => {
    const frente = p * H, arriba = borde.filter(q => q[1] <= frente);
    if (arriba.length && arriba[arriba.length - 1][1] < frente) arriba.push([PX, frente]);
    const recto = frente > 0 ? arriba : [[PX, 0]], tramo = ruta(recto).replace(/^M/, 'L');
    $('#cCuerpoP').setAttribute('d', `M0 0 ${tramo} L${PX} ${frente} L${PX} ${H} L0 ${H} Z`);
    $('#cTalonP').setAttribute('d', `M${W} 0 ${tramo} L${PX} ${frente} L${PX} ${H} L${W} ${H} Z`);
    const fibra = arriba.length > 1 ? ruta(arriba) : '';
    $('#fibraCuerpo').setAttribute('d', fibra); $('#fibraTalon').setAttribute('d', fibra);
    $('#perfo').setAttribute('d', frente < H ? `M${PX} ${Math.max(frente, 4)} V${H - 4}` : '');
    $('#talon').setAttribute('transform', `translate(${p * 5} 0) rotate(${p * 9} ${PX} ${H})`);
    const s = $('#sombraF'); s.setAttribute('dy', (2 + p * 7).toFixed(1)); s.setAttribute('stdDeviation', (2 + p * 5).toFixed(1));
    s.setAttribute('flood-opacity', (0.22 + p * 0.25).toFixed(2));
  };
  dibujar();

  // Sonido del rasgado ligado al gesto.
  let ultimoGrano = 0;
  const grano = (p0, p1, vel) => {
    const b = sonido.buf.rasgado; if (!b) return;
    const ahora = performance.now(); if (ahora - ultimoGrano < 28) return; ultimoGrano = ahora;
    const D = b.duration * 0.9, dur = Math.min(0.14, Math.max(0.04, (p1 - p0) * D * 1.8));
    sonido.tocar('rasgado', { offset: p0 * D, dur, gain: Math.min(1, 0.28 + vel * 0.9) * 0.55 * (tactil ? 0.75 : 1), rate: 0.94 + Math.random() * 0.12 });
  };

  const animar = (dur, paso, fin) => {
    const t0 = performance.now();
    const fn = now => { const t = Math.min(1, (now - t0) / dur); paso(t); if (t < 1) anim = requestAnimationFrame(fn); else fin && fin(); };
    anim = requestAnimationFrame(fn);
  };
  const easeOutBack = t => 1 + 2.6 * Math.pow(t - 1, 3) + 1.6 * Math.pow(t - 1, 2);

  const aSVG = e => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); };
  let ini = null, pIni = 0, tPrev = 0, pPrev = 0, movido = false, tDown = 0;
  svg.addEventListener('pointerdown', e => {
    if (!listo || terminado) return;
    try { svg.setPointerCapture(e.pointerId); } catch (_) {}
    sonido.iniciar(); tactil = e.pointerType === 'touch'; svg.classList.add('arrastrando');
    ini = aSVG(e); pIni = p; movido = false; tDown = tPrev = performance.now(); pPrev = p; cancelAnimationFrame(anim);
  });
  svg.addEventListener('pointermove', e => {
    if (!ini || terminado) return;
    const q = aSVG(e), dx = q.x - ini.x, dy = q.y - ini.y;
    if (Math.hypot(dx, dy) > 6) movido = true;
    let n = pIni + Math.max(0, dx * 0.9 + dy * 0.45) / 230;
    n = n < 0.3 ? n * 0.8 : 0.24 + (n - 0.3) * 1.15; n = Math.min(1, Math.max(0, n));
    const t = performance.now(), vel = Math.abs(n - pPrev) / Math.max(1, t - tPrev) * 16;
    if (n > p) grano(p, n, vel);
    p = n; tPrev = t; pPrev = n; dibujar();
    if (p >= 1) soltar();
  });
  const finGesto = () => {
    if (!ini) return; ini = null; svg.classList.remove('arrastrando'); if (terminado) return;
    if (!movido && performance.now() - tDown < 350) return rasgarSolo();
    if (p >= 0.42) completar(); else { const p0 = p; animar(420, t => { p = Math.max(0, p0 * (1 - easeOutBack(t))); dibujar(); }); }
  };
  svg.addEventListener('pointerup', finGesto); svg.addEventListener('pointercancel', finGesto);
  const completar = () => { const p0 = p; animar(160 + (1 - p0) * 220, t => { const n = p0 + (1 - p0) * t * t; grano(p, n, 0.6); p = n; dibujar(); }, soltar); };
  const rasgarSolo = () => animar(quieto() ? 1 : 750, t => { const n = t * t * (3 - 2 * t); grano(p, n, 0.5); p = n; dibujar(); }, soltar);

  function soltar() {
    if (terminado) return; terminado = true; listo = false; svg.classList.remove('listo'); p = 1; dibujar();
    const b = sonido.buf.rasgado;
    sonido.tocar('rasgado', { offset: b ? b.duration * 0.82 : 0, dur: 0.22, gain: 0.7 * (tactil ? 0.75 : 1) });
    if (navigator.vibrate) navigator.vibrate(14);
    const talon = $('#talon');
    if (quieto()) { talon.style.transition = 'opacity .5s'; talon.style.opacity = 0; }
    else {
      let x = 5, y = 0, a = 9, vx = 1.4 + Math.random() * 0.8, vy = -1.6, va = 1.6 + Math.random() * 1.2, op = 1;
      const caer = () => { vy += 0.55; x += vx; y += vy; a += va; op -= 0.022;
        talon.setAttribute('transform', `translate(${x} ${y}) rotate(${a} ${PX} ${H})`); talon.style.opacity = Math.max(0, op);
        if (op > 0) requestAnimationFrame(caer); };
      requestAnimationFrame(caer);
    }
    setTimeout(abrirSala, 450);
  }
  function abrirSala() {
    const c = $('#cuerpo');
    c.style.transition = quieto() ? 'opacity 1.2s ease' : 'opacity 1.2s ease, transform 1.1s cubic-bezier(.22, .61, .36, 1)';
    c.style.transform = 'translateX(86px)'; c.style.opacity = .55;
    $('.haz-e').classList.add('encendido'); sonido.proyector(0.2, 2.5);
    $('.pista-e').classList.add('esconder');
    const t1 = $('.t1'); t1.textContent = TEXTOS[lang].empieza; t1.classList.remove('aparece'); void t1.offsetWidth; t1.classList.add('aparece');
    $('.t2').textContent = '';
    setTimeout(() => alEntrar(lang), 1900);
  }

  raiz.querySelectorAll('.botones button').forEach(btn => btn.addEventListener('click', () => {
    lang = btn.dataset.l; sonido.iniciar(); const T = TEXTOS[lang]; ponerTextos(lang);
    $('#tIdioma').textContent = T.idiomaSello;
    const d = new Date(); $('#tFecha').textContent = [d.getDate(), d.getMonth() + 1, d.getFullYear()].map(n => String(n).padStart(2, '0')).join(' · ');
    $('.botones').classList.add('esconder');
    sonido.tocarCuandoListo('sello', { gain: 0.9 });
    const s = $('#sello');
    animar(quieto() ? 1 : 220, t => { s.setAttribute('transform', `translate(372 196) rotate(-14) scale(${1 + (1 - t) * 0.6})`); s.setAttribute('opacity', t); }, () => {
      if (!quieto()) svg.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(2px)' }, { transform: 'translateY(0)' }], { duration: 160, easing: 'ease-out' });
      const t1 = $('.t1'); t1.textContent = T.tuBoleto; t1.classList.add('aparece'); $('.t2').textContent = '';
      const pista = $('.pista-e'); pista.textContent = T.rasga; const sp = document.createElement('span'); sp.textContent = T.toca; pista.append(sp);
      pista.classList.remove('esconder'); pista.classList.add('aparece');
      listo = true; svg.classList.add('listo');
    });
  }));
}
