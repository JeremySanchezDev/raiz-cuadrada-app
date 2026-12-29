import { useState } from "react";
import { Pressable, type StyleProp, View, type ViewStyle } from "react-native";
import Animated, { cubicBezier } from "react-native-reanimated";
import { canto, type color, color as c, DEDO, espacio } from "@/theme";
import { Icono, type NombreIcono } from "./icono";
import { Texto } from "./texto";

const SALE = cubicBezier(0.23, 1, 0.32, 1);
type Tinta = keyof typeof color;
const VARIANTES: Record<string, { fondo: string; tinta: Tinta; linea?: string }> = {
  principal: { fondo: c.hoja, tinta: "blanco" },
  secundario: { fondo: c.blanco, tinta: "savia", linea: c.borde },
  brote: { fondo: c.brote, tinta: "savia" },
  callado: { fondo: "transparent", tinta: "hoja" },
  peligro: { fondo: "transparent", tinta: "error" },
};
/** Se hunde apenas al tocarlo, y vuelve. */
export function Boton({
  texto,
  alTocar,
  variante = "principal",
  icono,
  dato,
  apagado = false,
  style,
}: {
  texto: string;
  alTocar(): void;
  variante?: "principal" | "secundario" | "brote" | "callado" | "peligro";
  icono?: NombreIcono;
  /** un importe, al otro lado del texto */ dato?: string;
  apagado?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const [hundido, setHundido] = useState(false),
    v = VARIANTES[variante]!;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={dato ? `${texto}, ${dato}` : texto}
      accessibilityState={{ disabled: apagado }}
      disabled={apagado}
      onPress={alTocar}
      onPressIn={() => setHundido(true)}
      onPressOut={() => setHundido(false)}
      style={style}
    >
      <Animated.View
        style={{
          minHeight: DEDO + 4,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: dato ? "space-between" : "center",
          gap: espacio.sm,
          paddingHorizontal: v.fondo === "transparent" ? espacio.sm : espacio.lg,
          paddingVertical: espacio.sm,
          borderRadius: canto.sm,
          borderCurve: "continuous",
          backgroundColor: v.fondo,
          borderWidth: v.linea ? 1.5 : 0,
          borderColor: v.linea,
          opacity: apagado ? 0.45 : 1,
          transform: [{ scale: hundido ? 0.97 : 1 }],
          transitionProperty: "transform",
          transitionDuration: 130,
          transitionTimingFunction: SALE,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: espacio.sm, flexShrink: 1 }}>
          {icono && <Icono de={icono} tinta={v.tinta} />}
          <Texto de="fuerte" tinta={v.tinta} style={{ flexShrink: 1 }}>
            {texto}
          </Texto>
        </View>
        {dato && (
          <Texto de="titulo" tinta={v.tinta} style={{ fontVariant: ["tabular-nums"] }}>
            {dato}
          </Texto>
        )}
      </Animated.View>
    </Pressable>
  );
}
