import { View } from "react-native";
import { entrarComo, useRol } from "@/rol";
import { espacio } from "@/theme";
import { Boton } from "./boton";
import { Texto } from "./texto";

/** Pasa al otro lado del mostrador. Lo del otro rol se conserva. */
export function OtroRol() {
  const vende = useRol((s) => s.rol) === "vende";
  return (
    <View style={{ gap: espacio.lg }}>
      <Texto de="titulo">{vende ? "Estás como vendedor" : "Estás como cliente"}</Texto>
      <Texto tinta="savia2">
        {vende
          ? "Como cliente miras las plantas, haces pedidos y los recoges con un código."
          : "Como vendedor cobras, preparas los pedidos y llevas la cuenta de lo que queda."}
      </Texto>
      <Boton
        texto={vende ? "Cambiar a cliente" : "Cambiar a vendedor"}
        icono={vende ? "canasta" : "caja"}
        variante="secundario"
        alTocar={() => entrarComo(vende ? "compra" : "vende")}
      />
    </View>
  );
}
