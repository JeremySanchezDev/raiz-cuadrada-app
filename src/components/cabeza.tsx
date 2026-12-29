import { useRouter } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { G, Path } from "react-native-svg";
import type { Nube } from "@motor/ventas/nube";
import { nube } from "@/tienda";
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
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${DICE[estado]}. Usar en otro equipo`}
      onPress={() => router.push("/equipos")}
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
          borderRadius: estado === "sin-red" ? 0 : canto.redondo,
          borderColor: estado === "sin-red" ? color.blanco : color.brote,
          backgroundColor: estado === "al-dia" ? color.brote : "transparent",
          transform: [{ rotate: estado === "sin-red" ? "45deg" : "0deg" }],
        }}
      />
      <Texto de="menor" tinta="blanco">
        {DICE[estado]}
      </Texto>
      <Icono de="equipos" tinta="blanco" />
    </Pressable>
  );
}
/** El título de cada parte va bajo una raíz cuadrada: el trazo cruza la pantalla y termina en dos brotes, como en la marca. */
export function Cabeza({ titulo, children }: { titulo: string; children?: ReactNode }) {
  // en un navegador las pestañas flotan arriba; en el celular van abajo
  const arriba = useSafeAreaInsets().top + (process.env.EXPO_OS === "web" ? 56 : 0);
  return (
    <View
      style={{
        backgroundColor: color.savia,
        paddingTop: arriba + 26,
        paddingLeft: espacio.lg,
        paddingBottom: espacio.md,
      }}
    >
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
          <Texto de="portada" tinta="papel" accessibilityRole="header" numberOfLines={1} style={{ flexShrink: 1 }}>
            {titulo}
          </Texto>
          {nube && <EnNube nube={nube} />}
        </View>
        <Svg width={40} height={28} viewBox="0 0 46 32" style={{ position: "absolute", right: 28, top: -26 }}>
          <G>
            <Path d="M23 31C22 17 13 9 0 9c0 14 8 22 23 22z" fill={color.brote} />
            <Path d="M23 26C23 11 31 2 46 1c0 15-8 25-23 25z" fill={color.tierno} />
          </G>
        </Svg>
      </View>
      {children && <View style={{ paddingRight: espacio.lg, paddingTop: espacio.md }}>{children}</View>}
    </View>
  );
}
