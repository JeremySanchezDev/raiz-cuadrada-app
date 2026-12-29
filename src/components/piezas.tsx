import { Image } from "expo-image";
import { useMemo } from "react";
import { type ColorValue, Pressable, ScrollView, TextInput, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { qr } from "@motor/qr";
import { hay, POCO } from "@motor/ventas/libro";
import { articulo, useDatos } from "@/tienda";
import { canto, color, DEDO, espacio, letra } from "@/theme";
import { FRANJA } from "@/vivero/datos/colores";
import { producto } from "@/vivero/datos/productos";
import { FOTOS } from "@/vivero/fotos";
import { Icono, type NombreIcono } from "./icono";
import { Texto } from "./texto";

/** El color de la franja de la etiqueta: dice de un vistazo cuánta luz pide la planta. */
export function franja(id: string): string {
  const p = producto(id);
  return p.luz ? FRANJA[p.luz] : p.zona === "huerto" || p.zona === "chacra" ? FRANJA.huerto : FRANJA.taller;
}
/** La foto sobre papel, con su franja, como la etiqueta que cuelga de la mesa. */
export function Foto({ id, t = 60 }: { id: string; t?: number }) {
  return (
    <View
      style={{
        width: t,
        height: t,
        borderRadius: canto.sm,
        overflow: "hidden",
        backgroundColor: color.vidrio,
        borderBottomWidth: Math.max(3, t / 18),
        borderBottomColor: franja(id),
      }}
    >
      <Image source={FOTOS[id]} style={{ flex: 1 }} contentFit="contain" accessible={false} />
    </View>
  );
}
/** Cuántos quedan. Con pocos o ninguno lo dice también con un dibujo, no solo con color. */
export function Quedan({ id }: { id: string }) {
  const n = hay(useDatos(), id),
    poco = n <= POCO;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: espacio.xs }}>
      {poco && <Icono de="alerta" t={17} tinta={n ? "savia2" : "error"} />}
      <Texto de="menor" tinta={n ? "savia2" : "error"}>
        {n ? (n === 1 ? "Queda 1" : `Quedan ${n}`) : "Agotado"}
      </Texto>
    </View>
  );
}
function BotonRedondo({
  de,
  dice,
  alTocar,
  apagado,
}: {
  de: NombreIcono;
  dice: string;
  alTocar(): void;
  apagado?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={dice}
      accessibilityState={{ disabled: !!apagado }}
      disabled={apagado}
      onPress={alTocar}
      hitSlop={4}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: canto.sm,
        borderWidth: 1.5,
        borderColor: color.linea,
        backgroundColor: pressed ? color.vidrio2 : color.blanco,
        opacity: apagado ? 0.4 : 1,
      })}
    >
      <Icono de={de} />
    </Pressable>
  );
}
export function Cantidad({
  id,
  n,
  tope,
  alCambiar,
}: {
  id: string;
  n: number;
  tope: number;
  alCambiar(n: number): void;
}) {
  const { nombre } = articulo(id);
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <BotonRedondo de="menos" dice={`Quitar una unidad de ${nombre}`} alTocar={() => alCambiar(n - 1)} />
      <Texto
        de="fuerte"
        accessibilityLabel={`${n} de ${nombre}`}
        style={{ minWidth: 34, textAlign: "center", fontVariant: ["tabular-nums"] }}
      >
        {n}
      </Texto>
      <BotonRedondo
        de="mas"
        dice={`Agregar una unidad de ${nombre}`}
        apagado={n >= tope}
        alTocar={() => alCambiar(n + 1)}
      />
    </View>
  );
}
/** Una fila de opciones; se elige una. */
export function Opciones<X extends string>({
  de,
  elegida,
  alElegir,
  corre = false,
  apagadas = [],
}: {
  de: readonly (readonly [X, string])[];
  elegida: NoInfer<X> | "";
  alElegir(x: NoInfer<X>): void;
  /** todas en una línea que se desliza, en vez de partirse en varias */ corre?: boolean;
  apagadas?: readonly NoInfer<X>[];
}) {
  const L = de.map(([x, nombre]) => {
    const si = x === elegida,
      no = apagadas.includes(x);
    return (
      <Pressable
        key={x}
        accessibilityRole="radio"
        accessibilityState={{ checked: si, disabled: no }}
        disabled={no}
        onPress={() => alElegir(x)}
        style={({ pressed }) => ({
          minHeight: 44,
          justifyContent: "center",
          paddingHorizontal: espacio.md + 2,
          borderRadius: canto.sm,
          borderWidth: 1.5,
          borderColor: si ? color.hoja : color.linea,
          backgroundColor: si ? color.hoja : pressed ? color.vidrio : color.blanco,
          opacity: no ? 0.4 : 1,
        })}
      >
        <Texto de="menor" tinta={si ? "blanco" : "savia"}>
          {nombre}
        </Texto>
      </Pressable>
    );
  });
  return corre ? (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={{ flexGrow: 0 }}
      contentContainerStyle={{ gap: espacio.sm, paddingHorizontal: espacio.lg, paddingVertical: espacio.md }}
    >
      {L}
    </ScrollView>
  ) : (
    <View accessibilityRole="radiogroup" style={{ flexDirection: "row", flexWrap: "wrap", gap: espacio.sm }}>
      {L}
    </View>
  );
}
export function Buscador({ valor, alEscribir }: { valor: string; alEscribir(t: string): void }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: espacio.sm,
        minHeight: DEDO,
        paddingLeft: espacio.md,
        borderRadius: canto.sm,
        backgroundColor: color.blanco,
      }}
    >
      <Icono de="buscar" t={20} tinta="savia2" />
      <TextInput
        value={valor}
        onChangeText={alEscribir}
        placeholder="Buscar una planta"
        placeholderTextColor={color.savia2}
        accessibilityLabel="Buscar una planta"
        autoCorrect={false}
        returnKeyType="search"
        style={[letra.cuerpo, { flex: 1, height: DEDO, color: color.savia, paddingVertical: 0, lineHeight: undefined }]}
      />
      {/* su sitio queda reservado: si el campo cambiara de ancho al escribir, Android dejaría de mostrar el texto */}
      <View style={{ width: DEDO, height: DEDO }}>
        {valor !== "" && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Borrar la búsqueda"
            onPress={() => alEscribir("")}
            style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
          >
            <Icono de="cerrar" t={18} tinta="savia2" />
          </Pressable>
        )}
      </View>
    </View>
  );
}
export const Linea = ({ de = color.linea }: { de?: ColorValue }) => <View style={{ height: 1, backgroundColor: de }} />;
export function Nada({ children }: { children: string }) {
  return (
    <Texto tinta="savia2" style={{ padding: espacio.lg }}>
      {children}
    </Texto>
  );
}
/** Lo que no se pudo hacer, y por qué. El lector de pantalla lo dice en cuanto aparece. */
export function Falta({ children }: { children: string }) {
  if (!children) return null;
  return (
    <View accessibilityLiveRegion="polite" style={{ flexDirection: "row", gap: espacio.sm }}>
      <Icono de="alerta" t={20} tinta="error" />
      <Texto de="menor" tinta="error" style={{ flex: 1 }}>
        {children}
      </Texto>
    </View>
  );
}
/** Siempre oscuro sobre blanco: al revés, muchos celulares no lo leen. */
export function DibujoQr({ texto, nombre }: { texto: string; nombre: string }) {
  const q = useMemo(() => qr(texto, 4), [texto]);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={nombre} style={{ flex: 1 }}>
      <Svg viewBox={`0 0 ${q.n} ${q.n}`} width="100%" height="100%">
        <Path d={q.trazo} fill={color.savia} />
      </Svg>
    </View>
  );
}
