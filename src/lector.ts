import { enlaceCaja, leerCodigo, TIENDAS } from "@motor/codigo";

/** Lo que dice un código visto por la cámara. */
export type Visto = { que: "planta"; id: string } | { que: "caja"; clave: string } | { que: "nada"; falta: string };

const CLAVE = /^[\w-]{32,64}$/;
export function leer(texto: string, ids: Iterable<string>): Visto {
  const t = texto.trim(),
    aqui = enlaceCaja("raiz-cuadrada", ""),
    alla = enlaceCaja("al-cubo", "");
  if (t.startsWith(aqui) && CLAVE.test(t.slice(aqui.length))) return { que: "caja", clave: t.slice(aqui.length) };
  if (t.startsWith(alla)) return { que: "nada", falta: `Ese código abre la caja de ${TIENDAS["al-cubo"]}.` };
  const x = leerCodigo(t, "raiz-cuadrada", ids);
  if (x && "id" in x) return { que: "planta", id: x.id };
  return { que: "nada", falta: x?.falta ?? "Ese código no es de la tienda." };
}
/** La cámara ve el mismo código muchas veces por segundo. Cuenta una vez, hasta que deje de verlo un momento. */
export function unaVez(ausencia = 1200, reloj: () => number = Date.now): (texto: string) => boolean {
  const visto = new Map<string, number>();
  return (texto) => {
    const ahora = reloj(),
      nuevo = ahora - (visto.get(texto) ?? -Infinity) > ausencia;
    visto.set(texto, ahora);
    return nuevo;
  };
}
