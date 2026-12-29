import { useRouter } from "expo-router";
import { useDeferredValue, useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { cuantos, soles, unidades } from "@motor/dinero";
import { type Articulo, hay } from "@motor/ventas/libro";
import { buscar } from "@motor/ventas/resumen";
import { Boton } from "@/components/boton";
import { Cabeza } from "@/components/cabeza";
import { Buscador, Cantidad, Falta, Foto, Linea, Nada, Opciones, Quedan } from "@/components/piezas";
import { Texto } from "@/components/texto";
import { articulo, caja, libro, useCaja, useDatos } from "@/tienda";
import { color, espacio } from "@/theme";
import { cuantas } from "@/textos";

const TODAS = [...libro.catalogo.values()],
  GRUPOS = ["Todo", ...new Set(TODAS.map((a) => a.grupo))].map((g) => [g, g] as const);

function Fila({ a }: { a: Articulo }) {
  const lleva = useCaja((s) => (s.hecha ? 0 : cuantos(s.lineas, a.id))),
    quedan = hay(useDatos(), a.id);
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingRight: espacio.lg,
        backgroundColor: lleva ? color.vidrio : color.papel,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Agregar ${a.nombre}, ${soles(a.precio)}`}
        accessibilityState={{ disabled: !quedan }}
        disabled={!quedan}
        onPress={() => caja.pasar(a.id)}
        style={({ pressed }) => ({
          flex: 1,
          flexDirection: "row",
          alignItems: "center",
          gap: espacio.md,
          paddingLeft: espacio.lg,
          paddingVertical: espacio.sm + 2,
          opacity: quedan ? (pressed ? 0.6 : 1) : 0.55,
        })}
      >
        <Foto id={a.id} />
        <View style={{ flex: 1, paddingRight: espacio.sm }}>
          <Texto de="fuerte">{a.nombre}</Texto>
          <Quedan id={a.id} />
        </View>
        {!lleva && <Texto de="fuerte">{soles(a.precio)}</Texto>}
      </Pressable>
      {lleva > 0 && <Cantidad id={a.id} n={lleva} tope={quedan} alCambiar={(n) => caja.poner(a.id, n)} />}
    </View>
  );
}
export function Cobrar() {
  const router = useRouter(),
    [t, setT] = useState(""),
    [grupo, setGrupo] = useState("Todo"),
    busca = useDeferredValue(t),
    { lineas, falta, hecha } = useCaja(),
    n = hecha ? 0 : unidades(lineas),
    // al buscar se mira todo: nadie recuerda en qué grupo estaba
    L = buscar(busca || grupo === "Todo" ? TODAS : TODAS.filter((a) => a.grupo === grupo), busca);
  return (
    <View style={{ flex: 1, backgroundColor: color.papel }}>
      <Cabeza titulo="Cobrar">
        <Buscador valor={t} alEscribir={setT} />
      </Cabeza>
      <FlatList
        data={L}
        keyExtractor={(a) => a.id}
        renderItem={({ item }) => <Fila a={item} />}
        ItemSeparatorComponent={Linea}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListHeaderComponent={busca ? undefined : <Opciones corre de={GRUPOS} elegida={grupo} alElegir={setGrupo} />}
        ListEmptyComponent={<Nada>{`No hay plantas con «${busca}». Prueba con otra palabra.`}</Nada>}
      />
      <View
        style={{
          gap: espacio.sm,
          padding: espacio.md,
          backgroundColor: color.papel,
          borderTopWidth: 1,
          borderColor: color.linea,
        }}
      >
        <Falta>{falta}</Falta>
        <View style={{ flexDirection: "row", gap: espacio.sm }}>
          <Boton
            texto="Escanear"
            icono="escanear"
            variante="brote"
            alTocar={() => router.push("/escanear")}
            style={{ flex: n ? undefined : 1 }}
          />
          {n > 0 && (
            <Boton
              texto={lineas.length === 1 && n === 1 ? articulo(lineas[0]!.id).nombre : cuantas(n, "planta")}
              dato={soles(caja.suma())}
              alTocar={() => router.push("/cuenta")}
              style={{ flex: 1 }}
            />
          )}
        </View>
      </View>
    </View>
  );
}
