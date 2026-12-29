import { type ComponentRef, useRef } from "react";
import { TextInput, type TextInputProps, View } from "react-native";
import { canto, color, DEDO, espacio, letra } from "@/theme";
import { Falta } from "./piezas";
import { Texto } from "./texto";

/** Un dato que se escribe: su nombre arriba, siempre a la vista, y lo que falte abajo. */
export function Campo({
  nombre,
  valor,
  error = "",
  largo = 90,
  autoComplete,
  alEscribir,
}: {
  nombre: string;
  valor: string;
  error?: string | undefined;
  largo?: number;
  autoComplete?: TextInputProps["autoComplete"];
  alEscribir(t: string): void;
}) {
  const campo = useRef<ComponentRef<typeof TextInput>>(null);
  return (
    <View style={{ gap: espacio.sm }}>
      <Texto de="fuerte" onPress={() => campo.current?.focus()}>
        {nombre}
      </Texto>
      <TextInput
        ref={campo}
        value={valor}
        onChangeText={alEscribir}
        accessibilityLabel={nombre}
        {...(autoComplete ? { autoComplete } : {})}
        maxLength={largo}
        returnKeyType="done"
        style={[
          letra.cuerpo,
          {
            height: DEDO + 4,
            lineHeight: undefined,
            paddingVertical: 0,
            paddingHorizontal: espacio.md,
            color: color.savia,
            backgroundColor: color.blanco,
            borderWidth: 1.5,
            borderColor: error ? color.error : color.borde,
            borderRadius: canto.sm,
          },
        ]}
      />
      <Falta>{error}</Falta>
    </View>
  );
}
