// Sonido del sitio: se prepara en segundo plano tras el primer gesto; nada visual espera a que cargue.
const ARCHIVOS = ['sello', 'rasgado', 'validador', 'proyector-bucle'];
let ctx = null, master = null, proyector = null, fundido = null, medio = null;
const buf = {};
let activo = localStorage.getItem('cinema.sonido') !== 'no';

export const sonido = {
  get activo() { return activo; },
  get buf() { return buf; },
  iniciar() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return; }
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = ctx.createGain(); master.gain.value = activo ? 1 : 0; master.connect(ctx.destination);
    ctx.resume().catch(() => {});
    for (const n of ARCHIVOS) {
      fetch('sonidos/' + n + '.mp3').then(r => r.arrayBuffer())
        .then(a => new Promise((ok, mal) => ctx.decodeAudioData(a, ok, mal))).then(b => { buf[n] = b; }).catch(() => {});
    }
  },
  activar(si) {
    activo = si; localStorage.setItem('cinema.sonido', si ? 'si' : 'no');
    if (master) master.gain.setTargetAtTime(si ? 1 : 0, ctx.currentTime, 0.05);
    if (medio) medio.muted = !si;
  },
  // Liga un <audio> (el avance de la sala) al interruptor de sonido.
  vincular(el) { medio = el; el.muted = !activo; },
  // Toca un fragmento de un sonido con entrada y salida cortas.
  tocar(nombre, { offset = 0, dur, gain = 1, rate = 1 } = {}) {
    if (!ctx || !buf[nombre]) return false;
    const t = ctx.currentTime, src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buf[nombre]; src.playbackRate.value = rate;
    const d = dur ?? buf[nombre].duration - offset;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.008);
    g.gain.setValueAtTime(gain, t + Math.max(0.01, d - 0.03)); g.gain.linearRampToValueAtTime(0, t + d);
    src.connect(g).connect(master); src.start(t, offset, d + 0.02);
    return true;
  },
  // Toca en cuanto el sonido esté cargado (espera hasta 600 ms).
  tocarCuandoListo(nombre, opts, intentos = 12) {
    if (this.tocar(nombre, opts) || intentos <= 0) return;
    setTimeout(() => this.tocarCuandoListo(nombre, opts, intentos - 1), 50);
  },
  // Proyector de fondo en bucle; `nivel` cambia su volumen con transición.
  proyector(nivel = 0.4, segundos = 2.5) {
    if (!ctx) return;
    clearTimeout(fundido); fundido = null;
    if (!proyector) {
      if (!buf['proyector-bucle']) { setTimeout(() => this.proyector(nivel, segundos), 120); return; }
      const src = ctx.createBufferSource(), g = ctx.createGain();
      src.buffer = buf['proyector-bucle']; src.loop = true; g.gain.value = 0;
      src.connect(g).connect(master); src.start(); proyector = { src, g };
    }
    const g = proyector.g.gain; g.cancelScheduledValues(ctx.currentTime);
    g.setValueAtTime(g.value, ctx.currentTime); g.linearRampToValueAtTime(nivel, ctx.currentTime + segundos);
  },
  // Proyector de ambiente: entra, se sostiene y se va solo con un fundido largo.
  ambiente(nivel = 0.15, entrada = 4, sostener = 6, salida = 6) {
    this.proyector(nivel, entrada);
    fundido = setTimeout(() => { fundido = null; this.pararProyector(salida); }, (entrada + sostener) * 1000);
  },
  pararProyector(segundos = 0.8) {
    clearTimeout(fundido); fundido = null;
    if (!proyector) return; const { src, g } = proyector; proyector = null;
    g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setValueAtTime(g.gain.value, ctx.currentTime);
    g.gain.linearRampToValueAtTime(0, ctx.currentTime + segundos); src.stop(ctx.currentTime + segundos + 0.1);
  },
};
