import { soles } from "@motor/dinero";
import type { Pago } from "@motor/pagos";
import { aDomicilio, type Articulo, type Estado, type Venta, vuelto } from "@motor/ventas/libro";

/** En el mostrador el efectivo va primero: es lo que se cuenta con las manos. */
export const EN_CAJA: readonly (readonly [Pago, string])[] = [
  ["recibir", "Efectivo"],
  ["yape", "Yape"],
  ["plin", "Plin"],
  ["tarjeta", "Tarjeta"],
  ["banco", "Transferencia"],
];
export const ESTADO: Record<Estado, string> = {
  "por-preparar": "Por preparar",
  lista: "Listo",
  entregada: "Entregado",
  anulada: "Anulado",
};
/** En qué va un pedido, dicho a quien lo hizo. */
export const comoVa = (v: Venta): string =>
  ({
    "por-preparar": "Lo están preparando",
    lista: aDomicilio(v) ? "Listo para enviártelo" : "Listo para recoger",
    entregada: "Entregado",
    anulada: "Anulado por la tienda",
  })[v.estado];
export const cuantas = (n: number, una: string, varias = `${una}s`): string => `${n} ${n === 1 ? una : varias}`;

const HORA = new Intl.DateTimeFormat("es-PE", { hour: "numeric", minute: "2-digit" }),
  DIA = new Intl.DateTimeFormat("es-PE", { weekday: "short", day: "numeric", month: "short" }),
  LETRA = new Intl.DateTimeFormat("es-PE", { weekday: "narrow" });
export const hora = (t: number): string => HORA.format(t);
export const dia = (t: number): string => {
  const f = DIA.format(t).replaceAll(".", "").replace(",", "");
  return f[0]!.toUpperCase() + f.slice(1);
};
export const letraDelDia = (t: number): string => LETRA.format(t);
/** «hace 5 min», «hace 2 h», «Mar 29 dic, 3:10 p. m.». */
export function hace(t: number, ahora: number): string {
  const m = Math.max(0, Math.round((ahora - t) / 6e4));
  if (m < 1) return "ahora mismo";
  if (m < 60) return `hace ${m} min`;
  if (m < 60 * 12) return `hace ${Math.round(m / 60)} h`;
  return `${dia(t)}, ${hora(t)}`;
}
/** La nota de venta como texto, para enviarla por WhatsApp o por donde sea. */
export function comoTexto(v: Venta, catalogo: ReadonlyMap<string, Articulo>): string {
  return [
    "Raíz Cuadrada",
    `Nota de venta ${v.numero}`,
    `${dia(v.cuando)}, ${hora(v.cuando)}`,
    "",
    ...v.renglones.map((r) => `${r.n} × ${catalogo.get(r.id)?.nombre ?? r.id}: ${soles(r.precio * r.n)}`),
    ...(v.envio ? [`Envío: ${soles(v.envio)}`] : []),
    "",
    `Total: ${soles(v.total)} (${v.detalle})`,
    ...(v.recibido !== undefined
      ? [`Recibido: ${soles(v.recibido)}`, `Vuelto: ${soles(vuelto(v.recibido, v.total))}`]
      : []),
    "De práctica, sin valor comercial.",
  ].join("\n");
}
