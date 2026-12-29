import { CameraView, useCameraPermissions } from "expo-camera";
import * as Haptics from "expo-haptics";
import { useIsFocused, useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
import { Linking, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { cuantos, soles, unidades } from "@motor/dinero";
import { hay } from "@motor/ventas/libro";
import { Boton } from "@/components/boton";
import { Icono, type NombreIcono } from "@/components/icono";
import { Cantidad, Falta, Foto } from "@/components/piezas";
import { Texto } from "@/components/texto";
import { leer, unaVez } from "@/lector";
import { inicio, useRol } from "@/rol";
import { articulo, caja, libro, nube, useCaja, useDatos } from "@/tienda";
import { porAbrir } from "@/screens/equipos";
import { canto, color, espacio } from "@/theme";

const TITULO = {
  cobrar: "Escanea lo que lleva",
  mirar: "Escanea una planta",
  caja: "Escanea el código de la PC",
  tienda: "Escanea el código de la tienda",
  pedido: "Escanea el código del pedido",
} as const;

/** Un código de la tienda, pero no el que hace falta aquí. */
const NO_ES = {
  planta: "Ese es el código de una planta. Busca el otro.",
  caja: "Ese código abre la caja: es para quien vende. Pide el de clientes.",
  tienda: "Ese código es para clientes. El de la caja está en «Para quien vende».",
  pedido: "Ese es el código de un pedido. Se muestra en la caja al recogerlo.",
} as const;
function Redondo({ de, dice, alTocar, si }: { de: NombreIcono; dice: string; alTocar(): void; si?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={dice}
      accessibilityState={{ selected: !!si }}
      onPress={alTocar}
      style={({ pressed }) => ({
        width: 52,
        height: 52,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: canto.redondo,
        backgroundColor: si ? color.brote : color.savia,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <Icono de={de} tinta={si ? "savia" : "blanco"} />
    </Pressable>
  );
}
/** Las cuatro esquinas de la mira: dicen dónde poner el código sin tapar lo que se ve. */
function Mira() {
  const lado = 34,
    g = 5;
  return (
    <View pointerEvents="none" style={{ width: 230, height: 230 }}>
      {(["tl", "tr", "bl", "br"] as const).map((e) => (
        <View
          key={e}
          style={{
            position: "absolute",
            width: lado,
            height: lado,
            borderColor: color.brote,
            ...(e[0] === "t" ? { top: 0, borderTopWidth: g } : { bottom: 0, borderBottomWidth: g }),
            ...(e[1] === "l" ? { left: 0, borderLeftWidth: g } : { right: 0, borderRightWidth: g }),
          }}
        />
      ))}
    </View>
  );
}
export function Escanear() {
  const router = useRouter(),
    q = useLocalSearchParams<{ para?: string }>().para,
    compra = useRol((s) => s.rol) === "compra",
    para = q === "mirar" || q === "caja" || q === "tienda" || q === "pedido" ? q : compra ? "mirar" : "cobrar",
    m = useSafeAreaInsets(),
    enfocada = useIsFocused(),
    [permiso, pedir] = useCameraPermissions(),
    [luz, setLuz] = useState(false),
    [ultimo, setUltimo] = useState<string | null>(null),
    [falta, setFalta] = useState(""),
    nuevo = useRef<((t: string) => boolean) | null>(null),
    sale = useRef(false),
    d = useDatos(),
    { lineas, hecha } = useCaja(),
    n = hecha ? 0 : unidades(lineas),
    lleva = ultimo ? cuantos(lineas, ultimo) : 0,
    volver = (): void => (router.canGoBack() ? router.back() : router.replace(inicio())),
    vibra = (bien: boolean): void =>
      void Haptics.notificationAsync(
        bien ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error,
      ).catch(() => undefined),
    alVer = (texto: string): void => {
      if (sale.current || !(nuevo.current ??= unaVez())(texto)) return;
      const v = leer(texto, libro.catalogo.keys());
      if (v.que === "tienda" && compra && nube) {
        vibra(true);
        sale.current = true;
        porAbrir.clave = v.clave;
        router.dismissTo("/mi-tienda");
      } else if (v.que === "pedido" && !compra && para !== "caja") {
        vibra(true);
        sale.current = true;
        router.replace({ pathname: "/entrega/[numero]", params: { numero: v.numero } });
      } else if (v.que === "caja" && nube && !compra) {
        vibra(true);
        sale.current = true;
        porAbrir.clave = v.clave;
        router.replace("/equipos");
      } else if (v.que === "planta" && para === "mirar") {
        vibra(true);
        sale.current = true;
        router.replace({ pathname: "/planta/[id]", params: { id: v.id } });
      } else if (v.que === "planta" && para === "cobrar") {
        const va = caja.pasar(v.id);
        vibra(va);
        if (va) setUltimo(v.id);
        setFalta(va ? "" : caja.use.getState().falta);
      } else {
        vibra(false);
        setFalta(v.que === "nada" ? v.falta : NO_ES[v.que]);
      }
    };
  if (!permiso) return <View style={{ flex: 1, backgroundColor: color.savia }} />;
  if (!permiso.granted)
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          gap: espacio.lg,
          padding: espacio.xl,
          backgroundColor: color.papel,
        }}
      >
        <Icono de="escanear" t={56} tinta="hoja" />
        <Texto de="portada">Lee los códigos con la cámara</Texto>
        <Texto>
          Cada planta de la tienda tiene su código QR. La app solo lo lee: no toma fotos ni guarda lo que ve la cámara.
        </Texto>
        {permiso.canAskAgain ? (
          <Boton texto="Usar la cámara" alTocar={() => void pedir()} />
        ) : (
          <>
            <Texto tinta="savia2">El permiso está apagado. Enciéndelo en los ajustes del celular, en «Permisos».</Texto>
            <Boton texto="Abrir los ajustes" alTocar={() => void Linking.openSettings()} />
          </>
        )}
        <Boton texto="Volver" variante="callado" alTocar={volver} />
      </View>
    );
  return (
    <View style={{ flex: 1, backgroundColor: color.savia }}>
      <View style={{ flex: 1 }}>
        {enfocada && (
          <CameraView
            style={{ position: "absolute", inset: 0 }}
            facing="back"
            enableTorch={luz}
            barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
            onBarcodeScanned={(e) => alVer(e.data)}
          />
        )}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: espacio.md,
            padding: espacio.lg,
            paddingTop: m.top + espacio.md,
          }}
        >
          <Redondo de="cerrar" dice="Cerrar la cámara" alTocar={volver} />
          <Texto
            de="fuerte"
            tinta="blanco"
            accessibilityRole="header"
            style={{
              flexShrink: 1,
              textAlign: "center",
              backgroundColor: color.savia,
              paddingHorizontal: espacio.md,
              paddingVertical: espacio.sm,
              borderRadius: canto.sm,
              overflow: "hidden",
            }}
          >
            {TITULO[para]}
          </Texto>
          <Redondo de="luz" dice={luz ? "Apagar la luz" : "Encender la luz"} si={luz} alTocar={() => setLuz(!luz)} />
        </View>
        <View pointerEvents="none" style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Mira />
        </View>
      </View>
      <View
        style={{
          gap: espacio.md,
          padding: espacio.lg,
          paddingBottom: m.bottom + espacio.lg,
          backgroundColor: color.papel,
        }}
      >
        <Falta>{falta}</Falta>
        {para === "caja" ? (
          <Texto>En la PC abre el sistema de ventas, entra a «Usar en otro equipo» y apunta aquí a ese código.</Texto>
        ) : para === "tienda" ? (
          <Texto>Quien atiende lo tiene en su sistema de ventas, en «Usar en otro equipo», «Para tus clientes».</Texto>
        ) : para === "pedido" ? (
          !falta && <Texto tinta="savia2">El cliente lo tiene en su app, en «Mis compras».</Texto>
        ) : ultimo && lleva > 0 ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: espacio.md }}>
            <Foto id={ultimo} />
            <View style={{ flex: 1 }} accessibilityLiveRegion="polite">
              <Texto de="fuerte">{articulo(ultimo).nombre}</Texto>
              <Texto de="menor" tinta="savia2">
                {soles(articulo(ultimo).precio)} c/u
              </Texto>
            </View>
            <Cantidad id={ultimo} n={lleva} tope={hay(d, ultimo)} alCambiar={(k) => caja.poner(ultimo, k)} />
          </View>
        ) : (
          !falta && (
            <Texto tinta="savia2">
              {para === "mirar"
                ? `Apunta al QR de su etiqueta para ver cómo cuidarla${compra ? " y llevarla" : ""}.`
                : "Apunta al QR de cada etiqueta: se suma sola a la cuenta."}
            </Texto>
          )
        )}
        {para === "cobrar" && n > 0 && (
          <Boton texto="Ver la cuenta" dato={soles(caja.suma())} alTocar={() => router.replace("/cuenta")} />
        )}
      </View>
    </View>
  );
}
