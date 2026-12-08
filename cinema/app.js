// CINEMA — vistas (estrenos, cartelera completa, sala), entrada y efectos.
import { FUNCIONES, TEXTOS, ARTISTA, estado } from './datos.js?v=17';
import { sonido } from './sonido.js?v=17';
import { montarEntrada } from './boleto.js?v=17';

const $ = (s, r = document) => r.querySelector(s);
const vista = $('#vista'), pie = $('#pie'), barra = $('.barra');
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const conPuntero = matchMedia('(hover: hover) and (pointer: fine)').matches;

let boleto = null;
try { boleto = JSON.parse(localStorage.getItem('cinema.boleto')); } catch (_) {}
let lang = boleto?.lang || ((navigator.language || 'es').startsWith('es') ? 'es' : 'en');
const T = () => TEXTOS[lang];

// ---------- Utilidades ----------
// Versión de las imágenes de las funciones: subirla al cambiar una ilustración.
const VI = '?i=3';
const img = f => `img/ilustracion-${String(f.n).padStart(2, '0')}-${f.slug}.webp${VI}`;
const fechaCorta = iso => { const [a, m, d] = iso.split('-'); return `${d} · ${m} · ${a}`; };
const fechaLarga = iso => { const [a, m, d] = iso.split('-').map(Number); return T().fechaLarga(d, T().meses[m - 1], a); };
const minSeg = s => T().minSeg(Math.floor(s / 60), s % 60);
const reloj = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const visible = f => (f.avance ? 'estreno' : estado(f));   // la que tiene avance se muestra iluminada

// ---------- Cartel ----------
const MARCO = `<svg class="marco" viewBox="0 0 300 450" preserveAspectRatio="none" aria-hidden="true">
  <g fill="none" stroke="#B89A6A" vector-effect="non-scaling-stroke">
    <rect x="8" y="8" width="284" height="434" stroke-opacity=".75" vector-effect="non-scaling-stroke"/>
    <rect x="14" y="14" width="272" height="422" stroke-opacity=".35" stroke-width=".6" vector-effect="non-scaling-stroke"/>
    <path d="M20 34V20H34M24 28V24H28 M280 34V20H266M276 28V24H272 M20 416V430H34M24 422V426H28 M280 416V430H266M276 422V426H272" stroke-opacity=".7" vector-effect="non-scaling-stroke"/>
    <path d="M40 310H134M166 310H260" stroke-opacity=".7" vector-effect="non-scaling-stroke"/>
  </g>
  <path d="M150 303L157 310L150 317L143 310Z" fill="#B89A6A"/>
  <path d="M135 310L138 307L141 310L138 313Z M159 310L162 307L165 310L162 313Z" fill="#B89A6A" fill-opacity=".6"/>
</svg>`;

