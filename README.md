# Raíz Cuadrada, la app

La caja de un vivero, en el celular: se apunta la cámara al código QR de cada planta, se suma sola a la cuenta y se cobra. Es la compañera de la [tienda 3D Raíz Cuadrada](https://jeremysanchezdev.github.io/tiendas-3d/raiz-cuadrada/) y usa su misma base de datos.

**[Descargar el APK para Android](https://github.com/JeremySanchezDev/raiz-cuadrada-app/releases/latest/download/raiz-cuadrada.apk)**

<p>
  <img src="docs/01-cobrar.png" width="19%" alt="Cobrar: la lista de plantas con su precio y lo que queda" />
  <img src="docs/02-escanear.png" width="19%" alt="Escanear: la cámara lee el código de una monstera" />
  <img src="docs/03-cuenta.png" width="19%" alt="Cuenta: forma de pago, billetes y vuelto" />
  <img src="docs/08-ficha.png" width="19%" alt="Ficha de la monstera: precio y cuidados" />
  <img src="docs/10-ventas.png" width="19%" alt="Ventas: lo cobrado cada día" />
</p>

Es un proyecto de práctica: los pagos son simulados y las notas de venta no tienen valor comercial.

## Qué hace

- **Cobrar.** Con la cámara o buscando por nombre. Efectivo con los billetes a la mano y el vuelto calculado, Yape, Plin, tarjeta o transferencia. La nota de venta se envía por donde quieras.
- **Pedidos.** Lo que piden en la tienda 3D llega aquí: se prepara, se entrega y, si falta, se cobra.
- **Plantas.** Cuidados, existencias y lo que hay que reponer. Al escanear una etiqueta se abre su ficha.
- **Ventas.** Lo cobrado por día, lo que más sale y cómo pagan.
- **Una caja, varios equipos.** Se escanea el código que muestra la PC y los dos trabajan sobre la misma caja.

Funciona sin internet. Lo vendido se guarda en el celular y se envía cuando vuelve la conexión.

## Con qué está hecha

Expo SDK 58, React Native, TypeScript y Expo Router. La cámara es `expo-camera`, el guardado `expo-sqlite` y el servicio, un Worker de Cloudflare con una base D1.

Las reglas de venta (precios, existencias, vuelto, qué pasa si dos cajas venden la última planta) no se reescribieron: son las mismas de la web. `npm run traer` las copia desde [tiendas-3d](https://github.com/JeremySanchezDev/tiendas-3d) a `src/motor` y `src/vivero`, y cada cambio comprueba que sigan iguales. Esos archivos no se editan aquí.

```text
src/app         las rutas
src/screens     lo que muestra cada una
src/components  las piezas comunes
src/theme       colores, letra y medidas
src/motor       reglas de venta, traídas de la web
src/vivero      catálogo y fotos, traídos de la web
guiones         traer lo de la web, dibujar los iconos y probar en Android
```

## Probarla

```bash
npm install
npx expo start
```

| Orden             | Qué hace                                               |
| ----------------- | ------------------------------------------------------ |
| `npm run pruebas` | las pruebas                                            |
| `npm run tipos`   | revisa los tipos                                       |
| `npm run web`     | la abre en el navegador; ahí guarda solo en ese equipo |
| `npm run traer`   | actualiza las reglas y el catálogo desde la web        |

Con cada cambio, GitHub Actions compila la app, enciende un celular Android virtual, le cuelga una etiqueta QR frente a la cámara y hace una venta completa ([`.maestro/venta.yaml`](.maestro/venta.yaml)). Una etiqueta `v*` publica el APK.

El APK va firmado con la clave de desarrollo de Expo: sirve para instalarlo a mano, no para Google Play. Para iPhone, el mismo código se compila con una cuenta de desarrollo de Apple; ahí todavía no se ha probado.

## Licencias

Letra [Alegreya Sans](https://fonts.google.com/specimen/Alegreya+Sans), de Juan Pablo del Peral, con licencia [OFL](assets/fonts/LICENCIA-OFL.txt).
