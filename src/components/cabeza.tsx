import { useRouter } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { G, Path } from "react-native-svg";
import type { Nube } from "@motor/ventas/nube";
import { useRol } from "@/rol";
import { nube, useCompras } from "@/tienda";
import { canto, color, DEDO, espacio } from "@/theme";
import { Icono } from "./icono";
import { Texto } from "./texto";

const DICE = {
  aqui: "Solo en este celular",
  guardando: "Guardando…",
  "al-dia": "Guardado en la nube",
  "sin-red": "Sin conexión",
} as const;
/** Dónde está lo vendido, siempre a la vista, y la puerta para unir esta caja con la de otro equipo. */
function EnNube({ nube }: { nube: Nube }) {
  const router = useRouter(),
    { use: useNube } = nube,
    estado = useNube((s) => s.estado);
  return (
    <Senal
      dice={DICE[estado]}
      va={estado === "sin-red" ? "corte" : estado === "al-dia" ? "llena" : "vacia"}
      abre="Equipos y rol"
      alTocar={() => router.push("/equipos")}
    />
  );
}
function SinNube() {
  const router = useRouter();
  return <Senal dice={DICE.aqui} va="vacia" abre="Equipos y rol" alTocar={() => router.push("/equipos")} />;
}
/** En qué tienda está comprando. */
function EnTienda() {
  const router = useRouter(),
    en = useCompras((s) => s.clave),
    estado = useCompras((s) => s.estado);
  return (
    <Senal
      dice={
        !en
          ? "De práctica"
          : estado === "sin-red"
            ? DICE["sin-red"]
            : estado === "no-hay"
              ? "Ya no existe"
              : "Conectada"
      }
      va={!en ? "vacia" : estado === "al-dia" ? "llena" : "corte"}
      abre="Tienda y rol"
      alTocar={() => router.push("/mi-tienda")}
    />
  );
}
function Senal({
  dice,
  va,
  abre,
  alTocar,
}: {
  dice: string;
  va: "llena" | "vacia" | "corte";
  /** a dónde lleva, para quien no ve el dibujo */ abre: string;
  alTocar(): void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${dice}. ${abre}`}
      onPress={alTocar}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: espacio.sm,
        minHeight: DEDO,
        paddingHorizontal: espacio.sm,
        marginRight: -espacio.sm,
        borderRadius: canto.sm,
        backgroundColor: pressed ? color.hoja : "transparent",
      })}
    >
      <View
        style={{
          width: 10,
          height: 10,
          borderWidth: 2,
          borderRadius: va === "corte" ? 0 : canto.redondo,
          borderColor: va === "corte" ? color.blanco : color.brote,
          backgroundColor: va === "llena" ? color.brote : "transparent",
          transform: [{ rotate: va === "corte" ? "45deg" : "0deg" }],
        }}
      />
      <Texto de="menor" tinta="blanco">
        {dice}
      </Texto>
      <Icono de="persona" tinta="blanco" />
    </Pressable>
  );
}
/** El título de cada parte va bajo una raíz cuadrada: el trazo cruza la pantalla y termina en dos brotes, como en la marca. */
export function RaizAbierta({ children }: { children: ReactNode }) {
  return (
    <View style={{ flexDirection: "row" }}>
      <Svg width={34} height={48} viewBox="0 0 34 48">
        <Path d="M1 19 8.500 15 18 42 32 1.500H34" fill="none" stroke={color.papel} strokeWidth={3} />
      </Svg>
      <View
        style={{
          flex: 1,
          borderTopWidth: 3,
          borderColor: color.papel,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingLeft: 2,
          paddingRight: espacio.lg,
        }}
      >
        {children}
      </View>
      <Svg width={40} height={28} viewBox="0 0 46 32" style={{ position: "absolute", right: 28, top: -26 }}>
        <G>
          <Path d="M23 31C22 17 13 9 0 9c0 14 8 22 23 22z" fill={color.brote} />
          <Path d="M23 26C23 11 31 2 46 1c0 15-8 25-23 25z" fill={color.tierno} />
        </G>
      </Svg>
    </View>
  );
}
export function Cabeza({ titulo, children }: { titulo: string; children?: ReactNode }) {
  // en un navegador las pestañas flotan arriba; en el celular van abajo
  const compra = useRol((s) => s.rol) === "compra",
    arriba = useSafeAreaInsets().top + (process.env.EXPO_OS === "web" ? 56 : 0);
  return (
    <View
      style={{
        backgroundColor: color.savia,
        paddingTop: arriba + 26,
        paddingLeft: espacio.lg,
        paddingBottom: espacio.md,
      }}
    >
      <RaizAbierta>
        <Texto de="portada" tinta="papel" accessibilityRole="header" numberOfLines={1} style={{ flexShrink: 1 }}>
          {titulo}
        </Texto>
        {compra ? <EnTienda /> : nube ? <EnNube nube={nube} /> : <SinNube />}
      </RaizAbierta>
      {children && <View style={{ paddingRight: espacio.lg, paddingTop: espacio.md }}>{children}</View>}
    </View>
  );
}
