import React, { useRef, useState } from "react";
import Escenario from "./Escenario.jsx";
import { PRODUCTOS, FOTOS } from "./productos.js";
import { Precio, Agregar } from "./Portada.jsx";

function Plato({ p, enCarro, onAdd, onCant, reciente }) {
  const def = PRODUCTOS[p.id], foto = FOTOS[p.id];
  const [abierto, setAbierto] = useState(false);
  const e = useRef(0);
  e.current = abierto ? 1 : 0;
  const puede = def && def.capas.length > 1;
  return (
    <article className={`plato ${def || foto ? "" : "solo"}`}>
      {def && (puede
        ? <button type="button" className="plato-esc" aria-pressed={abierto} aria-label={`${abierto ? "Armar" : "Desarmar"} ${p.nombre}`} onClick={() => setAbierto(!abierto)}>
            <Escenario def={def} objetivo={e} llena={[0.8, 0.8]} llenaE={[0.7, 0.96]} alt={p.nombre} />
            <span className="pista">{abierto ? "Armar" : "Desarmar"}</span>
          </button>
        : <div className="plato-esc"><Escenario def={def} objetivo={e} llena={[0.84, 0.8]} alt={p.nombre} /></div>)}
      {foto && <div className="plato-esc"><img className="foto" src={foto} alt={p.nombre} loading="lazy" /></div>}
      <div className="plato-txt">
        <h3>{p.nombre}</h3>
        <p>{p.descripcion}</p>
        <div className="plato-pie">
          <strong><Precio v={p.precio} /></strong>
          {enCarro
            ? <div className="cant"><button type="button" aria-label="Quitar uno" onClick={() => onCant(p.id, -1)}>−</button><b aria-live="polite">{enCarro.cantidad}</b><button type="button" aria-label="Agregar uno" onClick={() => onCant(p.id, 1)}>+</button></div>
            : <Agregar corto p={p} onAdd={onAdd} reciente={reciente} />}
        </div>
      </div>
    </article>
  );
}

export default function Categoria({ cat, catalogo, onCategoria, onInicio, carro, onAdd, onCant, reciente }) {
  return (
    <div className="categoria papel">
      <header>
        <button type="button" className="liga" onClick={onInicio}>Volver al inicio</button>
        <h1>{cat.nombre.replace(" & ", " y ")}</h1>
        <p>{cat.descripcion}</p>
      </header>
      <nav aria-label="Categorías">{catalogo.map((c) => <button key={c.id} type="button" aria-current={c.id === cat.id ? "page" : undefined} onClick={() => onCategoria(c.id)}>{c.nombreCorto.replace(" & ", " y ")}</button>)}</nav>
      {cat.subsecciones.map((s) => (
        <section key={cat.id + s.titulo}>
          <h2>{s.titulo.replace(" & ", " y ")}</h2><p>{s.subtitulo}</p>
          <div className="platos">{s.items.map((p) => <Plato key={p.id} p={p} enCarro={carro.find((x) => x.id === p.id)} onAdd={onAdd} onCant={onCant} reciente={reciente} />)}</div>
        </section>
      ))}
      <p className="nota">Las imágenes de los productos por capas son ilustrativas. Precios con impuestos incluidos.</p>
    </div>
  );
}
