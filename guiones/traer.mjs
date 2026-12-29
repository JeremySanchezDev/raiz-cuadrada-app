/**
 * Trae de la web (repo tiendas-3d) lo que la app comparte con ella: las reglas de venta, el catálogo y las fotos.
 * Se copia tal cual, así las dos cobran igual. Con --revisa no escribe: falla si algo cambió allá y falta traerlo.
 *   node guiones/traer.mjs                 desde GitHub
 *   node guiones/traer.mjs ../tiendas-3d   desde una copia en este equipo
 */
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const REPO = "https://raw.githubusercontent.com/JeremySanchezDev/tiendas-3d/main/",
  revisa = process.argv.includes("--revisa"),
  aqui = process.argv.slice(2).find((a) => !a.startsWith("--")),
  DE = {
    "motor/src/": "src/motor/",
    "vivero/src/": "src/vivero/",
    "vivero/public/retratos/": "assets/fotos/",
  },
  QUE = [
    ...["codigo", "dinero", "pagos", "qr"].map((n) => `motor/src/${n}.ts`),
    ...["libro", "guardado", "ejemplo", "caja", "resumen", "nube", "vitrina"].map((n) => `motor/src/ventas/${n}.ts`),
    "vivero/src/articulos.ts",
    "vivero/src/datos/productos.ts",
    "vivero/src/datos/precios.ts",
    "vivero/src/datos/colores.ts",
    "vivero/src/datos/pedido.ts",
  ],
  lee = async (ruta) => {
    if (aqui) return readFile(join(aqui, ruta));
    const r = await fetch(REPO + ruta);
    if (!r.ok) throw new Error(`${ruta}: ${r.status}`);
    return Buffer.from(await r.arrayBuffer());
  },
  distintos = [],
  llano = (b, ruta) => (ruta.endsWith(".ts") ? Buffer.from(b.toString("utf8").replaceAll("\r\n", "\n")) : b),
  trae = async (ruta) => {
    const [de, a] = Object.entries(DE).find(([d]) => ruta.startsWith(d)),
      destino = a + ruta.slice(de.length),
      nuevo = llano(await lee(ruta), ruta),
      antes = await readFile(destino).then(
        (b) => llano(b, ruta),
        () => null,
      );
    if (antes?.equals(nuevo)) return nuevo;
    distintos.push(destino);
    if (!revisa) {
      await mkdir(dirname(destino), { recursive: true });
      await writeFile(destino, nuevo);
    }
    return nuevo;
  };

await Promise.all(QUE.map(trae));
const precios = await lee("vivero/src/datos/precios.ts"),
  ids = [...precios.toString("utf8").matchAll(/^ {2}(\w+): [\d.]+,/gm)].map((m) => m[1]).sort();
await Promise.all(ids.map((id) => trae(`vivero/public/retratos/${id}.webp`)));

// en una app las fotos se nombran una a una para que viajen dentro
const fotos = `// Lo escribe guiones/traer.mjs: no se edita a mano.
export const FOTOS: Record<string, number> = {
${ids.map((id) => `  ${id}: require("@/assets/fotos/${id}.webp"),`).join("\n")}
};
`,
  ya = await readFile("src/vivero/fotos.ts", "utf8").catch(() => "");
if (ya.replaceAll("\r\n", "\n") !== fotos) {
  distintos.push("src/vivero/fotos.ts");
  if (!revisa) await writeFile("src/vivero/fotos.ts", fotos);
}
const sobran = (await readdir("assets/fotos")).filter((f) => !ids.includes(f.replace(".webp", "")));
if (sobran.length) console.warn("Fotos que ya no se usan:", sobran.join(", "));
console.log(distintos.length ? `${revisa ? "Por traer" : "Traído"}:\n  ${distintos.join("\n  ")}` : "Todo al día.");
if (revisa && distintos.length) process.exit(1);
