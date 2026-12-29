import { useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, RefreshControl, View } from "react-native";
import { soles, unidades } from "@motor/dinero";
import type { Compra } from "@motor/ventas/vitrina";
import { Boton } from "@/components/boton";
import { Cabeza } from "@/components/cabeza";
import { Icono } from "@/components/icono";
import { Foto, Linea } from "@/components/piezas";
import { Texto } from "@/components/texto";
import { compras, useCompras } from "@/tienda";
import { color, espacio } from "@/theme";
import { comoVa, cuantas, dia, hora } from "@/textos";

function Fila({ c }: { c: Compra }) {
  const router = useRouter(),
    lista = c.estado === "lista";
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: "/mio/[numero]", params: { numero: c.numero } })}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: espacio.md,
        padding: espacio.lg,
        backgroundColor: pressed || lista ? color.vidrio : color.papel,
      })}
    >
      <Foto id={c.renglones[0]!.id} />
      <View style={{ flex: 1 }}>
        <Texto de="fuerte" tinta={c.estado === "anulada" ? "error" : lista ? "hoja" : "savia"}>
          {comoVa(c)}
        </Texto>
        <Texto de="menor" tinta="savia2">
          {cuantas(unidades(c.renglones), "planta")}, {soles(c.total)}
        </Texto>
        <Texto de="menor" tinta="savia2">
          {dia(c.cuando)}, {hora(c.cuando)}
        </Texto>
      </View>
      <Icono de="sigue" t={18} tinta="savia2" />
    </Pressable>
  );
}
/** Lo que pidió, y en qué va cada pedido. */
export function Compras() {
  const router = useRouter(),
    L = useCompras((s) => s.compras),
    [trae, setTrae] = useState(false);
  return (
    <View style={{ flex: 1, backgroundColor: color.papel }}>
      <Cabeza titulo="Mis compras" />
      <FlatList
        data={L}
        keyExtractor={(c) => c.de + c.numero}
        renderItem={({ item }) => <Fila c={item} />}
        ItemSeparatorComponent={Linea}
        refreshControl={
          <RefreshControl
            refreshing={trae}
            colors={[color.hoja]}
            onRefresh={() => {
              setTrae(true);
              void compras.mirar().then(() => setTrae(false));
            }}
          />
        }
        ListEmptyComponent={
          <View style={{ gap: espacio.lg, padding: espacio.xl }}>
            <Texto de="titulo">Aún no has pedido nada</Texto>
            <Texto tinta="savia2">
              Cuando hagas un pedido, aquí verás si ya está listo y el código para recogerlo.
            </Texto>
            <Boton texto="Ver las plantas" alTocar={() => router.navigate("/compra")} />
          </View>
        }
      />
    </View>
  );
}
