import "@/mundo";
import { create } from "zustand";
import { cuantos, leerCarro, type Linea, poner, unidades } from "@motor/dinero";
import type { Pago } from "@motor/pagos";
import type { Venta } from "@motor/ventas/libro";
import { compras } from "@/tienda";
import { cuenta, type Datos, type Errores, limpiar, SIN_DATOS, validar } from "@/vivero/datos/pedido";
import { existe } from "@/vivero/datos/productos";

/** Lo que el cliente va eligiendo, y sus datos para no escribirlos cada vez. Se quedan en este celular. */
interface Carrito {
  lineas: Linea[];
  datos: Datos;
  errores: Errores;
  falta: string;
}
const LLAVE = { lineas: "raiz-cuadrada:carrito", datos: "raiz-cuadrada:mis-datos" } as const,
  /** lo que se recuerda para la próxima compra */ RECUERDA = [
    "nombre",
    "entrega",
    "distrito",
    "direccion",
    "referencia",
  ] as const,
  misDatos = (): Datos => {
    try {
      const j = JSON.parse(localStorage.getItem(LLAVE.datos) ?? "{}") as Partial<Datos>,
        d = { ...SIN_DATOS };
      for (const k of ["nombre", "distrito", "direccion", "referencia"] as const)
        if (typeof j[k] === "string") d[k] = j[k];
      if (j.entrega === "envio") d.entrega = "envio";
      return d;
    } catch {
      return { ...SIN_DATOS };
    }
  };
export const useCarrito = create<Carrito>()(() => ({
  lineas: leerCarro(localStorage.getItem(LLAVE.lineas), existe),
  datos: misDatos(),
  errores: {},
  falta: "",
}));
const ve = useCarrito.getState,
  pon = useCarrito.setState;
useCarrito.subscribe((s, a) => {
  if (s.lineas !== a.lineas) localStorage.setItem(LLAVE.lineas, JSON.stringify(s.lineas));
  if (s.datos !== a.datos)
    localStorage.setItem(LLAVE.datos, JSON.stringify(Object.fromEntries(RECUERDA.map((k) => [k, s.datos[k]]))));
});
export const llevar = (id: string, n: number): void =>
  pon({ lineas: poner(ve().lineas, id, n, compras.quedan()[id] ?? 0), falta: "" });
/** Suma una lista entera, sin pasar de lo que queda. */
export const llevarLista = (L: readonly Linea[]): void => {
  const quedan = compras.quedan();
  pon({
    lineas: L.reduce((R, { id, n }) => poner(R, id, Math.max(cuantos(R, id), n), quedan[id] ?? 0), ve().lineas),
    falta: "",
  });
};
export const agregar = (id: string): void => llevar(id, cuantos(ve().lineas, id) + 1);
export function escribir(x: Partial<Datos>): void {
  const errores = { ...ve().errores };
  for (const k of Object.keys(x) as (keyof Datos)[]) delete errores[k];
  pon({ datos: { ...ve().datos, ...x }, errores, falta: "" });
}
let pidiendo = false;
/** Hace el pedido con lo elegido. null: falta algo, y ya se dice qué. */
export async function pedir(): Promise<Venta | null> {
  const { lineas, datos } = ve(),
    c = cuenta(lineas, datos.entrega),
    errores = validar(datos, c.total);
  if (pidiendo || !unidades(lineas)) return null;
  if (Object.keys(errores).length) {
    pon({ errores, falta: Object.values(errores)[0]! });
    return null;
  }
  pidiendo = true;
  try {
    const d = limpiar(datos),
      r = await compras.pedir({
        cliente: d.nombre,
        renglones: lineas,
        envio: c.envio,
        pago: d.pago as Pago,
        ...(d.entrega === "envio"
          ? { destino: { distrito: d.distrito, direccion: d.direccion, referencia: d.referencia } }
          : {}),
        ...(d.nota ? { nota: d.nota } : {}),
      });
    if (!r.bien) {
      pon({ falta: r.falta });
      return null;
    }
    pon({ lineas: [], falta: "", errores: {}, datos: { ...datos, pago: "", nota: "" } });
    return r.venta!;
  } finally {
    pidiendo = false;
  }
}