function cartel(f) {
  const v = visible(f), t = T();
  // Escalones de luz: lejana (rendija) → se asoma → próximamente (sin fecha) → con fecha → estrenada.
  const programada = v === 'proxima' && !!f.fecha, lejana = v === 'sombra' && !f.asoma;
  const clase = programada ? 'proxima programada' : v === 'proxima' ? 'proxima' : lejana ? 'en-sombra lejana' : v === 'sombra' ? 'en-sombra asoma' : '';
  let datos;
  if (v === 'estreno' && f.avance) {
    // Estrenada con sala: llamada a escuchar; antes de su fecha, al avance.
    datos = `<div class="llamada"><span><i aria-hidden="true"></i>${estado(f) === 'estreno' ? t.ctaEscuchala : t.ctaAvance}</span></div>`;
  } else if (v === 'estreno') {
    datos = `<div class="datos"><div><b>${t.funcion}</b><span>${f.fecha ? fechaCorta(f.fecha) : '—'}</span></div>
      <div><b>${t.duracion}</b><span>${f.duracion ? minSeg(f.duracion).toUpperCase() : '—'}</span></div></div>`;
  } else if (v === 'proxima') {
    datos = programada
      ? `<div class="datos una"><div><b>${t.estreno}</b><span class="fecha">${fechaCorta(f.fecha)}</span></div></div>`
      : `<div class="datos una"><div><span class="aviso">${t.proximamente.toUpperCase()}</span></div></div>`;
  } else if (lejana) datos = '<div class="rendija" aria-hidden="true"></div>';
  else datos = `<div class="datos una"><div><b>${t.porAnunciar}</b></div></div>`;
  const dentro = `<div class="arte"><img src="${img(f)}" alt="" loading="lazy" decoding="async"></div>
    ${v !== 'estreno' ? '<div class="sombra"></div>' : ''}${MARCO}
    <span class="sala">${f.sala}</span>
    ${v !== 'sombra' ? `<h3 class="titulo${f.titulo.length > 14 ? ' largo' : ''}">${esc(f.titulo)}</h3>` : ''}
    ${v === 'estreno' && f.tagline ? `<p class="tagline">${esc(f.tagline[lang])}</p>` : ''}${datos}`;
  const etiqueta = `${t.sala} ${f.sala}${v !== 'sombra' ? ' · ' + f.titulo : ''}`;
  return f.avance
    ? `<a class="cartel ${clase}" href="#/sala/${f.slug}" aria-label="${esc(etiqueta)}">${dentro}</a>`
    : `<div class="cartel ${clase}" role="img" aria-label="${esc(etiqueta)}">${dentro}</div>`;
}

// ---------- Marquesina ----------
function marquesina(encender) {
  return `<header class="marquesina${encender && !quieto() ? ' encender' : ''}">
    <div class="textura"></div><div class="sepia"></div>
    <div class="haz"><img src="img/haz.webp" alt="" decoding="async"></div>
    <canvas aria-hidden="true"></canvas><div class="vineta"></div><div class="fundido"></div>
    <h1 class="logo" data-aparece>CINEMA</h1>
    <p class="nombre" data-aparece style="--i:2"><span>DEREK AVILA PATTERSON</span></p>
    <p class="lema italica" data-aparece style="--i:3">${T().lema}</p>
  </header>`;
}

// Polvo dentro del haz: motas que suben despacio; se detiene fuera de la vista o con «reducir movimiento».
function polvo(canvas) {
  if (quieto()) return;
  const c = canvas.getContext('2d'); let w, h, motas = [], vivo = true, enVista = true;
  const medir = () => { const r = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    w = r.width; h = r.height; canvas.width = w * d; canvas.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); };
  medir(); addEventListener('resize', medir);
  const nueva = (y) => { const t = Math.random(); const yy = y ?? Math.random() * h; const ancho = 30 + yy * 0.45;
    return { x: w / 2 + (Math.random() - 0.5) * ancho * 2, y: yy, r: 0.6 + Math.random() * 1.6, a: 0.15 + Math.random() * 0.5,
      vx: (Math.random() - 0.5) * 0.12, vy: -(0.05 + Math.random() * 0.18), fase: t * 6 }; };
  for (let i = 0; i < 110; i++) motas.push(nueva());
  new IntersectionObserver(e => { enVista = e[0].isIntersecting; }).observe(canvas);
  const paso = now => {
    if (!canvas.isConnected) { vivo = false; return; }
    if (enVista && !document.hidden) {
      c.clearRect(0, 0, w, h);
      for (const m of motas) {
        m.x += m.vx + Math.sin(now / 2000 + m.fase) * 0.05; m.y += m.vy;
        if (m.y < -5) Object.assign(m, nueva(h * (0.4 + Math.random() * 0.5)));
        const brillo = m.a * (0.75 + 0.25 * Math.sin(now / 900 + m.fase));
        c.fillStyle = `rgba(253,239,226,${brillo.toFixed(3)})`; c.beginPath(); c.arc(m.x, m.y, m.r, 0, 6.283); c.fill();
      }
    }
    if (vivo) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}

