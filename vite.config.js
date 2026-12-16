import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// base "./" = rutas relativas: funciona en https://echo506.github.io/Delicias-de-Jose-Andres/
// sin importar mayúsculas/minúsculas del nombre del repositorio.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
});
