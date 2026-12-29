import "@/mundo";
import { router } from "expo-router";
import { create } from "zustand";

/** De qué lado del mostrador está quien usa la app. Se elige al abrirla y se puede cambiar cuando sea. */
export type Rol = "vende" | "compra";
const LLAVE = "raiz-cuadrada:rol",
  lee = (): Rol | null => {
    const r = localStorage.getItem(LLAVE);
    return r === "vende" || r === "compra" ? r : null;
  };
export const useRol = create<{ rol: Rol | null }>()(() => ({ rol: lee() }));
export const INICIO = { vende: "/vende", compra: "/compra" } as const;
/** La primera pantalla de quien está usando la app. */
export const inicio = (): "/" | (typeof INICIO)[Rol] => {
  const { rol } = useRol.getState();
  return rol ? INICIO[rol] : "/";
};
export function entrarComo(rol: Rol): void {
  localStorage.setItem(LLAVE, rol);
  useRol.setState({ rol });
  if (router.canDismiss()) router.dismissAll();
  router.replace(INICIO[rol]);
}
