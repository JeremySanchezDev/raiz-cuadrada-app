import { Image } from "expo-image";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { openBrowserAsync } from "expo-web-browser";
import { type ReactNode, useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { enlaceDe } from "@motor/codigo";
import { cuantos, soles } from "@motor/dinero";
import { Boton } from "@/components/boton";
import { Icono, SignoLuz } from "@/components/icono";
import { Cantidad, DibujoQr, Falta, franja, Linea, Nada, Opciones, Quedan } from "@/components/piezas";
import { Texto } from "@/components/texto";
import { agregar, llevar, useCarrito } from "@/compra";
import { useRol } from "@/rol";
import { caja, libro, TIENDA, useCaja, useHay } from "@/tienda";
import { color, espacio } from "@/theme";
import { existe, LUCES, MASCOTAS, type Producto, producto } from "@/vivero/datos/productos";
import { FOTOS } from "@/vivero/fotos";

const MOTIVOS = [
  ["compra", "Llegaron"],
  ["cosecha", "Cosecha propia"],
  ["merma", "Se dañaron"],
] as const;

function Cuidado({ icono, titulo, children }: { icono: ReactNode; titulo: string; children: string }) {
  return (
    <View style={{ flexDirection: "row", gap: espacio.md }}>
      <View style={{ paddingTop: 2 }}>{icono}</View>
      <View style={{ flex: 1 }}>
        <Texto de="fuerte">{titulo}</Texto>
        <Texto tinta="savia2">{children}</Texto>
      </View>
    </View>
  );
}
/** Entran o salen plantas, siempre con su motivo. */
function Existencias({ p }: { p: Producto }) {
  const [abre, setAbre] = useState(false),
    [m, setM] = useState<(typeof MOTIVOS)[number][0]>("compra"),
    [n, setN] = useState(1),
    [falta, setFalta] = useState(""),
    quedan = useHay(p.id),
    guardar = async (): Promise<void> => {
      const r = await libro.hacer({ t: "mover", id: p.id, n: m === "merma" ? -n : n, motivo: m });
      setFalta(r.bien ? "" : r.falta);
      if (r.bien) {
        setAbre(false);
        setN(1);
      }
    };
  return (
    <View style={{ gap: espacio.md }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Texto de="titulo">Existencias: {quedan}</Texto>
        <Boton texto={abre ? "Cancelar" : "Cambiar"} variante="callado" alTocar={() => setAbre(!abre)} />
      </View>
      {abre && (
        <>
          <Opciones de={MOTIVOS} elegida={m} alElegir={setM} />
          <View style={{ flexDirection: "row", alignItems: "center", gap: espacio.lg }}>
            <Cantidad id={p.id} n={n} tope={m === "merma" ? quedan : 999} alCambiar={(k) => setN(Math.max(1, k))} />
            <Boton
              texto={m === "merma" ? `Quitar ${n}` : `Agregar ${n}`}
              alTocar={() => void guardar()}
              style={{ flex: 1 }}
            />
          </View>
          <Falta>{falta}</Falta>
        </>
      )}
    </View>
  );
}
export function Planta() {
  const router = useRouter(),
    { id } = useLocalSearchParams<{ id: string }>(),
    abajo = useSafeAreaInsets().bottom,
    compra = useRol((s) => s.rol) === "compra",
    enCuenta = useCaja((s) => (s.hecha ? 0 : cuantos(s.lineas, id))),
    enPedido = useCarrito((s) => cuantos(s.lineas, id)),
    lleva = compra ? enPedido : enCuenta,
    quedan = useHay(id);
  if (!existe(id)) return <Nada>Esa planta no está en la tienda.</Nada>;
  const p = producto(id);
  return (
    <View style={{ flex: 1, backgroundColor: color.papel }}>
      <Stack.Screen options={{ title: p.nombre }} />
      <ScrollView contentContainerStyle={{ paddingBottom: espacio.xl }}>
        <View style={{ backgroundColor: color.vidrio, borderBottomWidth: 12, borderBottomColor: franja(id) }}>
          <Image
            source={FOTOS[id]}
            style={{ height: 280 }}
            contentFit="contain"
            accessibilityLabel={`Foto de ${p.nombre}`}
          />
        </View>
        <View style={{ gap: espacio.xl, padding: espacio.lg }}>
          <View style={{ gap: espacio.xs }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", gap: espacio.md }}>
              <Texto de="portada" style={{ flex: 1 }}>
                {p.nombre}
              </Texto>
              <Texto de="portada">{soles(p.precio)}</Texto>
            </View>
            {p.cientifico && <Texto tinta="savia2">{p.cientifico}</Texto>}
            {p.quechua && <Texto tinta="savia2">En quechua, {p.quechua}</Texto>}
            <Quedan id={id} />
          </View>
          <Texto>{p.intro}</Texto>
          <View style={{ gap: espacio.lg }}>
            {p.luz && (
              <Cuidado icono={<SignoLuz luz={p.luz} />} titulo="Luz">
                {p.luzTexto ?? LUCES[p.luz].nombre}
              </Cuidado>
            )}
            {p.riegoTexto && (
              <Cuidado icono={<Icono de="gota" />} titulo="Riego">
                {p.riegoTexto}
              </Cuidado>
            )}
            {p.mascotas && (
              <Cuidado icono={<Icono de="huella" />} titulo="Mascotas">
                {p.mascotasTexto ?? MASCOTAS[p.mascotas]}
              </Cuidado>
            )}
            <Cuidado icono={<Icono de="hoja" />} titulo="Consejo">
              {p.consejo}
            </Cuidado>
          </View>
          <Linea />
          {!compra && (
            <>
              <Existencias p={p} />
              <Linea />
            </>
          )}
          <View style={{ flexDirection: "row", alignItems: "center", gap: espacio.lg }}>
            <View style={{ width: 124, height: 124, backgroundColor: color.blanco }}>
              <DibujoQr texto={enlaceDe(TIENDA, id)} nombre={`Código QR de ${p.nombre}`} />
            </View>
            <View style={{ flex: 1, gap: espacio.sm }}>
              <Texto tinta="savia2">Su código. Con cualquier celular abre esta planta en la tienda 3D.</Texto>
              <Boton
                texto="Verla en 3D"
                variante="secundario"
                alTocar={() => void openBrowserAsync(enlaceDe(TIENDA, id))}
              />
            </View>
          </View>
        </View>
      </ScrollView>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: espacio.lg,
          padding: espacio.md,
          paddingBottom: abajo + espacio.md,
          borderTopWidth: 1,
          borderColor: color.linea,
        }}
      >
        {lleva > 0 && (
          <Cantidad id={id} n={lleva} tope={quedan} alCambiar={(n) => (compra ? llevar(id, n) : caja.poner(id, n))} />
        )}
        <Boton
          texto={
            lleva
              ? compra
                ? "Ver mi pedido"
                : "Ver la cuenta"
              : quedan
                ? `Agregar a ${compra ? "mi pedido" : "la cuenta"}`
                : "Agotada"
          }
          apagado={!lleva && !quedan}
          alTocar={() =>
            lleva
              ? compra
                ? router.dismissTo("/compra/pedido")
                : router.push("/cuenta")
              : compra
                ? agregar(id)
                : void caja.pasar(id)
          }
          style={{ flex: 1 }}
        />
      </View>
    </View>
  );
}
