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
const enLocal = (() => { try { return (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) || location.hostname.endsWith('.local')); } catch { return false; } })();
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

// El álbum completo: desde `fecha`, la portada invita a escucharlo. `enlaces` se llenan cuando las tiendas lo publiquen.
// `finPremio`: último día para mandar la captura del boleto completo. `preguardado`: el pre-save del álbum, que cada
// sala sin pre-save propio muestra hasta `fecha`.
export const ALBUM = { fecha: '2026-12-28', finPremio: '2026-12-31', enlaces: {
    Spotify: 'https://open.spotify.com/album/6fckTaxCfYbAcs0kg1mzgt',
    'Apple Music': 'https://music.apple.com/album/cinema/6850791615',
    'YouTube Music': 'https://music.youtube.com/playlist?list=OLAK5uy_k3UopmNQQ4ujQmxDJGw0Wg2ZAZX4Y1yp4',
    Deezer: 'https://www.deezer.com/album/1175772431',
  },
  preguardado: 'https://distrokid.com/hyperfollow/derekavilapatterson/cinema' };

export const FUNCIONES = [
  { n: 1, sala: 'I', slug: 'the-hall', titulo: 'The Hall', fecha: '2026-12-28', enciende: '2026-12-24', proxima: true, sinopsis: { es: 'Una guerrera bajo el casco.', en: 'A warrior beneath the helmet.' }, avance: 'avances/the-hall.mp3',
    enlaces: { Spotify: 'https://open.spotify.com/track/0QVi6Qa4vjdwXPgNPrDNKZ', 'Apple Music': 'https://music.apple.com/album/the-hall/6850791615?i=6850791616', 'YouTube Music': 'https://music.youtube.com/watch?v=mpLkHQWyl3c', Deezer: 'https://www.deezer.com/track/4494915021' } },
  { n: 2, sala: 'II', slug: 'pearls', titulo: 'Pearls', fecha: '2026-12-28', enciende: '2026-12-19', asoma: true, duracion: 337, sinopsis: { es: 'Una perla negra donde no debería estar.', en: 'A black pearl where it shouldn\'t be.' }, avance: 'avances/pearls.mp3',
    enlaces: { Spotify: 'https://open.spotify.com/track/2dnb8ylvHKwx4f0ABRACH5', 'Apple Music': 'https://music.apple.com/album/pearls/6850791615?i=6850791617', 'YouTube Music': 'https://music.youtube.com/watch?v=Hh0bmHB9O1c', Deezer: 'https://www.deezer.com/track/4494915041' } },
  { n: 3, sala: 'III', slug: 'the-stone', titulo: 'The Stone', fecha: '2026-12-28', enciende: '2026-12-26', asoma: true, sinopsis: { es: 'Una piedra que cambia a quien la encuentra.', en: 'A stone that changes whoever finds it.' }, avance: 'avances/the-stone.mp3',
    enlaces: { Spotify: 'https://open.spotify.com/track/5how0MzIrJyJTdamkrnbzw', 'Apple Music': 'https://music.apple.com/album/the-stone/6850791615?i=6850791618', 'YouTube Music': 'https://music.youtube.com/watch?v=KQdZ-j_Uo4E', Deezer: 'https://www.deezer.com/track/4494915051' } },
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
  { n: 5, sala: 'V', slug: 'the-maker', titulo: 'The Maker', fecha: '2026-12-28', enciende: '2026-12-17', proxima: true, duracion: 170, avance: 'avances/the-maker.mp3', sinopsis: { es: 'Un taller siempre iluminado.', en: 'A workshop where the light never goes out.' },
    enlaces: { Spotify: 'https://open.spotify.com/track/7fbyn10r39aAPy0cmCPhEn', 'Apple Music': 'https://music.apple.com/album/the-maker/6850791615?i=6850791620', 'YouTube Music': 'https://music.youtube.com/watch?v=_UZwsobN5tA', Deezer: 'https://www.deezer.com/track/4494915081' } },
  { n: 6, sala: 'VI', slug: 'late-harvest', titulo: 'Late Harvest', fecha: '2026-12-28', enciende: '2026-12-18', asoma: true, duracion: 331, sinopsis: { es: 'Una aldea, una noche, un silencio.', en: 'One village, one night, one silence.' }, avance: 'avances/late-harvest.mp3',
    enlaces: { Spotify: 'https://open.spotify.com/track/5ErjgMGBpRF7mV6AHZRP8o', 'Apple Music': 'https://music.apple.com/album/late-harvest/6850791615?i=6850791622', 'YouTube Music': 'https://music.youtube.com/watch?v=Z8hOyT7Iks0', Deezer: 'https://www.deezer.com/track/4494915091' } },
  { n: 7, sala: 'VII', slug: 'barricades', titulo: 'Barricades', fecha: '2026-12-28', enciende: '2026-12-23', sinopsis: { es: 'Detonaciones que se acercan.', en: 'Blasts drawing closer.' }, avance: 'avances/barricades.mp3',
    enlaces: { Spotify: 'https://open.spotify.com/track/3ALILuuFttaqkGmJxC0egi', 'Apple Music': 'https://music.apple.com/album/barricades/6850791615?i=6850791623', 'YouTube Music': 'https://music.youtube.com/watch?v=coyQjAgRaCk', Deezer: 'https://www.deezer.com/track/4494915121' } },
  { n: 8, sala: 'VIII', slug: 'journey-through-the-seas', titulo: 'Journey Through The Seas', invitados: 'Armida Patterson', fecha: '2026-12-28', enciende: '2026-12-25', sinopsis: { es: 'Sin mapa, con las estrellas.', en: 'No map, only the stars.' }, avance: 'avances/journey-through-the-seas.mp3',
    enlaces: { Spotify: 'https://open.spotify.com/track/6imaBno7y9Q39VrR3d7mGt', 'Apple Music': 'https://music.apple.com/album/journey-through-the-seas/6850791615?i=6850791624', 'YouTube Music': 'https://music.youtube.com/watch?v=Cukh7lJFM6U', Deezer: 'https://www.deezer.com/track/4494915141' } },
  { n: 9, sala: 'IX', slug: 'wasteland', titulo: 'Wasteland', fecha: '2026-12-28', enciende: '2026-12-22', sinopsis: { es: 'Polvo y silencio.', en: 'Dust and silence.' }, avance: 'avances/wasteland.mp3',
    enlaces: { Spotify: 'https://open.spotify.com/track/2ymQiKzLlfQ9WhRFPYSuRr', 'Apple Music': 'https://music.apple.com/album/wasteland/6850791615?i=6850791850', 'YouTube Music': 'https://music.youtube.com/watch?v=1DcJzIdsias', Deezer: 'https://www.deezer.com/track/4494915171' } },
  { n: 10, sala: 'X', slug: 'automata', titulo: 'Automata', fecha: '2026-12-28', enciende: '2026-12-21', sinopsis: { es: 'Una máquina que parece pensar.', en: 'A machine that seems to think.' }, avance: 'avances/automata.mp3',
    enlaces: { Spotify: 'https://open.spotify.com/track/0FJxINCPmMBC8i7EXU6PeQ', 'Apple Music': 'https://music.apple.com/album/automata/6850791615?i=6850791851', 'YouTube Music': 'https://music.youtube.com/watch?v=C5j-F6bQn8s', Deezer: 'https://www.deezer.com/track/4494915181' } },
  { n: 11, sala: 'XI', slug: 'shadow-figures', titulo: 'Shadow Figures', fecha: '2026-12-28', enciende: '2026-12-20', sinopsis: { es: 'Pasen y vean.', en: 'Step right up.' }, avance: 'avances/shadow-figures.mp3',
    enlaces: { Spotify: 'https://open.spotify.com/track/4LN6mZ9z07xTqr36u0OHQi', 'Apple Music': 'https://music.apple.com/album/shadow-figures/6850791615?i=6850791852', 'YouTube Music': 'https://music.youtube.com/watch?v=bKdLC2VteHY', Deezer: 'https://www.deezer.com/track/4494915211' } },
  { n: 12, sala: 'XII', slug: 'mirror-clock', titulo: 'Mirror Clock', fecha: '2026-12-28', enciende: '2026-12-27', duracion: 352, sinopsis: { es: 'Del otro lado del reloj.', en: 'On the other side of the clock.' }, avance: 'avances/mirror-clock.mp3',
    enlaces: { Spotify: 'https://open.spotify.com/track/4Gir1xKEKFyxz1LkcDNSrc', 'Apple Music': 'https://music.apple.com/album/mirror-clock/6850791615?i=6850791853', 'YouTube Music': 'https://music.youtube.com/watch?v=-mDZSkkSxgQ', Deezer: 'https://www.deezer.com/track/4494915231' } },
];

