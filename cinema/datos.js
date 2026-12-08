// Datos de las doce funciones de CINEMA y textos del sitio en los dos idiomas.
// Una función sin fecha queda «en sombra»; con fecha futura es «próxima»; con fecha pasada, «estreno».
// `proxima: true` la muestra en Estrenos aunque todavía no tenga fecha.
// Sin anunciar: `asoma: true` deja intuir la figura; sin él, la función queda lejana (una rendija de luz).

export const ARTISTA = {
  spotify: 'https://open.spotify.com/artist/6UEfrWkCjg0P7Z7lK6RUz5',
  bandcamp: 'https://derekavila.bandcamp.com',
  instagram: 'https://www.instagram.com/darkitecht/',
  facebook: 'https://www.facebook.com/derekavilakeys',
  tiktok: 'https://www.tiktok.com/@derekavila21',
  correo: 'contacto@derekap.com',
};

export const FUNCIONES = [
  { n: 1, sala: 'I', slug: 'the-hall', titulo: 'The Hall', proxima: true },
  { n: 2, sala: 'II', slug: 'pearls', titulo: 'Pearls', asoma: true },
  { n: 3, sala: 'III', slug: 'the-stone', titulo: 'The Stone', asoma: true },
  {
    n: 4, sala: 'IV', slug: 'sherpa', titulo: 'Sherpa',
    fecha: '2026-12-14', duracion: 375,
    tagline: { es: 'Una llamada desde la cima', en: 'A call from the summit' },
    avance: 'avances/sherpa.mp3',
    // Antes del estreno, el pre-guardado; después, las tiendas.
    preguardado: 'https://distrokid.com/hyperfollow/derekavilapatterson/sherpa',
    enlaces: {},
  },
  { n: 5, sala: 'V', slug: 'the-maker', titulo: 'The Maker', proxima: true },
  { n: 6, sala: 'VI', slug: 'late-harvest', titulo: 'Late Harvest', asoma: true },
  { n: 7, sala: 'VII', slug: 'barricades', titulo: 'Barricades' },
  { n: 8, sala: 'VIII', slug: 'journey-through-the-seas', titulo: 'Journey Through The Seas' },
  { n: 9, sala: 'IX', slug: 'wasteland', titulo: 'Wasteland' },
  { n: 10, sala: 'X', slug: 'automata', titulo: 'Automata' },
  { n: 11, sala: 'XI', slug: 'shadow-figures', titulo: 'Shadow Figures' },
  { n: 12, sala: 'XII', slug: 'mirror-clock', titulo: 'Mirror Clock' },
];

export const TEXTOS = {
  es: {
    eligeIdioma: 'Elige el idioma de la función', tuBoleto: 'Tu boleto', rasga: 'Rasga el talón para entrar →',
    toca: 'O toca el boleto', empieza: 'Que empiece la función', admision: 'ADMISIÓN', entrada: 'Entrada general',
    idiomaSello: 'ESPAÑOL', lema: 'Doce funciones · Diez años', estrenos: 'ESTRENOS', verCartelera: 'Ver cartelera completa',
    cartelera: 'Cartelera completa', doceFunciones: 'DOCE FUNCIONES', desliza: 'Desliza para recorrer la cartelera',
    funcion: 'FUNCIÓN', duracion: 'DURACIÓN', proximaFuncion: 'PRÓXIMA FUNCIÓN', estreno: 'ESTRENO', ctaAvance: 'ESCUCHA EL AVANCE', ctaEscuchala: 'ESCÚCHALA', porAnunciar: 'FUNCIÓN POR ANUNCIAR',
    proximamente: 'Próximamente', volverCartelera: '← Cartelera', volverEstrenos: '← Estrenos', sala: 'SALA',
    avance: 'Avance', escuchala: 'Escúchala completa en', preguardala: 'Guárdala para el día del estreno',
    preguardar: 'Pre-guardar', creditos: 'CRÉDITOS', creditosTxt: ['Música, arreglos y producción', 'Derek Avila Patterson', 'One Minute Records'],
    escuchar: 'ESCUCHAR', seguir: 'SEGUIR', funciones: 'FUNCIONES', contacto: 'CONTACTO', prensa: 'Prensa y presentaciones',
    sonidoSi: 'Sonido', sonidoNo: 'Sin sonido', de: 'de', reproducir: 'Reproducir el avance', pausar: 'Pausar el avance',
    meses: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
    fechaLarga: (d, m, a) => `${d} de ${m} de ${a}`, minSeg: (m, s) => `${m} min ${s} s`,
  },
  en: {
    eligeIdioma: 'Choose your language', tuBoleto: 'Your ticket', rasga: 'Tear the stub to enter →',
    toca: 'Or tap the ticket', empieza: 'Let the show begin', admision: 'ADMIT ONE', entrada: 'General admission',
    idiomaSello: 'ENGLISH', lema: 'Twelve screenings · Ten years', estrenos: 'PREMIERES', verCartelera: 'See all screenings',
    cartelera: 'All screenings', doceFunciones: 'TWELVE SCREENINGS', desliza: 'Swipe through the screenings',
    funcion: 'SCREENING', duracion: 'RUNTIME', proximaFuncion: 'NEXT SCREENING', estreno: 'PREMIERES', ctaAvance: 'HEAR THE PREVIEW', ctaEscuchala: 'LISTEN', porAnunciar: 'SCREENING TO BE ANNOUNCED',
    proximamente: 'Coming soon', volverCartelera: '← Screenings', volverEstrenos: '← Premieres', sala: 'THEATER',
    avance: 'Preview', escuchala: 'Listen to the full piece on', preguardala: 'Save it for premiere day',
    preguardar: 'Pre-save', creditos: 'CREDITS', creditosTxt: ['Music, arrangements and production', 'Derek Avila Patterson', 'One Minute Records'],
    escuchar: 'LISTEN', seguir: 'FOLLOW', funciones: 'SCREENINGS', contacto: 'CONTACT', prensa: 'Press and bookings',
    sonidoSi: 'Sound', sonidoNo: 'Muted', de: 'of', reproducir: 'Play the preview', pausar: 'Pause the preview',
    meses: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    fechaLarga: (d, m, a) => `${m} ${d}, ${a}`, minSeg: (m, s) => `${m} min ${s} s`,
  },
};

// Estado de una función hoy: 'estreno' | 'proxima' | 'sombra'.
export function estado(f, hoy = new Date()) {
  if (!f.fecha) return f.proxima ? 'proxima' : 'sombra';
  const [a, m, d] = f.fecha.split('-').map(Number);
  return hoy >= new Date(a, m - 1, d) ? 'estreno' : 'proxima';
}
