// CINEMA — sellos del boleto: uno por función al escuchar su avance; el reverso del boleto y el aviso del sello.
import { FUNCIONES, TEXTOS, ALBUM, hoy } from './datos.js?v=33';
import { sonido } from './sonido.js?v=23';
import { evento } from './metricas.js?v=1';

const TXT = {
  es: { funciones: 'FUNCIONES', boton: 'Tu boleto', de: 'de', ayuda: 'Un sello por cada función: escucha su avance en la sala y sella tu boleto.',
    lugar: 'Tu boleto vive en este navegador: vuelve siempre desde aquí.', cerrar: 'Cerrar', sello: 'Sello',
    sellar: 'Sellar mi boleto', escucha: 'Escucha el avance para ganar su sello', escuchaOro: 'Escucha 20 segundos: si lo sellas hoy, tu sello es dorado', listo: 'Tu sello está listo',
    sellado: 'Sellado', verBoleto: 'Ver mi boleto',
    compartir: 'Comparte esta función', compartirOro: 'y tu sello se vuelve dorado', comparte: f => `Comparte ${f}`, tocaNegro: 'Toca un sello negro para volverlo dorado', copiado: 'Enlace copiado: tu sello ya es dorado', soloCopiado: 'Enlace copiado',
    mensaje: t => `Escucha el avance de ${t} en CINEMA, el nuevo álbum de Derek Avila Patterson.`, voltear: 'Toca el boleto para voltearlo',
    completo: 'Boleto completo.',
    premio: 'Mándame una captura por mensaje del 27 al 31 de diciembre y recibe una sorpresa.',
    reglas: 'Dorado si la sellas el día de su estreno. Con los 12 sellos, mándame una captura del 27 al 31 de diciembre y recibe una sorpresa.',
    reglasAlbum: 'Con los 12 sellos, mándame una captura a más tardar el 31 de diciembre y recibe una sorpresa.',
    premioOro: 'Los 12 sellos dorados: mándame una captura por mensaje del 27 al 31 de diciembre y recibe un premio especial.' },
  en: { funciones: 'SCREENINGS', boton: 'Your ticket', de: 'of', ayuda: 'One stamp per screening: listen to its preview in the theater and stamp your ticket.',
    lugar: 'Your ticket lives in this browser: always come back from here.', cerrar: 'Close', sello: 'Stamp',
    sellar: 'Stamp my ticket', escucha: 'Listen to the preview to earn its stamp', escuchaOro: 'Listen for 20 seconds: stamp it today and it turns gold', listo: 'Your stamp is ready',
    sellado: 'Stamped', verBoleto: 'See my ticket',
    compartir: 'Share this screening', compartirOro: 'and your stamp turns gold', comparte: f => `Share ${f}`, tocaNegro: 'Tap a black stamp to turn it gold', copiado: 'Link copied: your stamp is now gold', soloCopiado: 'Link copied',
    mensaje: t => `Listen to the preview of ${t} on CINEMA, the new album by Derek Avila Patterson.`, voltear: 'Tap the ticket to flip it',
    completo: 'Ticket complete.',
    premio: 'Send me a screenshot by DM between December 27 and 31 and get a surprise.',
    reglas: 'Gold if you stamp it on its premiere day. With all 12 stamps, send me a screenshot between December 27 and 31 and get a surprise.',
    reglasAlbum: 'With all 12 stamps, send me a screenshot by December 31 and get a surprise.',
    premioOro: 'All 12 gold stamps: send me a screenshot by DM between December 27 and 31 and get a special prize.' },
};

export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ORDEN = [...FUNCIONES].sort((a, b) => a.n - b.n);

function leer() { try { return JSON.parse(localStorage.getItem('cinema.boleto')) || null; } catch (_) { return null; } }
function guardar(b) { try { localStorage.setItem('cinema.boleto', JSON.stringify(b)); } catch (_) {} }

