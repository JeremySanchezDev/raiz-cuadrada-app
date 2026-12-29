import { describe, expect, it } from "vitest";
import { cumplir, type Articulo, type Orden } from "@motor/ventas/libro";
import { deEjemplo } from "@motor/ventas/ejemplo";
import { ARTICULOS } from "@/vivero/articulos";
import { comoTexto, cuantas, hace } from "./textos";

const C = new Map<string, Articulo>(ARTICULOS.map((a) => [a.id, a]));
describe("los textos", () => {
  it("la nota de venta lleva lo vendido, el total y el vuelto", () => {
    const o: Orden = {
        t: "vender",
        pedido: {
          numero: "M0101-AAA",
          canal: "mostrador",
          cliente: "",
          renglones: [{ id: "monstera", n: 2 }],
          pago: "recibir",
          recibido: 150,
        },
      },
      { r } = cumplir(deEjemplo(ARTICULOS, Date.now()), o, C, Date.now());
    if (!r.bien) throw new Error(r.falta);
    const t = comoTexto(r.venta!, C).replaceAll("\u00a0", " ");
    for (const x of ["M0101-AAA", "2 × Monstera: S/ 130", "Total: S/ 130 (Efectivo)", "Vuelto: S/ 20"])
      expect(t).toContain(x);
  });
  it("cuenta bien uno y varios, y dice hace cuánto", () => {
    expect([cuantas(1, "venta"), cuantas(0, "venta"), cuantas(3, "pedida")]).toEqual([
      "1 venta",
      "0 ventas",
      "3 pedidas",
    ]);
    expect([hace(0, 1000), hace(0, 5 * 6e4), hace(0, 120 * 6e4)]).toEqual(["ahora mismo", "hace 5 min", "hace 2 h"]);
  });
});
