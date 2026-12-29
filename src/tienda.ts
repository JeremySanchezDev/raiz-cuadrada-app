import "@/mundo";
import { crearCaja } from "@motor/ventas/caja";
import { type Libro, LibroLocal, useLibro } from "@motor/ventas/guardado";
import type { Articulo, Datos } from "@motor/ventas/libro";
import { LibroEnNube } from "@motor/ventas/nube";
import { Vitrina } from "@motor/ventas/vitrina";
import { useRol } from "@/rol";
import { ARTICULOS } from "@/vivero/articulos";

export const TIENDA = "raiz-cuadrada";
/** La base de datos de Raíz Cuadrada. Vista en un navegador, la app guarda solo ahí: el servicio no atiende a otras webs. */
const SERVICIO =
  process.env.EXPO_PUBLIC_VENTAS ??
  (process.env.EXPO_OS === "web" ? "" : "https://raiz-cuadrada-ventas.tiendas-3d.workers.dev");
const LLAVE = "raiz-cuadrada:libro";

export const libro: Libro = SERVICIO ? new LibroEnNube(SERVICIO, LLAVE, ARTICULOS) : new LibroLocal(LLAVE, ARTICULOS);
export const caja = crearCaja(libro, TIENDA);
export const nube = libro.nube;
/** La misma tienda del lado del cliente: dónde compra y lo que ha pedido. */
export const compras = new Vitrina(SERVICIO, "raiz-cuadrada:compras", libro);

export const useCaja = caja.use;
export const useCompras = compras.use;
export const useDatos = (): Datos => useLibro(libro);
export const articulo = (id: string): Articulo => libro.catalogo.get(id)!;
/** Cuántos quedan, en la caja que se atiende o en la tienda donde se compra. */
export function useHay(id: string): number {
  const compra = useRol((s) => s.rol) === "compra",
    aqui = useDatos().stock[id],
    alla = useCompras((s) => (s.clave ? (s.stock[id] ?? 0) : null));
  return (compra && alla !== null ? alla : aqui) ?? 0;
}
