import { Text, type TextProps } from "react-native";
import { color, letra } from "@/theme";

/** Todo lo escrito en la app pasa por aquí: una sola letra y cinco tamaños. */
export function Texto({
  de = "cuerpo",
  tinta = "savia",
  style,
  ...p
}: TextProps & { de?: keyof typeof letra; tinta?: keyof typeof color }) {
  return <Text style={[letra[de], { color: color[tinta] }, style]} {...p} />;
}
