import { useEffect } from "react";
import { create } from "zustand";

/** La clave recién escaneada. Pasa en la mano, no en la dirección de la pantalla: es lo único que protege la caja. */
const useClave = create<{ clave: string }>()(() => ({ clave: "" }));
export const abrir = (clave: string): void => useClave.setState({ clave });
/** La que espera ser abierta en esta pantalla, aunque ya estuviera abierta debajo de la cámara. Se olvida al salir. */
export function usePorAbrir(): string {
  useEffect(() => () => abrir(""), []);
  return useClave((s) => s.clave);
}
