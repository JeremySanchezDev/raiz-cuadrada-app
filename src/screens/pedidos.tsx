import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import { porAtender } from "@motor/ventas/resumen";
import { Boton } from "@/components/boton";
import { Cabeza } from "@/components/cabeza";
import { Linea } from "@/components/piezas";
import { PorAtender } from "@/components/por-atender";
import { Texto } from "@/components/texto";
import { useDatos } from "@/tienda";
import { color, espacio } from "@/theme";

const PARTES = [
  ["por-preparar", "Por preparar", "Nada por preparar. Los pedidos de la tienda llegan aquí solos."],
  ["lista", "Listos para entregar", "Nada esperando entrega."],
] as const;
/** Lo que pidieron desde la app o la tienda 3D: primero se prepara, después se entrega. */
export function Pedidos() {
  const router = useRouter(),
    L = porAtender(useDatos()),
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
                    <PorAtender v={v} ahora={ahora} />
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
      <View style={{ padding: espacio.md, borderTopWidth: 1, borderColor: color.linea }}>
        <Boton
          texto="Escanear el pedido de un cliente"
          icono="escanear"
          variante="brote"
          alTocar={() => router.push({ pathname: "/escanear", params: { para: "pedido" } })}
        />
      </View>
    </View>
  );
}
