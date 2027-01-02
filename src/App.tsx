/**
 * ============================================================================
 * CONFIGURACIÓN DE CABECERAS DE SEGURIDAD RECOMENDADAS PARA PRODUCCIÓN
 * (Vercel / Netlify / Cloudflare / Nginx)
 * ============================================================================
 * Content-Security-Policy:
 *   default-src 'self';
 *   img-src 'self' data: https://images.unsplash.com;
 *   style-src 'self' 'unsafe-inline';
 *   script-src 'self';
 *   connect-src 'self';
 *   frame-ancestors 'none';
 *   base-uri 'self';
 *   form-action 'self' https://wa.me;
 * X-Frame-Options: DENY
 * X-Content-Type-Options: nosniff
 * Referrer-Policy: strict-origin-when-cross-origin
 * Permissions-Policy: geolocation=(), microphone=(), camera=()
 * ============================================================================
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  ShoppingBag,
  MapPin,
  Clock,
  ChevronLeft,
  Plus,
  Minus,
  Trash2,
  Send,
  Copy,
  Check,
  ExternalLink,
  Flame,
  Utensils,
  Sparkles,
  Image as ImageIcon,
  X,
  ZoomIn,
  ZoomOut,
  Truck,
  Navigation,
  Phone,
  ChefHat,
  MessageSquarePlus,
  Info,
  CreditCard,
  Store,
  ShieldCheck,
  Bike
} from 'lucide-react';
import Portada from './Portada.jsx';
import Categoria from './Categoria.jsx';
import { APPS_ENVIO, SISTEMA, enlaceApp } from "./appsEnvio.js";

// ============================================================================
// 1. CONFIGURACIÓN CENTRALIZADA E INMUTABLE (EDITABLE EN SEGUNDOS)
// ============================================================================
const CONFIG = Object.freeze({
  NOMBRE_RESTAURANTE: "Las Delicias de Jose Andrés",
  ESLOGAN: "Parrilla, Taquería & Burgers • El Sabor de la GAM",
  // Canal principal de pedidos: Atención al Cliente (asistente de WhatsApp). Formato internacional sin '+'.
  WHATSAPP_NUMBER: "50672689967",
  TELEFONO_VISUAL: "7268-9967",
  // Línea secundaria del restaurante (llamadas y consultas).
  TELEFONO_SECUNDARIO: "8614-2899",
  TELEFONO_SECUNDARIO_TEL: "+50686142899",
  // Los pedidos armados en el carrito de la web llegan directo a cocina.
  WHATSAPP_COCINA: "50686142899",
  // Número para pagos por SINPE Móvil.
  SINPE_NUMERO: "8630-4793",
  MENSAJE_ATENCION: "¡Hola! Quiero hacer un pedido en Las Delicias de Jose Andrés.",
  // Igual que en la ficha de Google Maps. Va sin el nombre: los buscadores de las apps no lo encuentran.
  DIRECCION_RESTAURANTE: "VWRJ+9X Desamparados, San José, Costa Rica",
  GOOGLE_MAPS_URL: "https://www.google.com/maps?cid=7860491142506725682",
  WAZE_URL: "https://waze.com/ul?ll=9.8909074,-84.0675273&navigate=yes",
  HORARIO: "Martes a domingo: 11:30 a.m. a 10:30 p.m. Lunes cerrado.",
  // Mascota oficial fija (public/logo-jose-andres.webp). No se puede cambiar desde el sitio.
  LOGO_URL: "./logo-jose-andres.webp",
  FLYERS: Object.freeze([
    Object.freeze({
      id: "flyer-burgers",
      titulo: "Menú de Hamburguesas Artesanales",
      subtitulo: "100% Artesanales • Todas incluyen papas fritas",
      imageUrl: "./fotos/d-burgers.webp",
      categoriaRelacionada: "hamburguesas",
      destacados: Object.freeze([
        "Hamburguesa Sencilla — ₡4.300",
        "Hamburguesa Doble Queso — ₡4.800",
        "Hamburguesa Triple Bestia — ₡8.000",
        "Hamburguesa Jose Andrés Especial — ₡6.400",
        "Hamburguesa Junior — ₡3.300"
      ])
    }),
    Object.freeze({
      id: "flyer-texmex",
      titulo: "Quesadillas, Burritos & Tacos Fritos",
      subtitulo: "El Sabor Mexicano de la GAM • Bien cargados",
      imageUrl: "./fotos/d-texmex.webp",
      categoriaRelacionada: "texmex",
      destacados: Object.freeze([
        "Quesadillas Cargadas desde — ₡3.600",
        "Quesadilla Res en Fajitas — ₡6.000",
        "Burritos Gigantes desde — ₡5.000",
        "Tacos Fritos Maíz / Harina — ₡3.900 / ₡3.600",
        "Taco de Alambre con Queso — ₡6.300"
      ])
    }),
    Object.freeze({
      id: "flyer-parrilla",
      titulo: "Parrilladas, Churrascos & Pinchos",
      subtitulo: "Especialistas en Parrilla y Carnes al Carbón",
      imageUrl: "./fotos/d-parrilla.webp",
      categoriaRelacionada: "parrilla",
      destacados: Object.freeze([
        "Parrillada Personal — ₡10.200",
        "Parrillada para 2 Personas — ₡25.000",
        "Parrillada Familiar (4 Pers.) — ₡50.000",
        "Mega Parrillada Jose Andrés — ₡65.000",
        "Churrascos 300g desde — ₡9.100",
        "Pinchos al Carbón desde — ₡3.100"
      ])
    })
  ])
});

// Modo prueba: solo se activa con ?prueba=1 y solo cambia al número fijo de pruebas.
const IS_TEST_MODE = (() => {
  try {
    return new URLSearchParams(window.location.search).get("prueba") === "1";
  } catch {
    return false;
  }
})();

// Enlace directo al canal de Atención al Cliente (mensaje inicial prellenado).
const ATENCION_CLIENTE_URL = `https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(CONFIG.MENSAJE_ATENCION)}`;

// ============================================================================
// 2. UTILIDADES DE CIBERSEGURIDAD (OWASP / APPSEC)
// ============================================================================
const ALLOWED_EXTERNAL_DOMAINS = Object.freeze([
  "wa.me",
  "maps.app.goo.gl",
  "maps.google.com",
  "www.google.com",
  "waze.com",
  "www.waze.com",
  "m.uber.com",
  "www.uber.com",
  "indrive.com",
  "www.indrive.com"
]);

// Salida para navegadores que bloquean el salto a las apps (por ejemplo, el de Facebook o Instagram).
const AyudaApps = ({ aviso }) => (
  <div className="space-y-1.5 text-xs text-stone-300 leading-relaxed">
    {aviso && (
      <p role="status" className="font-bold text-amber-400">
        Dirección copiada. En {aviso}, pégala como punto de recogida y revisa el pin en el mapa.
      </p>
    )}
    {SISTEMA === "web" ? (
      <p>Uber abre con el restaurante ya puesto como recogida. inDrive y DiDi se piden desde el teléfono.</p>
    ) : (
      <p>
        ¿No se abrió la app? Prueba aquí:{" "}
        {[["indrive", "inDrive"], ["didi", "DiDi"]].map(([app, texto], n) => (
          <React.Fragment key={app}>
            {n > 0 && ", "}
            <a href={APPS_ENVIO[app].respaldo[SISTEMA]} target="_blank" rel="noopener noreferrer nofollow" className="font-bold text-amber-400 underline">
              {texto}
            </a>
          </React.Fragment>
        ))}
        . En la tienda, toca “Abrir” o “Instalar”.
      </p>
    )}
  </div>
);

const GUIA_APPS = [
  ["Uber", [
    "Lo más corto es Uber Envíos en la web: el restaurante ya sale como punto de recogida.",
    "Si prefieres la app, ve al inicio, entra a Envíos y elige Recibir.",
    "En el punto de recogida pega la dirección copiada.",
    "Escribe tu dirección como destino."
  ]],
  ["inDrive", [
    "Entra a Entregas. Si se abrió en viajes, búscalo en el menú de la app.",
    "Toca “Punto de recogida”: trae tu ubicación actual. Bórrala y pega la dirección copiada.",
    "Escribe tu dirección como destino y ofrece tu precio."
  ]],
  ["DiDi", [
    "Toca Entrega, abajo a la derecha.",
    "Se abre con Enviar marcado: cámbialo a Recibir.",
    "En el punto de recogida borra tu ubicación actual y pega la dirección copiada.",
    "Escribe tu dirección como destino."
  ]]
];
const GuiaApps = () => (
  <div className="space-y-2">
    <h3 className="font-bold text-sm text-white">Qué hacer dentro de cada app</h3>
    {GUIA_APPS.map(([app, pasos]) => (
      <details key={app} className="rounded-2xl bg-[#250b07] border border-[#6b2a1d] px-4 py-3">
        <summary className="cursor-pointer text-sm font-bold text-amber-400">{app}</summary>
        <ol className="mt-2 list-decimal pl-5 space-y-1.5 text-sm text-stone-300 leading-relaxed">
          {pasos.map((paso) => <li key={paso}>{paso}</li>)}
        </ol>
      </details>
    ))}
    <p className="text-xs text-stone-300 leading-relaxed">
      Antes de confirmar, revisa que el pin de recogida quede en {CONFIG.NOMBRE_RESTAURANTE}.
    </p>
  </div>
);

// Conserva el pedido en esta pestaña si el cliente sale a abrir una app de envío y regresa.
// Solo guarda producto, cantidad y nota; los precios siempre salen del catálogo.
const CLAVE_PEDIDO = "delicias-pedido";
const leerPedidoGuardado = () => {
  try {
    const guardado = JSON.parse(sessionStorage.getItem(CLAVE_PEDIDO) || "[]");
    if (!Array.isArray(guardado)) return [];
    return guardado
      .filter((e) => e && PRODUCT_INDEX.has(e.id) && Number.isInteger(e.cantidad) && e.cantidad > 0)
      .map((e) => ({
        id: e.id,
        cantidad: Math.min(MAX_QUANTITY_PER_ITEM, e.cantidad),
        nota: sanitizeTextInput(e.nota, 120)
      }));
  } catch {
    return [];
  }
};

const MAX_QUANTITY_PER_ITEM = 50;
const CHECKOUT_COOLDOWN_MS = 5000; // 5 segundos anti-spam

/**
 * Sanitiza entradas de texto contra XSS, inyección de etiquetas HTML y vectores peligrosos.
 */
