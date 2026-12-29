import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useDeferredValue, useState } from "react";
import { FlatList, Pressable, useWindowDimensions, View } from "react-native";
import { cuantos, soles, unidades } from "@motor/dinero";
import type { Articulo } from "@motor/ventas/libro";
import { buscar } from "@motor/ventas/resumen";
import { Boton } from "@/components/boton";
import { Cabeza } from "@/components/cabeza";
import { BotonRedondo, Buscador, Cantidad, franja, Nada, Opciones, Quedan } from "@/components/piezas";
import { Texto } from "@/components/texto";
import { agregar, llevar, useCarrito } from "@/compra";
import { libro, useHay } from "@/tienda";
import { canto, color, espacio } from "@/theme";
import { FOTOS } from "@/vivero/fotos";

const TODAS = [...libro.catalogo.values()],
  GRUPOS = ["Todas", ...new Set(TODAS.map((a) => a.grupo))].map((g) => [g, g] as const);

/** Como la etiqueta que cuelga de la mesa: la foto, su franja de luz, el nombre y el precio. */
function Tarjeta({ a, ancho }: { a: Articulo; ancho: number }) {
  const router = useRouter(),
    lleva = useCarrito((s) => cuantos(s.lineas, a.id)),
    quedan = useHay(a.id);
  return (
    <View
      style={{
        width: ancho,
        borderRadius: canto.md,
        overflow: "hidden",
        backgroundColor: color.blanco,
        borderWidth: 1.5,
        borderColor: lleva ? color.hoja : color.linea,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Ver ${a.nombre}, ${soles(a.precio)}`}
        onPress={() => router.push({ pathname: "/planta/[id]", params: { id: a.id } })}
        style={({ pressed }) => ({ flexGrow: 1, opacity: pressed ? 0.7 : quedan ? 1 : 0.6 })}
      >
        <View style={{ backgroundColor: color.vidrio, borderBottomWidth: 7, borderBottomColor: franja(a.id) }}>
          <Image source={FOTOS[a.id]} style={{ height: ancho * 0.86 }} contentFit="contain" accessible={false} />
        </View>
        <View style={{ padding: espacio.md, paddingBottom: 0 }}>
          <Texto de="fuerte">{a.nombre}</Texto>
          <Quedan id={a.id} />
        </View>
      </Pressable>
      <View
        style={{
          minHeight: 60,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingLeft: lleva ? espacio.sm : espacio.md,
          paddingRight: espacio.sm,
        }}
      >
        {lleva ? (
          <Cantidad id={a.id} n={lleva} tope={quedan} alCambiar={(n) => llevar(a.id, n)} />
        ) : (
          <>
            <Texto de="titulo" style={{ fontVariant: ["tabular-nums"] }}>
              {soles(a.precio)}
            </Texto>
            <BotonRedondo de="mas" dice={`Agregar ${a.nombre}`} apagado={!quedan} alTocar={() => agregar(a.id)} />
          </>
        )}
      </View>
    </View>
  );
}
export function Catalogo() {
  const router = useRouter(),
    [t, setT] = useState(""),
    [grupo, setGrupo] = useState("Todas"),
    busca = useDeferredValue(t),
    { width } = useWindowDimensions(),
    columnas = Math.max(2, Math.floor(width / 190)),
    ancho = Math.floor((width - espacio.lg * 2 - espacio.md * (columnas - 1)) / columnas),
    n = useCarrito((s) => unidades(s.lineas)),
    // al buscar se mira todo: nadie recuerda en qué grupo estaba
    L = buscar(busca || grupo === "Todas" ? TODAS : TODAS.filter((a) => a.grupo === grupo), busca);
  return (
    <View style={{ flex: 1, backgroundColor: color.papel }}>
      <Cabeza titulo="Plantas">
        <Buscador valor={t} alEscribir={setT} />
      </Cabeza>
      <FlatList
        key={columnas}
        data={L}
        numColumns={columnas}
        keyExtractor={(a) => a.id}
        renderItem={({ item }) => <Tarjeta a={item} ancho={ancho} />}
        columnWrapperStyle={{ gap: espacio.md, paddingHorizontal: espacio.lg, alignItems: "stretch" }}
        contentContainerStyle={{ gap: espacio.md, paddingBottom: espacio.lg, paddingTop: busca ? espacio.lg : 0 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListHeaderComponent={busca ? undefined : <Opciones corre de={GRUPOS} elegida={grupo} alElegir={setGrupo} />}
        ListEmptyComponent={<Nada>{`No hay plantas con «${busca}». Prueba con otra palabra.`}</Nada>}
      />
      <View
        style={{
          flexDirection: "row",
          gap: espacio.sm,
          padding: espacio.md,
          borderTopWidth: 1,
          borderColor: color.linea,
        }}
      >
        <Boton
          texto={n ? "Escanear" : "Escanear una planta"}
          icono="escanear"
          variante="brote"
          alTocar={() => router.push({ pathname: "/escanear", params: { para: "mirar" } })}
          style={{ flex: 1 }}
        />
        {n > 0 && <Boton texto="Ver mi pedido" alTocar={() => router.navigate("/compra/pedido")} style={{ flex: 1 }} />}
      </View>
    </View>
  );
}
