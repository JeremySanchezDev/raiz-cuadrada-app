import { useRouter } from "expo-router";
import { useDeferredValue, useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { soles } from "@motor/dinero";
import type { Articulo } from "@motor/ventas/libro";
import { buscar, porReponer } from "@motor/ventas/resumen";
import { Boton } from "@/components/boton";
import { Cabeza } from "@/components/cabeza";
import { Icono } from "@/components/icono";
import { Buscador, Foto, Linea, Nada, Opciones, Quedan } from "@/components/piezas";
import { Texto } from "@/components/texto";
import { libro, useDatos } from "@/tienda";
import { color, espacio } from "@/theme";

function Fila({ a }: { a: Articulo }) {
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: "/planta/[id]", params: { id: a.id } })}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: espacio.md,
        paddingHorizontal: espacio.lg,
        paddingVertical: espacio.sm + 2,
        backgroundColor: pressed ? color.vidrio : color.papel,
      })}
    >
      <Foto id={a.id} />
      <View style={{ flex: 1 }}>
        <Texto de="fuerte">{a.nombre}</Texto>
        <Quedan id={a.id} />
      </View>
      <Texto de="fuerte">{soles(a.precio)}</Texto>
      <Icono de="sigue" t={18} tinta="savia2" />
    </Pressable>
  );
}
export function Plantas() {
  const router = useRouter(),
    [t, setT] = useState(""),
    [ve, setVe] = useState<"todas" | "pocas">("todas"),
    busca = useDeferredValue(t),
    faltan = porReponer(useDatos(), libro.catalogo),
    L = buscar(ve === "pocas" ? faltan : [...libro.catalogo.values()], busca);
  return (
    <View style={{ flex: 1, backgroundColor: color.papel }}>
      <Cabeza titulo="Plantas">
        <Buscador valor={t} alEscribir={setT} />
      </Cabeza>
      <FlatList
        data={L}
        keyExtractor={(a) => a.id}
        renderItem={({ item }) => <Fila a={item} />}
        ItemSeparatorComponent={Linea}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListHeaderComponent={
          <Opciones
            corre
            de={[
              ["todas", "Todas"],
              ["pocas", `Por reponer (${faltan.length})`],
            ]}
            elegida={ve}
            alElegir={setVe}
          />
        }
        ListEmptyComponent={
          <Nada>{busca ? `No hay plantas con «${busca}». Prueba con otra palabra.` : "Hay suficientes de todas."}</Nada>
        }
      />
      <View style={{ padding: espacio.md, borderTopWidth: 1, borderColor: color.linea }}>
        <Boton
          texto="Escanear una planta"
          icono="escanear"
          variante="brote"
          alTocar={() => router.push({ pathname: "/escanear", params: { para: "mirar" } })}
        />
      </View>
    </View>
  );
}
