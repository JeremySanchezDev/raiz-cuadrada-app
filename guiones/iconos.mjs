// Dibuja los iconos de la app a partir de la marca. Necesita sharp: npm i --no-save sharp && node guiones/iconos.mjs
import { mkdir } from "node:fs/promises";
import sharp from "sharp";
const raiz = (linea, h1, h2) =>
    `<path d="M8 40 16 35.500 25.500 55 34.500 32H58" fill="none" stroke="${linea}" stroke-width="6.500"/><path d="M45 32V22" stroke="${linea}" stroke-width="4"/><g transform="translate(27.500 6) scale(.76)"><path d="M23 31C22 17 13 9 0 9c0 14 8 22 23 22z" fill="${h1}"/><path d="M23 26C23 11 31 2 46 1c0 15-8 25-23 25z" fill="${h2}"/></g>`,
  // el dibujo mide 64; margen es cuánto aire lleva a cada lado
  svg = (dentro, margen, fondo) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-margen} ${-margen} ${64 + margen * 2} ${64 + margen * 2}">${fondo ? `<rect x="${-margen}" y="${-margen}" width="200" height="200" fill="${fondo}"/>` : ""}${dentro}</svg>`,
  color = raiz("#f4f8ea", "#9bd035", "#d6efb0"),
  blanco = raiz("#fff", "#fff", "#fff"),
  sale = (nombre, s, lado) =>
    sharp(Buffer.from(s), { density: 1200 }).resize(lado, lado).png().toFile(`assets/iconos/${nombre}.png`);
await mkdir("assets/iconos", { recursive: true });
await Promise.all([
  sale("icono", svg(color, 7, "#1f5a38"), 1024),
  sale("frente", svg(color, 24), 1024),
  sale("mono", svg(blanco, 24), 1024),
  sale("arranque", svg(color, 2), 512),
  sale("pestana", svg(color, 2, "#1f5a38"), 48),
]);