// ---------- Vistas ----------
function vistaEstrenos(encender) {
  const t = T();
  const principales = FUNCIONES.filter(f => f.avance);
  const prox = FUNCIONES.filter(f => !f.avance && estado(f) === 'proxima');
  const fila = [prox[0] && { f: prox[0] }, ...principales.map(f => ({ f, principal: true })), prox[1] && { f: prox[1] }].filter(Boolean);
  barraPara({ volver: null, centro: '' });
  vista.innerHTML = marquesina(encender) + `
    <section class="estrenos">
      <span class="etiqueta" data-aparece>${t.estrenos}</span>
      <div class="fila">${fila.map((x, i) => x.principal
        ? `<div class="cartel-luz principal" data-aparece style="--i:${i + 1}">${cartel(x.f)}</div>`
        : `<div class="cartel-luz" data-aparece style="--i:${i + 1}">${cartel(x.f)}</div>`).join('')}</div>
      <a class="ver-mas" href="#/cartelera" data-aparece>${t.verCartelera}</a>
    </section>`;
  polvo($('.marquesina canvas'));
}

function vistaCartelera() {
  const t = T();
  barraPara({ volver: { href: '#/', texto: t.volverEstrenos }, centro: '' });
  vista.innerHTML = `<section class="cartelera">
    <h1 data-aparece>${t.cartelera}</h1><span class="etiqueta" data-aparece style="--i:1">${t.doceFunciones}</span>
    <div class="rejilla">${FUNCIONES.map((f, i) => `<div data-aparece style="--i:${2 + (i % 6)}">${cartel(f)}</div>`).join('')}</div>
    <div class="indicador">${FUNCIONES.map(() => '<i></i>').join('')}</div>
    <p class="desliza"><span></span><small>${t.desliza}</small></p>
  </section>`;
  // Carrusel del celular: el cartel del centro se enciende y el indicador lo sigue.
  const rej = $('.rejilla'), items = [...rej.children], marcas = [...document.querySelectorAll('.indicador i')], txt = $('.desliza span');
  const actualizar = () => {
    const c = rej.scrollLeft + rej.clientWidth / 2; let mejor = 0, d = Infinity;
    items.forEach((el, i) => { const m = el.offsetLeft + el.offsetWidth / 2; if (Math.abs(m - c) < d) { d = Math.abs(m - c); mejor = i; } });
    items.forEach((el, i) => el.classList.toggle('centrado', i === mejor));
    marcas.forEach((el, i) => el.classList.toggle('actual', i === mejor));
    txt.textContent = `${FUNCIONES[mejor].sala} ${t.de} XII`;
  };
  rej.addEventListener('scroll', () => requestAnimationFrame(actualizar), { passive: true });
  const ini = FUNCIONES.findIndex(f => f.avance);
  requestAnimationFrame(() => { if (getComputedStyle(rej).display === 'flex') { const el = items[ini]; rej.scrollLeft = el.offsetLeft - (rej.clientWidth - el.offsetWidth) / 2; } actualizar(); });
}

