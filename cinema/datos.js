// Datos de las doce funciones de CINEMA y textos del sitio en los dos idiomas.
// Una función sin fecha queda «en sombra»; con fecha futura es «próxima»; con fecha pasada, «estreno».
// `proxima: true` la muestra en Estrenos aunque todavía no tenga fecha.
// Sin anunciar: `asoma: true` deja intuir la figura; sin él, la función queda lejana (una rendija de luz).
// La fecha de una función cuenta desde ANUNCIO; antes, la función sigue como si no la tuviera.
// `enciende`: el día en que el cartel se ilumina (calendario de adviento), aunque el estreno sea después.
// `sinopsis`: una frase corta por idioma; el cartel la muestra el día antes de encenderse.
// `?hoy=AAAA-MM-DD` en la dirección simula otro día, para revisar el calendario (solo en local).

export const ANUNCIO = '2026-12-14';
const local = iso => { const [a, m, d] = iso.split('-').map(Number); return new Date(a, m - 1, d); };
// Solo en local (localhost, 127.0.0.1): en el sitio publicado, `?hoy` no hace nada.
const enLocal = (() => { try { return ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname); } catch { return false; } })();
const simulado = (() => { try { if (!enLocal) return null; const q = new URLSearchParams(location.search).get('hoy'); return /^\d{4}-\d{2}-\d{2}$/.test(q || '') ? local(q) : null; } catch { return null; } })();
export const hoy = () => simulado || new Date();

export const ARTISTA = {
  spotify: 'https://open.spotify.com/artist/6UEfrWkCjg0P7Z7lK6RUz5',
  bandcamp: 'https://derekavila.bandcamp.com',
  instagram: 'https://www.instagram.com/darkitecht/',
  facebook: 'https://www.facebook.com/derekavilakeys',
  tiktok: 'https://www.tiktok.com/@derekavila21',
  correo: 'contacto@derekap.com',
};

export const FUNCIONES = [
  { n: 1, sala: 'I', slug: 'the-hall', titulo: 'The Hall', fecha: '2026-12-28', enciende: '2026-12-24', proxima: true, sinopsis: { es: 'Una guerrera bajo el casco.', en: 'A warrior beneath the helmet.' } },
  { n: 2, sala: 'II', slug: 'pearls', titulo: 'Pearls', fecha: '2026-12-28', enciende: '2026-12-19', asoma: true, duracion: 337, sinopsis: { es: 'Una perla negra donde no debería estar.', en: 'A black pearl where it shouldn\'t be.' }, avance: 'avances/pearls.mp3' },
  { n: 3, sala: 'III', slug: 'the-stone', titulo: 'The Stone', fecha: '2026-12-28', enciende: '2026-12-26', asoma: true, sinopsis: { es: 'Una piedra que cambia a quien la encuentra.', en: 'A stone that changes whoever finds it.' } },
  {
    n: 4, sala: 'IV', slug: 'sherpa', titulo: 'Sherpa',
    fecha: '2026-12-14', enciende: '2026-12-14', doradoHasta: '2026-12-16', duracion: 375,
    tagline: { es: 'Una llamada desde la cima', en: 'A call from the summit' },
    avance: 'avances/sherpa.mp3',
    // Antes del estreno, el pre-guardado; después, las tiendas.
    preguardado: 'https://distrokid.com/hyperfollow/derekavilapatterson/sherpa',
    enlaces: {
      Spotify: 'https://open.spotify.com/album/7KgdHkaNiMErSyeFxEF76u',
      'Apple Music': 'https://music.apple.com/album/sherpa/6843823561',
      'YouTube Music': 'https://music.youtube.com/playlist?list=OLAK5uy_mqYCraKhROTMRBhutLPd06S_fZvMb__7A',
      Deezer: 'https://www.deezer.com/album/1163700142',
    },
  },
  { n: 5, sala: 'V', slug: 'the-maker', titulo: 'The Maker', fecha: '2026-12-28', enciende: '2026-12-17', proxima: true, duracion: 181, avance: 'avances/the-maker.mp3', sinopsis: { es: 'Un taller siempre iluminado.', en: 'A workshop where the light never goes out.' } },
  { n: 6, sala: 'VI', slug: 'late-harvest', titulo: 'Late Harvest', fecha: '2026-12-28', enciende: '2026-12-18', asoma: true, duracion: 331, sinopsis: { es: 'Una aldea, una noche, un silencio.', en: 'One village, one night, one silence.' }, avance: 'avances/late-harvest.mp3' },
  { n: 7, sala: 'VII', slug: 'barricades', titulo: 'Barricades', fecha: '2026-12-28', enciende: '2026-12-23', sinopsis: { es: 'Detonaciones que se acercan.', en: 'Blasts drawing closer.' } },
  { n: 8, sala: 'VIII', slug: 'journey-through-the-seas', titulo: 'Journey Through The Seas', fecha: '2026-12-28', enciende: '2026-12-25', sinopsis: { es: 'Sin mapa, con las estrellas.', en: 'No map, only the stars.' } },
  { n: 9, sala: 'IX', slug: 'wasteland', titulo: 'Wasteland', fecha: '2026-12-28', enciende: '2026-12-22', sinopsis: { es: 'Polvo y silencio.', en: 'Dust and silence.' } },
  { n: 10, sala: 'X', slug: 'automata', titulo: 'Automata', fecha: '2026-12-28', enciende: '2026-12-21', sinopsis: { es: 'Una máquina que parece pensar.', en: 'A machine that seems to think.' }, avance: 'avances/automata.mp3' },
  { n: 11, sala: 'XI', slug: 'shadow-figures', titulo: 'Shadow Figures', fecha: '2026-12-28', enciende: '2026-12-20', sinopsis: { es: 'Pasen y vean.', en: 'Step right up.' }, avance: 'avances/shadow-figures.mp3' },
  { n: 12, sala: 'XII', slug: 'mirror-clock', titulo: 'Mirror Clock', fecha: '2026-12-28', enciende: '2026-12-27', sinopsis: { es: 'Del otro lado del reloj.', en: 'On the other side of the clock.' } },
];

