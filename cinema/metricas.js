// Métricas con GoatCounter (derekap.goatcounter.com): visitas por pantalla y eventos, sin cookies ni datos personales.
// La portada (derekap.com) pasa su referrer en ?ref= para no perder de dónde llegó la visita.
const params = new URLSearchParams(location.search);
const ref = params.get('ref');
if (ref !== null) { params.delete('ref'); const q = params.toString(); history.replaceState(null, '', location.pathname + (q ? '?' + q : '') + location.hash); }
let primera = true;

function enviar(datos, intentos = 40) {
  if (window.goatcounter?.count) { window.goatcounter.count(datos); return; }
  if (intentos > 0) setTimeout(() => enviar(datos, intentos - 1), 250);
}

// Una visita por pantalla: /cinema, /cinema/cartelera, /cinema/sala/<slug>.
export function vista(ruta) {
  const h = ruta ?? location.hash.replace(/^#\/?/, '');
  const datos = { path: '/cinema' + (h ? '/' + h : ''), title: document.title };
  if (primera) { datos.referrer = ref || document.referrer; primera = false; }
  enviar(datos);
}

// Un evento con nombre corto (taquilla-es, sello-sherpa-oro, tienda-sherpa-spotify…).
export function evento(nombre, titulo) { enviar({ path: nombre, title: titulo || nombre, event: true }); }
