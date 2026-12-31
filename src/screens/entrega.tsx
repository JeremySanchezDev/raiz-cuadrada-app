import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import { Boton } from "@/components/boton";
import { Icono } from "@/components/icono";
import { PorAtender } from "@/components/por-atender";
import { Texto } from "@/components/texto";
import { nube, useDatos } from "@/tienda";
import { canto, color, espacio } from "@/theme";

/** El pedido de quien viene a recoger, abierto con el código que muestra. */
export function Entrega() {
  const router = useRouter(),
    { numero } = useLocalSearchParams<{ numero: string }>(),
    v = useDatos().ventas.find((x) => x.numero === numero),
    [busca, setBusca] = useState(!v && !!nube),
    [ahora] = useState(Date.now);
  // recién pedido, puede no haber llegado todavía a este celular
  useEffect(() => {
    if (busca) void nube?.sincronizar().then(() => setBusca(false));
  }, [busca]);
  const cierra = v?.estado === "entregada" || v?.estado === "anulada";
  if (!v || cierra)
    return (
      <View style={{ flex: 1, justifyContent: "center", gap: espacio.lg, padding: espacio.xl }}>
        {v?.estado === "entregada" && (
          <View
            style={{
              alignSelf: "flex-start",
              padding: espacio.md,
              borderRadius: canto.redondo,
              backgroundColor: color.hoja,
            }}
          >
            <Icono de="bien" tinta="blanco" t={34} />
          </View>
        )}
        <Texto de="portada" accessibilityLiveRegion="polite">
          {v
            ? v.estado === "entregada"
              ? "Pedido entregado"
              : "Pedido anulado"
            : busca
              ? "Buscando el pedido…"
              : "Ese pedido no está en esta caja"}
        </Texto>
        {v ? (
          <Texto tinta="savia2">{numero}</Texto>
        ) : (
          !busca && (
            <Texto tinta="savia2">
              {numero} es de otra tienda, o este celular no tiene conexión para buscarlo. Revisa que usen la misma caja.
            </Texto>
          )
        )}
        {!busca && <Boton texto="Volver" alTocar={() => router.dismissTo("/vende/pedidos")} />}
      </View>
    );
  return (
    <ScrollView>
      <PorAtender v={v} ahora={ahora} comprueba />
    </ScrollView>
  );
}
