// Enlaces para abrir las apps de envío desde la página.
// Android: intent:// abre la app; si no está instalada, lleva a Google Play.
// iPhone: enlace universal o esquema propio de cada app.
// Computadora: sitio web de cada servicio.
const play = (paquete) => `https://play.google.com/store/apps/details?id=${paquete}`;

const intent = (ruta, esquema, paquete, respaldo = play(paquete)) =>
  `intent://${ruta}#Intent;scheme=${esquema};package=${paquete};` +
  `S.browser_fallback_url=${encodeURIComponent(respaldo)};end`;

// Punto de recogida: la ficha del restaurante en Google Maps.
const LOCAL = { nombre: "Las Delicias de Jose Andrés", zona: "Desamparados, San José, Costa Rica", lat: 9.8909074, lng: -84.0675273 };
const UBER_RECOGIDA = [
  ["action", "setPickup"],
  ["pickup[latitude]", LOCAL.lat],
  ["pickup[longitude]", LOCAL.lng],
  ["pickup[nickname]", LOCAL.nombre],
  ["pickup[formatted_address]", LOCAL.zona]
].map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join("&");
// Uber en la web, servicio de envíos, con el restaurante ya puesto. Sin el "id" lo cambia por un negocio vecino.
const UBER_WEB = "https://m.uber.com/go/connect/pickup?pickup=" + encodeURIComponent(JSON.stringify({
  addressLine1: LOCAL.nombre,
  addressLine2: LOCAL.zona,
  id: "ChIJae5Dm5TjoI8RMsE3JQwTFm0",
  source: "SEARCH",
  latitude: LOCAL.lat,
  longitude: LOCAL.lng,
  provider: "google_places"
}));

// Enlace oficial de inDrive para Entregas (hasta 20 kg), tomado de indrive.com/es-cr/delivery.
const INDRIVE_ENTREGAS = "indriver.onelink.me/5uWP/a6azt8e6";

export const APPS_ENVIO = Object.freeze({
  uber: {
    web: UBER_WEB,
    // Probado en Android: abre la app en el inicio. Uber no ofrece enlace a Envíos; la dirección se copia al tocar el botón.
    android: intent("connect/receive", "uber", "com.ubercab"),
    ios: `https://m.uber.com/ul?${UBER_RECOGIDA}`,
    respaldo: { android: UBER_WEB, ios: UBER_WEB }
  },
  indrive: {
    web: "https://indrive.com/es-cr/delivery",
    android: intent(INDRIVE_ENTREGAS, "https", "sinet.startup.inDriver", `https://${INDRIVE_ENTREGAS}`),
    ios: `https://${INDRIVE_ENTREGAS}`,
    respaldo: { android: play("sinet.startup.inDriver"), ios: "https://apps.apple.com/cr/app/id780125801" }
  },
  didi: {
    web: "https://web.didiglobal.com/cr/pasajero/",
    android: intent("one/delivery", "globalOneTravel", "com.didiglobal.passenger"),
    ios: "globalOneTravel://one",
    respaldo: { android: play("com.didiglobal.passenger"), ios: "https://apps.apple.com/cr/app/id1362398401" }
  }
});

export const detectarSistema = (nav = typeof navigator === "undefined" ? {} : navigator) => {
  const ua = nav.userAgent || "";
  if (/android/i.test(ua) || nav.userAgentData?.platform === "Android") return "android";
  // Android en modo "sitio de escritorio" se presenta como Linux, pero con pantalla táctil.
  if (/linux/i.test(ua) && nav.maxTouchPoints > 1) return "android";
  if (/iphone|ipad|ipod/i.test(ua)) return "ios";
  // El iPad moderno se presenta como Mac, pero con pantalla táctil.
  if (/macintosh/i.test(ua) && nav.maxTouchPoints > 1) return "ios";
  return "web";
};

export const SISTEMA = detectarSistema();

// En el teléfono se abre en la misma pestaña: una pestaña nueva impide el salto a la app.
export const enlaceApp = (app, sistema = SISTEMA) => ({
  href: APPS_ENVIO[app][sistema],
  rel: "noopener noreferrer nofollow",
  ...(sistema === "web" ? { target: "_blank" } : {})
});
