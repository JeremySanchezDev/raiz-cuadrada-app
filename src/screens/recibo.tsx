import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, Share, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { soles } from "@motor/dinero";
import { vuelto } from "@motor/ventas/libro";
import { Boton } from "@/components/boton";
import { Icono } from "@/components/icono";
import { Falta, Linea, Nada } from "@/components/piezas";
import { Texto } from "@/components/texto";
import { confirmar } from "@/confirmar";
import { articulo, caja, libro, useDatos } from "@/tienda";
import { color, espacio } from "@/theme";
import { comoTexto, dia, ESTADO, hora } from "@/textos";

function Dato({ de, es, grande }: { de: string; es: string; grande?: boolean }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", gap: espacio.lg }}>
      <Texto de={grande ? "titulo" : "cuerpo"} style={{ flex: 1 }}>
        {de}
      </Texto>
      <Texto de={grande ? "titulo" : "cuerpo"} style={{ fontVariant: ["tabular-nums"] }}>
        {es}
      </Texto>
    </View>
  );
}
export function Recibo() {
  const router = useRouter(),
    { numero, nueva } = useLocalSearchParams<{ numero: string; nueva?: string }>(),
    abajo = useSafeAreaInsets().bottom,
    [ancho, setAncho] = useState(0),
    [falta, setFalta] = useState(""),
    v = useDatos().ventas.find((x) => x.numero === numero);
  // la cuenta queda lista para el siguiente cliente
  useEffect(() => {
    if (nueva) caja.limpiar();
  }, [nueva]);
  if (!v) return <Nada>Esa venta ya no está en esta caja.</Nada>;
  const picos = Math.max(1, Math.round(ancho / 14)),
    p = ancho / picos;
  return (
    <View style={{ flex: 1, backgroundColor: color.vidrio }}>
      <ScrollView contentContainerStyle={{ padding: espacio.lg, gap: espacio.lg }}>
        {nueva && (
          <View
            style={{ flexDirection: "row", alignItems: "center", gap: espacio.md }}
            accessibilityLiveRegion="polite"
          >
            <View style={{ padding: espacio.sm, borderRadius: 99, backgroundColor: color.hoja }}>
              <Icono de="bien" tinta="blanco" t={26} />
            </View>
            <Texto de="portada">Venta cobrada</Texto>
          </View>
        )}
        <View onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
          <View style={{ gap: espacio.md, padding: espacio.lg, backgroundColor: color.blanco }}>
            <View>
              <Texto de="fuerte">Raíz Cuadrada</Texto>
              <Texto de="fuerte" selectable>
                Nota de venta {v.numero}
              </Texto>
              <Texto de="menor" tinta="savia2">
                {dia(v.cuando)}, {hora(v.cuando)}
              </Texto>
              {v.cliente !== "Cliente" && (
                <Texto de="menor" tinta="savia2">
                  {v.cliente}
                </Texto>
              )}
              {v.estado !== "entregada" && (
                <Texto de="menor" tinta={v.estado === "anulada" ? "error" : "savia2"}>
                  {ESTADO[v.estado]}
                </Texto>
              )}
            </View>
            <Linea />
            {v.renglones.map((r) => (
              <Dato key={r.id} de={`${r.n} × ${articulo(r.id).nombre}`} es={soles(r.precio * r.n)} />
            ))}
            {v.envio > 0 && <Dato de="Envío" es={soles(v.envio)} />}
            <Linea />
            <Dato grande de="Total" es={soles(v.total)} />
            <Dato de={v.cobrada ? "Pagó con" : "Paga"} es={v.detalle} />
            {v.recibido !== undefined && (
              <>
                <Dato de="Recibido" es={soles(v.recibido)} />
                <Dato de="Vuelto" es={soles(vuelto(v.recibido, v.total))} />
              </>
            )}
            <Texto de="menor" tinta="savia2">
              De práctica, sin valor comercial.
            </Texto>
          </View>
          {ancho > 0 && (
            <Svg width={ancho} height={8}>
              <Path
                d={`M0 0${Array.from({ length: picos }, (_, i) => `L${(i + 0.5) * p} 8L${(i + 1) * p} 0`).join("")}z`}
                fill={color.blanco}
              />
            </Svg>
          )}
        </View>
        <Falta>{falta}</Falta>
        {!nueva && v.estado !== "anulada" && (
          <Boton
            texto="Anular la venta"
            variante="peligro"
            alTocar={() =>
              confirmar("¿Anular la venta?", "Las plantas vuelven a las existencias.", "Anular", () => {
                void libro.hacer({ t: "anular", numero: v.numero }).then((r) => setFalta(r.bien ? "" : r.falta));
              })
            }
          />
        )}
      </ScrollView>
      <View style={{ gap: espacio.sm, padding: espacio.md, paddingBottom: abajo + espacio.md, flexDirection: "row" }}>
        <Boton
          texto="Enviar"
          icono="enviar"
          variante="secundario"
          alTocar={() => void Share.share({ message: comoTexto(v, libro.catalogo) }).catch(() => undefined)}
          style={{ flex: nueva ? undefined : 1 }}
        />
        {nueva && <Boton texto="Siguiente cliente" alTocar={() => router.dismissTo("/vende")} style={{ flex: 1 }} />}
      </View>
    </View>
  );
}
