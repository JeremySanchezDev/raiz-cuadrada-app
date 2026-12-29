import { useState } from "react";
import { View } from "react-native";
import { soles } from "@motor/dinero";
import type { Pago } from "@motor/pagos";
import type { Orden, Venta } from "@motor/ventas/libro";
import { confirmar } from "@/confirmar";
import { articulo, libro } from "@/tienda";
import { espacio } from "@/theme";
import { EN_CAJA, hace } from "@/textos";
import { Boton } from "./boton";
import { Falta, Foto, Opciones } from "./piezas";
import { Texto } from "./texto";

/** Un pedido que espera: qué lleva, cómo se entrega y su siguiente paso. */
export function PorAtender({ v, ahora }: { v: Venta; ahora: number }) {
  const [pago, setPago] = useState<Pago>("recibir"),
    [falta, setFalta] = useState(""),
    lista = v.estado === "lista",
    cobra = lista && !v.cobrada,
    hacer = (o: Orden): void => void libro.hacer(o).then((r) => setFalta(r.bien ? "" : r.falta));
  return (
    <View style={{ gap: espacio.md, padding: espacio.lg }}>
      <View>
        <Texto de="titulo">{v.cliente}</Texto>
        <Texto de="menor" tinta="savia2">
          {v.numero}, {hace(v.cuando, ahora)}
        </Texto>
      </View>
      {v.renglones.map((r) => (
        <View key={r.id} style={{ flexDirection: "row", alignItems: "center", gap: espacio.md }}>
          <Foto id={r.id} t={46} />
          <Texto style={{ flex: 1 }}>
            {r.n} × {articulo(r.id).nombre}
          </Texto>
        </View>
      ))}
      <Texto tinta="savia2">
        {v.destino
          ? `Envío a ${v.destino.direccion}, ${v.destino.distrito}${v.destino.referencia ? ` (${v.destino.referencia})` : ""}`
          : v.domicilio
            ? "Envío a domicilio. La dirección la tiene quien lo pidió: que te la mande por WhatsApp."
            : "Lo recoge en la tienda"}
        {v.nota ? `\nNota: ${v.nota}` : ""}
      </Texto>
      <Texto de="fuerte">
        {soles(v.total)} {v.cobrada ? `pagado con ${v.detalle}` : "por cobrar al entregar"}
      </Texto>
      {cobra && <Opciones de={EN_CAJA} elegida={pago} alElegir={setPago} />}
      <Falta>{falta}</Falta>
      <View style={{ flexDirection: "row", alignItems: "center", gap: espacio.sm }}>
        <Boton
          texto={!lista ? "Ya está listo" : cobra ? "Cobrar y entregar" : "Entregar"}
          alTocar={() => hacer({ t: "avanzar", numero: v.numero, de: v.estado, ...(cobra ? { pago } : {}) })}
          style={{ flex: 1 }}
        />
        <Boton
          texto="Anular"
          variante="peligro"
          alTocar={() =>
            confirmar("¿Anular el pedido?", "Las plantas vuelven a las existencias.", "Anular", () =>
              hacer({ t: "anular", numero: v.numero }),
            )
          }
        />
      </View>
    </View>
  );
}