function vistaSala(slug) {
  const f = FUNCIONES.find(x => x.slug === slug && x.avance);
  if (!f) { location.hash = '#/cartelera'; return; }
  const t = T(), v = estado(f);
  barraPara({ volver: { href: '#/cartelera', texto: t.volverCartelera }, centro: `${t.sala} ${f.sala}` });
  const i = FUNCIONES.indexOf(f), ant = FUNCIONES[i - 1], sig = FUNCIONES[i + 1];
  const navTxt = x => (x.avance ? (visible(x) === 'estreno' ? x.titulo : t.proximamente) : estado(x) === 'proxima' ? t.proximaFuncion.toLowerCase() : t.proximamente);
  const navLado = (x, lado) => !x ? '<span></span>' : `<${x.avance ? `a href="#/sala/${x.slug}"` : 'span class="apagada"'} class="${lado}">${lado === 'izq' ? '← ' : ''}${t.sala.charAt(0) + t.sala.slice(1).toLowerCase()} ${x.sala}${lado === 'der' ? ' →' : ''}<small>${navTxt(x).charAt(0).toUpperCase() + navTxt(x).slice(1)}</small></${x.avance ? 'a' : 'span'}>`;
  const plataformas = Object.entries(f.enlaces || {});
  const escuchar = v === 'estreno' && plataformas.length
    ? `<p>${t.escuchala}</p><div class="plataformas">${plataformas.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</div>`
    : f.preguardado ? `<p>${t.preguardala}</p><a class="preguardar" href="${f.preguardado}" target="_blank" rel="noopener">${t.preguardar}</a>` : '';
  vista.innerHTML = `<section class="sala-v">
    <div class="sueno"><img src="${img(f)}" alt=""></div>
    <div class="escenario" data-aparece>
      <div class="pantalla"><img class="arte-p" src="img/sala-${String(f.n).padStart(2, '0')}-${f.slug}.jpg${VI}" alt="" onerror="this.onerror=null;this.src='${img(f)}';this.classList.add('completa')"><div class="vineta-p"></div>
        <h2 class="titulo-p">${esc(f.titulo)}</h2>${f.tagline ? `<p class="tagline-p">${esc(f.tagline[lang])}</p>` : ''}
        <canvas class="cola" aria-hidden="true"></canvas></div>
    </div>
    <div class="bajo-pantalla" data-aparece><h1>${esc(f.titulo)}</h1>${f.tagline ? `<p>${esc(f.tagline[lang])}</p>` : ''}</div>
    <div class="reproductor" data-aparece style="--i:1">
      <button class="boton" type="button" aria-label="${t.reproducir}"><svg viewBox="0 0 16 18"><path d="M1 1L15 9L1 17Z" fill="#F2EEE6"/></svg></button>
      <div class="pista" role="slider" aria-label="${t.avance}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0"><i></i></div>
      <div class="tiempos"><span>${t.avance}</span><span class="tiempo">0:00 / 0:45</span></div>
    </div>
    <div class="escuchar" data-aparece style="--i:2">${escuchar}</div>
    <svg class="divisor" viewBox="0 0 480 16" aria-hidden="true"><path d="M0 8H226M254 8H480" stroke="#B89A6A" stroke-opacity=".6"/><path d="M240 1L247 8L240 15L233 8Z" fill="#B89A6A"/></svg>
    <div class="ficha" data-aparece>
      <div><span class="etiqueta">${t.funcion}</span><p>${t.sala.charAt(0) + t.sala.slice(1).toLowerCase()} ${f.sala}<br>${fechaLarga(f.fecha)}<br>${minSeg(f.duracion)}</p></div>
      <div><span class="etiqueta">${t.creditos}</span><p>${t.creditosTxt.join('<br>')}</p></div>
    </div>
    <nav class="nav-salas">${navLado(ant, 'izq')}${navLado(sig, 'der')}</nav>
  </section>`;
  marcoSala(); reproductor(f);
}

