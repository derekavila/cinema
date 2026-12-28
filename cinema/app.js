// CINEMA — vistas (estrenos, cartelera completa, sala), entrada y efectos.
import { FUNCIONES, TEXTOS, ARTISTA, ANUNCIO, ALBUM, DESCRIPCIONES, estado, encendida, hoy } from './datos.js?v=35';
import { sonido } from './sonido.js?v=23';
import { vista as contarVista, evento } from './metricas.js?v=2';
import { montarEntrada } from './boleto.js?v=40';
import { abrirBoleto, cuenta, textoBoton, montarSellar, marcaCartel, tieneSello, iso } from './sellos.js?v=40';

const $ = (s, r = document) => r.querySelector(s);
const vista = $('#vista'), pie = $('#pie'), barra = $('.barra');
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const conPuntero = matchMedia('(hover: hover) and (pointer: fine)').matches;

let boleto = null;
// Solo en local: «?taquilla» en la dirección borra el boleto para volver a ver la entrada.
try { if ((['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) || location.hostname.endsWith('.local')) && new URLSearchParams(location.search).has('taquilla')) localStorage.removeItem('cinema.boleto'); } catch (_) {}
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
// La sala (con su avance) abre desde el día de adviento de la función.
const conSala = f => !!f.avance && (!f.enciende || encendida(f));
const visible = f => (conSala(f) || encendida(f) ? 'estreno' : estado(f));   // con sala o ya encendida, iluminada
// Funciones encendidas, en el orden en que se encendieron; la última es la del día.
// Línea bajo el título: el tagline o, si no tiene, la sinopsis.
const lema = f => (f.tagline || f.sinopsis)?.[lang] || '';
const encendidas = () => FUNCIONES.filter(f => conSala(f) || encendida(f)).sort((a, b) => (a.enciende || a.fecha || '').localeCompare(b.enciende || b.fecha || ''));

// Escalón de una función que todavía no se enciende, contando los días que le faltan (desde el anuncio):
// más de 3 «lejana», 3 «asoma», 2 «titulo», 1 «manana». Sin escalón: antes del anuncio, encendida o sin día.
const dia = iso => { const [a, m, d] = iso.split('-').map(Number); return new Date(a, m - 1, d); };
function escalon(f) {
  if (!f.enciende || conSala(f)) return null;
  const h = hoy(), h0 = new Date(h.getFullYear(), h.getMonth(), h.getDate());
  if (h0 < dia(ANUNCIO)) return null;
  // Ya es su día pero su avance todavía no se sube: la sala espera con «hoy» (nunca un cartel sin entrada).
  if (encendida(f)) return 'hoy';
  const faltan = Math.round((dia(f.enciende) - h0) / 864e5);
  return faltan <= 1 ? 'manana' : faltan === 2 ? 'titulo' : faltan === 3 ? 'asoma' : 'lejana';
}

// Dirección de una sala: por su nombre cuando el título ya se ve; antes, por su número (#/sala/viii).
const tituloVisible = f => { const p = escalon(f); return p ? p === 'titulo' || p === 'manana' || p === 'hoy' : conSala(f) || visible(f) !== 'sombra'; };
const ruta = f => `#/sala/${tituloVisible(f) ? f.slug : f.sala.toLowerCase()}`;
const porClave = clave => FUNCIONES.find(x => x.slug === clave || x.sala.toLowerCase() === clave);
// Nombre de la sala en la dirección actual (para métricas), sea cual sea la forma en que se abrió.
const salaActual = () => { const h = location.hash.replace(/^#\/?/, ''); if (!h.startsWith('sala/')) return null; const f = porClave(h.slice(5)); return f ? f.slug : h.slice(5); };

// Banda diagonal «ESTRENO» en el cartel de la pieza cuyo avance se estrena hoy.
const hoyISO = () => { const h = hoy(); return `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`; };
function banda(f, t) {
  if (!f.enciende || f.enciende !== hoyISO()) return '';
  return `<span class="banda" aria-hidden="true">${t.estrenoBanda}</span>`;
}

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
  const v = visible(f), t = T(), paso = escalon(f);
  if (paso) return cartelEscalon(f, paso, t);
  // Escalones de luz: lejana (rendija) → se asoma → próximamente (sin fecha) → con fecha → estrenada.
  const programada = v === 'proxima' && !!f.fecha, lejana = v === 'sombra' && !f.asoma;
  const clase = programada ? 'proxima programada' : v === 'proxima' ? 'proxima' : lejana ? 'en-sombra lejana' : v === 'sombra' ? 'en-sombra asoma' : '';
  let datos;
  if (v === 'estreno' && conSala(f)) {
    // Estrenada con sala: llamada a escuchar; antes de su fecha, al avance.
    datos = `<div class="llamada"><span><i aria-hidden="true"></i>${estado(f) === 'estreno' ? t.ctaEscuchala : t.ctaAvance}</span></div>`;
  } else if (v === 'estreno' && f.fecha && estado(f) !== 'estreno') {
    datos = `<div class="datos una"><div><b>${t.estreno}</b><span class="fecha">${fechaCorta(f.fecha)}</span></div></div>`;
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
    <span class="sala">${f.sala}</span>${conSala(f) ? marcaCartel(f) : ''}${banda(f, t)}
    ${v !== 'sombra' ? `<div class="rotulo"><h3 class="titulo${f.titulo.length > 14 ? ' largo' : ''}">${esc(f.titulo)}</h3>${v === 'estreno' && lema(f) ? `<p class="tagline">${esc(lema(f))}</p>` : ''}</div>` : ''}${datos}`;
  const etiqueta = `${t.sala} ${f.sala}${v !== 'sombra' ? ' · ' + f.titulo : ''}`;
  return conSala(f)
    ? `<a class="cartel ${clase}" href="#/sala/${f.slug}" aria-label="${esc(etiqueta)}">${dentro}</a>`
    : `<div class="cartel ${clase}" role="img" aria-label="${esc(etiqueta)}">${dentro}</div>`;
}

// Cartel en su escalón: se revela poco a poco hasta el día en que se enciende.
function cartelEscalon(f, paso, t) {
  const clase = { lejana: 'en-sombra lejana', asoma: 'en-sombra asoma', titulo: 'proxima', manana: 'proxima programada manana', hoy: 'proxima programada manana' }[paso];
  const [, m, d] = f.enciende.split('-');
  const esHoy = f.enciende === hoyISO();
  const cuando = paso === 'manana' || (paso === 'hoy' && esHoy) ? `<span class="fecha">${paso === 'hoy' ? t.hoyTxt : t.manana}</span>` : `<span>${d} · ${m}</span>`;
  const conTitulo = paso === 'titulo' || paso === 'manana' || paso === 'hoy';
  return `<a class="cartel ${clase} escalon-${paso}" href="${ruta(f)}" aria-label="${esc(`${t.sala} ${f.sala}${conTitulo ? ' · ' + f.titulo : ''}`)}">
    <div class="arte"><img src="${img(f)}" alt="" loading="lazy" decoding="async"></div><div class="sombra"></div>${MARCO}
    <span class="sala">${f.sala}</span>${banda(f, t)}
    ${conTitulo ? `<div class="rotulo"><h3 class="titulo${f.titulo.length > 14 ? ' largo' : ''}">${esc(f.titulo)}</h3>${(paso === 'manana' || paso === 'hoy') && f.sinopsis ? `<p class="sinopsis">${esc(f.sinopsis[lang])}</p>` : ''}</div>` : ''}
    <div class="datos una"><div><b>${t.seEnciende}</b>${cuando}</div></div>
  </a>`;
}

// ---------- Marquesina ----------
// Logotipos de las tiendas (Simple Icons y Dashboard Icons), en el color del texto.
const LOGOS = {
  Spotify: '<path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>',
  'Apple Music': '<path d="M23.994 6.124a9.23 9.23 0 00-.24-2.19c-.317-1.31-1.062-2.31-2.18-3.043a5.022 5.022 0 00-1.877-.726 10.496 10.496 0 00-1.564-.15c-.04-.003-.083-.01-.124-.013H5.986c-.152.01-.303.017-.455.026-.747.043-1.49.123-2.193.4-1.336.53-2.3 1.452-2.865 2.78-.192.448-.292.925-.363 1.408-.056.392-.088.785-.1 1.18 0 .032-.007.062-.01.093v12.223c.01.14.017.283.027.424.05.815.154 1.624.497 2.373.65 1.42 1.738 2.353 3.234 2.801.42.127.856.187 1.293.228.555.053 1.11.06 1.667.06h11.03a12.5 12.5 0 001.57-.1c.822-.106 1.596-.35 2.295-.81a5.046 5.046 0 001.88-2.207c.186-.42.293-.87.37-1.324.113-.675.138-1.358.137-2.04-.002-3.8 0-7.595-.003-11.393zm-6.423 3.99v5.712c0 .417-.058.827-.244 1.206-.29.59-.76.962-1.388 1.14-.35.1-.706.157-1.07.173-.95.045-1.773-.6-1.943-1.536a1.88 1.88 0 011.038-2.022c.323-.16.67-.25 1.018-.324.378-.082.758-.153 1.134-.24.274-.063.457-.23.51-.516a.904.904 0 00.02-.193c0-1.815 0-3.63-.002-5.443a.725.725 0 00-.026-.185c-.04-.15-.15-.243-.304-.234-.16.01-.318.035-.475.066-.76.15-1.52.303-2.28.456l-2.325.47-1.374.278c-.016.003-.032.01-.048.013-.277.077-.377.203-.39.49-.002.042 0 .086 0 .13-.002 2.602 0 5.204-.003 7.805 0 .42-.047.836-.215 1.227-.278.64-.77 1.04-1.434 1.233-.35.1-.71.16-1.075.172-.96.036-1.755-.6-1.92-1.544-.14-.812.23-1.685 1.154-2.075.357-.15.73-.232 1.108-.31.287-.06.575-.116.86-.177.383-.083.583-.323.6-.714v-.15c0-2.96 0-5.922.002-8.882 0-.123.013-.25.042-.37.07-.285.273-.448.546-.518.255-.066.515-.112.774-.165.733-.15 1.466-.296 2.2-.444l2.27-.46c.67-.134 1.34-.27 2.01-.403.22-.043.442-.088.663-.106.31-.025.523.17.554.482.008.073.012.148.012.223.002 1.91.002 3.822 0 5.732z"/>',
  'YouTube Music': '<path d="M12 0C5.376 0 0 5.376 0 12s5.376 12 12 12 12-5.376 12-12S18.624 0 12 0zm0 19.104c-3.924 0-7.104-3.18-7.104-7.104S8.076 4.896 12 4.896s7.104 3.18 7.104 7.104-3.18 7.104-7.104 7.104zm0-13.332c-3.432 0-6.228 2.796-6.228 6.228S8.568 18.228 12 18.228s6.228-2.796 6.228-6.228S15.432 5.772 12 5.772zM9.684 15.54V8.46L15.816 12l-6.132 3.54z"/>',
  Deezer: '<g transform="scale(.0866) translate(-13.9 36)"><path d="M21.9 115.7c4.4 0 8-14.5 8-32.4s-3.6-32.4-8-32.4-8 14.5-8 32.4 3.6 32.4 8 32.4"/><path d="M256.8 18c-4.2 0-7.9 9.3-10.5 24.2C242.1 16.7 235.4 0 227.8 0c-9 0-16.9 23.5-20.6 57.7C203.5 32.9 198 17 191.9 17c-8.6 0-16 31.2-18.7 74.7-5.1-22.3-12.5-36.3-20.7-36.3s-15.6 14-20.7 36.3C129 48.2 121.7 17 113 17c-6.2 0-11.7 15.9-15.3 40.8C94 23.5 86.2 0 77.1 0c-7.6 0-14.4 16.7-18.5 42.3C56 27.4 52.3 18 48.1 18 40.3 18 34 50.5 34 90.5s6.3 72.4 14.1 72.4c3.2 0 6.2-5.5 8.5-14.7 3.7 33.8 11.5 57 20.5 57 7 0 13.2-13.9 17.4-35.9 2.9 41.8 10.1 71.5 18.5 71.5 5.3 0 10.1-11.8 13.7-30.9 4.3 39.5 14.2 67.2 25.8 67.2s21.5-27.7 25.8-67.2c3.6 19.1 8.4 30.9 13.7 30.9 8.4 0 15.6-29.7 18.5-71.5 4.2 22 10.4 35.9 17.4 35.9 9 0 16.8-23.2 20.5-57 2.4 9.2 5.3 14.7 8.5 14.7 7.8 0 14.1-32.4 14.1-72.4-.2-40-6.5-72.5-14.2-72.5"/><path d="M283 115.7c4.4 0 8-14.5 8-32.4s-3.6-32.4-8-32.4-8 14.5-8 32.4 3.6 32.4 8 32.4"/></g>',
};
const logoTienda = n => LOGOS[n] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${LOGOS[n]}</svg>` : '';
// Desde el día del álbum: la portada, sus tiendas y, para quien no tiene boleto, la entrada a las salas.
function portadaAlbum() {
  return `<header class="marquesina album">
    <div class="textura"></div><div class="sepia"></div><canvas aria-hidden="true"></canvas><div class="fundido"></div>
    <h1 data-aparece><img class="portada" src="img/portada.webp" width="1000" height="1000" alt="CINEMA, Derek Avila Patterson"></h1>
    ${llamadaPortada()}
    ${boleto ? '' : `<button class="entrar-p" type="button" data-aparece style="--i:5">${T().entrarSalas}</button>`}
  </header>`;
}
function marquesina(encender) {
  return `<header class="marquesina${encender && !quieto() ? ' encender' : ''}">
    <div class="textura"></div><div class="sepia"></div>
    <div class="haz"><img src="img/haz.webp" alt="" decoding="async"></div>
    <canvas aria-hidden="true"></canvas><div class="vineta"></div><div class="fundido"></div>
    <h1 class="logo" data-aparece>CINEMA</h1>
    <p class="nombre" data-aparece style="--i:2"><span>DEREK AVILA PATTERSON</span></p>
    <p class="lema italica" data-aparece style="--i:3">${T().lema}</p>
    ${llamadaPortada()}
  </header>`;
}

// Bajo el nombre: qué escuchar hoy. Antes del álbum, el estreno del día (o el último) y la fecha del álbum;
// desde el día del álbum, sus tiendas (o, mientras no estén, el perfil de Spotify).
const albumSalio = () => hoyISO() >= ALBUM.fecha;
function llamadaPortada() {
  const t = T();
  if (albumSalio()) {
    const tiendas = Object.entries(ALBUM.enlaces);
    const lista = tiendas.length ? tiendas : [['Spotify', ARTISTA.spotify]];
    return `<div class="llamada-p" data-aparece style="--i:4"><p class="aviso-p">${t.albumCompleto}</p>
      <div class="tiendas-p">${lista.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${logoTienda(n)}<span>${esc(n)}</span></a>`).join('')}</div></div>`;
  }
  const luz = encendidas().filter(conSala), f = luz[luz.length - 1];
  if (!f) return `<div class="llamada-p" data-aparece style="--i:4"><p class="aviso-p">${t.albumFecha}</p></div>`;
  const txt = f.enciende === hoyISO() ? t.ctaHoy(f.titulo) : t.ctaUltimo(f.titulo);
  return `<div class="llamada-p" data-aparece style="--i:4"><a class="cta-p" href="#/sala/${f.slug}"><i aria-hidden="true"></i>${esc(txt)}</a>
    <p class="aviso-p">${t.albumFecha}</p></div>`;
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

// Polvo en la pantalla de una sala: motas chicas y nítidas, algunas grandes y desenfocadas, a velocidad constante.
// Solo en las salas con avance. `nivel` (0 a 1) define cuántas hay; se detiene fuera de la vista o con «reducir movimiento».
function polvoPantalla(canvas, nivel) {
  if (quieto() || !canvas || nivel <= 0) return;
  const c = canvas.getContext('2d'); let w, h, vivo = true, enVista = true;
  const medir = () => { const r = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    w = r.width; h = r.height; canvas.width = w * d; canvas.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); };
  medir(); new ResizeObserver(medir).observe(canvas);
  const sprites = Array.from({ length: 6 }, (_, k) => { const o = document.createElement('canvas'); o.width = o.height = 48; const g = o.getContext('2d'), duro = 1 - k / 5;
    const gr = g.createRadialGradient(24, 24, 0, 24, 24, 22); gr.addColorStop(0, 'rgba(253,239,226,1)'); gr.addColorStop(0.35 + duro * 0.5, `rgba(253,239,226,${0.5 + duro * 0.4})`); gr.addColorStop(1, 'rgba(253,239,226,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 48, 48); return o; });
  const motas = Array.from({ length: Math.round(110 * nivel) }, () => { const z = Math.random() ** 3.2;
    return { x: Math.random(), y: Math.random(), z, r: 0.7 + z * z * 5, a: (0.18 + Math.random() * 0.4) * (1 - z * 0.6), v: 0.5 + z, f: Math.random() * 6 }; });
  new IntersectionObserver(e => { enVista = e[0].isIntersecting; }).observe(canvas);
  const t0 = performance.now();
  const paso = now => {
    if (!canvas.isConnected) { vivo = false; return; }
    if (enVista && !document.hidden) {
      const t = (now - t0) / 1000, esc = w / 900; c.clearRect(0, 0, w, h);
      for (const m of motas) {
        const y = ((m.y * h - t * 9 * m.v * esc) % h + h) % h, x = m.x * w + Math.sin(t * 0.45 + m.f) * (3 + m.z * 8) * esc;
        const d = m.r * 2 * (1 + m.z * 0.8) * Math.max(0.7, esc);
        c.globalAlpha = m.a * (0.75 + 0.25 * Math.sin(t * 1.6 + m.f)); c.drawImage(sprites[Math.min(5, Math.round(m.z * 5))], x - d / 2, y - d / 2, d, d);
      }
      c.globalAlpha = 1;
    }
    if (vivo) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}

// ---------- Vistas ----------
function vistaEstrenos(encender) {
  const t = T();
  // Con una sola encendida: próxima, la encendida, próxima. Después: la anterior, la del día (principal) y la que sigue.
  const luz = encendidas(), dia = luz[luz.length - 1];
  const prox = FUNCIONES.filter(f => !luz.includes(f) && estado(f) === 'proxima').sort((a, b) => (a.enciende || '9').localeCompare(b.enciende || '9'));
  const fila = (luz.length > 1
    ? [{ f: luz[luz.length - 2] }, { f: dia, principal: true }, prox[0] && { f: prox[0] }]
    : [prox[0] && { f: prox[0] }, dia && { f: dia, principal: true }, prox[1] && { f: prox[1] }]).filter(Boolean);
  barraPara({ volver: null, centro: '' });
  vista.innerHTML = (albumSalio() ? portadaAlbum() : marquesina(encender)) + `
    <section class="estrenos">
      <span class="etiqueta" data-aparece>${albumSalio() ? t.enCartelera : t.estrenos}</span>
      <div class="fila">${fila.map((x, i) => x.principal
        ? `<div class="cartel-luz principal" data-aparece style="--i:${i + 1}">${cartel(x.f)}</div>`
        : `<div class="cartel-luz" data-aparece style="--i:${i + 1}">${cartel(x.f)}</div>`).join('')}</div>
      <a class="ver-mas" href="#/cartelera" data-aparece>${t.verCartelera}</a>
    </section>`;
  polvo($('.marquesina canvas'));
  $('.entrar-p')?.addEventListener('click', () => taquilla());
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
  const ini = Math.max(0, FUNCIONES.indexOf(encendidas().pop()));
  requestAnimationFrame(() => { if (getComputedStyle(rej).display === 'flex') { const el = items[ini]; rej.scrollLeft = el.offsetLeft - (rej.clientWidth - el.offsetWidth) / 2; } actualizar(); });
}

function vistaSala(clave) {
  const x = porClave(clave), f = x && conSala(x) ? x : null;
  if (!f) { if (x && escalon(x)) { vistaEspera(x, escalon(x)); return; } location.hash = '#/cartelera'; return; }
  const t = T(), v = estado(f);
  barraPara({ volver: { href: '#/cartelera', texto: t.volverCartelera }, centro: `${t.sala} ${f.sala}` });
  const i = FUNCIONES.indexOf(f), ant = FUNCIONES[i - 1], sig = FUNCIONES[i + 1];
  const navTxt = x => navTexto(x, t);
  const navLado = (x, lado) => navSala(x, lado, t);
  const plataformas = Object.entries(f.enlaces || {});
  // Ya estrenada sin enlaces propios: las tiendas del álbum (o, mientras no estén, el perfil de Spotify).
  const delAlbum = !plataformas.length && v === 'estreno' && hoyISO() >= ALBUM.fecha;
  const tiendas = plataformas.length ? plataformas : delAlbum ? (Object.entries(ALBUM.enlaces).length ? Object.entries(ALBUM.enlaces) : [['Spotify', ARTISTA.spotify]]) : [];
  const preguardado = f.preguardado || (!albumSalio() && ALBUM.preguardado);
  const escuchar = v === 'estreno' && tiendas.length
    ? `<p>${t.escuchala}</p><div class="plataformas">${tiendas.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</div>`
    : preguardado ? `<p>${t.preguardala}</p><a class="preguardar" href="${preguardado}" target="_blank" rel="noopener">${t.preguardar}</a>` : '';
  vista.innerHTML = `<section class="sala-v">
    <div class="sueno"><img src="${img(f)}" alt=""></div>
    <div class="escenario" data-aparece>
      <div class="pantalla"><img class="arte-p" src="img/sala-${String(f.n).padStart(2, '0')}-${f.slug}.jpg${VI}" alt="" onerror="this.onerror=null;this.src='${img(f)}';this.classList.add('completa')"><canvas class="polvo-p" aria-hidden="true"></canvas><div class="vineta-p"></div>
        <div class="rotulo-p"><h2 class="titulo-p">${esc(f.titulo)}</h2>${lema(f) ? `<p class="tagline-p">${esc(lema(f))}</p>` : ''}</div>
        <canvas class="cola" aria-hidden="true"></canvas></div>
    </div>
    <div class="bajo-pantalla" data-aparece><h1>${esc(f.titulo)}</h1>${lema(f) ? `<p>${esc(lema(f))}</p>` : ''}</div>
    ${albumSalio() && v === 'estreno' && DESCRIPCIONES[f.slug] ? `<p class="descripcion italica" data-aparece>${esc(DESCRIPCIONES[f.slug][lang])}</p>` : ''}
    <div class="reproductor" data-aparece style="--i:1">
      <button class="boton" type="button" aria-label="${t.reproducir}"><svg viewBox="0 0 16 18"><path d="M1 1L15 9L1 17Z" fill="#F2EEE6"/></svg></button>
      <div class="pista" role="slider" aria-label="${t.avance}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0"><i></i></div>
      <div class="tiempos"><span>${t.avance}</span><span class="tiempo">0:00 / 0:45</span></div>
    </div>
    <div class="sellar" data-aparece style="--i:2"></div>
    <div class="escuchar" data-aparece style="--i:2">${escuchar}</div>
    <svg class="divisor" viewBox="0 0 480 16" aria-hidden="true"><path d="M0 8H226M254 8H480" stroke="#B89A6A" stroke-opacity=".6"/><path d="M240 1L247 8L240 15L233 8Z" fill="#B89A6A"/></svg>
    <div class="ficha" data-aparece>
      <div><span class="etiqueta">${t.funcion}</span><p>${t.sala.charAt(0) + t.sala.slice(1).toLowerCase()} ${f.sala}<br>${fechaLarga(f.fecha)}${f.duracion ? '<br>' + minSeg(f.duracion) : ''}</p></div>
      <div><span class="etiqueta">${t.creditos}</span><p>${[...t.creditosTxt.slice(0, 2), ...(f.invitados ? [t.participacion, f.invitados] : []), ...t.creditosTxt.slice(2)].join('<br>')}</p></div>
    </div>
    <nav class="nav-salas">${navLado(ant, 'izq')}${navLado(sig, 'der')}</nav>
  </section>`;
  marcoSala(); reproductor(f); polvoPantalla($('.pantalla .polvo-p'), 1);
}

// Navegación entre salas: enlaza a las encendidas y a las que esperan su avance.
function navTexto(x, t) {
  const p = escalon(x);
  if (p) return p === 'titulo' || p === 'manana' || p === 'hoy' ? x.titulo : t.proximamente;
  return conSala(x) || encendida(x) ? (visible(x) === 'estreno' ? x.titulo : t.proximamente) : estado(x) === 'proxima' ? t.proximaFuncion.toLowerCase() : t.proximamente;
}
function navSala(x, lado, t) {
  if (!x) return '<span></span>';
  const va = conSala(x) || !!escalon(x), txt = navTexto(x, t);
  return `<${va ? `a href="${ruta(x)}"` : 'span class="apagada"'} class="${lado}">${lado === 'izq' ? '← ' : ''}${t.sala.charAt(0) + t.sala.slice(1).toLowerCase()} ${x.sala}${lado === 'der' ? ' →' : ''}<small>${txt.charAt(0).toUpperCase() + txt.slice(1)}</small></${va ? 'a' : 'span'}>`;
}

// Sala en espera: la pantalla apagada con lo que el cartel ya reveló, la fecha de su avance y el sello vacío.
function vistaEspera(f, paso) {
  const t = T(), [, m, d] = f.enciende.split('-'), conTitulo = paso === 'titulo' || paso === 'manana' || paso === 'hoy';
  if (paso === 'hoy') paso = 'manana';
  barraPara({ volver: { href: '#/cartelera', texto: t.volverCartelera }, centro: `${t.sala} ${f.sala}` });
  const i = FUNCIONES.indexOf(f), ant = FUNCIONES[i - 1], sig = FUNCIONES[i + 1];
  vista.innerHTML = `<section class="sala-v espera paso-${paso}">
    ${paso !== 'lejana' ? `<div class="sueno"><img src="${img(f)}" alt=""></div>` : ''}
    <div class="escenario" data-aparece>
      <div class="pantalla">${paso !== 'lejana' ? `<img class="arte-p" src="img/sala-${String(f.n).padStart(2, '0')}-${f.slug}.jpg${VI}" alt="" onerror="this.onerror=null;this.src='${img(f)}';this.classList.add('completa')">` : ''}<div class="vineta-p"></div>
        ${conTitulo ? `<div class="rotulo-p"><h2 class="titulo-p">${esc(f.titulo)}</h2>${paso === 'manana' && f.sinopsis ? `<p class="tagline-p">${esc(f.sinopsis[lang])}</p>` : ''}</div>` : paso === 'lejana' ? `<p class="sala-p">${f.sala}</p>` : ''}</div>
    </div>
    ${conTitulo ? `<div class="bajo-pantalla" data-aparece><h1>${esc(f.titulo)}</h1>${paso === 'manana' && f.sinopsis ? `<p>${esc(f.sinopsis[lang])}</p>` : ''}</div>` : ''}
    <div class="espera-info" data-aparece style="--i:1">
      <svg viewBox="-32 -32 64 64" aria-hidden="true"><circle r="25" class="base"/><text y="5" text-anchor="middle">${f.sala}</text></svg>
      <p><b>${t.seEnciende}</b><span${paso === 'manana' && (!encendida(f) || f.enciende === hoyISO()) ? ' class="fecha"' : ''}>${paso === 'manana' ? (!encendida(f) ? t.manana : f.enciende === hoyISO() ? t.hoyTxt : `${d} · ${m}`) : `${d} · ${m}`}</span></p>
    </div>
    <svg class="divisor" viewBox="0 0 480 16" aria-hidden="true"><path d="M0 8H226M254 8H480" stroke="#B89A6A" stroke-opacity=".6"/><path d="M240 1L247 8L240 15L233 8Z" fill="#B89A6A"/></svg>
    <nav class="nav-salas">${navSala(ant, 'izq', t)}${navSala(sig, 'der', t)}</nav>
  </section>`;
  marcoSala();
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
  montarSellar($('.sellar'), f, audio, lang);
  barraP.addEventListener('click', e => { const r = barraP.getBoundingClientRect(); if (audio.duration) audio.currentTime = ((e.clientX - r.left) / r.width) * audio.duration; pintar(); });
  let contando = false;
  btn.addEventListener('click', async () => {
    sonido.iniciar();
    if (contando) return;
    if (!audio.paused && !contando) { audio.pause(); icono(false); return; }
    if (!sessionStorage.getItem('cinema.cola') && !quieto()) {
      // Safari solo deja sonar lo que arranca en un toque: load() dentro del toque destraba el avance para que suene
      // después de la cola, sin reproducir nada ni dejar una promesa pendiente que lo pause al arrancar.
      audio.load();
      contando = true; await colaDePelicula(cola); contando = false; sessionStorage.setItem('cinema.cola', '1');
    }
    sonido.pararProyector(0.3);
    if (!audio.dataset.contado) { audio.dataset.contado = '1'; evento(`avance-${f.slug}`, `Escuchó el avance de ${f.titulo}`); }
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
  pintarSonido(); pintarBoleto();
}
// Ícono de volumen (Lucide, ISC): con ondas si suena, con cruz si está apagado.
const BOCINA = '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/>';
const ICONO_SONIDO = { si: BOCINA + '<path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/>', no: BOCINA + '<path d="m16.5 14.5 5-5"/><path d="m16.5 9.5 5 5"/>' };
// Botón del boleto: ícono (Lucide «ticket», ISC) y cuántos sellos lleva.
const ICONO_BOLETO = '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>';
function pintarBoleto() {
  const b = $('.mi-boleto', barra); if (!b) return;
  b.style.visibility = boleto ? '' : 'hidden';
  const n = cuenta();
  b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONO_BOLETO}</svg><span>${n}/12</span>`;
  // Punto dorado: hay una sala abierta cuyo sello todavía no tomas.
  b.classList.toggle('pendiente', !!boleto && FUNCIONES.some(f => conSala(f) && !tieneSello(f)));
  b.setAttribute('aria-label', `${textoBoton(lang)} · ${n}/12`);
}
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
      <div><span class="etiqueta">${t.escuchar}</span><a href="${ARTISTA.spotify}" target="_blank" rel="noopener">Spotify</a></div>
      <div><span class="etiqueta">${t.seguir}</span><a href="${ARTISTA.instagram}" target="_blank" rel="noopener">Instagram</a><a href="${ARTISTA.facebook}" target="_blank" rel="noopener">Facebook</a><a href="${ARTISTA.tiktok}" target="_blank" rel="noopener">TikTok</a></div>
      <div><span class="etiqueta">${t.funciones}</span><a href="#/">${(albumSalio() ? t.enCartelera : t.estrenos).charAt(0) + (albumSalio() ? t.enCartelera : t.estrenos).slice(1).toLowerCase()}</a><a href="#/cartelera">${t.cartelera}</a>${sherpa ? `<a href="${sherpa.preguardado}" target="_blank" rel="noopener">${t.preguardar} ${sherpa.titulo}</a>` : ''}</div>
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
  lang = l;
  // Lee el boleto guardado (con los sellos de esta visita) antes de cambiarle el idioma.
  if (boleto) { try { boleto = JSON.parse(localStorage.getItem('cinema.boleto')) || boleto; } catch (_) {}
    boleto.lang = l; localStorage.setItem('cinema.boleto', JSON.stringify(boleto)); }
  const y = scrollY; pintar(); scrollTo(0, y);
}
barra.querySelectorAll('.idioma button').forEach(b => b.addEventListener('click', () => cambiarIdioma(b.dataset.l)));
$('.mi-boleto', barra).addEventListener('click', () => abrirBoleto(lang));
document.addEventListener('cinema:sello', pintarBoleto);
$('.sonido', barra).addEventListener('click', () => { sonido.iniciar(); sonido.activar(!sonido.activo); pintarSonido(); });
addEventListener('hashchange', () => { if (boleto || soloPortada()) { cerrarTaquilla(); pintar(); } else taquilla(); });
const contar = () => { const s = salaActual(); contarVista(s ? `sala/${s}` : undefined); };
addEventListener('hashchange', contar);
contar();
// Salidas a tiendas y redes: un evento por enlace externo.
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="http"]'); if (!a) return;
  const donde = salaActual() || (a.closest('.tiendas-p') ? 'portada' : 'pie');
  const nombre = a.textContent.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'enlace';
  evento(`salida-${donde}-${nombre}`, `${a.textContent.trim()} (${donde})`);
});
// Quien vuelve no pasa por taquilla; el sonido se prepara con su primer toque.
addEventListener('pointerdown', () => sonido.iniciar(), { once: true });

// La barra toma fondo solo cuando ya bajaste.
const fondoBarra = () => barra.classList.toggle('con-fondo', scrollY > 40);
addEventListener('scroll', fondoBarra, { passive: true });

// Al entrar por la taquilla (tu boleto ya voló a su ícono): el ícono brilla y un globo dice dónde vive.
function guiarBoleto() {
  const b = $('.mi-boleto', barra); if (!b) return;
  const destino = b.getBoundingClientRect();
  const globo = () => {
    b.classList.add('llega');
    const g = document.createElement('div'); g.className = 'globo-boleto'; g.textContent = T().boletoAqui;
    g.style.top = destino.bottom + 12 + 'px'; g.style.right = Math.max(12, innerWidth - destino.right - 8) + 'px';
    document.body.appendChild(g); requestAnimationFrame(() => g.classList.add('vista'));
    setTimeout(() => { g.classList.remove('vista'); b.classList.remove('llega'); setTimeout(() => g.remove(), 500); }, 4200);
  };
  globo();
}

// Caja que ocupan varias letras en pantalla.
function caja(els) { const rs = els.map(x => x.getBoundingClientRect()); const l = Math.min(...rs.map(r => r.left)), t = Math.min(...rs.map(r => r.top));
  return { left: l, top: t, width: Math.max(...rs.map(r => r.right)) - l, height: Math.max(...rs.map(r => r.bottom)) - t }; }
// El logo de la portada arranca donde estaba la marquesina de la taquilla y crece hasta su lugar (el mismo elemento: sin cambio al final).
function vueloLogo(entrada, rM) {
  const logo = $('.marquesina .logo'); if (!logo || !logo.firstChild) return;
  const rango = document.createRange(); rango.selectNodeContents(logo); const rL = rango.getBoundingClientRect(), rB = logo.getBoundingClientRect();
  entrada.querySelector('.marquesina-e').style.visibility = 'hidden';
  const cxL = rL.left + rL.width / 2, cyL = rL.top + rL.height / 2, cxM = rM.left + rM.width / 2, cyM = rM.top + rM.height / 2, k = rM.width / rL.width;
  logo.style.animation = 'none'; logo.style.opacity = 1;
  logo.style.transformOrigin = `${cxL - rB.left}px ${cyL - rB.top}px`;
  logo.animate([{ transform: `translate(${cxM - cxL}px, ${cyM - cyL}px) scale(${k})` }, { transform: 'none' }],
    { duration: 1300, easing: 'cubic-bezier(.5, 0, .2, 1)' });
}

// ---------- Inicio ----------
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
// Sin boleto, la portada del álbum se ve sin pasar por la taquilla; las salas y la cartelera sí la piden.
function soloPortada() { return albumSalio() && !location.hash.replace(/^#\/?/, ''); }
function cerrarTaquilla() {
  const e = $('#entrada'); if (!e || !e.firstChild || e.classList.contains('fuera')) return;
  e.innerHTML = ''; e.classList.add('oculto'); document.body.style.overflow = ''; barra.style.opacity = 1;
}
function taquilla() {
  const e = $('#entrada'); if (!e || e.firstChild) return;
  e.classList.remove('oculto'); document.body.style.overflow = 'hidden'; barra.style.opacity = 0;
  const numero = String(Math.floor(1 + Math.random() * 9998)).padStart(4, '0');
  montarEntrada(e, { numero, alEntrar: l => {
    // Si otra pestaña ya guardó un boleto, se conserva con sus sellos.
    let previo = null; try { previo = JSON.parse(localStorage.getItem('cinema.boleto')); } catch (_) {}
    lang = l; boleto = previo ? { ...previo, lang: l } : { lang: l, numero, fecha: iso(new Date()) };
    evento(`taquilla-${l}`, `Rasgó el boleto (${l})`);
    localStorage.setItem('cinema.boleto', JSON.stringify(boleto));
    // Las letras de la marquesina de la taquilla se convierten en el logo de la portada.
    const letras = [...e.querySelectorAll('.marquesina-e span')], rM = letras.length ? caja(letras) : null;
    pintar(); document.body.style.overflow = ''; e.classList.add('fuera');
    if (rM && !quieto()) vueloLogo(e, rM);
    setTimeout(guiarBoleto, 300);
    barra.style.transition = 'opacity .5s ease'; barra.style.opacity = 1;
    setTimeout(() => sonido.ambiente(0.06, 3, 2, 5), 1500);
    setTimeout(() => e.remove(), 1300);
  } });
}
if (boleto || soloPortada()) pintar(); else taquilla();
