// La entrada: taquilla, sello del idioma y rasgado del talón (afinado en sitio/pruebas/boleto).
import { sonido } from './sonido.js?v=23';
import { TEXTOS, ALBUM, hoy } from './datos.js?v=30';
import { svgReverso, iso } from './sellos.js?v=31';

const W = 300, H = 640, PY = 470;   // boleto vertical: el talón empieza en PY
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function svgBoleto(numero) {
  return `
<svg viewBox="-34 -34 368 714" role="img" aria-label="CINEMA">
  <defs>
    <filter id="fibra" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7" result="t"/>
      <feColorMatrix in="t" type="matrix" values="0 0 0 0 .16  0 0 0 0 .13  0 0 0 0 .1  0 0 0 .55 0"/>
      <feComposite in2="SourceGraphic" operator="in"/>
    </filter>
    <filter id="sombraT" x="-30%" y="-20%" width="160%" height="160%">
      <feDropShadow id="sombraF" dx="0" dy="2" stdDeviation="2" flood-color="#000" flood-opacity=".25"/>
    </filter>
    <mask id="mPapel" maskUnits="userSpaceOnUse" x="-10" y="-10" width="${W + 20}" height="${H + 20}">
      <rect x="-10" y="-10" width="${W + 20}" height="${H + 20}" fill="#fff"/>
      <circle cx="0" cy="${PY}" r="12" fill="#000"/><circle cx="${W}" cy="${PY}" r="12" fill="#000"/>
    </mask>
    <clipPath id="cCuerpo" clipPathUnits="userSpaceOnUse"><path id="cCuerpoP"/></clipPath>
    <clipPath id="cTalon" clipPathUnits="userSpaceOnUse"><path id="cTalonP"/></clipPath>
  </defs>
  <g id="cuerpo">
    <g mask="url(#mPapel)"><g clip-path="url(#cCuerpo)">
      <rect width="${W}" height="${PY}" fill="var(--papel)"/>
      <rect width="${W}" height="${PY}" filter="url(#fibra)" opacity=".5"/>
      <rect x="10" y="10" width="${W - 20}" height="${PY - 20}" fill="none" stroke="var(--tinta)" stroke-opacity=".55" stroke-width=".8"/>
      <rect x="15" y="15" width="${W - 30}" height="${PY - 30}" fill="none" stroke="var(--tinta)" stroke-opacity=".3" stroke-width=".8"/>
      <text x="${W / 2}" y="78" text-anchor="middle" font-family="Jost" font-weight="500" font-size="11" letter-spacing="1.8" dx="0.9" fill="var(--tinta)" id="tAdmision"></text>
      <text x="${W / 2}" y="170" text-anchor="middle" font-family="Jost" font-weight="500" font-size="44" letter-spacing="13" dx="6.5" fill="var(--tinta)">CINEMA</text>
      <text x="${W / 2}" y="208" text-anchor="middle" font-family="Spectral" font-weight="300" font-style="italic" font-size="15" fill="var(--tinta)" fill-opacity=".85" id="tLema"></text>
      <path d="M70 250 H140 M160 250 H230" stroke="var(--tinta)" stroke-opacity=".5"/>
      <path d="M150 244 L156 250 L150 256 L144 250 Z" fill="var(--tinta)" fill-opacity=".7"/>
      <text x="${W / 2}" y="314" text-anchor="middle" font-family="Jost" font-size="13" letter-spacing="1" fill="var(--tinta)" fill-opacity=".8">Nº ${numero}</text>
      <g id="sello" opacity="0" transform="translate(196 392) rotate(-14)">
        <circle r="54" fill="none" stroke="var(--sello)" stroke-opacity=".75" stroke-width="1.5"/>
        <circle r="47" fill="none" stroke="var(--sello)" stroke-opacity=".75" stroke-width=".8"/>
        <text y="2" text-anchor="middle" font-family="Jost" font-weight="500" font-size="13" letter-spacing="1.6" dx=".8" fill="var(--sello)" fill-opacity=".85" id="tIdioma"></text>
        <text y="20" text-anchor="middle" font-family="Jost" font-size="9" letter-spacing=".6" fill="var(--sello)" fill-opacity=".75" id="tFecha"></text>
      </g>
      <path id="fibraCuerpo" fill="none" stroke="#EFE6D3" stroke-width="2.6" stroke-linejoin="round" opacity=".9"/>
    </g></g>
    <path id="perfo" stroke="var(--tinta)" stroke-opacity=".45" stroke-width="1.2" stroke-dasharray="2 5" stroke-linecap="round"/>
  </g>
  <g id="talon"><g filter="url(#sombraT)">
    <g mask="url(#mPapel)"><g clip-path="url(#cTalon)">
      <rect y="${PY}" width="${W}" height="${H - PY}" fill="var(--papel)"/>
      <rect y="${PY}" width="${W}" height="${H - PY}" filter="url(#fibra)" opacity=".5"/>
      <rect x="10" y="${PY + 10}" width="${W - 20}" height="${H - PY - 20}" fill="none" stroke="var(--tinta)" stroke-opacity=".55" stroke-width=".8"/>
      <rect x="15" y="${PY + 15}" width="${W - 30}" height="${H - PY - 30}" fill="none" stroke="var(--tinta)" stroke-opacity=".3" stroke-width=".8"/>
      <text x="${W / 2}" y="${PY + 52}" text-anchor="middle" font-family="Spectral" font-weight="300" font-style="italic" font-size="14" fill="var(--tinta)" fill-opacity=".85" id="tEntrada"></text>
      <text x="${W / 2}" y="${PY + 96}" text-anchor="middle" font-family="Jost" font-weight="500" font-size="20" letter-spacing="6" dx="3" fill="var(--tinta)">CINEMA</text>
      <text x="${W / 2}" y="${PY + 134}" text-anchor="middle" font-family="Jost" font-size="12" letter-spacing="1" fill="var(--tinta)" fill-opacity=".8">Nº ${numero}</text>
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
      <div class="marquesina-e" aria-hidden="true">${[...'CINEMA'].map((c, i) => `<span style="--i:${i}">${c}</span>`).join('')}</div>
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
  const l0 = (navigator.language || 'es').startsWith('es') ? 'es' : 'en';
  $('.t1').textContent = TEXTOS[l0].puerta; $('.t2').textContent = TEXTOS[l0].puertaIdioma; ponerTextos('es');

  // Borde roto (horizontal, a lo ancho): ondulación suave, fibras y una mordida en cada agujero de la perforación.
  let borde = [];
  const f = [Math.random() * 6, Math.random() * 6, Math.random() * 6];
  for (let x = 0; x <= W; x += 2.5) {
    let y = PY + Math.sin(x * 0.045 + f[0]) * 1.2 + Math.sin(x * 0.13 + f[1]) * 0.7 + Math.sin(x * 0.37 + f[2]) * 0.4;
    y += (Math.random() - 0.5) * 1.6;
    if (x % 7.5 < 2.5) y += (Math.random() < 0.5 ? -1 : 1) * 1.2;
    if (Math.random() < 0.05) y += (Math.random() - 0.5) * 4;
    borde.push([x, y]);
  }
  const ruta = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join(' ');

  let p = 0, listo = false, terminado = false, lang = 'es', tactil = false, anim = 0;
  // El rasgado avanza de izquierda a derecha por la perforación; el talón se inclina desde su esquina derecha.
  const dibujar = () => {
    const frente = p * W, roto = borde.filter(q => q[0] <= frente);
    if (roto.length && roto[roto.length - 1][0] < frente) roto.push([frente, PY]);
    const tramo = roto.length ? ruta(roto).replace(/^M/, 'L') : '';
    const vuelta = roto.length ? ruta([...roto].reverse()).replace(/^M/, 'L') : '';
    $('#cCuerpoP').setAttribute('d', `M0 0 L${W} 0 L${W} ${PY} L${frente} ${PY} ${vuelta} L0 ${PY} Z`);
    $('#cTalonP').setAttribute('d', `M0 ${H} L0 ${PY} ${tramo} L${frente} ${PY} L${W} ${PY} L${W} ${H} Z`);
    const fibra = roto.length > 1 ? ruta(roto) : '';
    $('#fibraCuerpo').setAttribute('d', fibra); $('#fibraTalon').setAttribute('d', fibra);
    $('#perfo').setAttribute('d', frente < W ? `M${Math.max(frente, 4)} ${PY} H${W - 4}` : '');
    $('#talon').setAttribute('transform', `translate(0 ${p * 5}) rotate(${-p * 9} ${W} ${PY})`);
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
    let n = pIni + Math.max(0, dy * 0.9 + dx * 0.45) / 200;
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
      let x = 0, y = 5, a = -9, vx = -0.4 - Math.random() * 0.8, vy = 0.4, va = -1.2 - Math.random() * 1.2, op = 1;
      const caer = () => { vy += 0.55; x += vx; y += vy; a += va; op -= 0.022;
        talon.setAttribute('transform', `translate(${x} ${y}) rotate(${a} ${W} ${PY})`); talon.style.opacity = Math.max(0, op);
        if (op > 0) requestAnimationFrame(caer); };
      requestAnimationFrame(caer);
    }
    setTimeout(voltear, 450);
  }
  // Después de rasgar, el cuerpo se voltea: los 12 lugares vacíos de sellos, y luego se abre la sala.
  function voltear() {
    $('.pista-e').classList.add('esconder');
    if (quieto()) return abrirSala();
    const dorso = document.createElement('div'); dorso.className = 'dorso-e';
    dorso.innerHTML = svgReverso({ numero, fecha: iso(new Date()), sellos: {} }, lang, '-34 -34 368 714');
    svg.after(dorso); dorso.style.top = (svg.getBoundingClientRect().top - svg.parentElement.getBoundingClientRect().top) + 'px';
    svg.classList.add('girando');
    const T = TEXTOS[lang], t1 = $('.t1'), t2 = $('.t2');
    t1.textContent = T.dorsoTitulo; t2.textContent = iso(hoy()) >= ALBUM.fecha ? T.dorsoSubAlbum : T.dorsoSub;
    [t1, t2].forEach(x => { x.classList.remove('aparece'); void x.offsetWidth; x.classList.add('aparece'); });
    setTimeout(() => { svg.style.visibility = 'hidden'; dorso.classList.add('vista'); }, 320);
    setTimeout(abrirSala, 3200);
  }
  // Se enciende la marquesina; luego tu boleto vuela a su ícono en la barra y se abre la sala.
  function abrirSala() {
    const c = $('.dorso-e.vista') || svg;
    $('.haz-e').classList.add('encendido'); sonido.proyector(0.2, 2.5);
    $('.marquesina-e').classList.add('encendida');
    $('.pista-e').classList.add('esconder');
    const t1 = $('.t1'); t1.textContent = TEXTOS[lang].empieza; t1.classList.remove('aparece'); void t1.offsetWidth; t1.classList.add('aparece');
    $('.t2').textContent = '';
    if (quieto()) { setTimeout(() => alEntrar(lang), 1900); return; }
    setTimeout(() => {
      const r = c.getBoundingClientRect(), ic = document.querySelector('.barra .mi-boleto');
      const d = ic ? ic.getBoundingClientRect() : { left: innerWidth - 90, top: 16, width: 24, height: 24 };
      const dx = d.left + d.width / 2 - (r.left + r.width / 2), dy = d.top + d.height / 2 - (r.top + r.height / 2), k = 26 / r.height;
      c.animate([{ transform: 'none', opacity: 1 },
        { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 50}px) scale(${(1 + k) / 2}) rotate(-6deg)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${dx}px, ${dy}px) scale(${k}) rotate(-12deg)`, opacity: 0.25 }],
        { duration: 1050, easing: 'cubic-bezier(.45, 0, .2, 1)', fill: 'forwards' }).onfinish = () => alEntrar(lang);
    }, 1500);
  }

  raiz.querySelectorAll('.botones button').forEach(btn => btn.addEventListener('click', () => {
    lang = btn.dataset.l; sonido.iniciar(); const T = TEXTOS[lang]; ponerTextos(lang);
    $('#tIdioma').textContent = T.idiomaSello;
    const d = new Date(); $('#tFecha').textContent = [d.getDate(), d.getMonth() + 1, d.getFullYear()].map(n => String(n).padStart(2, '0')).join(' · ');
    $('.botones').classList.add('esconder');
    sonido.tocarCuandoListo('sello', { gain: 0.9 });
    const s = $('#sello');
    animar(quieto() ? 1 : 220, t => { s.setAttribute('transform', `translate(196 392) rotate(-14) scale(${1 + (1 - t) * 0.6})`); s.setAttribute('opacity', t); }, () => {
      if (!quieto()) svg.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(2px)' }, { transform: 'translateY(0)' }], { duration: 160, easing: 'ease-out' });
      const t1 = $('.t1'); t1.textContent = T.tuBoleto; t1.classList.add('aparece'); $('.t2').textContent = T.boletoPara;
      const pista = $('.pista-e'); pista.textContent = T.rasga; const sp = document.createElement('span'); sp.textContent = T.toca; pista.append(sp);
      pista.classList.remove('esconder'); pista.classList.add('aparece');
      listo = true; svg.classList.add('listo');
    });
  }));
}