export const TEXTOS = {
  es: {
    puerta: 'El nuevo álbum de\nDerek Avila Patterson', puertaIdioma: 'Elige tu idioma · Choose your language',
    boletoPara: 'Con él sellas cada pieza que escuches.', dorsoTitulo: 'Doce sellos, uno por pieza', dorsoSub: 'Si sellas la del día, tu sello es dorado.',
    albumFecha: 'Mi nuevo álbum, completo el 28 de diciembre', ctaHoy: t => `Escucha el estreno de hoy: ${t}`, ctaUltimo: t => `Escucha el último estreno: ${t}`,
    albumCompleto: 'Escucha CINEMA completo en', entrarSalas: 'Rasga tu boleto y entra a las salas', enCartelera: 'EN CARTELERA', dorsoSubAlbum: 'Lo vas llenando mientras escuchas.',
    eligeIdioma: 'Elige el idioma de la función', seEnciende: 'AVANCE', manana: 'MAÑANA', hoyTxt: 'HOY', estrenoBanda: 'ESTRENO', boletoAqui: 'Tu boleto vive aquí', tuBoleto: 'Tu boleto', rasga: 'Rasga el talón para entrar ↓',
    toca: 'O toca el boleto', empieza: 'Que empiece la función', admision: 'ADMISIÓN', entrada: 'Entrada general',
    idiomaSello: 'ESPAÑOL', lema: 'Doce funciones · Diez años', estrenos: 'ESTRENOS', verCartelera: 'Ver cartelera completa',
    cartelera: 'Cartelera completa', doceFunciones: 'DOCE FUNCIONES', desliza: 'Desliza para recorrer la cartelera',
    funcion: 'FUNCIÓN', duracion: 'DURACIÓN', proximaFuncion: 'PRÓXIMA FUNCIÓN', estreno: 'EN CARTELERA', ctaAvance: 'ESCUCHA EL AVANCE', ctaEscuchala: 'ESCÚCHALA', porAnunciar: 'FUNCIÓN POR ANUNCIAR',
    proximamente: 'Próximamente', volverCartelera: '← Cartelera', volverEstrenos: '← Estrenos', sala: 'SALA',
    avance: 'Avance', escuchala: 'Escúchala completa en', preguardala: 'Guárdala para el día del estreno',
    preguardar: 'Pre-guardar', creditos: 'CRÉDITOS', creditosTxt: ['Música, arreglos y producción', 'Derek Avila Patterson', 'One Minute Records'], participacion: 'Voz',
    escuchar: 'ESCUCHAR', seguir: 'SEGUIR', funciones: 'FUNCIONES', contacto: 'CONTACTO', prensa: 'Prensa y presentaciones',
    sonidoSi: 'Sonido', sonidoNo: 'Sin sonido', de: 'de', reproducir: 'Reproducir el avance', pausar: 'Pausar el avance',
    meses: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
    fechaLarga: (d, m, a) => `${d} de ${m} de ${a}`, minSeg: (m, s) => `${m} min ${s} s`,
  },
  en: {
    puerta: 'The new album by\nDerek Avila Patterson', puertaIdioma: 'Choose your language · Elige tu idioma',
    boletoPara: 'Use it to stamp every piece you hear.', dorsoTitulo: 'Twelve stamps, one per piece', dorsoSub: 'Stamp the day\'s piece and your stamp turns gold.',
    albumFecha: 'My new album, out in full December 28', ctaHoy: t => `Hear today's premiere: ${t}`, ctaUltimo: t => `Hear the latest premiere: ${t}`,
    albumCompleto: 'Listen to the full CINEMA on', entrarSalas: 'Tear your ticket and step inside', enCartelera: 'NOW SHOWING', dorsoSubAlbum: 'It fills up as you listen.',
    eligeIdioma: 'Choose your language', seEnciende: 'PREVIEW', manana: 'TOMORROW', hoyTxt: 'TODAY', estrenoBanda: 'PREMIERE', boletoAqui: 'Your ticket lives here', tuBoleto: 'Your ticket', rasga: 'Tear the stub to enter ↓',
    toca: 'Or tap the ticket', empieza: 'Let the show begin', admision: 'ADMIT ONE', entrada: 'General admission',
    idiomaSello: 'ENGLISH', lema: 'Twelve screenings · Ten years', estrenos: 'PREMIERES', verCartelera: 'See what\'s showing',
    cartelera: 'Now Showing', doceFunciones: 'TWELVE SCREENINGS', desliza: 'Swipe through the screenings',
    funcion: 'SCREENING', duracion: 'RUNTIME', proximaFuncion: 'NEXT SCREENING', estreno: 'IN THEATERS', ctaAvance: 'HEAR THE PREVIEW', ctaEscuchala: 'LISTEN', porAnunciar: 'SCREENING TO BE ANNOUNCED',
    proximamente: 'Coming soon', volverCartelera: '← Now Showing', volverEstrenos: '← Premieres', sala: 'THEATER',
    avance: 'Preview', escuchala: 'Listen to the full piece on', preguardala: 'Save it for premiere day',
    preguardar: 'Pre-save', creditos: 'CREDITS', creditosTxt: ['Music, arrangements and production', 'Derek Avila Patterson', 'One Minute Records'], participacion: 'Vocals',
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

// Sinopsis larga de cada pieza: la sala la muestra desde el día del álbum, con la pieza completa a la mano.
export const DESCRIPCIONES = {
  'the-hall': { es: "En un reino donde solo los hombres pueden ser caballeros, una guerrera esconde su rostro bajo el casco y entra al salón.", en: "In a kingdom where only men can be knights, a warrior hides her face beneath the helmet and walks into the hall." },
  'pearls': { es: "Una mujer encuentra una perla negra en un rincón inesperado de su casa. Nunca había visto una, pero ahora se siente observada por algo más allá…", en: "A woman finds a black pearl in an unexpected corner of her home. She has never seen one before, but now she feels watched by something beyond…" },
  'the-stone': { es: "Dicen que existe una piedra que cambia a quien la encuentra. Nadie sabe si es leyenda, hasta que alguien la sostiene.", en: "They say there is a stone that changes whoever finds it. No one knows if it is a legend, until someone holds it." },
  'sherpa': { es: "Antes de la escalada, los alpinistas descansan en un albergue de altura. Se toman un momento para pedirle permiso a la montaña… y comienzan a subir.", en: "Before the climb, the mountaineers rest at a high-altitude refuge. They take a moment to ask the mountain for permission… and begin to ascend." },
  'the-maker': { es: "En un taller siempre iluminado, alguien crea mundos en miniatura. Las pequeñas historias que se viven a escala pueden ser tan profundas como la realidad misma…", en: "In a workshop where the lights never go out, someone builds worlds in miniature. Small stories lived at scale can run as deep as reality itself…" },
  'late-harvest': { es: "Cae la noche sobre una aldea ancestral. El trabajo se reparte entre todos, por un bien común. De pronto, un silencio: alguien está por hablar…", en: "Night falls over an ancient village. The work is shared by all, for the common good. Suddenly, a silence: someone is about to speak…" },
  'barricades': { es: "Se escuchan detonaciones lejanas… y se acercan. Solo detrás de las murallas estaremos a salvo. Nadie va a retroceder.", en: "Distant explosions can be heard… and they are getting closer. Only behind the walls will we be safe. No one is stepping back." },
  'journey-through-the-seas': { es: "Navegando sin mapa, con la guía de las estrellas, un grupo de aventureros encuentra un lugar fantástico…", en: "Sailing without a map, guided by the stars, a band of adventurers finds a fantastic place…" },
  'wasteland': { es: "Después de la calamidad, una sociedad nace de las cenizas y levanta de nuevo lo perdido, para las generaciones que vienen…", en: "After the calamity, a society rises from the ashes and builds back what was lost, for the generations to come…" },
  'automata': { es: "En lo más profundo del cosmos, en la frontera de lo imposible, un viajero del espacio tiene por compañía una máquina que parece pensar como humano…", en: "In the depths of the cosmos, at the edge of the impossible, a space traveler’s only companion is a machine that seems to think like a human…" },
  'shadow-figures': { es: "¡Pasen y vean, única función en el circo de lo extraño! Ignoren a los hombres sombra en las paredes: nada puede lastimarte si estás en un sueño… pero ¿seguro que estás soñando?", en: "Step right up to the one and only show at the circus of the strange! Ignore the shadow men on the walls: nothing can hurt you if you are dreaming… but are you sure you are dreaming?" },
  'mirror-clock': { es: "Del otro lado del reloj existe un mundo cuyas puertas solo se abren a cierta hora… y solo entra quien ha visto el tiempo desde los dos lados del cristal.", en: "On the other side of the clock lies a world whose doors only open at a certain hour… and only those who have seen time from both sides of the glass may enter." },
};