// Sellos del boleto guardado: { slug: 'AAAA-MM-DD' }.
export function sellos() { return leer()?.sellos || {}; }
// Dorado: sellado el día que se enciende la función (o hasta `doradoHasta`, si lo tiene).
const dorado = (f, fecha) => !!f.enciende && fecha >= f.enciende && fecha <= (f.doradoHasta || f.enciende);
// Dorado del boleto: del día, o recuperado al compartir la función (`dorados`: { slug: 'AAAA-MM-DD' }). El sello conserva su fecha.
const oroDe = (f, b) => { const fecha = b?.sellos?.[f.slug]; return !!fecha && (dorado(f, fecha) || !!b?.dorados?.[f.slug]); };
export function cuenta() { return Object.keys(sellos()).filter(s => ORDEN.some(f => f.slug === s)).length; }

export const tieneSello = f => !!sellos()[f.slug];
export const doradoHoy = f => dorado(f, iso(hoy()));
// Desde el día del álbum ya no hay estrenos: los sellos nuevos son negros.
const enAlbum = () => iso(hoy()) >= ALBUM.fecha;
// Compartir dora el sello hasta el último día del premio.
const compartirDora = () => iso(hoy()) <= ALBUM.finPremio;
// Texto de reglas bajo el boleto incompleto: con dorado antes del álbum; después, solo el premio hasta su fin.
const reglasDe = t => !enAlbum() ? t.reglas : iso(hoy()) <= ALBUM.finPremio ? t.reglasAlbum : '';
export const dorada = (f, fecha) => dorado(f, fecha);

// Pone el sello de la función si todavía no lo tiene. Devuelve true si es nuevo.
export function sellar(f, lang, { aviso = true } = {}) {
  const b = leer(); if (!b) return false;
  b.sellos = b.sellos || {};
  if (b.sellos[f.slug]) return false;
  b.sellos[f.slug] = iso(hoy()); guardar(b);
  const oro = dorado(f, b.sellos[f.slug]);
  evento(`sello-${f.slug}${oro ? '-oro' : ''}`, `Selló ${f.titulo}${oro ? ' (dorado)' : ''}`);
  if (aviso) avisar(f, b.sellos[f.slug], lang);
  document.dispatchEvent(new CustomEvent('cinema:sello'));
  return true;
}

