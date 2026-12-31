import { describe, expect, it } from "vitest";
import { enlaceCaja, enlaceDe, enlaceLista, enlacePedido, enlaceTienda } from "@motor/codigo";
import { ARTICULOS } from "@/vivero/articulos";
import { leer, unaVez } from "./lector";

const IDS = ARTICULOS.map((a) => a.id),
  CLAVE = "a".repeat(20) + "_-" + "9".repeat(20);
describe("leer un código", () => {
  it("reconoce la etiqueta de cada planta", () => {
    for (const id of IDS) expect(leer(enlaceDe("raiz-cuadrada", id), IDS)).toEqual({ que: "planta", id });
  });
  it("sirven las etiquetas impresas con el nombre anterior", () => {
    expect(leer("https://jeremysanchezdev.github.io/tiendas-3d/tierra-suelta/?p=monstera", IDS)).toEqual({
      que: "planta",
      id: "monstera",
    });
  });
  it("reconoce la caja de la PC y no la de la otra tienda", () => {
    expect(leer(enlaceCaja("raiz-cuadrada", CLAVE), IDS)).toEqual({ que: "caja", clave: CLAVE });
    expect(leer(enlaceCaja("al-cubo", CLAVE), IDS)).toEqual({
      que: "nada",
      falta: "Ese código abre la caja de Al Cubo.",
    });
    expect(leer(enlaceCaja("raiz-cuadrada", "corta"), IDS).que).toBe("nada");
  });
  it("distingue el código para clientes y el de un pedido", () => {
    expect(leer(enlaceTienda("raiz-cuadrada", CLAVE), IDS)).toEqual({ que: "tienda", clave: CLAVE });
    expect(leer(enlacePedido("raiz-cuadrada", "R2912-ACD"), IDS)).toEqual({ que: "pedido", numero: "R2912-ACD" });
    for (const x of [enlacePedido("raiz-cuadrada", "R2912-ACD?x"), enlaceTienda("raiz-cuadrada", "corta")])
      expect(leer(x, IDS).que).toBe("nada");
  });
  it("trae entera la lista que se armó en la web", () => {
    const L = IDS.slice(0, 6).map((id, i) => ({ id, n: i + 1 }));
    expect(leer(enlaceLista("raiz-cuadrada", L), IDS)).toEqual({ que: "lista", lineas: L });
    expect(leer(enlaceLista("raiz-cuadrada", []), IDS)).toEqual({ que: "nada", falta: "Esa lista está vacía." });
    expect(leer(enlaceLista("al-cubo", L), IDS).que).toBe("nada");
  });
  it("dice por qué no sirve lo demás", () => {
    expect(leer(enlaceDe("al-cubo", "ryzen-5"), IDS)).toMatchObject({ falta: expect.stringContaining("Al Cubo") });
    expect(leer("https://otra.web/", IDS).que).toBe("nada");
    expect(leer("7750182003971", IDS)).toEqual({ que: "nada", falta: "Ese código no es de la tienda." });
  });
});
describe("contar un código una vez", () => {
  it("mientras siga a la vista no suma otra; al alejarlo y volver, sí", () => {
    let t = 0;
    const nuevo = unaVez(1200, () => t);
    expect(nuevo("a")).toBe(true);
    for (t = 100; t < 5000; t += 100) expect(nuevo("a")).toBe(false);
    t += 1300;
    expect(nuevo("a")).toBe(true);
  });
  it("con dos códigos a la vista no se alternan sin fin", () => {
    let t = 0;
    const nuevo = unaVez(1200, () => t);
    expect([nuevo("a"), nuevo("b")]).toEqual([true, true]);
    for (t = 50; t < 3000; t += 50) expect([nuevo("a"), nuevo("b")]).toEqual([false, false]);
  });
});