// Marco de la pantalla: filete interior y marco exterior con un escalón al centro, a la medida de la pantalla.
function marcoSala() {
  const esc = $('.escenario'), pan = $('.pantalla'); if (!esc) return;
  const dibujar = () => {
    const w = pan.offsetWidth, h = pan.offsetHeight, chico = w < 500;
    const a = chico ? 8 : 12, o = chico ? 18 : 28, rise = chico ? 8 : 12, hw = w * (chico ? 0.226 : 0.162), m = 50;
    let s = esc.querySelector('svg.marco-sala');
    if (!s) { s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'marco-sala'); s.setAttribute('aria-hidden', 'true'); esc.prepend(s); }
    s.setAttribute('width', w + 2 * m); s.setAttribute('height', h + 2 * m); s.style.left = -m + 'px'; s.style.top = -m + 'px';
    s.setAttribute('viewBox', `0 0 ${w + 2 * m} ${h + 2 * m}`);
    const L = m - o, R = m + w + o, Tp = m - o, B = m + h + o, cx = m + w / 2;
    // Rombo sobre la línea de arriba: contorno que la interrumpe y una piedra al centro.
    const y0 = Tp - rise, d = chico ? 6 : 8, p = chico ? 2 : 2.5, g = d + (chico ? 5 : 7);
    s.innerHTML = `<defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8D29A"/><stop offset="1" stop-color="#B89A6A" stop-opacity=".5"/></linearGradient></defs>
      <rect x="${m - a}" y="${m - a}" width="${w + 2 * a}" height="${h + 2 * a}" fill="none" stroke="url(#lg)" stroke-opacity=".5"/>
      <path d="M${cx + g} ${y0}H${cx + hw}L${cx + hw + rise} ${Tp}H${R}V${B}H${L}V${Tp}H${cx - hw - rise}L${cx - hw} ${y0}H${cx - g}" fill="none" stroke="url(#lg)" stroke-opacity=".85"/>
      <path d="M${cx} ${y0 - d}L${cx + d} ${y0}L${cx} ${y0 + d}L${cx - d} ${y0}Z" fill="#0A0908" stroke="#E8D29A" stroke-opacity=".85"/>
      <path d="M${cx} ${y0 - p}L${cx + p} ${y0}L${cx} ${y0 + p}L${cx - p} ${y0}Z" fill="#E8D29A" fill-opacity=".85"/>`;
  };
  dibujar(); new ResizeObserver(dibujar).observe(pan);
}

// Reproductor del avance, con la cola de película (3, 2, 1) la primera vez.
function reproductor(f) {
  const t = T(), audio = new Audio(f.avance); audio.preload = 'metadata'; sonido.vincular(audio);
  const btn = $('.reproductor .boton'), barraP = $('.reproductor .pista'), relleno = barraP.firstElementChild, tiempo = $('.tiempo'), cola = $('canvas.cola');
  const icono = pausa => { btn.innerHTML = pausa ? '<svg viewBox="0 0 16 18"><path d="M2 1H6V17H2ZM10 1H14V17H10Z" fill="#F2EEE6"/></svg>' : '<svg viewBox="0 0 16 18"><path d="M1 1L15 9L1 17Z" fill="#F2EEE6"/></svg>';
    btn.setAttribute('aria-label', pausa ? t.pausar : t.reproducir); };
  const pintar = () => { const d = audio.duration || 45, p = (audio.currentTime / d) * 100; relleno.style.width = p + '%'; barraP.setAttribute('aria-valuenow', Math.round(p)); tiempo.textContent = `${reloj(audio.currentTime)} / ${reloj(d)}`; };
  audio.addEventListener('timeupdate', pintar); audio.addEventListener('loadedmetadata', pintar);
  audio.addEventListener('ended', () => { icono(false); });
  barraP.addEventListener('click', e => { const r = barraP.getBoundingClientRect(); if (audio.duration) audio.currentTime = ((e.clientX - r.left) / r.width) * audio.duration; pintar(); });
  let contando = false;
  btn.addEventListener('click', async () => {
    sonido.iniciar();
    if (contando) return;
    if (!audio.paused && !contando) { audio.pause(); icono(false); return; }
    if (!sessionStorage.getItem('cinema.cola') && !quieto()) {
      // Safari solo deja sonar lo que arranca en el mismo toque: se destraba en silencio y se pausa.
      audio.muted = true; audio.play().then(() => { audio.pause(); audio.currentTime = 0; audio.muted = !sonido.activo; }).catch(() => { audio.muted = !sonido.activo; });
      contando = true; await colaDePelicula(cola); contando = false; sessionStorage.setItem('cinema.cola', '1');
    }
    sonido.pararProyector(0.3);
    audio.play().then(() => icono(true)).catch(() => icono(false));
  });
  addEventListener('hashchange', () => audio.pause(), { once: true });
}