export const TEXTOS = {
  es: {
    eligeIdioma: 'Elige el idioma de la función', seEnciende: 'AVANCE', manana: 'MAÑANA', hoyTxt: 'HOY', estrenoBanda: 'ESTRENO', boletoAqui: 'Tu boleto vive aquí', tuBoleto: 'Tu boleto', rasga: 'Rasga el talón para entrar ↓',
    toca: 'O toca el boleto', empieza: 'Que empiece la función', admision: 'ADMISIÓN', entrada: 'Entrada general',
    idiomaSello: 'ESPAÑOL', lema: 'Doce funciones · Diez años', estrenos: 'ESTRENOS', verCartelera: 'Ver cartelera completa',
    cartelera: 'Cartelera completa', doceFunciones: 'DOCE FUNCIONES', desliza: 'Desliza para recorrer la cartelera',
    funcion: 'FUNCIÓN', duracion: 'DURACIÓN', proximaFuncion: 'PRÓXIMA FUNCIÓN', estreno: 'EN CARTELERA', ctaAvance: 'ESCUCHA EL AVANCE', ctaEscuchala: 'ESCÚCHALA', porAnunciar: 'FUNCIÓN POR ANUNCIAR',
    proximamente: 'Próximamente', volverCartelera: '← Cartelera', volverEstrenos: '← Estrenos', sala: 'SALA',
    avance: 'Avance', escuchala: 'Escúchala completa en', preguardala: 'Guárdala para el día del estreno',
    preguardar: 'Pre-guardar', creditos: 'CRÉDITOS', creditosTxt: ['Música, arreglos y producción', 'Derek Avila Patterson', 'One Minute Records'],
    escuchar: 'ESCUCHAR', seguir: 'SEGUIR', funciones: 'FUNCIONES', contacto: 'CONTACTO', prensa: 'Prensa y presentaciones',
    sonidoSi: 'Sonido', sonidoNo: 'Sin sonido', de: 'de', reproducir: 'Reproducir el avance', pausar: 'Pausar el avance',
    meses: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
    fechaLarga: (d, m, a) => `${d} de ${m} de ${a}`, minSeg: (m, s) => `${m} min ${s} s`,
  },
  en: {
    eligeIdioma: 'Choose your language', seEnciende: 'PREVIEW', manana: 'TOMORROW', hoyTxt: 'TODAY', estrenoBanda: 'PREMIERE', boletoAqui: 'Your ticket lives here', tuBoleto: 'Your ticket', rasga: 'Tear the stub to enter ↓',
    toca: 'Or tap the ticket', empieza: 'Let the show begin', admision: 'ADMIT ONE', entrada: 'General admission',
    idiomaSello: 'ENGLISH', lema: 'Twelve screenings · Ten years', estrenos: 'PREMIERES', verCartelera: 'See what\'s showing',
    cartelera: 'Now Showing', doceFunciones: 'TWELVE SCREENINGS', desliza: 'Swipe through the screenings',
    funcion: 'SCREENING', duracion: 'RUNTIME', proximaFuncion: 'NEXT SCREENING', estreno: 'IN THEATERS', ctaAvance: 'HEAR THE PREVIEW', ctaEscuchala: 'LISTEN', porAnunciar: 'SCREENING TO BE ANNOUNCED',
    proximamente: 'Coming soon', volverCartelera: '← Now Showing', volverEstrenos: '← Premieres', sala: 'THEATER',
    avance: 'Preview', escuchala: 'Listen to the full piece on', preguardala: 'Save it for premiere day',
    preguardar: 'Pre-save', creditos: 'CREDITS', creditosTxt: ['Music, arrangements and production', 'Derek Avila Patterson', 'One Minute Records'],
    escuchar: 'LISTEN', seguir: 'FOLLOW', funciones: 'SCREENINGS', contacto: 'CONTACT', prensa: 'Press and bookings',
    sonidoSi: 'Sound', sonidoNo: 'Muted', de: 'of', reproducir: 'Play the preview', pausar: 'Pause the preview',
    meses: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    fechaLarga: (d, m, a) => `${m} ${d}, ${a}`, minSeg: (m, s) => `${m} min ${s} s`,
  },
};

// Estado de una función hoy: 'estreno' | 'proxima' | 'sombra'.
export function estado(f, h = hoy()) {
  if (!f.fecha || (f.enciende && h < local(ANUNCIO))) return f.proxima ? 'proxima' : 'sombra';
  return h >= local(f.fecha) ? 'estreno' : 'proxima';
}

// Si el cartel ya se encendió (su día de adviento llegó).
export const encendida = (f, h = hoy()) => !!f.enciende && h >= local(f.enciende);
