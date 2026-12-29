import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import { Boton } from "@/components/boton";
import { Linea } from "@/components/piezas";
import { OtroRol } from "@/components/otro-rol";
import { Texto } from "@/components/texto";
import { compras, nube, useCompras } from "@/tienda";
import { porAbrir } from "@/screens/equipos";
import { espacio } from "@/theme";

function Entrar({ clave, alSalir }: { clave: string; alSalir(): void }) {
  const router = useRouter(),
    [paso, setPaso] = useState<"abre" | "bien" | "no-hay" | "sin-red">("abre");
  useEffect(() => {
    if (paso !== "abre") return;
    let sigue = true;
    void compras.entrar(clave).then((r) => sigue && setPaso(r));
    return () => {
      sigue = false;
    };
  }, [paso, clave]);
  return (
    <View style={{ gap: espacio.lg }} accessibilityLiveRegion="polite">
      <Texto de="portada">
        {
          {
            abre: "Entrando a la tienda…",
            bien: "Ya estás en la tienda",
            "no-hay": "Esa tienda ya no existe",
            "sin-red": "No hay conexión",
          }[paso]
        }
      </Texto>
      {paso === "bien" && (
        <>
          <Texto>Ves lo que queda en este momento, y lo que pidas le llega a quien atiende.</Texto>
          <Boton texto="Ver las plantas" alTocar={() => router.dismissTo("/compra")} />
        </>
      )}
      {paso === "no-hay" && (
        <>
          <Texto>Pide en la tienda que te muestren el código para clientes otra vez.</Texto>
          <Boton texto="Volver" variante="secundario" alTocar={alSalir} />
        </>
      )}
      {paso === "sin-red" && (
        <>
          <Texto>Revisa el internet del celular y vuelve a intentarlo.</Texto>
          <Boton texto="Volver a intentar" alTocar={() => setPaso("abre")} />
          <Boton texto="Ahora no" variante="callado" alTocar={alSalir} />
        </>
      )}
    </View>
  );
}
/** En qué tienda compra: la de práctica que trae el celular, o la de alguien que le mostró su código. */
export function MiTienda() {
  const router = useRouter(),
    [clave, setClave] = useState(() => porAbrir.clave),
    en = useCompras((s) => s.clave),
    estado = useCompras((s) => s.estado);
  useEffect(() => {
    porAbrir.clave = "";
  }, []);
  return (
    <ScrollView contentContainerStyle={{ gap: espacio.xl, padding: espacio.lg, paddingBottom: espacio.xxl }}>
      {clave ? (
        <Entrar clave={clave} alSalir={() => setClave("")} />
      ) : (
        <>
          <View style={{ gap: espacio.lg }}>
            <Texto de="portada">{en ? "Compras en una tienda conectada" : "Compras en la tienda de práctica"}</Texto>
            <Texto>
              {en
                ? estado === "no-hay"
                  ? "Esa tienda ya no existe. Escanea el código de otra o vuelve a la de práctica."
                  : "Tus pedidos le llegan a quien la atiende, y aquí ves cuándo están listos."
                : "Es la caja de este mismo celular, la que atiendes como vendedor. Para comprar en la de otra persona, escanea el código para clientes que tiene en su caja."}
            </Texto>
            {nube && (
              <Boton
                texto={en ? "Escanear otra tienda" : "Escanear una tienda"}
                icono="escanear"
                variante="brote"
                alTocar={() => router.push({ pathname: "/escanear", params: { para: "tienda" } })}
              />
            )}
            {en !== "" && (
              <Boton texto="Volver a la de práctica" variante="secundario" alTocar={() => compras.salir()} />
            )}
          </View>
          <Linea />
          <OtroRol />
        </>
      )}
    </ScrollView>
  );
}
