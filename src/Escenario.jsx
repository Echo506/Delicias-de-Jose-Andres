import React, { useEffect, useRef } from "react";

// Escenario: dibuja un producto por capas y lo arma o desarma según "e" (0 armado, 1 desarmado).
const lim = (v) => Math.min(1, Math.max(0, v));
const suave = (v) => v * v * (3 - 2 * v);
const mezcla = (a, b, t) => a + (b - a) * t;
export const SIN_MOV = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

const limites = (capas, k) => {
  let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
  capas.forEach((c) => {
    x0 = Math.min(x0, c.x + c.off[0] * k); x1 = Math.max(x1, c.x + c.w + c.off[0] * k);
    y0 = Math.min(y0, c.y + c.off[1] * k); y1 = Math.max(y1, c.y + c.h + c.off[1] * k);
  });
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
};

/**
 * objetivo: ref con el valor deseado de e. caida: las capas caen al montar.
 * llena: [ancho, alto] que ocupa armado; llenaE: desarmado (fracción del escenario).
 */
export default function Escenario({ def, objetivo, caida = false, llena = [0.92, 0.9], llenaE = [0.8, 0.96], centro = [0.5, 0.5], etiquetas = true, giro: inclina = 0, alt, className = "" }) {
  const caja = useRef(null);
  useEffect(() => {
    const el = caja.current;
    const imgs = [...el.querySelectorAll("[data-capa]")];
    const txts = [...el.querySelectorAll("[data-txt]")];
    const entero = el.querySelector("[data-entero]");
    const { capas } = def;
    const grados = inclina || def.giro || 0;
    const n = capas.length;
    const A = limites(capas, 0), B = limites(capas, 1);
    let W = 0, H = 0, raf = 0, e = objetivo.current || 0, t0 = 0, visible = false, previo = "";
    let listo = !caida || SIN_MOV;
    const medir = () => { W = el.clientWidth; H = el.clientHeight; previo = ""; };
    const cuadro = (ahora) => {
      raf = visible ? requestAnimationFrame(cuadro) : 0;
      const meta = objetivo.current || 0;
      e = SIN_MOV ? meta : e + (meta - e) * 0.13;
      if (Math.abs(meta - e) < 0.0006) e = meta;
      let t = 99;
      if (!listo) { t0 = t0 || ahora; t = (ahora - t0) / 1000; if (t > n * 0.12 + 1.4) listo = true; }
      const clave = listo ? `${e.toFixed(4)}|${W}|${H}` : "";
      if (clave && clave === previo) return;
      previo = clave;
      const g = suave(e);
      const u = mezcla(Math.min((W * llena[0]) / A.w, (H * llena[1]) / A.h), Math.min((W * llenaE[0]) / B.w, (H * llenaE[1]) / B.h), g);
      const cx = W * centro[0] - mezcla(A.x, B.x, g) * u, cy = H * centro[1] - mezcla(A.y, B.y, g) * u;
      const giro = (grados * Math.PI) / 180, cs = Math.cos(giro), sn = Math.sin(giro);
      const ox = W * centro[0], oy = H * centro[1];
      // rebote del conjunto con cada capa que aterriza
      let golpe = 0;
      if (!listo) for (let i = 0; i < n; i++) { const d = t - (i * 0.12 + 0.42); if (d > 0) golpe += Math.exp(-9 * d) * Math.cos(26 * d); }
      const aplasta = 1 - 0.035 * golpe;
      const lados = [0, 0];
      const poner = (nodo, c, dx, dy, r, extraY) => {
        let x = cx + (c.x + c.w / 2 + dx) * u, y = cy + (c.y + c.h / 2 + dy) * u;
        if (giro) { const a = x - ox, b = y - oy; x = ox + a * cs - b * sn; y = oy + a * sn + b * cs; }
        const base = cy + (A.y + A.h / 2) * u;
        y = base - (base - y) * aplasta + extraY;
        nodo.style.width = c.w * u + "px";
        nodo.style.transform = `translate3d(${x - (c.w * u) / 2}px,${y - (c.h * u) / 2}px,0) rotate(${r + grados}deg)`;
        return [x, y];
      };
      capas.forEach((c, i) => {
        const k = suave(lim(e * 1.55 - 0.55 * (1 - i / Math.max(1, n - 1))));
        let cae = 0;
        if (!listo) { const q = lim((t - i * 0.12) / 0.42); cae = -(1 - q * q) * H * 1.15; }
        const [x, y] = poner(imgs[i], c, c.off[0] * k, c.off[1] * k, c.off[2] * k, cae);
        const tx = c.txt ? txts[i] : null;
        if (tx) {
          const lado = lados[0]++ % 2 ? 1 : -1;
          const op = etiquetas ? lim((k - 0.72) / 0.25) : 0;
          tx.style.opacity = op;
          const tw = tx.offsetWidth;
          let lx = x + lado * ((Math.min(c.w, B.w * 0.8) * u) / 2 + 6);
          lx = lado < 0 ? Math.max(8, lx - tw) : Math.min(W - tw - 8, lx);
          tx.style.transform = `translate3d(${lx + lado * (1 - op) * 24}px,${y - tx.offsetHeight / 2}px,0)`;
        }
      });
      if (entero) { poner(entero, def.entero, 0, 0, 0, 0); entero.style.opacity = listo ? 1 - lim(e / 0.03) : 0; }
      el.style.setProperty("--e", g.toFixed(3));
    };
    const ro = new ResizeObserver(medir); ro.observe(el);
    const io = new IntersectionObserver(([x]) => { visible = x.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(cuadro); }, { rootMargin: "10% 0px" });
    medir();
    // la caída empieza cuando las imágenes ya están listas
    Promise.all(imgs.map((i) => (i.decode ? i.decode().catch(() => {}) : 0))).then(() => io.observe(el));
    return () => { ro.disconnect(); io.disconnect(); visible = false; cancelAnimationFrame(raf); };
  }, [def, caida]); // eslint-disable-line
  return (
    <div ref={caja} className={`escenario ${className}`} role="img" aria-label={alt}>
      {def.capas.map((c, i) => <img key={c.src + i} data-capa src={c.src} alt="" draggable={false} />)}
      {def.entero && <img data-entero src={def.entero.src} alt="" draggable={false} style={{ opacity: 0 }} />}
      {def.capas.map((c, i) => <span key={"t" + i} data-txt className={c.txt ? "etq" : "etq vacia"} style={{ opacity: 0 }}>{c.txt || ""}</span>)}
    </div>
  );
}
