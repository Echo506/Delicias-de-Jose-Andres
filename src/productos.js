// Piezas 3D de cada producto (medidas en "unidades" del render; ver piezas.json).
import M from "./piezas.json";
import PILAS from "./pilas.json";

const COS14 = Math.cos((14 * Math.PI) / 180);
const src = (n) => `./productos/${n}.webp`;
// Convierte la caja del render a coordenadas con origen en la base del producto (y hacia abajo).
const caja = (n, cz, z = 0) => {
  const [x, y, w, h] = M[n];
  return { x, y: y - cz * COS14 - z * COS14, w, h };
};
const plano = (n, dx = 0, dy = 0) => {
  const [x, y, w, h] = M[n];
  return { x: x + dx, y: y + dy, w, h };
};

const NOMBRE = { bot: "Pan", top: "Pan con ajonjolí", lechuga: "Lechuga fresca", tomate: "Tomate", queso1: "Queso cheddar", mozza: "Costra de mozzarella", tocineta1: "Tocineta", pepinillos: "Pepinillos", cebolla: "Cebolla caramelizada", pollo: "Filet de pollo", salsa: "Salsas" };
const hamburguesa = (k, extra) => {
  const etiquetas = { ...NOMBRE, ...extra };
  const n = PILAS[k].length;
  return {
    capas: PILAS[k].map(([p, z], i) => ({ src: src(`i_${p}`), ...caja(`i_${p}`, 0.2, z), off: [0, -(i - (n - 1) / 2) * 0.4, 0], txt: etiquetas[p] })),
    entero: { src: src(`b_${k}`), ...caja(`b_${k}`, 0.8) },
  };
};
const grupo = (pre, cz, piezas, entero) => ({
  capas: piezas.map(([p, dx, dy, r, txt, px = 0, py = 0]) => ({ src: src(`${pre}_${p}`), ...plano(`${pre}_${p}`, px, py), off: [dx, dy, r], txt })),
  entero: entero ? { src: src(entero), ...plano(entero) } : null,
});

const quesadilla = (medio, sube = 0) => {
  const l = [["tortilla1", 0, 0, 0, "Tortilla de harina", 0, sube], ...medio, ["tortilla2", 0, 0, 0, "Dorada a la plancha"]];
  return grupo("q", 0, l.map((c, i) => { const d = [...c]; d[2] = -(i - (l.length - 1) / 2) * 0.52; return d; }));
};
const taco = (relleno) => grupo("t", 0, [
  ["tortilla2", -0.55, 0.42, -7],
  ["carne", 0, 0.05, 0, relleno],
  ["repollo", 0, -0.45, 0, "Repollo fresco"],
  ["natilla", 0, -0.86, 0, "Natilla"],
  ["salsa", 0, -1.2, 0, "Salsa"],
  ["tortilla1", 0.55, 0.95, 6, "Tortilla frita"],
], "t_todo");
const BASE_X = { chorizo1: -1.75, res1: -1.05, cerdo1: -0.35, pollo1: 0.35, chorizo2: 1.05, res2: 1.75, chile: 0, cebolla: 0 };
const pincho = (piezas) => ({
  ...grupo("p", 0, [["palo", -0.5, 0.75, 0], ...piezas.map(([p, x, txt], i) => [p, (x) * 0.42, -0.3 + (i % 2 ? 0.28 : -0.28), i % 2 ? 14 : -12, txt, x - BASE_X[p], 0])]),
  giro: -14,
});
const suelto = (n) => ({ capas: [{ src: src(n), ...plano(n), off: [0, 0, 0] }], entero: null });

const quesaPollo = { ...quesadilla([["frijoles", 0, 0, 0, "Frijoles molidos"], ["pollo", 0, 0, 0, "Pollo en fajitas"], ["queso", 0, 0, 0, "Queso fundido"]]), entero: { src: src("q_todo"), ...plano("q_todo") } };
const tacoMaiz = taco("Carne mechada");

export const PRODUCTOS = {
  "burg-junior": hamburguesa("junior", { carne1: "Carne 100 g" }),
  "burg-sencilla": hamburguesa("sencilla", { carne1: "Carne 150 g" }),
  "burg-doble": hamburguesa("doble", { carne1: "Doble carne, 300 g", queso1: "Doble queso cheddar" }),
  "burg-especial": hamburguesa("especial", { carne1: "Carne 150 g" }),
  "burg-triple": hamburguesa("triple", { carne1: "Triple carne, 450 g", queso1: "Triple cheddar", tocineta1: "Doble tocineta" }),
  "extra-hot-dog": grupo("h", 0, [
    ["pan2", 0, 0.5, 0], ["salchicha", 0, 0.02, 0, "Salchicha"], ["pan1", 0, 0.8, 0, "Pan suave"], ["repollo", 0, -0.42, 0, "Repollo"], ["papitas", 0, -0.84, 0, "Papitas tostadas"],
    ["tomate", 0, -1.14, 0, "Salsa de tomate"], ["mostaza", 0, -1.44, 0, "Mostaza"], ["mayonesa", 0, -1.74, 0, "Mayonesa"],
  ], "h_todo"),
  "taco-frito-maiz": tacoMaiz,
  "taco-frito-harina": taco("Carne o pollo"),
  "quesa-pollo": quesaPollo,
  "quesa-res": quesadilla([["frijoles", 0, 0, 0, "Frijoles molidos"], ["res", 0, 0, 0, "Res en fajitas"], ["queso", 0, 0, 0, "Queso fundido"]]),
  "quesa-jamon": quesadilla([["jamon", 0, 0, 0, "Jamón", 0, -0.08], ["queso", 0, 0, 0, "Doble queso"]], -0.17),
  "quesa-solo-queso": quesadilla([["queso", 0, 0, 0, "Cheddar y mozzarella"]], -0.24),
  "pincho-mixto": { ...pincho([["chorizo1", -1.75, "Chorizo artesanal"], ["res1", -1.05, "Res"], ["cerdo1", -0.35, "Cerdo"], ["pollo1", 0.35, "Pollo"], ["chorizo2", 1.05], ["res2", 1.75]]), entero: { src: src("p_todo"), ...plano("p_todo") } },
  "pincho-cerdo": pincho([["cerdo1", -1.5, "Cerdo"], ["chile", -0.98, "Chile dulce"], ["cebolla", -0.72, "Cebolla"], ["cerdo1", -0.15], ["chile", 0.36], ["cebolla", 0.62], ["cerdo1", 1.2]]),
  "pincho-pollo": pincho([["pollo1", -1.5, "Pechuga de pollo"], ["chile", -0.98, "Vegetales"], ["cebolla", -0.72], ["pollo1", -0.15], ["chile", 0.36], ["cebolla", 0.62], ["pollo1", 1.2]]),
  "pincho-res": pincho([["res1", -1.4, "Lomito"], ["res2", -0.68], ["res1", 0.04], ["res2", 0.76], ["res1", 1.48]]),
  "parrilla-personal": suelto("g_todo"), "parrilla-2": suelto("g_todo"), "parrilla-4": suelto("g_todo"), "parrilla-mega": suelto("g_todo"),
  "churrasco-ja": suelto("g_bistec"), "churrasco-jalapeno": suelto("g_bistec"), "churrasco-queso": suelto("g_bistec"),
  "extra-papas": suelto("papas"),
  "extra-queso": suelto("i_queso1"),
  "extra-tocineta": suelto("i_tocineta1"),
};
export const FOTOS = { "burrito-mixto": "./fotos/burrito.webp", "burrito-res": "./fotos/burrito.webp", "burrito-pollo": "./fotos/burrito.webp" };
export const imagen = src;