// ---------- El boleto que te quedaste: el cuerpo, con el borde rasgado abajo (300 × 470) ----------
const BW = 300, BPY = 470;
// Borde roto fijo para cada boleto (sale de su número), de derecha a izquierda, para cerrar el papel.
function bordeRoto(numero) {
  let semilla = [...String(numero)].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
  const r = () => { semilla = (semilla * 1664525 + 1013904223) >>> 0; return semilla / 4294967296; };
  const f = [r() * 6, r() * 6, r() * 6], pts = [];
  for (let x = 0; x <= BW; x += 2.5) {
    let y = BPY + Math.sin(x * 0.045 + f[0]) * 1.2 + Math.sin(x * 0.13 + f[1]) * 0.7 + Math.sin(x * 0.37 + f[2]) * 0.4 + (r() - 0.5) * 1.6;
    if (x % 7.5 < 2.5) y += (r() < 0.5 ? -1 : 1) * 1.2;
    pts.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.reverse().map(p => 'L' + p).join(' ');
}
const papel = (id, numero) => `
    <filter id="${id}F" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7" result="t"/>
      <feColorMatrix in="t" type="matrix" values="0 0 0 0 .16  0 0 0 0 .13  0 0 0 0 .1  0 0 0 .55 0"/>
      <feComposite in2="SourceGraphic" operator="in"/>
    </filter>
    <clipPath id="${id}C"><path d="M0 0 H${BW} V${BPY} ${bordeRoto(numero)} Z"/></clipPath>
    <mask id="${id}M" maskUnits="userSpaceOnUse" x="-10" y="-10" width="${BW + 20}" height="${BPY + 20}">
      <rect x="-10" y="-10" width="${BW + 20}" height="${BPY + 20}" fill="#fff"/><circle cx="0" cy="${BPY}" r="12" fill="#000"/><circle cx="${BW}" cy="${BPY}" r="12" fill="#000"/></mask>`;
const fondoPapel = id => `<g mask="url(#${id}M)"><g clip-path="url(#${id}C)">
    <rect width="${BW}" height="${BPY + 6}" fill="var(--papel)"/><rect width="${BW}" height="${BPY + 6}" filter="url(#${id}F)" opacity=".5"/>
    <rect x="10" y="10" width="${BW - 20}" height="${BPY - 20}" fill="none" stroke="var(--tinta)" stroke-opacity=".55" stroke-width=".8"/>
    <rect x="15" y="15" width="${BW - 30}" height="${BPY - 30}" fill="none" stroke="var(--tinta)" stroke-opacity=".3" stroke-width=".8"/>`;

function sello(cx, cy, rom, fecha, oro, giro) {
  const col = oro ? '#8E6B2F' : 'var(--tinta)', op = oro ? 0.9 : 0.7, [, m, d] = fecha.split('-');
  return `<g transform="translate(${cx} ${cy}) rotate(${giro})" opacity="${op}">
    <circle r="28" fill="none" stroke="${col}" stroke-width="1.4"/><circle r="24" fill="none" stroke="${col}" stroke-width=".7"/>
    <text y="3.5" text-anchor="middle" font-family="Jost" font-weight="500" font-size="14" letter-spacing=".8" fill="${col}">${rom}</text>
    <text y="15" text-anchor="middle" font-family="Jost" font-size="7" letter-spacing=".5" fill="${col}">${+d} · ${m}</text></g>`;
}
function vacio(cx, cy, rom) {
  return `<circle cx="${cx}" cy="${cy}" r="26" fill="none" stroke="var(--tinta)" stroke-opacity=".3" stroke-width=".8" stroke-dasharray="2 3"/>
    <text x="${cx}" y="${cy + 4}" text-anchor="middle" font-family="Jost" font-weight="500" font-size="12" letter-spacing=".9" fill="var(--tinta)" fill-opacity=".35">${rom}</text>`;
}
// Reverso: el lugar de la estampa arriba, los 12 sellos en 4 × 3 y el número con la fecha de admisión.
// `caja`: viewBox; la taquilla pasa el del frente para que las dos caras coincidan.
export function svgReverso(b, lang, caja = '-12 -12 324 494') {
  const t = TXT[lang] || TXT.es, s = b?.sellos || {}, numero = b?.numero || '0000';
  const E = 100, EX = (BW - E) / 2, EY = 30;
  const lista = ORDEN.map((f, i) => {
    const cx = 45 + 70 * (i % 4), cy = 222 + 74 * Math.floor(i / 4), fecha = s[f.slug];
    return fecha ? `<g class="sello-f" data-f="${f.slug}">${sello(cx, cy, f.sala, fecha, oroDe(f, b), ((i * 37) % 21) - 10)}</g>` : vacio(cx, cy, f.sala);
  }).join('');
  const completo = ORDEN.every(f => s[f.slug]), perfecto = completo && ORDEN.every(f => oroDe(f, b));
  const [a, m, d] = (b?.fecha || iso(hoy())).split('-');
  const estampa = !completo ? '' : `<g class="estampa" filter="url(#rSombra)">
      <rect x="${EX}" y="${EY}" width="${E}" height="${E}" fill="${perfecto ? 'url(#rOro)' : '#F2EEE6'}"/>
      <image href="img/sticker-cinema.jpg" x="${EX + 4}" y="${EY + 4}" width="${E - 8}" height="${E - 8}" preserveAspectRatio="xMidYMid slice"/>
      ${perfecto ? `<rect class="brillo" x="${EX + 1}" y="${EY + 1}" width="${E - 2}" height="${E - 2}" fill="none" stroke="#FFF8E2" stroke-width="2.5" pathLength="100" stroke-dasharray="22 78" opacity="0"/>` : ''}</g>`;
  return `<svg class="reverso" viewBox="${caja}" role="img" aria-label="${t.funciones}: ${Object.keys(s).length} ${t.de} 12">
  <defs>${papel('rv', numero)}
    <filter id="rSombra" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="1" stdDeviation="1" flood-color="#000" flood-opacity=".3"/></filter>
    <linearGradient id="rOro" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#E8D29A"/><stop offset=".45" stop-color="#B89A6A"/><stop offset=".7" stop-color="#F4E6C0"/><stop offset="1" stop-color="#9C7A3E"/></linearGradient>
  </defs>
  ${fondoPapel('rv')}
    <rect x="${EX}" y="${EY}" width="${E}" height="${E}" fill="var(--tinta)" fill-opacity=".05" stroke="var(--tinta)" stroke-opacity=".35" stroke-width=".8" stroke-dasharray="3 3"/>
    <text x="${BW / 2}" y="${EY + E / 2 + 2}" text-anchor="middle" font-family="Jost" font-weight="500" font-size="13" letter-spacing="3.9" dx="1.9" fill="var(--tinta)" fill-opacity=".4">CINEMA</text>
    <text x="${BW / 2}" y="${EY + E / 2 + 14}" text-anchor="middle" font-family="Jost" font-size="5.2" letter-spacing="1.1" dx=".5" fill="var(--tinta)" fill-opacity=".35">DEREK AVILA PATTERSON</text>
    ${estampa}
    <path d="M30 ${EY + E + 22}H${BW - 30}" stroke="var(--tinta)" stroke-opacity=".3" stroke-width=".8"/>
    <text x="${BW / 2}" y="${EY + E + 44}" text-anchor="middle" font-family="Jost" font-weight="500" font-size="10" letter-spacing="1.6" dx=".8" fill="var(--tinta)">${t.funciones}</text>
    ${lista}
    <text x="${BW / 2}" y="${BPY - 34}" text-anchor="middle" font-family="Jost" font-size="10" letter-spacing="1" fill="var(--tinta)" fill-opacity=".75">Nº ${esc(numero)}  ·  ${+d} · ${m} · ${a}</text>
  </g></g>
</svg>`;
}
// Frente del cuerpo: lo que se ve al voltear el boleto (con el sello del idioma de la entrada).
export function svgFrente(b, lang) {
  const T = TEXTOS[lang] || TEXTOS.es, numero = b?.numero || '0000', [a, m, d] = (b?.fecha || iso(hoy())).split('-');
  return `<svg class="frente" viewBox="-12 -12 324 494" role="img" aria-label="CINEMA · Nº ${esc(numero)}">
  <defs>${papel('fr', numero)}</defs>
  ${fondoPapel('fr')}
    <text x="${BW / 2}" y="78" text-anchor="middle" font-family="Jost" font-weight="500" font-size="11" letter-spacing="1.8" dx=".9" fill="var(--tinta)">${T.admision}</text>
    <text x="${BW / 2}" y="170" text-anchor="middle" font-family="Jost" font-weight="500" font-size="44" letter-spacing="13" dx="6.5" fill="var(--tinta)">CINEMA</text>
    <text x="${BW / 2}" y="208" text-anchor="middle" font-family="Spectral" font-weight="300" font-style="italic" font-size="15" fill="var(--tinta)" fill-opacity=".85">${T.lema}</text>
    <path d="M70 250 H140 M160 250 H230" stroke="var(--tinta)" stroke-opacity=".5"/><path d="M150 244 L156 250 L150 256 L144 250 Z" fill="var(--tinta)" fill-opacity=".7"/>
    <text x="${BW / 2}" y="314" text-anchor="middle" font-family="Jost" font-size="13" letter-spacing="1" fill="var(--tinta)" fill-opacity=".8">Nº ${esc(numero)}</text>
    <g transform="translate(196 392) rotate(-14)">
      <circle r="54" fill="none" stroke="var(--sello)" stroke-opacity=".75" stroke-width="1.5"/><circle r="47" fill="none" stroke="var(--sello)" stroke-opacity=".75" stroke-width=".8"/>
      <text y="2" text-anchor="middle" font-family="Jost" font-weight="500" font-size="13" letter-spacing="1.6" dx=".8" fill="var(--sello)" fill-opacity=".85">${T.idiomaSello}</text>
      <text y="20" text-anchor="middle" font-family="Jost" font-size="9" letter-spacing=".6" fill="var(--sello)" fill-opacity=".75">${d} · ${m} · ${a}</text></g>
  </g></g>
</svg>`;
}

// ---------- Ventana del boleto ----------
export function abrirBoleto(lang, estampa = null, nota = null) {
  const t = TXT[lang] || TXT.es, b = leer(); if (!b) return;
  const s = b.sellos || {}, n = ORDEN.filter(f => s[f.slug]).length;
  const completo = n === 12, perfecto = completo && ORDEN.every(f => oroDe(f, b));
  const recien = completo && !!estampa;
  // Sellos negros que todavía se pueden dorar al compartir.
  const negros = compartirDora() ? ORDEN.filter(f => s[f.slug] && !oroDe(f, b)) : [];
  const capa = document.createElement('div'); capa.className = 'boleto-capa';
  capa.setAttribute('role', 'dialog'); capa.setAttribute('aria-modal', 'true'); capa.setAttribute('aria-label', t.boton);
  capa.innerHTML = `<div class="boleto-ventana">
      <button class="cerrar" type="button" aria-label="${t.cerrar}">×</button>
      <button type="button" class="volteo" aria-label="${t.voltear}"><span class="cara dorso">${svgReverso(b, lang)}</span><span class="cara frente">${svgFrente(b, lang)}</span></button>
      ${negros.length ? '<div class="dorar"></div>' : `<p class="voltear-pista">${t.voltear}</p>`}
      <p class="cuenta${recien ? ' oculto' : ''}">${completo ? t.completo : `${n} ${t.de} 12`}</p>
      ${negros.length && !completo ? '' : `<p class="ayuda italica${recien ? ' oculto' : ''}">${completo ? (perfecto ? t.premioOro : t.premio) : t.ayuda}</p>`}
      ${completo || !reglasDe(t) ? '' : `<p class="reglas">${reglasDe(t)}</p>`}
      ${nota ? `<p class="nota">${esc(nota)}</p>` : ''}<p class="lugar">${t.lugar}</p>
    </div>`;
  const cerrar = () => { capa.classList.remove('vista'); setTimeout(() => capa.remove(), 300); removeEventListener('keydown', tecla); };
  const tecla = e => { if (e.key === 'Escape') cerrar(); };
  capa.addEventListener('click', e => { if (e.target === capa || e.target.closest('.cerrar')) cerrar(); });
  const elegir = negros.length ? montarDorar(capa, negros, lang) : null;
  capa.querySelector('.volteo').addEventListener('click', e => {
    const g = e.target.closest('.sello-f.negro');
    if (g && elegir) { elegir(g.dataset.f); return; }
    e.currentTarget.classList.toggle('volteado');
  });
  if (elegir && negros.includes(estampa)) elegir(estampa.slug);
  addEventListener('keydown', tecla);
  // Si ya había un boleto abierto (al dorar desde él), el nuevo toma su lugar sin fundido.
  const previo = document.querySelector('.boleto-capa');
  document.body.appendChild(capa);
  if (previo) { capa.classList.add('vista'); document.querySelectorAll('.boleto-capa').forEach(c => { if (c !== capa) c.remove(); }); }
  else requestAnimationFrame(() => capa.classList.add('vista'));
  capa.querySelector('.cerrar').focus();
  if (estampa) estamparEnBoleto(capa, estampa, recien);
}

// Los sellos negros del boleto se pueden tocar: el elegido muestra su botón de compartir. Devuelve la función que elige uno.
function montarDorar(capa, negros, lang) {
  const t = TXT[lang] || TXT.es, caja = capa.querySelector('.dorar');
  negros.forEach(f => {
    const g = capa.querySelector(`.sello-f[data-f="${f.slug}"]`), c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    g.classList.add('negro'); c.setAttribute('r', 32); c.setAttribute('class', 'toque'); g.firstElementChild.appendChild(c);
  });
  caja.innerHTML = `<p class="toca-negro">${t.tocaNegro}</p>`;
  return slug => {
    const f = negros.find(x => x.slug === slug); if (!f) return;
    capa.querySelectorAll('.sello-f.negro').forEach(g => g.classList.toggle('elegido', g.dataset.f === slug));
    caja.innerHTML = `<button type="button" class="compartir"><b>${esc(t.comparte(f.titulo))}</b><small>${t.compartirOro}</small></button>`;
    caja.querySelector('.compartir').addEventListener('click', () => compartir(f, lang));
  };
}

// El sello de la función cae sobre su lugar del boleto ya abierto, como el del idioma en la taquilla.
function estamparEnBoleto(capa, f, recien = false) {
  const g = capa.querySelector(`.sello-f[data-f="${f.slug}"]`); if (!g) return;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const est = recien ? capa.querySelector('.estampa') : null;
  if (est) est.style.opacity = 0;
  const alFinal = () => { if (est) pegarEstampa(capa, est, quieto); };
  g.style.opacity = 0;
  setTimeout(() => {
    sonido.tocarCuandoListo('sello', { gain: 0.9 });
    if (quieto) { g.style.opacity = ''; alFinal(); return; }
    g.animate([{ transform: 'scale(1.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }],
      { duration: 220, easing: 'cubic-bezier(.5, 0, 1, 1)' }).finished.then(() => {
      g.style.opacity = '';
      capa.querySelector('.volteo')?.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(2px)' }, { transform: 'translateY(0)' }], { duration: 160, easing: 'ease-out' });
      alFinal();
    }).catch(() => { g.style.opacity = ''; alFinal(); });
  }, quieto ? 150 : 520);
}

// Boleto recién completo: la estampa de CINEMA se pega en su cuadro, el marco dorado brilla y aparece el aviso.
function pegarEstampa(capa, est, quieto) {
  const avisos = () => capa.querySelectorAll('.cuenta.oculto, .ayuda.oculto').forEach(p => p.classList.remove('oculto'));
  if (quieto) { est.style.opacity = ''; setTimeout(avisos, 300); return; }
  setTimeout(() => {
    est.style.opacity = '';
    est.animate([
      { transform: 'translate(-6px, -40px) rotate(-14deg) scale(1.25)', opacity: 0 },
      { transform: 'translate(0, 3px) rotate(2deg) scale(.98)', opacity: 1, offset: .7 },
      { transform: 'none', opacity: 1 }],
      { duration: 620, easing: 'cubic-bezier(.2, .7, .3, 1)' }).finished.then(() => {
      sonido.tocarCuandoListo('sello', { gain: 0.5 });
      const brillo = est.querySelector('.brillo');
      brillo?.animate([{ strokeDashoffset: 100, opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .8 }, { strokeDashoffset: 0, opacity: 0 }],
        { duration: 1100, easing: 'ease-in-out' });
      setTimeout(avisos, brillo ? 700 : 300);
    }).catch(() => { est.style.opacity = ''; avisos(); });
  }, 700);
}

// ---------- Aviso al ganar un sello ----------
function avisar(f, fecha, lang) {
  const t = TXT[lang] || TXT.es, oro = dorado(f, fecha);
  document.querySelector('.aviso-sello')?.remove();
  const a = document.createElement('button'); a.type = 'button'; a.className = 'aviso-sello' + (oro ? ' oro' : '');
  a.innerHTML = `<svg viewBox="-30 -30 60 60" aria-hidden="true"><circle r="27" fill="none" stroke="currentColor" stroke-width="1.6"/><circle r="22" fill="none" stroke="currentColor" stroke-width=".8"/>
    <text y="5" text-anchor="middle" font-family="Jost" font-weight="500" font-size="15" fill="currentColor">${f.sala}</text></svg>
    <span><b>${t.sello} ${f.sala} · ${esc(f.titulo)}</b></span>`;
  a.addEventListener('click', () => { a.remove(); abrirBoleto(lang); });
  document.body.appendChild(a);
  requestAnimationFrame(() => a.classList.add('vista'));
  setTimeout(() => { a.classList.remove('vista'); setTimeout(() => a.remove(), 400); }, 5000);
}

export const textoBoton = lang => (TXT[lang] || TXT.es).boton;

// ---------- Sellar en la sala: el sello se dibuja mientras escuchas; a los 20 s, el botón ----------
const ESCUCHA = 20, CIRC = 2 * Math.PI * 25;
export function montarSellar(caja, f, audio, lang) {
  const t = TXT[lang] || TXT.es;
  let oido = 0, previo = null;
  const pintar = () => {
    const fecha = sellos()[f.slug];
    if (fecha) {
      const oro = oroDe(f, leer()), [, m, d] = fecha.split('-');
      clases(caja, { sellado: true, listo: false, oro, estampando: false });
      caja.innerHTML = `<div class="marca">${marcaSvg(f.sala, 1, true)}</div>
        <div class="texto"><b>${t.sellado} · ${+d} · ${m}</b><button type="button" class="ver">${t.verBoleto}</button></div>
        <button type="button" class="compartir"><b>${t.compartir}</b>${oro || !compartirDora() ? '' : `<small>${t.compartirOro}</small>`}</button>`;
      caja.querySelector('.ver').addEventListener('click', () => abrirBoleto(lang));
      caja.querySelector('.compartir').addEventListener('click', e => compartir(f, lang, e.currentTarget));
      return;
    }
    const p = Math.min(1, oido / ESCUCHA), listo = p >= 1, oro = doradoHoy(f);
    clases(caja, { sellado: false, listo, oro });
    caja.innerHTML = `<button type="button" class="boton-sellar" ${listo ? '' : 'disabled'}>
        <span class="marca">${marcaSvg(f.sala, p, false)}</span>
        <span class="texto"><b>${t.sellar}</b><small>${listo ? t.listo : oro ? t.escuchaOro : t.escucha}</small></span></button>`;
    if (listo) caja.querySelector('button').addEventListener('click', () => estampar(caja, f, lang, pintar));
  };
  audio.addEventListener('timeupdate', () => {
    const c = audio.currentTime;
    if (previo != null && !audio.paused && c > previo && c - previo < 1.5) { const antes = oido; oido += c - previo;
      if (!tieneSello(f) && (Math.floor(oido) !== Math.floor(antes) || (antes < ESCUCHA && oido >= ESCUCHA))) pintar(); }
    previo = c;
  });
  audio.addEventListener('seeking', () => { previo = null; });
  document.addEventListener('cinema:sello', () => { if (caja.isConnected) pintar(); });
  pintar();
}
// Sellar: se guarda el sello y se abre el boleto para estamparlo en su lugar.
function estampar(caja, f, lang, pintar) {
  sonido.iniciar();
  sellar(f, lang, { aviso: false }); pintar();
  abrirBoleto(lang, f);
}
// Compartir la sala de una función: al elegir a dónde (o al copiar el enlace), su sello normal se vuelve dorado hasta el
// último día del premio. Con el sello ya dorado, o después de ese día, solo se comparte.
async function compartir(f, lang, boton) {
  const t = TXT[lang] || TXT.es, url = new URL(`sala/${f.slug}/`, location.origin + location.pathname).href;
  let copiado = false;
  if (navigator.share) {
    try { await navigator.share({ title: `CINEMA · ${f.titulo}`, text: t.mensaje(f.titulo), url }); }
    catch (e) { if (e?.name === 'AbortError') return; copiado = await copiar(url); if (!copiado) return; }
  } else { copiado = await copiar(url); if (!copiado) return; }
  if (compartirDora() && !oroDe(f, leer())) { dorar(f, lang, copiado ? t.copiado : null); return; }
  evento(`compartido-${f.slug}`, `Compartió ${f.titulo}`);
  const b = copiado && boton?.querySelector('b'); if (!b) return;
  b.textContent = t.soloCopiado; setTimeout(() => { b.textContent = t.compartir; }, 2500);
}
async function copiar(url) { try { await navigator.clipboard.writeText(url); return true; } catch (_) { return false; } }
function dorar(f, lang, nota) {
  const b = leer(); if (!b?.sellos?.[f.slug] || oroDe(f, b)) return;
  b.dorados = { ...(b.dorados || {}), [f.slug]: iso(hoy()) }; guardar(b);
  evento(`dorado-compartido-${f.slug}`, `Compartió ${f.titulo} (sello dorado)`);
  document.dispatchEvent(new CustomEvent('cinema:sello'));
  abrirBoleto(lang, f, nota);
}
const clases = (el, m) => Object.entries(m).forEach(([k, v]) => el.classList.toggle(k, v));
// Sello de la sala: anillo punteado que se completa con lo escuchado (p de 0 a 1); `hecho` = estampado.
function marcaSvg(rom, p, hecho) {
  return `<svg viewBox="-32 -32 64 64" aria-hidden="true">
    ${hecho ? '' : `<circle r="25" class="base"/>`}
    <circle r="25" class="avance" stroke-dasharray="${(CIRC * p).toFixed(1)} ${CIRC.toFixed(1)}" transform="rotate(-90)"/>
    ${hecho || p >= 1 ? '<circle r="21" class="interior"/>' : ''}
    <text y="5" text-anchor="middle">${rom}</text></svg>`;
}
// Marca chica en la esquina del cartel: punteada si falta su sello; estampada si ya lo tiene.
export function marcaCartel(f) {
  const fecha = sellos()[f.slug];
  return `<span class="marca-cartel ${fecha ? 'hecha' + (oroDe(f, leer()) ? ' oro' : '') : 'pendiente'}" aria-hidden="true">${marcaSvg(f.sala, fecha ? 1 : 0, !!fecha)}</span>`;
}
