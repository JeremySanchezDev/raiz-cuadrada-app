import { Alert } from "react-native";
/** Pregunta antes de algo que cuesta deshacer, con el aviso propio del celular. */
export function confirmar(titulo: string, texto: string, si: string, hacer: () => void): void {
  if (process.env.EXPO_OS === "web") {
    if (globalThis.confirm(`${titulo}\n\n${texto}`)) hacer();
    return;
  }
  Alert.alert(titulo, texto, [
    { text: "No", style: "cancel" },
    { text: si, style: "destructive", onPress: hacer },
  ]);
}
