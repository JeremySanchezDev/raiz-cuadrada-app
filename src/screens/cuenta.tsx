import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useHeaderHeight } from "expo-router/react-navigation";
import { ScrollView, TextInput, View } from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { soles } from "@motor/dinero";
import { impide } from "@motor/pagos";
import { conQue, importe } from "@motor/ventas/caja";
import { hay, vuelto } from "@motor/ventas/libro";
import { Boton } from "@/components/boton";
import { Cantidad, Falta, Foto, Linea, Opciones } from "@/components/piezas";
import { Texto } from "@/components/texto";
import { articulo, caja, useCaja, useDatos } from "@/tienda";
import { canto, color, espacio, letra } from "@/theme";
import { EN_CAJA } from "@/textos";

function Efectivo({ total }: { total: number }) {
  const { recibido } = useCaja(),
    con = importe(recibido),
    falta = con === null ? 0 : Math.round((total - con) * 100) / 100,
    B = conQue(total).map((b, i) => [String(b), i ? soles(b) : "Justo"] as const);
  return (
    <View style={{ gap: espacio.md }}>
      <Texto de="fuerte">¿Con cuánto paga?</Texto>
      <Opciones de={B} elegida={con === null ? "" : String(con)} alElegir={(b) => caja.pon({ recibido: b })} />
      <View style={{ flexDirection: "row", alignItems: "center", gap: espacio.lg }}>
        <TextInput
          value={recibido}
          onChangeText={(t) => caja.pon({ recibido: t })}
          placeholder="Otro importe"
          placeholderTextColor={color.savia2}
          accessibilityLabel="Con cuánto paga, en soles"
          keyboardType="decimal-pad"
          maxLength={9}
          // empieza de cero al tocarlo; con selectTextOnFocus, Android vuelve a seleccionar todo tras cada tecla
          onFocus={() => caja.pon({ recibido: "" })}
          style={[
            letra.fuerte,
            {
              width: 140,
              minHeight: 48,
              lineHeight: undefined,
              paddingHorizontal: espacio.md,
              color: color.savia,
              backgroundColor: color.blanco,
              borderWidth: 1.5,
              borderColor: color.borde,
              borderRadius: canto.sm,
            },
          ]}
        />
        <View accessibilityLiveRegion="polite" style={{ flex: 1 }}>
          {con !== null && (
            <>
              <Texto de="menor" tinta="savia2">
                {falta > 0 ? "Faltan" : "Vuelto"}
              </Texto>
              <Texto de="titulo" tinta={falta > 0 ? "error" : "hoja"}>
                {soles(falta > 0 ? falta : vuelto(con, total))}
              </Texto>
            </>
          )}
        </View>
      </View>
    </View>
  );
}
export function Cuenta() {
  const router = useRouter(),
    abajo = useSafeAreaInsets().bottom,
    cabeza = useHeaderHeight(),
    d = useDatos(),
    { lineas, pago, falta } = useCaja(),
    t = caja.suma(),
    cobrar = async (): Promise<void> => {
      const v = await caja.cobrar();
      void Haptics.notificationAsync(
        v ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error,
      ).catch(() => undefined);
      if (v) router.replace({ pathname: "/venta/[numero]", params: { numero: v.numero, nueva: "1" } });
    };
  if (!lineas.length)
    return (
      <View style={{ flex: 1, justifyContent: "center", gap: espacio.lg, padding: espacio.xl }}>
        <Texto de="titulo">La cuenta está vacía</Texto>
        <Texto tinta="savia2">Escanea las plantas que trae el cliente o búscalas por su nombre.</Texto>
        <Boton texto="Escanear" icono="escanear" variante="brote" alTocar={() => router.replace("/escanear")} />
        <Boton texto="Buscar por nombre" variante="secundario" alTocar={() => router.dismissTo("/vende")} />
      </View>
    );
  return (
    <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={cabeza} style={{ flex: 1 }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: espacio.xl }}>
        {lineas.map((l) => {
          const a = articulo(l.id);
          return (
            <View key={l.id}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: espacio.md,
                  paddingHorizontal: espacio.lg,
                  paddingVertical: espacio.sm + 2,
                }}
              >
                <Foto id={l.id} t={52} />
                <View style={{ flex: 1 }}>
                  <Texto de="fuerte">{a.nombre}</Texto>
                  <Texto de="menor" tinta="savia2">
                    {l.n > 1 ? `${soles(a.precio)} c/u, ${soles(a.precio * l.n)}` : soles(a.precio)}
                  </Texto>
                </View>
                <Cantidad id={l.id} n={l.n} tope={hay(d, l.id)} alCambiar={(n) => caja.poner(l.id, n)} />
              </View>
              <Linea />
            </View>
          );
        })}
        <View style={{ flexDirection: "row", justifyContent: "space-between", paddingHorizontal: espacio.sm }}>
          <Boton
            texto="Escanear otra"
            variante="callado"
            icono="escanear"
            alTocar={() => router.replace("/escanear")}
          />
          <Boton texto="Vaciar" variante="callado" alTocar={() => caja.limpiar()} />
        </View>
        <View style={{ gap: espacio.xl, padding: espacio.lg }}>
          <View style={{ gap: espacio.md }}>
            <Texto de="fuerte">¿Cómo paga?</Texto>
            <Opciones
              de={EN_CAJA}
              elegida={pago}
              alElegir={(p) => caja.pon({ pago: p })}
              apagadas={EN_CAJA.map(([p]) => p).filter((p) => impide(p, t))}
            />
          </View>
          {pago === "recibir" && <Efectivo total={t} />}
          {(pago === "yape" || pago === "plin") && (
            <Texto de="menor" tinta="savia2">
              Antes de cobrar, revisa que te llegó el aviso del pago.
            </Texto>
          )}
        </View>
      </ScrollView>
      <View
        style={{
          gap: espacio.sm,
          padding: espacio.md,
          paddingBottom: abajo + espacio.md,
          borderTopWidth: 1,
          borderColor: color.linea,
          backgroundColor: color.papel,
        }}
      >
        <Falta>{falta}</Falta>
        <Boton texto="Cobrar" dato={soles(t)} alTocar={() => void cobrar()} />
      </View>
    </KeyboardAvoidingView>
  );
}
