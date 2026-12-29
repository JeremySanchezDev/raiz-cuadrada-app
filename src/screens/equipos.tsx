import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, Share, View } from "react-native";
import { enlaceCaja, enlaceTienda } from "@motor/codigo";
import type { Nube } from "@motor/ventas/nube";
import { Boton } from "@/components/boton";
import { DibujoQr, Falta, Linea, Nada } from "@/components/piezas";
import { OtroRol } from "@/components/otro-rol";
import { Texto } from "@/components/texto";
import { nube, TIENDA, useDatos } from "@/tienda";
import { color, espacio } from "@/theme";
import { cuantas } from "@/textos";

/** La clave recién escaneada. Pasa en la mano, no en la dirección de la pantalla: es lo único que protege la caja. */
export const porAbrir: { clave: string } = { clave: "" };

/** Con el código de otra caja. Si aquí ya hay ventas propias, se pregunta antes de cambiarlas. */
function Entrar({ nube, clave, alSalir }: { nube: Nube; clave: string; alSalir(): void }) {
  const router = useRouter(),
    d = useDatos(),
    [propias] = useState(() => d.ventas.filter((v) => !v.ejemplo).length),
    [paso, setPaso] = useState<"pregunta" | "abre" | "bien" | "no-hay" | "sin-red">(propias ? "pregunta" : "abre");
  useEffect(() => {
    if (paso !== "abre") return;
    let sigue = true;
    void nube.entrar(clave).then((r) => sigue && setPaso(r));
    return () => {
      sigue = false;
    };
  }, [paso, nube, clave]);
  return (
    <View style={{ gap: espacio.lg }} accessibilityLiveRegion="polite">
      <Texto de="portada">
        {
          {
            pregunta: "¿Abrir aquí la otra caja?",
            abre: "Abriendo la caja…",
            bien: "Ya es la misma caja",
            "no-hay": "Esa caja ya no existe",
            "sin-red": "No hay conexión",
          }[paso]
        }
      </Texto>
      {paso === "pregunta" && (
        <>
          <Texto>
            Este celular dejará de mostrar {propias === 1 ? "su venta" : `sus ${cuantas(propias, "venta")}`} y verá las
            de la otra.
          </Texto>
          <Boton texto="Abrir la otra caja" alTocar={() => setPaso("abre")} />
          <Boton texto="Seguir con la de este celular" variante="secundario" alTocar={alSalir} />
        </>
      )}
      {paso === "bien" && (
        <>
          <Texto>Lo que se venda en un equipo aparece en el otro en unos segundos.</Texto>
          <Boton texto="Ir a cobrar" alTocar={() => router.dismissTo("/vende")} />
        </>
      )}
      {paso === "no-hay" && (
        <>
          <Texto>Se borra sola cuando nadie la usa en dos meses. Muestra un código nuevo en la PC.</Texto>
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
/** El que se puede poner a la vista: con él se compra, pero no se abre la caja. */
function ParaClientes({ nube }: { nube: Nube }) {
  const [enlace, setEnlace] = useState(""),
    [falta, setFalta] = useState(""),
    [espera, setEspera] = useState(false),
    mostrar = async (): Promise<void> => {
      setEspera(true);
      const c = await nube.paraClientes();
      setEspera(false);
      setEnlace(c ? enlaceTienda(TIENDA, c) : "");
      setFalta(c ? "" : "No hay conexión. Revisa el internet del celular y vuelve a intentarlo.");
    };
  return (
    <View style={{ gap: espacio.lg }}>
      <Texto de="portada">Recibe pedidos de clientes</Texto>
      <Texto>
        Tus clientes escanean este código desde la app, entrando como clientes. Ven lo que queda y te hacen pedidos.
      </Texto>
      {enlace ? (
        <>
          <View style={{ alignSelf: "center", width: 260, height: 260, backgroundColor: color.blanco }}>
            <DibujoQr texto={enlace} nombre="Código QR para tus clientes" />
          </View>
          <Texto de="menor" tinta="savia2">
            Con este código no se ve lo que vendes ni se abre tu caja: puedes ponerlo a la vista.
          </Texto>
        </>
      ) : (
        <Boton
          texto={espera ? "Preparando el código…" : "Mostrar el código para clientes"}
          icono="qr"
          variante="secundario"
          apagado={espera}
          alTocar={() => void mostrar()}
        />
      )}
      <Falta>{falta}</Falta>
    </View>
  );
}
function Unir({ nube }: { nube: Nube }) {
  const router = useRouter(),
    [enlace, setEnlace] = useState(""),
    [falta, setFalta] = useState(""),
    [espera, setEspera] = useState(false),
    mostrar = async (): Promise<void> => {
      setEspera(true);
      const c = await nube.compartir();
      setEspera(false);
      setEnlace(c ? enlaceCaja(TIENDA, c) : "");
      setFalta(c ? "" : "No hay conexión. Revisa el internet del celular y vuelve a intentarlo.");
    };
  return (
    <>
      <View style={{ gap: espacio.lg }}>
        <Texto de="portada">Usa la caja de tu PC aquí</Texto>
        <Texto>
          En la PC abre el sistema de ventas de la tienda, entra a «Usar en otro equipo» y escanea el código que
          aparece.
        </Texto>
        <Boton
          texto="Escanear el código de la PC"
          icono="escanear"
          variante="brote"
          alTocar={() => router.push({ pathname: "/escanear", params: { para: "caja" } })}
        />
      </View>
      <Linea />
      <View style={{ gap: espacio.lg }}>
        <Texto de="portada">O lleva esta a otro equipo</Texto>
        {enlace ? (
          <>
            <View style={{ alignSelf: "center", width: 260, height: 260, backgroundColor: color.blanco }}>
              <DibujoQr texto={enlace} nombre="Código QR que abre esta caja" />
            </View>
            <Texto>Escanéalo con otro celular. Para abrirla en la PC, envíate el enlace.</Texto>
            <Boton
              texto="Enviar el enlace"
              icono="enviar"
              variante="secundario"
              alTocar={() => void Share.share({ message: enlace }).catch(() => undefined)}
            />
            <Texto de="menor" tinta="savia2">
              Quien tenga este código puede ver y cambiar esta caja. Compártelo solo con quien trabaja contigo.
            </Texto>
          </>
        ) : (
          <>
            <Texto>Muestra un código para abrir esta misma caja en otro celular o en la PC.</Texto>
            <Boton
              texto={espera ? "Preparando el código…" : "Mostrar el código de la caja"}
              icono="qr"
              variante="secundario"
              apagado={espera}
              alTocar={() => void mostrar()}
            />
          </>
        )}
        <Falta>{falta}</Falta>
      </View>
      <Linea />
      <ParaClientes nube={nube} />
    </>
  );
}
export function Equipos() {
  const [clave, setClave] = useState(() => porAbrir.clave);
  useEffect(() => {
    porAbrir.clave = "";
  }, []);
  return (
    <ScrollView contentContainerStyle={{ gap: espacio.xl, padding: espacio.lg, paddingBottom: espacio.xxl }}>
      {nube && clave ? (
        <Entrar nube={nube} clave={clave} alSalir={() => setClave("")} />
      ) : (
        <>
          {nube ? <Unir nube={nube} /> : <Nada>Vista en un navegador, la app guarda solo ahí.</Nada>}
          <Linea />
          <OtroRol />
        </>
      )}
    </ScrollView>
  );
}