const sanitizeTextInput = (rawValue, maxLength = 120) => {
  if (typeof rawValue !== "string") return "";
  return rawValue
    .replace(/<[^>]*>?/gm, "") // Elimina etiquetas HTML
    .replace(/(javascript:|data:|vbscript:|onerror=|onload=|onclick=)/gi, "") // Bloquea vectores inline
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "") // Elimina caracteres de control peligrosos
    .slice(0, maxLength);
};

/**
 * Valida que una URL saliente pertenezca estrictamente a la lista blanca (Anti-Open Redirect).
 */
const isSafeExternalUrl = (urlString) => {
  try {
    const parsed = new URL(urlString);
    if (parsed.protocol !== "https:") return false;
    return ALLOWED_EXTERNAL_DOMAINS.includes(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
};

/**
 * Formatea montos en Colones Costarricenses (₡) verificando que sea un número finito seguro.
 */
const formatColones = (amount) => {
  const safeNum = Number.isFinite(Number(amount)) && Number(amount) >= 0 ? Number(amount) : 0;
  return "₡" + safeNum.toLocaleString("es-CR");
};

// ============================================================================
// 3. CATÁLOGO INMUTABLE DE PRODUCTOS Y PRECIOS (Object.freeze)
// ============================================================================
const deepFreeze = (obj) => {
  Object.keys(obj).forEach((prop) => {
    if (obj[prop] !== null && typeof obj[prop] === "object" && !Object.isFrozen(obj[prop])) {
      deepFreeze(obj[prop]);
    }
  });
  return Object.freeze(obj);
};

const CATALOGO = deepFreeze([
  {
    id: "hamburguesas",
    nombre: "Hamburguesas Artesanales",
    nombreCorto: "Hamburguesas",
    badge: "100% Artesanales • Con Papas",
    descripcion: "Jugosas carnes a la parrilla en pan artesanal, acompañadas de papas fritas crujientes.",
    accentColor: "from-amber-500 to-red-600",
    subsecciones: [
      {
        titulo: "Nuestras Hamburguesas",
        subtitulo: "Todas incluyen porción de papas fritas",
        items: [
          {
            id: "burg-junior",
            nombre: "Hamburguesa Junior",
            precio: 3300,
            descripcion: "Carne 100g, queso cheddar derretido, salsas tradicionales y papas fritas."
          },
          {
            id: "burg-sencilla",
            nombre: "Hamburguesa Sencilla",
            precio: 4300,
            descripcion: "Carne 150g a la parrilla, queso cheddar, lechuga fresca, tomate, salsas de la casa y papas fritas."
          },
          {
            id: "burg-doble",
            nombre: "Hamburguesa Doble Queso",
            precio: 4800,
            tag: "Favorita",
            descripcion: "Doble carne 300g, doble queso cheddar fundido, tocineta crujiente, lechuga, tomate, pepinillos y papas fritas."
          },
          {
            id: "burg-especial",
            nombre: "Hamburguesa Jose Andrés Especial",
            precio: 6400,
            tag: "Especialidad de la Casa",
            descripcion: "Carne 150g, filet de pollo marinado, costra de queso mozzarella fundido, tocineta y papas fritas."
          },
          {
            id: "burg-triple",
            nombre: "Hamburguesa Triple Bestia",
            precio: 8000,
            tag: "Para Gran Apetito",
            descripcion: "Triple carne 450g, triple queso cheddar, doble tocineta ahumada, cebolla caramelizada y papas fritas."
          },
        ]
      }
    ]
  },
  {
    id: "texmex",
    nombre: "Quesadillas, Burritos & Tacos Fritos",
    nombreCorto: "Quesadillas & Tacos",
    badge: "Bien Cargados • Sabor GAM",
    descripcion: "Quesadillas gigantes con frijoles y abundante queso, burritos rellenos y tacos fritos prensados.",
    accentColor: "from-red-600 to-amber-500",
    subsecciones: [
      {
        titulo: "Quesadillas Cargadas",
        subtitulo: "En tortilla grande de harina dorada a la plancha",
        items: [
          {
            id: "quesa-solo-queso",
            nombre: "Quesadilla Solo Queso",
            precio: 3600,
            descripcion: "Doble porción de queso cheddar y mozzarella fundido en tortilla grande de harina."
          },
          {
            id: "quesa-jamon",
            nombre: "Quesadilla Jamón y Queso",
            precio: 4600,
            descripcion: "Jamón seleccionado y doble queso derretido."
          },
          {
            id: "quesa-pollo",
            nombre: "Quesadilla de Pollo en Fajitas",
            precio: 6200,
            tag: "Muy Pedida",
            descripcion: "Fajitas de pechuga marinadas a la plancha, frijoles molidos de la casa y abundante queso fundido."
          },
          {
            id: "quesa-res",
            nombre: "Quesadilla de Res en Fajitas",
            precio: 6000,
            tag: "Full Queso",
            descripcion: "Tiras de res jugosas en fajitas, frijoles molidos, chile dulce, cebolla y abundante queso fundido."
          }
        ]
      },
      {
        titulo: "Burritos Gigantes",
        subtitulo: "Enrollados al momento y sellados a la plancha",
        items: [
          {
            id: "burrito-pollo",
            nombre: "Burrito de Pollo",
            precio: 5000,
            descripcion: "Fajitas de pollo a la plancha, frijoles molidos, queso fundido, arroz sazonado, natilla y lechuga."
          },
          {
            id: "burrito-res",
            nombre: "Burrito de Res",
            precio: 5500,
            descripcion: "Lomito picado, frijoles molidos, queso fundido, arroz, pico de gallo y salsa."
          },
          {
            id: "burrito-mixto",
            nombre: "Burrito Mixto Jose Andrés",
            precio: 6200,
            tag: "Full Relleno",
            descripcion: "Res, pollo, tocineta crujiente, frijoles molidos, queso fundido, arroz y salsas de la casa."
          }
        ]
      },
      {
        titulo: "Tacos Fritos & Alambre",
        subtitulo: "Prensados crujientes y especialidades a la plancha",
        items: [
          {
            id: "taco-frito-maiz",
            nombre: "Tacos Fritos de Maíz",
            precio: 3900,
            descripcion: "Orden de 3 tacos. Prensadas de maíz crujientes rellenas de carne mechada, repollo fresco, natilla y salsas."
          },
          {
            id: "taco-frito-harina",
            nombre: "Tacos Fritos de Harina",
            precio: 3600,
            descripcion: "Orden de 3 tacos. Prensadas de trigo fritas crujientes, carne o pollo desmechado, repollo, natilla y salsa."
          },
          {
            id: "taco-alambre",
            nombre: "Taco de Alambre con Queso",
            precio: 6300,
            tag: "Especial",
            descripcion: "Carne de res salteada con chile dulce, cebolla, tocineta y abundante queso mozzarella fundido."
          }
        ]
      }
    ]
  },
  {
    id: "parrilla",
    nombre: "Parrilladas, Churrascos & Pinchos",
    nombreCorto: "Parrilladas & Carnes",
    badge: "Al Carbón • Para Compartir",
    descripcion: "Cortes de churrasco de 300g, pinchos al carbón y parrilladas familiares.",
    accentColor: "from-red-700 to-orange-500",
    subsecciones: [
      {
        titulo: "Servicio de Parrilladas",
        subtitulo: "Ideales para disfrutar solo o en grupo",
        items: [
          {
            id: "parrilla-personal",
            nombre: "Parrillada Personal",
            precio: 10200,
            descripcion: "Corte de res, chuleta de cerdo, pollo, chorizo, salchichón, frijoles, tortillas y pico de gallo."
          },
          {
            id: "parrilla-2",
            nombre: "Parrillada para 2 Personas",
            precio: 25000,
            tag: "Para Compartir",
            descripcion: "Cortes de res, pechuga de pollo, chuleta, chorizos, patacones, frijoles, tortillas y chimichurri."
          },
          {
            id: "parrilla-4",
            nombre: "Parrillada Familiar (4 Personas)",
            precio: 50000,
            tag: "Familiar",
            descripcion: "4 cortes de res, 4 chuletas, 4 pechugas, 4 chorizos, patacones, frijoles, tortillas y chimichurri."
          },
          {
            id: "parrilla-mega",
            nombre: "Mega Parrillada Jose Andrés",
            precio: 65000,
            tag: "La Más Completa",
            descripcion: "Corte de lomo premium 500g, res, cerdo 200g, pollo 500g, chorizo, salchichón, papas doradas, plátano maduro, yuca, tortillas, pico de gallo y chimichurri."
          }
        ]
      },
      {
        titulo: "Churrascos de la Casa (300g)",
        subtitulo: "Cortes seleccionados asados al término de tu preferencia",
        items: [
          {
            id: "churrasco-ja",
            nombre: "Churrasco Jose Andrés",
            precio: 9100,
            descripcion: "300g corte de lomo premium a las brasas, papas doradas, ensalada fresca, chimichurri y tortillas."
          },
          {
            id: "churrasco-jalapeno",
            nombre: "Churrasco Jalapeño",
            precio: 9400,
            descripcion: "300g bañado en salsa cremosa de jalapeño, papas rústicas y ensalada fresca."
          },
          {
            id: "churrasco-queso",
            nombre: "Churrasco con Queso Fundido",
            precio: 9300,
            tag: "Con Costra Mozzarella",
            descripcion: "300g corte a las brasas con costra de queso mozzarella fundido, papas doradas y frijoles molidos."
          }
        ]
      },
      {
        titulo: "Pinchos al Carbón",
        subtitulo: "Servidos calientes con tortilla",
        items: [
          {
            id: "pincho-cerdo",
            nombre: "Pinchos de Cerdo",
            precio: 3600,
            descripcion: "Brocheta de cerdo marinada con chile dulce, cebolla y tortilla."
          },
          {
            id: "pincho-pollo",
            nombre: "Pinchos de Pollo",
            precio: 3100,
            descripcion: "Brocheta de pechuga jugosa con vegetales a la parrilla y tortilla."
          },
          {
            id: "pincho-res",
            nombre: "Pinchos de Res",
            precio: 4300,
            descripcion: "Brocheta de lomito tierno con chimichurri artesanal y tortilla."
          },
          {
            id: "pincho-mixto",
            nombre: "Pincho Mixto Especial",
            precio: 4600,
            tag: "4 Carnes",
            descripcion: "Combinación de res, cerdo, pollo, chorizo artesanal y tortilla."
          }
        ]
      }
    ]
  },
  {
    id: "extras",
    nombre: "Extras & Bebidas",
    nombreCorto: "Extras & Bebidas",
    badge: "Complementos",
    descripcion: "Añade extras a tus platillos o acompaña tu comida con bebidas frías.",
    accentColor: "from-amber-400 to-yellow-600",
    subsecciones: [
      {
        titulo: "Extras y Acompañamientos",
        subtitulo: "Personaliza tu orden",
        items: [
          {
            id: "extra-hot-dog",
            nombre: "Hot dog",
            precio: 1500,
            tag: "Nuevo",
            imagen: "./hot-dog-3-salsas.webp",
            descripcion: "Salchicha, repollo, papitas tostadas y tres salsas: tomate, mostaza y mayonesa."
          },
          {
            id: "extra-queso",
            nombre: "Queso fundido extra",
            precio: 2000,
            descripcion: "Porción adicional de queso fundido tipo mozzarella/cheddar."
          },
          {
            id: "extra-tocineta",
            nombre: "Tocineta extra (2 tiras)",
            precio: 1600,
            descripcion: "Dos tiras de tocineta ahumada dorada y crujiente."
          },
          {
            id: "extra-coca-250",
            nombre: "Coca-Cola 250 ml",
            precio: 500,
            descripcion: "Gaseosa Coca-Cola fría de 250 ml."
          },
          {
            id: "extra-fresco-mango",
            nombre: "Fresco natural de mango",
            precio: 500,
            descripcion: "Bebida natural de mango, bien fría."
          },
          {
            id: "extra-papas",
            nombre: "Porción de Papas Fritas Grandes",
            precio: 1500,
            descripcion: "Papas fritas doradas y crujientes con salsa de tomate."
          }
        ]
      }
    ]
  }
]);

// Mapa inmutable de productos por ID para validación estricta de integridad de precios
const PRODUCT_INDEX = (() => {
  const map = new Map();
  CATALOGO.forEach((cat) => {
    cat.subsecciones.forEach((sub) => {
      sub.items.forEach((item) => {
        map.set(item.id, item);
      });
    });
  });
  return map;
})();

// ============================================================================
// 4. COMPONENTE DE MASCOTA Y LOGOTIPO OFICIAL ("LAS DELICIAS DE JOSE ANDRÉS")
// ============================================================================
const MascotLogo = ({ size = "md" }) => {
  const [imgError, setImgError] = useState(false);

  const dimensions =
    size === "lg"
      ? "w-40 h-40 sm:w-48 sm:h-48"
      : size === "sm"
      ? "w-12 h-12"
      : "w-16 h-16";

  const activeSrc = !imgError ? CONFIG.LOGO_URL : "";

  return (
    <div className="relative group inline-flex items-center justify-center flex-shrink-0">
      {activeSrc ? (
        <img
          src={activeSrc}
          alt={CONFIG.NOMBRE_RESTAURANTE}
          draggable={false}
          onError={() => setImgError(true)}
          className={`${dimensions} object-contain rounded-2xl drop-shadow-[0_8px_22px_rgba(0,0,0,0.85)] transition-transform duration-300 group-hover:scale-105`}
        />
      ) : (
        /* Respaldo fiel a la mascota original: Bebé Chef + Bandeja Burger/Papas + Listón Rojo y Dorado */
        <div
          role="img"
          aria-label={CONFIG.NOMBRE_RESTAURANTE}
          className={`${dimensions} relative flex-shrink-0 flex items-center justify-center select-none drop-shadow-[0_10px_24px_rgba(0,0,0,0.9)] transition-transform duration-300 group-hover:scale-105`}
        >
          <svg viewBox="0 0 200 205" className="w-full h-full overflow-visible">
            <defs>
              <radialGradient id="bgRedGrad" cx="50%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#DC2626" />
                <stop offset="75%" stopColor="#991B1B" />
                <stop offset="100%" stopColor="#450A0A" />
              </radialGradient>
              <linearGradient id="goldRibbon" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FDE047" />
                <stop offset="50%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#D97706" />
              </linearGradient>
            </defs>

            {/* Contorno exterior blanco estilo sticker */}
            <circle cx="100" cy="96" r="74" fill="#FFFFFF" />
            <circle cx="100" cy="96" r="69" fill="#2e0f0a" />
            <circle cx="100" cy="96" r="65" fill="url(#bgRedGrad)" stroke="#F59E0B" strokeWidth="5" />

            {/* Gorro de Chef blanco con franja roja */}
            <path
              d="M55 62 C36 55, 40 26, 63 26 C69 10, 96 7, 100 18 C104 7, 131 10, 137 26 C160 26, 164 55, 145 62 L140 76 L60 76 Z"
              fill="#FFFFFF"
              stroke="#2e0f0a"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <path d="M63 32 Q68 44 66 56" fill="none" stroke="#E5E7EB" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M100 22 L100 54" fill="none" stroke="#E5E7EB" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M137 32 Q132 44 134 56" fill="none" stroke="#E5E7EB" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="61" y="64" width="78" height="9" rx="2" fill="#DC2626" stroke="#2e0f0a" strokeWidth="2.5" />

            {/* Orejas y Rostro del Bebé Chef */}
            <circle cx="67" cy="98" r="7" fill="#FDBA8C" stroke="#2e0f0a" strokeWidth="2.5" />
            <circle cx="133" cy="98" r="7" fill="#FDBA8C" stroke="#2e0f0a" strokeWidth="2.5" />
            <ellipse cx="100" cy="98" rx="33" ry="30" fill="#FED7AA" stroke="#2e0f0a" strokeWidth="3" />
            <path d="M74 75 Q86 69 96 74 Q108 69 124 75" fill="none" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />

            {/* Cejas y Ojos expresivos */}
            <path d="M81 86 Q87 82 93 86" fill="none" stroke="#451A03" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M107 86 Q113 82 119 86" fill="none" stroke="#451A03" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="87" cy="94" r="4.5" fill="#2e0f0a" />
            <circle cx="113" cy="94" r="4.5" fill="#2e0f0a" />
            <circle cx="88.5" cy="92.5" r="1.5" fill="#FFFFFF" />
            <circle cx="114.5" cy="92.5" r="1.5" fill="#FFFFFF" />

            {/* Nariz y Sonrisa abierta */}
            <path d="M96 102 Q100 105 104 102" fill="none" stroke="#C2410C" strokeWidth="2" strokeLinecap="round" />
            <path d="M86 109 Q100 124 114 109 Z" fill="#991B1B" stroke="#2e0f0a" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M92 117 Q100 122 108 117 Z" fill="#F87171" />
            <rect x="96" y="109.5" width="8" height="3" rx="1" fill="#FFFFFF" />

            {/* Filipina blanca con botones y pañuelo rojo */}
            <path d="M56 146 Q60 124 100 124 Q140 124 144 146 Z" fill="#FFFFFF" stroke="#2e0f0a" strokeWidth="3" />
            <circle cx="80" cy="136" r="2.5" fill="#DC2626" />
            <circle cx="120" cy="136" r="2.5" fill="#DC2626" />
            <path d="M77 124 L100 137 L123 124 L112 142 L100 135 L88 142 Z" fill="#DC2626" stroke="#2e0f0a" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="100" cy="133" r="5" fill="#EF4444" stroke="#2e0f0a" strokeWidth="2" />

            {/* Mano derecha con pulgar arriba */}
            <g transform="translate(36, 102)">
              <rect x="11" y="0" width="8" height="15" rx="4" fill="#FED7AA" stroke="#2e0f0a" strokeWidth="2.5" />
              <rect x="4" y="11" width="19" height="22" rx="7" fill="#FED7AA" stroke="#2e0f0a" strokeWidth="2.5" />
            </g>

            {/* Bandeja con Hamburguesa y Papas Fritas */}
            <g transform="translate(122, 86)">
              <polygon points="34,14 54,14 50,38 38,38" fill="#DC2626" stroke="#2e0f0a" strokeWidth="2.2" />
              <rect x="36" y="4" width="3.5" height="12" rx="1" fill="#FACC15" stroke="#2e0f0a" strokeWidth="1.2" />
              <rect x="41" y="2" width="3.5" height="14" rx="1" fill="#FDE047" stroke="#2e0f0a" strokeWidth="1.2" />
              <rect x="46" y="3" width="3.5" height="13" rx="1" fill="#FACC15" stroke="#2e0f0a" strokeWidth="1.2" />
              <rect x="50" y="5" width="3.5" height="11" rx="1" fill="#EAB308" stroke="#2e0f0a" strokeWidth="1.2" />

              <path d="M8 23 Q23 9 38 23 Z" fill="#F59E0B" stroke="#2e0f0a" strokeWidth="2.2" />
              <path d="M7 25 Q15 28 23 25 Q31 28 39 25" fill="none" stroke="#16A34A" strokeWidth="3.5" strokeLinecap="round" />
              <rect x="8" y="27" width="30" height="5" rx="2.5" fill="#78350F" stroke="#2e0f0a" strokeWidth="2" />
              <rect x="9" y="32" width="28" height="4.5" rx="2" fill="#FBBF24" stroke="#2e0f0a" strokeWidth="2" />

              <ellipse cx="30" cy="39" rx="31" ry="5.5" fill="#9CA3AF" stroke="#2e0f0a" strokeWidth="2.5" />
            </g>

            {/* Listón / Escudo Inferior de Marca */}
            <path
              d="M16 144 Q100 134 184 144 L190 178 Q100 192 10 178 Z"
              fill="#FFFFFF"
              stroke="#2e0f0a"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M20 147 Q100 138 180 147 L185 175 Q100 188 15 175 Z"
              fill="#b90f1d"
              stroke="#F59E0B"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <text
              x="100"
              y="156"
              textAnchor="middle"
              fill="#FFFFFF"
              stroke="#2e0f0a"
              strokeWidth="2.5"
              paintOrder="stroke"
              fontSize="13.5"
              fontWeight="900"
              fontStyle="italic"
              fontFamily="Georgia, serif"
            >
              Las Delicias de
            </text>
            <text
              x="100"
              y="174"
              textAnchor="middle"
              fill="url(#goldRibbon)"
              stroke="#2e0f0a"
              strokeWidth="3.5"
              paintOrder="stroke"
              fontSize="22"
              fontWeight="900"
              fontStyle="italic"
              fontFamily="Georgia, serif"
            >
              Jose Andrés
            </text>
          </svg>
        </div>
      )}

    </div>
  );
};

// ============================================================================
// 5. COMPONENTE PRINCIPAL DE LA APLICACIÓN (SPA BLINDADA)
// ============================================================================
export default function App() {
  // Sincronización del título oficial del documento
  useEffect(() => {
    document.title = `${CONFIG.NOMBRE_RESTAURANTE} | Menú Oficial & Pedidos`;
  }, []);

  // Estados de navegación SPA (sin salir de la pestaña)
  const [activeView, setActiveView] = useState("home"); // 'home' | 'category' | 'flyers' | 'delivery'
  const [selectedCategoryId, setSelectedCategoryId] = useState("hamburguesas");

  // Estados del Carrito (Almacena únicamente { id, cantidad, nota }; precios se resuelven desde PRODUCT_INDEX)
  const [cart, setCart] = useState(leerPedidoGuardado);
  useEffect(() => {
    try {
      sessionStorage.setItem(CLAVE_PEDIDO, JSON.stringify(cart));
    } catch {
      // Sin almacenamiento disponible: el pedido sigue funcionando en memoria.
    }
  }, [cart]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [recentlyAddedId, setRecentlyAddedId] = useState(null);
  const [editingNoteId, setEditingNoteId] = useState(null);

  // Estados de Checkout dentro del Drawer
  const [customerName, setCustomerName] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState("Retiro en local");
  const [customerAddress, setCustomerAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("SINPE Móvil");
  const [checkoutError, setCheckoutError] = useState("");
  const [lastOrderTimestamp, setLastOrderTimestamp] = useState(0);

  // Estados de Galería de Flyers y Portapapeles
  const [selectedFlyerIndex, setSelectedFlyerIndex] = useState(0);
  const [flyerZoomed, setFlyerZoomed] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [avisoApp, setAvisoApp] = useState("");

  // Hidratación segura del carrito cruzando contra el catálogo inmutable PRODUCT_INDEX
  const hydratedCart = useMemo(() => {
    return cart
      .map((entry) => {
        const canonicalProduct = PRODUCT_INDEX.get(entry.id);
        if (!canonicalProduct) return null;
        const safeQty = Math.min(MAX_QUANTITY_PER_ITEM, Math.max(1, Math.floor(Number(entry.cantidad) || 1)));
        return {
          ...canonicalProduct,
          cantidad: safeQty,
          nota: sanitizeTextInput(entry.nota || "", 120),
          subtotal: canonicalProduct.precio * safeQty
        };
      })
      .filter(Boolean);
  }, [cart]);

  const totalItems = useMemo(
    () => hydratedCart.reduce((acc, item) => acc + item.cantidad, 0),
    [hydratedCart]
  );

  const totalAmount = useMemo(
    () => hydratedCart.reduce((acc, item) => acc + item.subtotal, 0),
    [hydratedCart]
  );

  const currentCategory = useMemo(
    () => CATALOGO.find((cat) => cat.id === selectedCategoryId) || CATALOGO[0],
    [selectedCategoryId]
  );

  // Navegación interna SPA
  const navigateToCategory = (categoryId) => {
    if (!CATALOGO.some((c) => c.id === categoryId)) return;
    setSelectedCategoryId(categoryId);
    setActiveView("category");
    window.scrollTo(0, 0);
  };

  const navigateToView = (view) => {
    const allowedViews = ["home", "category", "flyers", "delivery"];
    if (!allowedViews.includes(view)) return;
    setActiveView(view);
    setFlyerZoomed(false);
    window.scrollTo(0, 0);
  };

  // Acciones seguras del Carrito
  const addToCart = (product) => {
    if (!product || !PRODUCT_INDEX.has(product.id)) return;

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((item) => item.id === product.id);
      if (existingIndex > -1) {
        const currentQty = prevCart[existingIndex].cantidad;
        if (currentQty >= MAX_QUANTITY_PER_ITEM) return prevCart;
        const updated = [...prevCart];
        updated[existingIndex] = {
          ...updated[existingIndex],
          cantidad: currentQty + 1
        };
        return updated;
      }
      return [...prevCart, { id: product.id, cantidad: 1, nota: "" }];
    });

    setRecentlyAddedId(product.id);
    setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === product.id ? null : prev));
    }, 900);
  };

  const updateQuantity = (productId, delta) => {
    if (!PRODUCT_INDEX.has(productId)) return;
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.id !== productId) return item;
          const nextQty = Math.min(MAX_QUANTITY_PER_ITEM, Math.max(0, item.cantidad + delta));
          return { ...item, cantidad: nextQty };
        })
        .filter((item) => item.cantidad > 0)
    );
  };

  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  };

  const updateItemNote = (productId, rawNote) => {
    const cleanNote = sanitizeTextInput(rawNote, 120);
    setCart((prevCart) =>
      prevCart.map((item) => (item.id === productId ? { ...item, nota: cleanNote } : item))
    );
  };

  // Copiar dirección del restaurante al portapapeles
  const copiarDireccion = async (texto) => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2500);
    } catch {
      const textArea = document.createElement("textarea");
      textArea.value = texto;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2500);
    }
  };

  // Para pegar en el buscador de una app de envío.
  const handleCopyRestaurantAddress = () => copiarDireccion(CONFIG.DIRECCION_RESTAURANTE);
  // Para enviarla a otra persona: nombre, dirección y enlace a la ficha.
  const copiarDireccionConEnlace = () =>
    copiarDireccion(`${CONFIG.NOMBRE_RESTAURANTE}\n${CONFIG.DIRECCION_RESTAURANTE}\n${CONFIG.GOOGLE_MAPS_URL}`);

  // inDrive y DiDi no reciben la dirección por enlace: se copia al tocar el botón.
  const copiarParaApp = (app) => {
    handleCopyRestaurantAddress();
    setAvisoApp(app);
  };

  // Checkout protegido con sanitización, validación de lista blanca y rate limiting anti-spam
  const handleSendWhatsAppOrder = () => {
    if (hydratedCart.length === 0) return;

    // Control anti-spam (cooldown de 5 segundos)
    const now = Date.now();
    if (now - lastOrderTimestamp < CHECKOUT_COOLDOWN_MS) {
      setCheckoutError("Por favor espera unos segundos antes de reenviar el pedido.");
      return;
    }

    const cleanName = sanitizeTextInput(customerName, 60).trim();
    const cleanAddress = sanitizeTextInput(customerAddress, 200).trim();

    if (cleanName.length < 2) {
      setCheckoutError("Por favor ingresa tu nombre completo para identificar el pedido.");
      return;
    }

    const allowedDeliveryMethods = ["Retiro en local", "Envío por App externa", "Envío coordinado por el restaurante"];
    const safeDelivery = allowedDeliveryMethods.includes(deliveryMethod)
      ? deliveryMethod
      : "Retiro en local";

    if (
      safeDelivery !== "Retiro en local" &&
      cleanAddress.length < 5
    ) {
      setCheckoutError("Por favor indica tu dirección exacta o punto de entrega.");
      return;
    }

    const allowedPayments = ["SINPE Móvil", "Efectivo"];
    const safePayment = allowedPayments.includes(paymentMethod)
      ? paymentMethod
      : "SINPE Móvil";

    setCheckoutError("");
    setLastOrderTimestamp(now);

    // Código de pedido único (WEB-XXXXXX) para que el bot y el personal identifiquen la orden web.
    const ORDER_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const randomBytes = new Uint8Array(6);
    window.crypto.getRandomValues(randomBytes);
    const orderCode =
      "WEB-" + Array.from(randomBytes, (b) => ORDER_CODE_CHARS[b % ORDER_CODE_CHARS.length]).join("");

    const lineasProductos = hydratedCart
      .map((item, idx) => {
        const subtotalStr = formatColones(item.subtotal);
        const notaTxt = item.nota.trim() ? `\n   _Nota: ${item.nota.trim()}_` : "";
        return `${idx + 1}. *${item.cantidad}x ${item.nombre}* — ${subtotalStr}${notaTxt}`;
      })
      .join("\n");

    const mensaje = [
      IS_TEST_MODE ? `🧪 *PEDIDO DE PRUEBA*` : null,
      `🔥 *NUEVO PEDIDO - ${CONFIG.NOMBRE_RESTAURANTE.toUpperCase()}* 🔥`,
      `----------------------------------------`,
      `🧾 *Código de pedido:* ${orderCode}`,
      `👤 *Cliente:* ${cleanName}`,
      `🛵 *Modalidad:* ${safeDelivery}`,
      safeDelivery !== "Retiro en local" && cleanAddress ? `📍 *Dirección entrega:* ${cleanAddress}` : null,
      safeDelivery === "Envío coordinado por el restaurante" ? `🚚 _El costo del envío se confirma por WhatsApp._` : null,
      `💳 *Método de pago:* ${safePayment}`,
      `----------------------------------------`,
      `🍔 *DETALLE DEL PEDIDO:*`,
      lineasProductos,
      `----------------------------------------`,
      `💰 *TOTAL: ${formatColones(totalAmount)}*`,
      `_(Precios incluyen impuestos)_`,
      ``,
      safePayment === "SINPE Móvil" ? `📲 *SINPE Móvil:* ${CONFIG.SINPE_NUMERO}` : null,
      safePayment === "SINPE Móvil" ? `📎 *Adjunto el comprobante SINPE en este chat para iniciar la orden.*` : null,
      ``,
      `¡Hola! Quisiera confirmar mi orden en ${CONFIG.NOMBRE_RESTAURANTE}. ¡Gracias!`
    ]
      .filter(Boolean)
      .join("\n");

    const safePhone = CONFIG.WHATSAPP_COCINA.replace(/\D/g, "");
    const whatsappUrl = `https://wa.me/${safePhone}?text=${encodeURIComponent(mensaje)}`;

    if (!isSafeExternalUrl(whatsappUrl)) {
      setCheckoutError("Error de validación en el destino del enlace.");
      return;
    }

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  // ==========================================================================
  // RENDERIZADO DE LA INTERFAZ
  // ==========================================================================
  return (
    <div className="min-h-screen bg-[#250b07] text-stone-100 font-sans selection:bg-amber-500 selection:text-black ">
      {/* ==================================================================== */}
      {/* HEADER FIJO SUPERIOR                                                 */}
      {/* ==================================================================== */}
      <header className="cab">
        <button type="button" className="marca" onClick={() => navigateToView("home")} aria-label="Ir al inicio">
          <img src={CONFIG.LOGO_URL} alt={CONFIG.NOMBRE_RESTAURANTE} width="480" height="533" draggable={false} />
        </button>
        <nav aria-label="Principal">
          <button type="button" onClick={() => navigateToCategory("hamburguesas")}>Menú</button>
          <button type="button" className="solo-ancho" onClick={() => navigateToView("flyers")}>Destacados</button>
          <button type="button" onClick={() => navigateToView("delivery")}>Envíos</button>
          <button type="button" className="ped" onClick={() => setIsCartOpen(true)}>
            Mi pedido{totalItems > 0 && <b>{totalItems}</b>}
          </button>
        </nav>
      </header>

      {/* ==================================================================== */}
      {/* CONTENIDO PRINCIPAL DINÁMICO (VISTAS SPA)                            */}
      {/* ==================================================================== */}
      <main className={activeView === "home" || activeView === "category" ? "" : "max-w-6xl mx-auto px-4 pt-44"}>
        {/* ------------------------------------------------------------------ */}
        {/* VISTA 1: HOME / HUB PRINCIPAL                                      */}
        {/* ------------------------------------------------------------------ */}
        {activeView === "home" && (
          <Portada
            indice={PRODUCT_INDEX}
            catalogo={CATALOGO}
            config={CONFIG}
            wa={ATENCION_CLIENTE_URL}
            onAdd={addToCart}
            reciente={recentlyAddedId}
            onCategoria={navigateToCategory}
            onEnvio={() => navigateToView("delivery")}
            onCarrito={() => setIsCartOpen(true)}
            onCopiar={copiarDireccionConEnlace}
            copiada={copiedAddress}
          />
        )}

        {/* ------------------------------------------------------------------ */}
        {/* VISTA 2: DETALLE DE CATEGORÍA SELECCIONADA                         */}
        {/* ------------------------------------------------------------------ */}
        {activeView === "category" && (
          <Categoria
            cat={currentCategory}
            catalogo={CATALOGO}
            onCategoria={navigateToCategory}
            onInicio={() => navigateToView("home")}
            carro={hydratedCart}
            onAdd={addToCart}
            onCant={updateQuantity}
            reciente={recentlyAddedId}
          />
        )}

        {/* ------------------------------------------------------------------ */}
        {/* VISTA 3: GALERÍA DE MENÚS VISUALES (FLYERS CON ZOOM)               */}
        {/* ------------------------------------------------------------------ */}
        {activeView === "flyers" && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between bg-[#3a130d] p-3.5 rounded-2xl border border-[#6b2a1d]">
              <button
                onClick={() => navigateToView("home")}
                className="inline-flex items-center gap-2 text-sm font-bold text-amber-400 hover:text-amber-300"
              >
                <ChevronLeft className="w-5 h-5" />
                Volver al inicio
              </button>
              <span className="text-xs font-bold text-[#e0bfa8]">
                Destacados del menú
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {CONFIG.FLYERS.map((flyer, idx) => (
                <button
                  key={flyer.id}
                  onClick={() => {
                    setSelectedFlyerIndex(idx);
                    setFlyerZoomed(false);
                  }}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    selectedFlyerIndex === idx
                      ? "bg-[#5a1510] border-amber-500 shadow-lg"
                      : "bg-[#3a130d] border-[#6b2a1d] hover:border-[#7d3626]"
                  }`}
                >
                  <p className="text-xs font-bold text-amber-400">
                    Menú #{idx + 1}
                  </p>
                  <h3 className="font-extrabold text-sm sm:text-base text-white mt-0.5">
                    {flyer.titulo}
                  </h3>
                </button>
              ))}
            </div>

            {(() => {
              const activeFlyer = CONFIG.FLYERS[selectedFlyerIndex] || CONFIG.FLYERS[0];
              return (
                <div className="rounded-3xl bg-[#3a130d] border border-[#6b2a1d] overflow-hidden shadow-2xl">
                  <div className="p-4 sm:p-6 border-b border-[#6b2a1d] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-black text-white">
                        {activeFlyer.titulo}
                      </h2>
                      <p className="text-xs text-[#e0bfa8]">
                        {activeFlyer.subtitulo}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setFlyerZoomed(!flyerZoomed)}
                        className="px-3.5 py-2 rounded-xl bg-[#5a1f15] hover:bg-stone-700 text-amber-400 text-xs font-bold flex items-center gap-1.5"
                      >
                        {flyerZoomed ? (
                          <>
                            <ZoomOut className="w-4 h-4" />
                            Ajustar vista
                          </>
                        ) : (
                          <>
                            <ZoomIn className="w-4 h-4" />
                            Ampliar imagen
                          </>
                        )}
                      </button>

                      <button
                        onClick={() =>
                          navigateToCategory(activeFlyer.categoriaRelacionada)
                        }
                        className="px-4 py-2 rounded-xl bg-[#b90f1d] hover:bg-red-600 text-white text-xs font-extrabold"
                      >
                        Pedir de este menú →
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12">
                    <div
                      onClick={() => setFlyerZoomed(!flyerZoomed)}
                      className="lg:col-span-7 bg-[#250b07] flex items-center justify-center overflow-auto cursor-zoom-in p-4"
                    >
                      <img
                        src={activeFlyer.imageUrl}
                        alt={activeFlyer.titulo}
                        className={`rounded-2xl transition-transform duration-300 shadow-2xl ${
                          flyerZoomed
                            ? "scale-125 sm:scale-150 origin-top cursor-zoom-out"
                            : "max-h-[520px] w-auto object-contain"
                        }`}
                      />
                    </div>

                    <div className="lg:col-span-5 p-6 bg-[#2e0f0a] border-t lg:border-t-0 lg:border-l border-[#6b2a1d] flex flex-col justify-between space-y-6">
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase">
                          <ChefHat className="w-4 h-4" />
                          Destacados
                        </div>
                        <ul className="space-y-2.5">
                          {activeFlyer.destacados.map((linea, i) => (
                            <li
                              key={i}
                              className="p-3 rounded-xl bg-[#3a130d] border border-[#6b2a1d] text-sm font-semibold text-stone-200 flex items-center justify-between"
                            >
                              <span>{linea.split("—")[0]}</span>
                              <span className="text-amber-400 font-black">
                                {linea.split("—")[1]}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        onClick={() =>
                          navigateToCategory(activeFlyer.categoriaRelacionada)
                        }
                        className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-sm shadow-lg transition-all"
                      >
                        Ir a seleccionar platillos al carrito
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* VISTA 4: MÓDULO DEDICADO DE ENVÍOS / FLETES (UBER, INDRIVE, DIDI)   */}
        {/* ------------------------------------------------------------------ */}
        {activeView === "delivery" && (
          <div className="space-y-6 animate-fadeIn max-w-3xl mx-auto">
            <div className="flex items-center justify-between bg-[#3a130d] p-3.5 rounded-2xl border border-[#6b2a1d]">
              <button
                onClick={() => navigateToView("home")}
                className="inline-flex items-center gap-2 text-sm font-bold text-amber-400 hover:text-amber-300"
              >
                <ChevronLeft className="w-5 h-5" />
                Volver al inicio
              </button>
              <span className="text-xs font-bold text-[#e0bfa8]">
                Envíos en la GAM
              </span>
            </div>

            <div className="rounded-3xl bg-[#3a130d] border border-[#6b2a1d] p-6 sm:p-8 space-y-6 shadow-2xl">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-400 text-xs font-bold">
                  <Truck className="w-4 h-4" />
                  Envío por App Externa (Costa Rica)
                </span>
                <h1 className="text-2xl sm:text-3xl font-black text-white">
                  Solicita tu envío por Uber Envíos, inDrive Entregas o DiDi Entrega
                </h1>
                <p className="text-sm text-stone-300 leading-relaxed">
                  Si prefieres enviar un mensajero de tu aplicación favorita a recoger tu pedido en{" "}
                  <strong className="text-amber-400">{CONFIG.NOMBRE_RESTAURANTE}</strong>, sigue estos 3 sencillos pasos:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl bg-[#250b07] border border-[#6b2a1d] space-y-1">
                  <span className="text-amber-400 font-black text-lg">1.</span>
                  <h3 className="font-bold text-sm text-white">Envía tu pedido</h3>
                  <p className="text-xs text-[#e0bfa8]">
                    Confirma tu orden por WhatsApp, paga por SINPE Móvil al {CONFIG.SINPE_NUMERO} y adjunta el comprobante para iniciar tu orden.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-[#250b07] border border-[#6b2a1d] space-y-1">
                  <span className="text-amber-400 font-black text-lg">2.</span>
                  <h3 className="font-bold text-sm text-white">Copia nuestra dirección</h3>
                  <p className="text-xs text-[#e0bfa8]">
                    Usa el botón inferior para copiar el punto exacto de recogida.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-[#250b07] border border-[#6b2a1d] space-y-1">
                  <span className="text-amber-400 font-black text-lg">3.</span>
                  <h3 className="font-bold text-sm text-white">Pide tu envío</h3>
                  <p className="text-xs text-[#e0bfa8]">
                    Abre Uber Envíos, inDrive Entregas o DiDi Entrega y envíanos el enlace del viaje.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#250b07] border border-amber-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-[11px] uppercase tracking-wider font-bold text-[#e0bfa8]">
                    Punto de recogida (Restaurante):
                  </p>
                  <p className="text-sm font-bold text-white">
                    <a href={CONFIG.GOOGLE_MAPS_URL} target="_blank" rel="noopener noreferrer nofollow" className="hover:text-amber-300">
                      <span className="block underline text-amber-400">{CONFIG.NOMBRE_RESTAURANTE}</span>
                      {CONFIG.DIRECCION_RESTAURANTE}
                    </a>
                  </p>
                </div>
                <button
                  onClick={handleCopyRestaurantAddress}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs flex items-center justify-center gap-2 flex-shrink-0 transition-all"
                >
                  {copiedAddress ? (
                    <>
                      <Check className="w-4 h-4" />
                      ¡Copiada!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copiar dirección del restaurante
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {SISTEMA !== "web" && (
                  <a
                    href={APPS_ENVIO.uber.web}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="p-4 rounded-2xl bg-black hover:bg-stone-900 border border-amber-400 flex items-center justify-between group transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-white text-black font-black flex items-center justify-center text-sm shrink-0">
                        Uber
                      </div>
                      <div>
                        <h4 className="font-extrabold text-white text-sm">Uber Envíos en la web</h4>
                        <p className="text-xs text-[#e0bfa8]">Con el restaurante ya puesto. Puede pedirte iniciar sesión</p>
                      </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-[#e0bfa8] shrink-0" />
                  </a>
                )}

                <a
                  {...enlaceApp("uber")}
                  onClick={() => SISTEMA !== "web" && copiarParaApp("Uber")}
                  className="p-4 rounded-2xl bg-black hover:bg-stone-900 border border-[#7d3626] flex items-center justify-between group transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-white text-black font-black flex items-center justify-center text-sm">
                      Uber
                    </div>
                    <div>
                      <h4 className="font-extrabold text-white text-sm group-hover:text-amber-400 transition-colors">
                        {SISTEMA === "web" ? "Pedir Uber Envíos" : "Abrir la app de Uber"}
                      </h4>
                      <p className="text-xs text-[#e0bfa8]">
                        {SISTEMA === "web" ? "Abre con la dirección puesta" : "Copia la dirección: entra a Envíos y pégala"}
                      </p>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[#e0bfa8] group-hover:text-white" />
                </a>

                <a
                  {...enlaceApp("indrive")}
                  onClick={() => copiarParaApp("inDrive")}
                  className="p-4 rounded-2xl bg-[#162614] hover:bg-[#1D331A] border border-lime-600/40 flex items-center justify-between group transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-lime-400 text-black font-black flex items-center justify-center text-xs">
                      inDrive
                    </div>
                    <div>
                      <h4 className="font-extrabold text-white text-sm group-hover:text-lime-300 transition-colors">
                        Pedir inDrive Entregas
                      </h4>
                      <p className="text-xs text-stone-300">
                        {SISTEMA === "web" ? "Se pide desde el teléfono" : "Copia la dirección: pégala en la app"}
                      </p>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-lime-300" />
                </a>

                <a
                  {...enlaceApp("didi")}
                  onClick={() => copiarParaApp("DiDi")}
                  className="p-4 rounded-2xl bg-[#3d1a08] hover:bg-[#4b210b] border border-orange-500/50 flex items-center justify-between group transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#ff5a00] text-black font-black flex items-center justify-center text-sm">
                      DiDi
                    </div>
                    <div>
                      <h4 className="font-extrabold text-white text-sm group-hover:text-orange-300 transition-colors">
                        Pedir DiDi Entrega
                      </h4>
                      <p className="text-xs text-stone-300">
                        {SISTEMA === "web" ? "Se pide desde el teléfono" : "Copia la dirección: pégala en la app"}
                      </p>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-orange-300" />
                </a>
              </div>
              <AyudaApps aviso={avisoApp} />
              <GuiaApps />
            </div>
          </div>
        )}
      </main>

      {/* ==================================================================== */}
      {/* PIE DE PÁGINA OFICIAL                                                */}
      {/* ==================================================================== */}
      <footer className="max-w-6xl mx-auto px-4 pt-6 pb-24 border-t border-[#6b2a1d]/80 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#c9a08c]">
        <div>
          <strong className="text-stone-300">{CONFIG.NOMBRE_RESTAURANTE}</strong> • Costa Rica. Todos los derechos reservados.
        </div>
        <div className="inline-flex items-center gap-1.5 text-[#e0bfa8]">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Pedido seguro vía WhatsApp directo • Precios en Colones (₡)</span>
        </div>
      </footer>

      {/* ==================================================================== */}
      {/* BOTÓN FLOTANTE INFERIOR PARA MÓVILES                                 */}
      {/* ==================================================================== */}
      {totalItems > 0 && !isCartOpen && activeView !== "home" && (
        <div className="fixed bottom-4 inset-x-4 z-30 sm:max-w-md sm:mx-auto">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#b90f1d] to-red-700 hover:from-red-600 hover:to-red-700 text-white shadow-2xl shadow-black border border-amber-400/50 flex items-center justify-between transition-all active:scale-98"
          >
            <div className="flex items-center gap-2.5">
              <span className="bg-amber-400 text-black font-black text-xs px-2.5 py-1 rounded-lg">
                {totalItems}
              </span>
              <span className="font-extrabold text-sm">Ver Mi Pedido</span>
            </div>
            <span className="font-black text-base text-amber-300">
              {formatColones(totalAmount)}
            </span>
          </button>
        </div>
      )}

      {/* ==================================================================== */}
      {/* DRAWER LATERAL DEL CARRITO DE COMPRAS & CHECKOUT WHATSAPP            */}
      {/* ==================================================================== */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm animate-fadeIn">
          <div className="flex-1" onClick={() => setIsCartOpen(false)} />

          <aside className="w-full max-w-md bg-[#2e0f0a] border-l border-[#6b2a1d] h-full flex flex-col shadow-2xl">
            {/* Cabecera del Drawer con la mascota oficial */}
            <div className="p-4 bg-[#250b07] border-b border-[#6b2a1d] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <MascotLogo size="sm" />
                <div>
                  <h2 className="font-black text-base text-white">
                    Tu Pedido ({totalItems})
                  </h2>
                  <p className="text-[11px] text-amber-400 font-semibold">
                    {CONFIG.NOMBRE_RESTAURANTE}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-2 rounded-xl bg-[#5a1f15] hover:bg-stone-700 text-stone-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Contenido desplazable del carrito + formulario */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              {hydratedCart.length === 0 ? (
                <div className="text-center py-16 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-[#5a1f15]/80 mx-auto flex items-center justify-center text-[#c9a08c]">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold text-white text-base">
                      Tu carrito está vacío
                    </h3>
                    <p className="text-xs text-[#e0bfa8] max-w-xs mx-auto">
                      Explora nuestras hamburguesas, quesadillas, burritos o parrilladas y agrégalos aquí.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      navigateToCategory("hamburguesas");
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#b90f1d] text-white font-bold text-xs"
                  >
                    Ver Menú Ahora
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    {hydratedCart.map((item) => (
                      <div
                        key={item.id}
                        className="p-3.5 rounded-2xl bg-[#3a130d] border border-[#6b2a1d] space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-bold text-sm text-white">
                              {item.nombre}
                            </h4>
                            <p className="text-xs text-amber-400 font-extrabold">
                              {formatColones(item.subtotal)}{" "}
                              <span className="text-[#c9a08c] font-normal">
                                ({formatColones(item.precio)} c/u)
                              </span>
                            </p>
                          </div>

                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="p-1.5 text-[#c9a08c] hover:text-red-400 transition-colors"
                            title="Eliminar producto"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <div className="flex items-center bg-[#250b07] rounded-xl border border-[#7d3626] p-0.5">
                            <button
                              onClick={() => updateQuantity(item.id, -1)}
                              className="p-1.5 text-stone-300 hover:text-white"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-3 text-xs font-black text-white">
                              {item.cantidad}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, 1)}
                              className="p-1.5 text-amber-400 hover:text-amber-300"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <button
                            onClick={() =>
                              setEditingNoteId(
                                editingNoteId === item.id ? null : item.id
                              )
                            }
                            className="text-xs text-[#e0bfa8] hover:text-amber-400 flex items-center gap-1 font-medium"
                          >
                            <MessageSquarePlus className="w-3.5 h-3.5" />
                            {item.nota ? "Editar nota" : "Agregar nota"}
                          </button>
                        </div>

                        {(editingNoteId === item.id || item.nota) && (
                          <input
                            type="text"
                            maxLength={120}
                            value={item.nota}
                            onChange={(e) =>
                              updateItemNote(item.id, e.target.value)
                            }
                            placeholder="Ej: Sin cebolla, salsa aparte, término medio..."
                            className="w-full px-3 py-2 rounded-xl bg-[#250b07] border border-[#7d3626] text-xs text-white placeholder-[#b48a78] focus:outline-none focus:border-amber-500"
                          />
                        )}
                      </div>
                    ))}
                  </div>

                  {/* FORMULARIO DE CHECKOUT */}
                  <div className="p-4 rounded-2xl bg-[#3a130d] border border-[#6b2a1d] space-y-4">
                    <h3 className="font-extrabold text-sm text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Info className="w-4 h-4" />
                      Datos para tu Orden
                    </h3>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-stone-300">
                        Tu Nombre *
                      </label>
                      <input
                        type="text"
                        maxLength={60}
                        value={customerName}
                        onChange={(e) => setCustomerName(sanitizeTextInput(e.target.value, 60))}
                        placeholder="Ej: Carlos Méndez"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#250b07] border border-[#7d3626] text-sm text-white placeholder-[#b48a78] focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-stone-300">
                        Método de Entrega *
                      </label>
                      <div className="grid grid-cols-1 gap-2">
                        {[
                          {
                            id: "Retiro en local",
                            label: "Retiro en local",
                            icon: Store
                          },
                          {
                            id: "Envío por App externa",
                            label: "Envío por App externa (Uber / inDrive / DiDi)",
                            icon: Truck
                          },
                          {
                            id: "Envío coordinado por el restaurante",
                            label: "Que el restaurante coordine el envío (costo aparte)",
                            icon: Bike
                          }
                        ].map((opt) => {
                          const IconComp = opt.icon;
                          const selected = deliveryMethod === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setDeliveryMethod(opt.id)}
                              className={`p-2.5 rounded-xl border text-left text-xs font-bold flex items-center gap-2.5 transition-all ${
                                selected
                                  ? "bg-red-950/70 border-amber-500 text-white"
                                  : "bg-[#250b07] border-[#6b2a1d] text-[#e0bfa8] hover:text-white"
                              }`}
                            >
                              <IconComp
                                className={`w-4 h-4 ${
                                  selected ? "text-amber-400" : "text-[#c9a08c]"
                                }`}
                              />
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {deliveryMethod === "Envío por App externa" && (
                      <div className="p-3.5 rounded-xl bg-[#250b07] border border-amber-500/40 space-y-3">
                        <p className="text-xs text-stone-300 leading-relaxed">
                          <strong className="text-amber-400">
                            ¿Envías tu propio mensajero?
                          </strong>{" "}
                          Copia la dirección de nuestro local para ponerla como punto de recogida:
                        </p>
                        <button
                          type="button"
                          onClick={handleCopyRestaurantAddress}
                          className="w-full py-2 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs flex items-center justify-center gap-1.5"
                        >
                          {copiedAddress ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              ¡Dirección del restaurante copiada!
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copiar dirección del restaurante
                            </>
                          )}
                        </button>
                        <div className="grid grid-cols-2 gap-2">
                          {SISTEMA !== "web" && (
                            <a
                              href={APPS_ENVIO.uber.web}
                              target="_blank"
                              rel="noopener noreferrer nofollow"
                              className="py-2 px-2.5 rounded-lg bg-black border border-amber-400 text-white text-[11px] font-bold flex items-center justify-center gap-1"
                            >
                              Uber Envíos (web) <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          <a
                            {...enlaceApp("uber")}
                  onClick={() => SISTEMA !== "web" && copiarParaApp("Uber")}
                            className="py-2 px-2.5 rounded-lg bg-black border border-[#7d3626] text-white text-[11px] font-bold flex items-center justify-center gap-1 hover:border-amber-400"
                          >
                            {SISTEMA === "web" ? "Uber Envíos" : "App de Uber"} <ExternalLink className="w-3 h-3" />
                          </a>
                          <a
                            {...enlaceApp("indrive")}
                  onClick={() => copiarParaApp("inDrive")}
                            className="py-2 px-2.5 rounded-lg bg-[#1A2E17] border border-lime-500/40 text-lime-300 text-[11px] font-bold flex items-center justify-center gap-1 hover:border-lime-400"
                          >
                            inDrive Entregas <ExternalLink className="w-3 h-3" />
                          </a>
                          <a
                            {...enlaceApp("didi")}
                  onClick={() => copiarParaApp("DiDi")}
                            className={`${SISTEMA === "web" ? "col-span-2 " : ""}py-2 px-2.5 rounded-lg bg-[#3d1a08] border border-orange-500/50 text-orange-300 text-[11px] font-bold flex items-center justify-center gap-1 hover:border-orange-400`}
                          >
                            DiDi Entrega <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                        <AyudaApps aviso={avisoApp} />
                      </div>
                    )}

                    {deliveryMethod === "Envío coordinado por el restaurante" && (
                      <div className="p-3.5 rounded-xl bg-[#250b07] border border-amber-500/40">
                        <p className="text-xs text-stone-300 leading-relaxed">
                          <strong className="text-amber-400">Nosotros coordinamos tu envío.</strong>{" "}
                          Indica tu dirección exacta; te confirmamos el costo del envío por WhatsApp según la distancia.
                        </p>
                      </div>
                    )}

                    {deliveryMethod !== "Retiro en local" && (
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-stone-300">
                          Tu Dirección Exacta / Señas *
                        </label>
                        <textarea
                          rows={2}
                          maxLength={200}
                          value={customerAddress}
                          onChange={(e) => setCustomerAddress(sanitizeTextInput(e.target.value, 200))}
                          placeholder="Provincia, cantón, señas exactas o pega tu enlace de Google Maps..."
                          className="w-full px-3.5 py-2 rounded-xl bg-[#250b07] border border-[#7d3626] text-xs text-white placeholder-[#b48a78] focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5 text-amber-400" />
                        Método de Pago
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {["SINPE Móvil", "Efectivo"].map((metodo) => (
                          <button
                            key={metodo}
                            type="button"
                            onClick={() => setPaymentMethod(metodo)}
                            className={`py-2 px-2 rounded-xl border text-xs font-bold transition-all ${
                              paymentMethod === metodo
                                ? "bg-amber-500 text-black border-amber-400"
                                : "bg-[#250b07] text-[#e0bfa8] border-[#6b2a1d] hover:text-white"
                            }`}
                          >
                            {metodo}
                          </button>
                        ))}
                      </div>
                      {paymentMethod === "SINPE Móvil" && (
                        <p className="text-[11px] text-amber-200 bg-amber-950/40 border border-amber-700/50 rounded-xl p-2.5 leading-relaxed">
                          📲 Paga por SINPE Móvil al <strong className="text-amber-400">{CONFIG.SINPE_NUMERO}</strong> y{" "}
                          <strong>adjunta el comprobante en el chat de WhatsApp</strong> para iniciar tu orden.
                        </p>
                      )}
                    </div>

                    {checkoutError && (
                      <p className="text-xs text-red-400 font-bold bg-red-950/60 border border-red-800/60 p-2.5 rounded-xl">
                        ⚠️ {checkoutError}
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Pie fijo del Drawer con Total y Botón de WhatsApp */}
            {hydratedCart.length > 0 && (
              <div className="p-4 bg-[#250b07] border-t border-[#6b2a1d] space-y-3">
                {IS_TEST_MODE && (
                  <div className="px-3 py-2 rounded-xl bg-sky-950/70 border border-sky-500/60 text-sky-200 text-xs font-bold text-center">
                    🧪 Modo prueba: el pedido llegará marcado como PEDIDO DE PRUEBA
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#e0bfa8] font-semibold">
                    Total a pagar (IVA inc.):
                  </span>
                  <span className="text-xl font-black text-amber-400">
                    {formatColones(totalAmount)}
                  </span>
                </div>

                <button
                  onClick={handleSendWhatsAppOrder}
                  className="w-full py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm shadow-lg shadow-emerald-950/50 flex items-center justify-center gap-2 transition-all active:scale-98"
                >
                  <Send className="w-4 h-4" />
                  Enviar Pedido por WhatsApp
                </button>
                <p className="text-[11px] text-center text-[#e0bfa8]">
                  Tu pedido llega directo a cocina por WhatsApp al <strong className="text-emerald-400">{CONFIG.TELEFONO_SECUNDARIO}</strong>.
                </p>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
