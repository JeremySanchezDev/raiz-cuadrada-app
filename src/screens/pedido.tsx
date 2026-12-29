import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { soles, unidades } from "@motor/dinero";
import { impide, type Pago } from "@motor/pagos";
import { Boton } from "@/components/boton";
import { Cabeza } from "@/components/cabeza";
import { Campo } from "@/components/campo";
import { Cantidad, Falta, Foto, Linea, Opciones } from "@/components/piezas";
import { Texto } from "@/components/texto";
import { escribir, llevar, pedir, useCarrito } from "@/compra";
import { articulo, useHay } from "@/tienda";
import { color, espacio } from "@/theme";
import { cuenta, ENVIO, GRATIS_DESDE } from "@/vivero/datos/pedido";

const PAGOS = (recoge: boolean): readonly (readonly [Pago, string])[] => [
  ["recibir", recoge ? "Al recogerlo" : "Al recibirlo"],
  ["yape", "Yape"],
  ["plin", "Plin"],
  ["tarjeta", "Tarjeta"],
];
function Fila({ id, n }: { id: string; n: number }) {
  const a = articulo(id),
    quedan = useHay(id);
  return (
    <View>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: espacio.md,
          paddingHorizontal: espacio.lg,
          paddingVertical: espacio.sm + 2,
        }}
      >
        <Foto id={id} t={52} />
        <View style={{ flex: 1 }}>
          <Texto de="fuerte">{a.nombre}</Texto>
          <Texto de="menor" tinta={n > quedan ? "error" : "savia2"}>
            {n > quedan ? (quedan ? `Solo quedan ${quedan}` : "Se agotó") : soles(a.precio * n)}
          </Texto>
        </View>
        <Cantidad id={id} n={n} tope={quedan} alCambiar={(k) => llevar(id, k)} />
      </View>
      <Linea />
    </View>
  );
}
export function Pedido() {
  const router = useRouter(),
    { lineas, datos: d, errores: e, falta } = useCarrito(),
    [espera, setEspera] = useState(false),
    c = cuenta(lineas, d.entrega),
    recoge = d.entrega === "recojo",
    hacer = async (): Promise<void> => {
      setEspera(true);
      const v = await pedir();
      setEspera(false);
      void Haptics.notificationAsync(
        v ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error,
      ).catch(() => undefined);
      if (v) router.push({ pathname: "/mio/[numero]", params: { numero: v.numero, nuevo: "1" } });
    };
  if (!unidades(lineas))
    return (
      <View style={{ flex: 1, backgroundColor: color.papel }}>
        <Cabeza titulo="Mi pedido" />
        <View style={{ flex: 1, justifyContent: "center", gap: espacio.lg, padding: espacio.xl }}>
          <Texto de="titulo">Todavía no llevas nada</Texto>
          <Texto tinta="savia2">Elige plantas del catálogo, o escanea la etiqueta de las que veas en la tienda.</Texto>
          <Boton texto="Ver las plantas" alTocar={() => router.navigate("/compra")} />
        </View>
      </View>
    );
  return (
    <View style={{ flex: 1, backgroundColor: color.papel }}>
      <Cabeza titulo="Mi pedido" />
      <KeyboardAwareScrollView
        bottomOffset={espacio.xl}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: espacio.xl }}
      >
        {lineas.map((l) => (
          <Fila key={l.id} {...l} />
        ))}
        <View style={{ gap: espacio.xl, padding: espacio.lg }}>
          <View style={{ gap: espacio.md }}>
            <Texto de="fuerte">¿Cómo lo recibes?</Texto>
            <Opciones
              de={[
                ["recojo", "Lo recojo, gratis"],
                ["envio", c.sub >= GRATIS_DESDE ? "Envío gratis" : `Envío, ${soles(ENVIO)}`],
              ]}
              elegida={d.entrega}
              alElegir={(entrega) => escribir({ entrega })}
            />
          </View>
          <Campo
            nombre="Tu nombre"
            valor={d.nombre}
            error={e.nombre}
            autoComplete="name"
            alEscribir={(nombre) => escribir({ nombre })}
          />
          {!recoge && (
            <>
              <Campo
                nombre="Distrito"
                valor={d.distrito}
                error={e.distrito}
                alEscribir={(distrito) => escribir({ distrito })}
              />
              <Campo
                nombre="Dirección"
                valor={d.direccion}
                error={e.direccion}
                autoComplete="street-address"
                alEscribir={(direccion) => escribir({ direccion })}
              />
              <Campo
                nombre="Referencia (opcional)"
                valor={d.referencia}
                alEscribir={(referencia) => escribir({ referencia })}
              />
            </>
          )}
          <View style={{ gap: espacio.md }}>
            <Texto de="fuerte">¿Cómo pagas?</Texto>
            <Opciones
              de={PAGOS(recoge)}
              elegida={d.pago}
              alElegir={(pago) => escribir({ pago })}
              apagadas={PAGOS(recoge)
                .map(([p]) => p)
                .filter((p) => impide(p, c.total))}
            />
            <Texto de="menor" tinta="savia2">
              Es de práctica: no se cobra nada ni se piden datos de tu tarjeta.
            </Texto>
          </View>
          <Campo
            nombre="Nota para la tienda (opcional)"
            valor={d.nota}
            largo={240}
            alEscribir={(nota) => escribir({ nota })}
          />
        </View>
      </KeyboardAwareScrollView>
      <View
        style={{
          gap: espacio.sm,
          padding: espacio.md,
          borderTopWidth: 1,
          borderColor: color.linea,
          backgroundColor: color.papel,
        }}
      >
        <Falta>{falta}</Falta>
        <Boton
          texto={espera ? "Enviando el pedido…" : "Hacer el pedido"}
          dato={soles(c.total)}
          apagado={espera}
          alTocar={() => void hacer()}
        />
      </View>
    </View>
  );
}
