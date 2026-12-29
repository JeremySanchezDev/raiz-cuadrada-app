import "@/mundo";
import { addNetworkStateListener } from "expo-network";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { AppState } from "react-native";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { useFuentes } from "@/fuentes";
import { useRol } from "@/rol";
import { compras, nube } from "@/tienda";
import { color, familia } from "@/theme";

/** Mientras la app está a la vista mira si otro equipo vendió, y al volver la conexión envía lo pendiente. */
function useNubeAlDia(): void {
  const compra = useRol((s) => s.rol) === "compra";
  useEffect(() => {
    if (!nube) return;
    const caja = nube,
      // quien compra mira la tienda donde está; si es la de este celular, la caja puede estar unida a una PC
      n = {
        seguir: () => {
          const D = [caja.seguir(), ...(compra ? [compras.seguir()] : [])];
          return () => D.forEach((deja) => deja());
        },
        sincronizar: () => Promise.all([caja.sincronizar(), ...(compra ? [compras.mirar()] : [])]),
      };
    let deja: (() => void) | null = null,
      habia = true;
    const mira = (estado: string): void => {
        if (estado === "active") deja ??= n.seguir();
        else {
          deja?.();
          deja = null;
        }
        if (estado === "active") void n.sincronizar();
      },
      app = AppState.addEventListener("change", mira),
      red = addNetworkStateListener(({ isConnected }) => {
        if (isConnected && !habia) void n.sincronizar();
        habia = !!isConnected;
      });
    mira(AppState.currentState ?? "active");
    return () => {
      deja?.();
      app.remove();
      red.remove();
    };
  }, [compra]);
}
export default function Raiz() {
  const lista = useFuentes();
  useNubeAlDia();
  if (!lista) return null;
  return (
    <KeyboardProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: color.savia },
          headerTintColor: color.papel,
          headerTitleStyle: { fontFamily: familia.fuerte, fontSize: 21 },
          headerBackButtonDisplayMode: "minimal",
          headerShadowVisible: false,
          contentStyle: { backgroundColor: color.papel },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false, animation: "none" }} />
        <Stack.Screen name="vende" options={{ headerShown: false, animation: "fade", title: "" }} />
        <Stack.Screen name="compra" options={{ headerShown: false, animation: "fade", title: "" }} />
        <Stack.Screen
          name="escanear"
          options={{ headerShown: false, animation: "fade", presentation: "fullScreenModal" }}
        />
        <Stack.Screen name="cuenta" options={{ title: "Cuenta del cliente" }} />
        <Stack.Screen name="planta/[id]" options={{ title: "" }} />
        <Stack.Screen name="venta/[numero]" options={{ title: "Nota de venta" }} />
        <Stack.Screen name="mio/[numero]" options={{ title: "Tu pedido" }} />
        <Stack.Screen name="entrega/[numero]" options={{ title: "Entregar un pedido" }} />
        <Stack.Screen name="mi-tienda" options={{ title: "Tienda y rol" }} />
        <Stack.Screen name="equipos" options={{ title: "Equipos y rol" }} />
      </Stack>
    </KeyboardProvider>
  );
}
