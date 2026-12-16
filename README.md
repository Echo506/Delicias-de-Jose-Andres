# Las Delicias de Jose Andrés 🍔🌮🔥

Menú web y carrito de pedidos por WhatsApp para **Las Delicias de Jose Andrés** — Parrilla, Taquería & Burgers en la GAM, Costa Rica.

**Sitio en vivo:** https://echo506.github.io/Delicias-de-Jose-Andres/

## Tecnología
- React 18 + Vite
- Tailwind CSS v4
- Íconos: lucide-react
- Despliegue automático con GitHub Actions → GitHub Pages

## Desarrollo local
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # genera /dist
```

## Editar el menú
Todo está en `src/App.tsx`:
- `CONFIG` → nombre, WhatsApp, dirección, horario, flyers
- `CATALOGO` → categorías, platillos y precios

## Logo / mascota
Coloca la imagen como `public/logo-jose-andres.jpeg`. Si no existe, se muestra la mascota en SVG.

## Seguridad
- Sanitización de entradas, lista blanca de URLs externas, precios resueltos desde el catálogo inmutable y cooldown anti-spam en el checkout.
- CSP aplicada mediante `<meta>` en `index.html` (GitHub Pages no permite cabeceras HTTP personalizadas; `frame-ancestors` y `X-Frame-Options` requieren un proxy como Cloudflare).
