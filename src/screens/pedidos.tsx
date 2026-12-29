import { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import { soles } from "@motor/dinero";
import type { Pago } from "@motor/pagos";
import type { Orden, Venta } from "@motor/ventas/libro";
import { porAtender } from "@motor/ventas/resumen";
import { Boton } from "@/components/boton";
import { Cabeza } from "@/components/cabeza";
import { Falta, Foto, Linea, Opciones } from "@/components/piezas";
import { Texto } from "@/components/texto";
import { confirmar } from "@/confirmar";
import { articulo, libro, useDatos } from "@/tienda";
import { color, espacio } from "@/theme";
import { EN_CAJA, hace } from "@/textos";

function Pedido({ v, ahora }: { v: Venta; ahora: number }) {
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
          alTocar={() => hacer({ t: "avanzar", numero: v.numero, ...(cobra ? { pago } : {}) })}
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
const PARTES = [
  ["por-preparar", "Por preparar", "Nada por preparar. Los pedidos de la tienda llegan aquí solos."],
  ["lista", "Listos para entregar", "Nada esperando entrega."],
] as const;
/** Lo que pidieron desde la tienda 3D: primero se prepara, después se entrega. */
export function Pedidos() {
  const L = porAtender(useDatos()),
    [ahora, setAhora] = useState(Date.now);
  useEffect(() => {
    const i = setInterval(() => setAhora(Date.now()), 3e4);
    return () => clearInterval(i);
  }, []);
  return (
    <View style={{ flex: 1, backgroundColor: color.papel }}>
      <Cabeza titulo="Pedidos" />
      <ScrollView>
        {PARTES.map(([e, titulo, nada]) => {
          const M = L.filter((v) => v.estado === e);
          return (
            <View key={e}>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  paddingHorizontal: espacio.lg,
                  paddingVertical: espacio.sm,
                  backgroundColor: color.vidrio,
                }}
              >
                <Texto de="fuerte" accessibilityRole="header">
                  {titulo}
                </Texto>
                <Texto de="fuerte">{M.length}</Texto>
              </View>
              {M.length ? (
                M.map((v, i) => (
                  <View key={v.numero}>
                    {i > 0 && <Linea />}
                    <Pedido v={v} ahora={ahora} />
                  </View>
                ))
              ) : (
                <Texto tinta="savia2" style={{ padding: espacio.lg }}>
                  {nada}
                </Texto>
              )}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}
