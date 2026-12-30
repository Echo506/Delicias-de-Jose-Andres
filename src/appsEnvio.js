// Enlaces para abrir las apps de envío desde la página.
// Android: intent:// abre la app; si no está instalada, lleva a Google Play.
// iPhone: enlace universal o esquema propio de cada app.
// Computadora: sitio web de cada servicio.
const play = (paquete) => `https://play.google.com/store/apps/details?id=${paquete}`;

const intent = (ruta, esquema, paquete) =>
  `intent://${ruta}#Intent;scheme=${esquema};package=${paquete};` +
  `S.browser_fallback_url=${encodeURIComponent(play(paquete))};end`;

const INDRIVE_APP = encodeURIComponent("indriver://open/client/appcity");

export const APPS_ENVIO = Object.freeze({
  uber: {
    web: "https://m.uber.com/",
    android: intent("m.uber.com/ul/", "https", "com.ubercab"),
    ios: "https://m.uber.com/ul"
  },
  indrive: {
    web: "https://indrive.com/es-cr",
    android: intent("open/client/appcity", "indriver", "sinet.startup.inDriver"),
    ios: `https://indriver.onelink.me/lhG6/?pid=web&is_retargeting=true&deep_link_value=${INDRIVE_APP}&af_dp=${INDRIVE_APP}`
  },
  didi: {
    web: "https://web.didiglobal.com/cr/pasajero/",
    android: intent("one", "globalOneTravel", "com.didiglobal.passenger"),
    ios: "globalOneTravel://one",
    tiendaIos: "https://apps.apple.com/cr/app/id1362398401"
  }
});

export const detectarSistema = (nav = typeof navigator === "undefined" ? {} : navigator) => {
  const ua = nav.userAgent || "";
  if (/android/i.test(ua)) return "android";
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