// Cola de película: círculo, cruz, barrido y número, del 3 al 1.
function colaDePelicula(canvas) {
  return new Promise(fin => {
    const c = canvas.getContext('2d'), r = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    canvas.width = r.width * d; canvas.height = r.height * d; c.setTransform(d, 0, 0, d, 0, 0);
    const w = r.width, h = r.height, cx = w / 2, cy = h / 2, rad = Math.min(w, h) * 0.36;
    canvas.classList.add('activa'); sonido.proyector(0.25, 0.6);
    const t0 = performance.now(), porNum = 900;
    const paso = now => {
      const t = now - t0, n = 3 - Math.floor(t / porNum), p = (t % porNum) / porNum;
      if (n < 1) { canvas.classList.remove('activa'); sonido.pararProyector(0.25); setTimeout(fin, 250); return; }
      c.fillStyle = 'rgba(14, 12, 10, .92)'; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(216, 203, 180, .08)'; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, rad * 1.6, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(216, 203, 180, .55)'; c.lineWidth = 1;
      c.beginPath(); c.arc(cx, cy, rad, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(cx, cy, rad * 0.86, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.moveTo(0, cy); c.lineTo(w, cy); c.moveTo(cx, 0); c.lineTo(cx, h); c.stroke();
      c.fillStyle = '#F2EEE6'; c.font = `500 ${Math.round(rad * 1.1)}px Jost, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(String(n), cx, cy + rad * 0.04);
      requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  });
}

// ---------- Barra y pie ----------
function barraPara({ volver, centro }) {
  const v = $('.volver', barra);
  if (volver) { v.href = volver.href; v.textContent = volver.texto; v.style.visibility = ''; } else v.style.visibility = 'hidden';
  $('.centro', barra).textContent = centro;
  barra.querySelectorAll('.idioma button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === lang));
  pintarSonido();
}
// Ícono de volumen (Lucide, ISC): con ondas si suena, con cruz si está apagado.
const BOCINA = '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/>';
const ICONO_SONIDO = { si: BOCINA + '<path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/>', no: BOCINA + '<path d="m16.5 14.5 5-5"/><path d="m16.5 9.5 5 5"/>' };
function pintarSonido() {
  const s = $('.sonido', barra), si = sonido.activo;
  s.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONO_SONIDO[si ? 'si' : 'no']}</svg>`;
  s.setAttribute('aria-label', T().sonidoSi); s.setAttribute('aria-pressed', si);
}
function pintarPie() {
  const t = T(), sherpa = FUNCIONES.find(f => f.preguardado && estado(f) !== 'estreno');
  pie.innerHTML = `<div class="textura"></div><div class="sepia"></div><div class="fundido"></div>
    <svg class="remate" viewBox="0 0 1440 48" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <path d="M0 40H600L616 28H664L680 16H705M735 16H760L776 28H824L840 40H1440" fill="none" stroke="#B89A6A" stroke-opacity=".75"/>
      <path d="M0 46H1440" stroke="#B89A6A" stroke-opacity=".35" stroke-width=".6"/>
      <path d="M720 8L728 16L720 24L712 16Z" fill="none" stroke="#E8D29A" stroke-opacity=".85"/>
      <path d="M720 13.5L722.5 16L720 18.5L717.5 16Z" fill="#E8D29A" fill-opacity=".85"/></svg>
    <p class="logo-pie">CINEMA</p><p class="lema">${t.lema}</p>
    <div class="columnas">
      <div><span class="etiqueta">${t.escuchar}</span><a href="${ARTISTA.spotify}" target="_blank" rel="noopener">Spotify</a><a href="${ARTISTA.bandcamp}" target="_blank" rel="noopener">Bandcamp</a></div>
      <div><span class="etiqueta">${t.seguir}</span><a href="${ARTISTA.instagram}" target="_blank" rel="noopener">Instagram</a><a href="${ARTISTA.facebook}" target="_blank" rel="noopener">Facebook</a><a href="${ARTISTA.tiktok}" target="_blank" rel="noopener">TikTok</a></div>
      <div><span class="etiqueta">${t.funciones}</span><a href="#/">${t.estrenos.charAt(0) + t.estrenos.slice(1).toLowerCase()}</a><a href="#/cartelera">${t.cartelera}</a>${sherpa ? `<a href="${sherpa.preguardado}" target="_blank" rel="noopener">${t.preguardar} ${sherpa.titulo}</a>` : ''}</div>
      <div><span class="etiqueta">${t.contacto}</span><a href="mailto:${ARTISTA.correo}">${ARTISTA.correo}</a><a href="mailto:${ARTISTA.correo}?subject=CINEMA">${t.prensa}</a></div>
    </div>
    <div class="base"><span><button type="button" data-l="es" aria-pressed="${lang === 'es'}">Español</button> · <button type="button" data-l="en" aria-pressed="${lang === 'en'}">English</button></span>
      <span>© 2026 Derek Avila Patterson · One Minute Records</span></div>`;
  pie.querySelectorAll('button[data-l]').forEach(b => b.addEventListener('click', () => cambiarIdioma(b.dataset.l)));
}

// ---------- Efectos al pintar ----------
function efectos() {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { threshold: 0.12 });
  document.querySelectorAll('[data-aparece]').forEach(el => io.observe(el));
  if (conPuntero && !quieto()) document.querySelectorAll('.cartel').forEach(el => {
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 10}deg)`;
      el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%'); });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

// ---------- Rutas ----------
let primera = true;
function pintar() {
  document.documentElement.lang = lang;
  const h = location.hash.replace(/^#\/?/, '');
  if (h.startsWith('sala/')) vistaSala(h.slice(5));
  else if (h === 'cartelera') vistaCartelera();
  else vistaEstrenos(primera);
  pintarPie(); efectos(); primera = false;
  if (!h) scrollTo(0, 0); else scrollTo({ top: 0, behavior: 'instant' });
}
function cambiarIdioma(l) {
  lang = l; if (boleto) { boleto.lang = l; localStorage.setItem('cinema.boleto', JSON.stringify(boleto)); }
  const y = scrollY; pintar(); scrollTo(0, y);
}
barra.querySelectorAll('.idioma button').forEach(b => b.addEventListener('click', () => cambiarIdioma(b.dataset.l)));
$('.sonido', barra).addEventListener('click', () => { sonido.iniciar(); sonido.activar(!sonido.activo); pintarSonido(); });
addEventListener('hashchange', pintar);
// Quien vuelve no pasa por taquilla; el sonido se prepara con su primer toque.
addEventListener('pointerdown', () => sonido.iniciar(), { once: true });

// La barra toma fondo solo cuando ya bajaste.
const fondoBarra = () => barra.classList.toggle('con-fondo', scrollY > 40);
addEventListener('scroll', fondoBarra, { passive: true });

// ---------- Inicio ----------
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
if (!boleto) {
  const e = $('#entrada'); e.classList.remove('oculto'); document.body.style.overflow = 'hidden'; barra.style.opacity = 0;
  const numero = String(Math.floor(1 + Math.random() * 9998)).padStart(4, '0');
  montarEntrada(e, { numero, alEntrar: l => {
    lang = l; boleto = { lang: l, numero, fecha: new Date().toISOString().slice(0, 10) };
    localStorage.setItem('cinema.boleto', JSON.stringify(boleto));
    pintar(); document.body.style.overflow = ''; e.classList.add('fuera');
    barra.style.transition = 'opacity 1.2s ease 1s'; barra.style.opacity = 1;
    setTimeout(() => sonido.ambiente(0.06, 3, 2, 5), 1500);
    setTimeout(() => e.remove(), 1300);
  } });
} else pintar();
