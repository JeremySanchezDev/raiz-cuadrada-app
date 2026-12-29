import { useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { soles } from "@motor/dinero";
import { PAGOS } from "@motor/pagos";
import { inicioDelDia } from "@motor/ventas/ejemplo";
import type { Venta } from "@motor/ventas/libro";
import { type Dia, type Resumen, resumir } from "@motor/ventas/resumen";
import { Boton } from "@/components/boton";
import { Cabeza } from "@/components/cabeza";
import { Icono } from "@/components/icono";
import { Linea, Nada, Opciones } from "@/components/piezas";
import { Texto } from "@/components/texto";
import { confirmar } from "@/confirmar";
import { articulo, libro, nube, useDatos } from "@/tienda";
import { color, espacio } from "@/theme";
import { cuantas, dia, ESTADO, hora, letraDelDia } from "@/textos";

const ALTO = 130;
/** Lo cobrado cada día. Al tocar una barra se ven solo las ventas de ese día. */
function PorDia({ dias, uno, alElegir }: { dias: Dia[]; uno: number | null; alElegir(d: number | null): void }) {
  const tope = Math.max(1, ...dias.map((x) => x.total)),
    ve = dias.find((x) => x.desde === uno) ?? dias.reduce((a, b) => (b.total > a.total ? b : a));
  return (
    <View style={{ gap: espacio.sm }}>
      <Texto de="menor" tinta="savia2">
        {uno === null ? "El mejor día" : "Ese día"}: {soles(ve.total)}, {dia(ve.desde).toLowerCase()},{" "}
        {cuantas(ve.n, "venta")}
      </Texto>
      <View style={{ flexDirection: "row", gap: 2, borderBottomWidth: 1, borderColor: color.borde }}>
        {dias.map((x) => (
          <Pressable
            key={x.desde}
            accessibilityRole="button"
            accessibilityState={{ selected: uno === x.desde }}
            accessibilityLabel={`${dia(x.desde)}: ${soles(x.total)}, ${cuantas(x.n, "venta")}`}
            onPress={() => alElegir(uno === x.desde ? null : x.desde)}
            style={{ flex: 1, height: ALTO, justifyContent: "flex-end", alignItems: "center" }}
          >
            <View
              style={{
                width: "72%",
                maxWidth: 34,
                height: x.total ? Math.max(3, (x.total / tope) * ALTO) : 0,
                borderTopLeftRadius: 4,
                borderTopRightRadius: 4,
                backgroundColor: uno === null || uno === x.desde ? color.hoja : color.linea,
              }}
            />
          </Pressable>
        ))}
      </View>
      <View style={{ flexDirection: "row", gap: 2 }}>
        {dias.map((x, i) => (
          <Texto
            key={x.desde}
            de="menor"
            tinta="savia2"
            maxFontSizeMultiplier={1.2}
            numberOfLines={1}
            style={{ flex: 1, textAlign: "center" }}
          >
            {i === dias.length - 1 && dias.length < 10 ? "Hoy" : letraDelDia(x.desde)}
          </Texto>
        ))}
      </View>
    </View>
  );
}
function Puestos({ titulo, L }: { titulo: string; L: { id: string; nombre: string; n: string; total: number }[] }) {
  const tope = Math.max(1, ...L.map((x) => x.total));
  return (
    <View style={{ gap: espacio.md }}>
      <Texto de="titulo" accessibilityRole="header">
        {titulo}
      </Texto>
      {L.map((x) => (
        <View key={x.id} style={{ gap: espacio.xs }}>
          <View style={{ flexDirection: "row", gap: espacio.md }}>
            <Texto style={{ flex: 1 }}>
              {x.nombre}, {x.n}
            </Texto>
            <Texto de="fuerte">{soles(x.total)}</Texto>
          </View>
          <View
            style={{
              height: 6,
              width: `${(x.total / tope) * 100}%`,
              backgroundColor: color.hoja,
              borderTopRightRadius: 3,
              borderBottomRightRadius: 3,
            }}
          />
        </View>
      ))}
    </View>
  );
}
function Panel({
  r,
  dias,
  alPeriodo,
  uno,
  alDia,
}: {
  r: Resumen;
  dias: number;
  alPeriodo(n: number): void;
  uno: number | null;
  alDia(d: number | null): void;
}) {
  return (
    <View style={{ gap: espacio.xl, padding: espacio.lg }}>
      <Opciones
        de={[
          ["7", "Últimos 7 días"],
          ["14", "Últimos 14 días"],
        ]}
        elegida={String(dias) as "7" | "14"}
        alElegir={(x) => alPeriodo(Number(x))}
      />
      <View>
        <Texto tinta="savia2">Cobrado</Texto>
        <Texto style={{ fontFamily: "AlegreyaSans-ExtraBold", fontSize: 46, lineHeight: 50 }}>{soles(r.total)}</Texto>
        <Texto tinta="savia2">
          {cuantas(r.n, "venta")}, {soles(r.promedio)} en promedio. {cuantas(r.web, "pedida", "pedidas")} en la web.
        </Texto>
      </View>
      <PorDia dias={r.dias} uno={uno} alElegir={alDia} />
      {r.n > 0 && (
        <>
          <Puestos
            titulo="Lo que más se vendió"
            L={r.productos
              .slice(0, 5)
              .map((p) => ({ id: p.id, nombre: articulo(p.id).nombre, n: `${p.n} u.`, total: p.total }))}
          />
          <Puestos
            titulo="Cómo pagaron"
            L={r.pagos.map((p) => ({
              id: p.pago,
              nombre: p.pago === "recibir" ? "Efectivo" : PAGOS[p.pago].nombre,
              n: cuantas(p.n, "venta"),
              total: p.total,
            }))}
          />
        </>
      )}
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 52 }}>
        <Texto de="titulo" accessibilityRole="header" style={{ flex: 1 }}>
          {uno === null ? "Todas las ventas" : `Ventas del ${dia(uno).toLowerCase()}`}
        </Texto>
        {uno !== null && <Boton texto="Ver todas" variante="callado" alTocar={() => alDia(null)} />}
      </View>
    </View>
  );
}
function Fila({ v }: { v: Venta }) {
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: "/venta/[numero]", params: { numero: v.numero } })}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: espacio.md,
        paddingHorizontal: espacio.lg,
        paddingVertical: espacio.md,
        backgroundColor: pressed ? color.vidrio : color.papel,
      })}
    >
      <View style={{ flex: 1 }}>
        <Texto de="fuerte">{v.cliente === "Cliente" ? v.numero : v.cliente}</Texto>
        <Texto de="menor" tinta={v.estado === "anulada" ? "error" : "savia2"}>
          {v.estado === "entregada" ? v.detalle : ESTADO[v.estado]}. {dia(v.cuando)}, {hora(v.cuando)}
        </Texto>
      </View>
      <Texto
        de="fuerte"
        tinta={v.estado === "anulada" ? "savia2" : "savia"}
        style={v.estado === "anulada" && { textDecorationLine: "line-through" }}
      >
        {soles(v.total)}
      </Texto>
      <Icono de="sigue" t={18} tinta="savia2" />
    </Pressable>
  );
}
export function Ventas() {
  const d = useDatos(),
    [dias, setDias] = useState(7),
    [uno, setUno] = useState<number | null>(null),
    r = resumir(d, dias, Date.now()),
    ejemplo = d.ventas.some((v) => v.ejemplo),
    L = d.ventas.filter((v) => (uno === null ? v.cuando >= r.dias[0]!.desde : inicioDelDia(v.cuando) === uno));
  return (
    <View style={{ flex: 1, backgroundColor: color.papel }}>
      <Cabeza titulo="Ventas" />
      <FlatList
        data={L}
        keyExtractor={(v) => v.numero}
        renderItem={({ item }) => <Fila v={item} />}
        ItemSeparatorComponent={Linea}
        ListHeaderComponent={
          <Panel
            r={r}
            dias={dias}
            alPeriodo={(n) => {
              setDias(n);
              setUno(null);
            }}
            uno={uno}
            alDia={setUno}
          />
        }
        ListEmptyComponent={<Nada>Sin ventas en estos días. Cobra la primera en «Cobrar».</Nada>}
        ListFooterComponent={
          <View style={{ gap: espacio.sm, padding: espacio.lg, marginTop: espacio.lg, backgroundColor: color.vidrio }}>
            <Texto de="menor" tinta="savia2">
              {ejemplo
                ? "Las primeras ventas son de ejemplo, para que veas cómo trabaja. "
                : "Aquí están tus ventas y lo que piden en la tienda 3D. "}
              {nube
                ? "Todo se guarda en este celular y en la base de datos de la tienda, sin nombres ni direcciones de quien pide. No se cobra nada."
                : "Todo se guarda aquí y no se cobra nada."}
            </Texto>
            <Boton
              texto={ejemplo ? "Empezar en blanco" : "Volver al ejemplo"}
              variante="secundario"
              alTocar={() =>
                ejemplo
                  ? confirmar(
                      "¿Empezar en blanco?",
                      "Se borran todas las ventas de esta caja.",
                      "Borrar",
                      () => void libro.empezar("blanco"),
                    )
                  : confirmar(
                      "¿Volver al ejemplo?",
                      "Se reemplazan tus ventas y tus existencias.",
                      "Reemplazar",
                      () => void libro.empezar("ejemplo"),
                    )
              }
            />
          </View>
        }
      />
    </View>
  );
}
