import React, { useEffect, useMemo, useRef, useState } from "react";
import Escenario, { SIN_MOV } from "./Escenario.jsx";
import { PRODUCTOS, imagen } from "./productos.js";

export const estrecho = () => innerWidth < 760 || innerHeight >= innerWidth;
const lim = (v) => Math.min(1, Math.max(0, v));
const tramo = (p, a, b) => lim((p - a) / (b - a));
export const Precio = ({ v }) => <><span className="colon">₡</span>{Number(v).toLocaleString("de-DE")}</>;

// Estrella de precio, como los rótulos de oferta de soda.
const ESTRELLA = `polygon(${Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * Math.PI * 2, r = i % 2 ? 43 : 50; return `${(50 + r * Math.cos(a)).toFixed(1)}% ${(50 + r * Math.sin(a)).toFixed(1)}%`; }).join(",")})`;
export const Estrella = ({ v, className = "" }) => <span className={`estrella ${className}`} style={{ clipPath: ESTRELLA }}><b><Precio v={v} /></b></span>;

export function Agregar({ p, onAdd, reciente, corto, className = "" }) {
  const ya = reciente === p.id;
  return <button type="button" aria-label={`Agregar ${p.nombre} a mi pedido`} className={`btn ${className} ${ya ? "listo" : ""}`} onClick={() => onAdd(p)}>{ya ? (corto ? "Agregado" : "Agregado a tu pedido") : corto ? "Agregar" : "Agregar a mi pedido"}</button>;
}

// Escena fija que avanza con el desplazamiento de la página.
function useEscena(fn) {
  const ref = useRef(null);
  useEffect(() => {
    if (SIN_MOV) { fn(0, ref.current); return; }
    let pend = 0;
    const calc = () => { pend = 0; const el = ref.current; if (!el) return; const r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return; fn(lim(-r.top / Math.max(1, r.height - innerHeight)), el); };
    const mover = () => { if (!pend) pend = requestAnimationFrame(calc); };
    calc(); addEventListener("scroll", mover, { passive: true }); addEventListener("resize", mover);
    return () => { removeEventListener("scroll", mover); removeEventListener("resize", mover); cancelAnimationFrame(pend); };
  }, []); // eslint-disable-line
  return ref;
}

function Apertura({ doble, onAdd, reciente, onMenu, wa }) {
  const e = useRef(0);
  const ref = useEscena((p, el) => {
    e.current = tramo(p, 0.06, 0.42) - tramo(p, 0.62, 0.88);
    const ab = tramo(p, 0.02, 0.2), fin = tramo(p, 0.86, 0.97);
    el.style.setProperty("--abre", ab); el.style.setProperty("--fin", fin);
    el.querySelector(".ap-pie").inert = ab > 0.6; el.querySelector(".ap-fin").inert = fin < 0.6;
  });
  return (
    <section ref={ref} className="apertura" aria-label="Hamburguesa Doble Queso">
      <div className="fijo">
        <div className="rayos" />
        <h1 className="titular"><span className="t1">Se arma</span> <span className="t2">para ti</span></h1>
        <Escenario def={PRODUCTOS["burg-doble"]} objetivo={e} caida llena={estrecho() ? [0.86, 0.42] : [0.38, 0.55]} llenaE={estrecho() ? [0.62, 0.8] : [0.36, 0.84]} centro={estrecho() ? [0.5, 0.47] : [0.5, 0.53]} alt="Hamburguesa Doble Queso que se arma y se desarma: pan, lechuga, tomate, doble carne, doble queso, tocineta y pepinillos" />
        <div className="ap-pie">
          <p>Hamburguesas, tacos, quesadillas y parrilla en Desamparados. De martes a domingo, de 11:30 a.m. a 10:30 p.m.</p>
          <div className="botones"><button type="button" className="btn" onClick={onMenu}>Ver el menú</button><a className="btn claro" href={wa} target="_blank" rel="noopener noreferrer">Pedir por WhatsApp</a></div>
        </div>
        <div className="ap-fin">
          <h2>Doble Queso</h2>
          <Estrella v={doble.precio} />
          <p>Con papas fritas</p>
          <Agregar p={doble} onAdd={onAdd} reciente={reciente} />
        </div>
      </div>
    </section>
  );
}

function Elige({ items, onAdd, reciente }) {
  const [i, setI] = useState(2);
  const [abierta, setAbierta] = useState(false);
  const e = useRef(0);
  e.current = abierta ? 1 : 0;
  const p = items[i];
  const corto = (n) => n.replace("Hamburguesa ", "");
  const elegir = (k) => { setAbierta(false); setI(k); };
  return (
    <section className="elige papel">
      <div className="elige-in">
        <h2>Elige tu hamburguesa</h2>
        <div className="elige-lista" role="group" aria-label="Hamburguesas">
          {items.map((x, k) => <button key={x.id} type="button" aria-pressed={k === i} onClick={() => elegir(k)}><span>{corto(x.nombre)}</span><span className="pr"><Precio v={x.precio} /></span></button>)}
        </div>
        <div className="elige-esc">
          <Escenario key={p.id} def={PRODUCTOS[p.id]} objetivo={e} caida llena={[0.8, 0.78]} llenaE={[0.7, 0.97]} alt={p.nombre} />
          <button type="button" className="btn mini" onClick={() => setAbierta(!abierta)}>{abierta ? "Armar" : "Desarmar"}</button>
        </div>
        <div className="elige-pie"><p>{p.descripcion}</p><Agregar p={p} onAdd={onAdd} reciente={reciente} /></div>
      </div>
    </section>
  );
}

