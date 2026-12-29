import { Redirect } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RaizAbierta } from "@/components/cabeza";
import { Icono, type NombreIcono } from "@/components/icono";
import { Texto } from "@/components/texto";
import { entrarComo, INICIO, type Rol, useRol } from "@/rol";
import { canto, color, espacio } from "@/theme";

const ROLES: readonly { rol: Rol; icono: NombreIcono; titulo: string; dice: string }[] = [
  {
    rol: "compra",
    icono: "canasta",
    titulo: "Vengo a comprar",
    dice: "Mira las plantas, haz tu pedido y recógelo cuando esté listo.",
  },
  {
    rol: "vende",
    icono: "caja",
    titulo: "Atiendo la tienda",
    dice: "Cobra, prepara los pedidos y lleva la cuenta de lo que queda.",
  },
];
/** Lo primero que se ve: de qué lado del mostrador está. */
export function Entrada() {
  const rol = useRol((s) => s.rol),
    m = useSafeAreaInsets();
  if (rol) return <Redirect href={INICIO[rol]} />;
  return (
    <ScrollView
      style={{ backgroundColor: color.savia }}
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: "center",
        gap: espacio.xl,
        padding: espacio.lg,
        paddingTop: m.top + espacio.xxl,
        paddingBottom: m.bottom + espacio.xl,
      }}
    >
      <RaizAbierta>
        <Texto de="portada" tinta="papel" style={{ fontSize: 38, lineHeight: 44, paddingVertical: espacio.sm }}>
          Raíz Cuadrada
        </Texto>
      </RaizAbierta>
      <Texto de="titulo" tinta="papel" accessibilityRole="header">
        ¿Cómo vas a usar la app?
      </Texto>
      <View style={{ gap: espacio.md }}>
        {ROLES.map((r) => (
          <Pressable
            key={r.rol}
            accessibilityRole="button"
            accessibilityLabel={`${r.titulo}. ${r.dice}`}
            onPress={() => entrarComo(r.rol)}
            style={({ pressed }) => ({
              flexDirection: "row",
              alignItems: "center",
              gap: espacio.lg,
              padding: espacio.lg,
              borderRadius: canto.md,
              backgroundColor: pressed ? color.vidrio2 : color.papel,
            })}
          >
            <Icono de={r.icono} t={36} tinta="hoja" />
            <View style={{ flex: 1, gap: espacio.xs }}>
              <Texto de="titulo">{r.titulo}</Texto>
              <Texto tinta="savia2">{r.dice}</Texto>
            </View>
          </Pressable>
        ))}
      </View>
      <Texto tinta="tierno">Puedes cambiar cuando quieras. Es una tienda de práctica: no se cobra nada.</Texto>
    </ScrollView>
  );
}