function Escena({ p, nombre, clase, onAdd, reciente }) {
  const e = useRef(0);
  const [manual, setManual] = useState(false);
  const ref = useEscena((q, el) => {
    e.current = tramo(q, 0.04, 0.45) - tramo(q, 0.6, 0.95);
    el.style.setProperty("--q", q);
  });
  if (SIN_MOV) e.current = manual ? 1 : 0;
  const chico = estrecho(), palo = p.id.startsWith("pincho"), kp = Math.min(1, 0.47 / (innerWidth / innerHeight));
  return (
    <section ref={ref} className={`escena ${clase}`} aria-label={p.nombre}>
      <div className="fijo">
        <h2 aria-label={p.nombre} className={nombre[1] === "dilla" ? "" : "dos"}>{nombre.map((l) => <span key={l} aria-hidden="true">{l}</span>)}</h2>
        <Escenario def={PRODUCTOS[p.id]} objetivo={e} giro={palo ? (chico ? -56 : -38) : 0} llena={palo ? (chico ? [1.36 * kp, 0.5] : [0.5, 0.6]) : chico ? [0.94, 0.4] : [0.42, 0.56]} llenaE={palo ? (chico ? [1.42 * kp, 0.9] : [0.56, 0.9]) : chico ? [0.8, 0.55] : [0.36, 0.72]} centro={palo ? [0.5, 0.5] : chico ? [0.5, 0.5] : [0.5, 0.49]} alt={p.nombre} />
        <div className="esc-pie">
          <Estrella v={p.precio} />
          <div><p>{p.descripcion}</p><Agregar p={p} onAdd={onAdd} reciente={reciente} />{SIN_MOV && <button type="button" className="btn claro" onClick={() => setManual(!manual)}>{manual ? "Armar" : "Desarmar"}</button>}</div>
        </div>
      </div>
    </section>
  );
}

const PUERTAS = [["hamburguesas", "Hamburguesas", "b_triple"], ["texmex", "Quesadillas, burritos y tacos", "t_todo"], ["parrilla", "Parrilla y churrascos", "g_todo"], ["extras", "Extras y bebidas", "papas"]];

export default function Portada({ indice, catalogo, onAdd, reciente, onCategoria, onEnvio, onCarrito, onCopiar, copiada, config, wa }) {
  const burgers = useMemo(() => catalogo[0].subsecciones[0].items, [catalogo]);
  const g = (id) => indice.get(id);
  const acc = { onAdd, reciente };
  return (
    <div className="portada">
      <Apertura doble={g("burg-doble")} {...acc} wa={wa} onMenu={() => document.getElementById("menu")?.scrollIntoView({ behavior: SIN_MOV ? "auto" : "smooth" })} />
      <Elige items={burgers} {...acc} />
      <Escena p={g("extra-hot-dog")} nombre={["Hot", "dog"]} clase="amarilla" {...acc} />
      <Escena p={g("taco-frito-maiz")} nombre={["Tacos", "fritos"]} clase="roja" {...acc} />
      <Escena p={g("quesa-pollo")} nombre={["Quesa", "dilla"]} clase="amarilla" {...acc} />
      <Escena p={g("pincho-mixto")} nombre={["Pincho", "mixto"]} clase="brasa" {...acc} />

      <section id="menu" className="puertas">
        <h2>Todo el menú</h2>
        {PUERTAS.map(([id, t, im]) => (
          <button key={id} type="button" onClick={() => onCategoria(id)}><span>{t}</span><img src={imagen(im)} alt="" loading="lazy" /></button>
        ))}
      </section>

      <section className="fotos papel">
        <h2>Fotos de nuestros pedidos</h2>
        <div>
          <img src="./fotos/hamburguesa.webp" alt="Hamburguesa con queso y papas en su caja" loading="lazy" />
          <img src="./fotos/hot-dog.webp" alt="Hot dog con repollo y papitas tostadas" loading="lazy" />
          <img src="./fotos/burrito.webp" alt="Burrito mixto con salsa y natilla" loading="lazy" />
        </div>
      </section>

      <section className="pedir" id="ubicacion-section">
        <div>
          <h2>Haz tu pedido</h2>
          <p>Por chat, Atención al Cliente te toma la orden en el <b>{config.TELEFONO_VISUAL}</b>. Desde la página, armas tu carrito y llega directo a cocina.</p>
          <div className="botones"><a className="btn" href={wa} target="_blank" rel="noopener noreferrer">Pedir por WhatsApp</a><button type="button" className="btn claro" onClick={onCarrito}>Abrir mi pedido</button></div>
          <p className="chica">Llamadas y otras consultas: <a href={`tel:${config.TELEFONO_SECUNDARIO_TEL}`}>{config.TELEFONO_SECUNDARIO}</a></p>
        </div>
        <div>
          <h2>Ven o envía por tu orden</h2>
          <p><a href={config.GOOGLE_MAPS_URL} target="_blank" rel="noopener noreferrer nofollow"><b>{config.NOMBRE_RESTAURANTE}</b><br />{config.DIRECCION_RESTAURANTE}</a><br />{config.HORARIO}</p>
          <div className="botones">
            <a className="btn" href={config.GOOGLE_MAPS_URL} target="_blank" rel="noopener noreferrer nofollow">Google Maps</a>
            <a className="btn" href={config.WAZE_URL} target="_blank" rel="noopener noreferrer nofollow">Waze</a>
            <button type="button" className="btn claro" onClick={onCopiar}>{copiada ? "Dirección copiada" : "Copiar dirección"}</button>
          </div>
          <p className="chica"><button type="button" className="liga" onClick={onEnvio}>Cómo pedir tu envío por Uber, inDrive o DiDi</button></p>
        </div>
      </section>
    </div>
  );
}
