# Raíz Cuadrada, la app

Un vivero en el celular, desde los dos lados del mostrador. Al abrirla se elige: comprar plantas, o atender la tienda y cobrar con la cámara. Es la compañera de la [tienda 3D Raíz Cuadrada](https://jeremysanchezdev.github.io/tiendas-3d/raiz-cuadrada/) y usa su misma base de datos.

**[Descargar el APK para Android](https://github.com/JeremySanchezDev/raiz-cuadrada-app/releases/latest/download/raiz-cuadrada.apk)**

<p>
  <img src="docs/31-roles.png" width="16%" alt="Al abrirla: vengo a comprar o atiendo la tienda" />
  <img src="docs/32-catalogo.png" width="16%" alt="Cliente: el catálogo con lo que queda de cada planta" />
  <img src="docs/35-codigo.png" width="16%" alt="Cliente: el código con el que recoge su pedido" />
  <img src="docs/02-escanear.png" width="16%" alt="Vendedor: la cámara lee el código de una monstera" />
  <img src="docs/03-cuenta.png" width="16%" alt="Vendedor: forma de pago, billetes y vuelto" />
  <img src="docs/10-ventas.png" width="16%" alt="Vendedor: lo cobrado cada día" />
</p>

Es un proyecto de práctica: los pagos son simulados y las notas de venta no tienen valor comercial.

## Como cliente

- **Elegir.** El catálogo con lo que queda de cada planta, o la cámara sobre la etiqueta de la que se tiene delante.
- **Pedir.** Para recoger o con envío, y con la forma de pago que se prefiera.
- **Recoger.** Cada pedido tiene su código QR y dice en qué va: recibido, listo o entregado. Se muestra en la caja y listo.

## Como vendedor

- **Cobrar.** Con la cámara o buscando por nombre. Efectivo con los billetes a la mano y el vuelto calculado, Yape, Plin, tarjeta o transferencia. La nota de venta se envía por donde quieras.
- **Pedidos.** Lo que piden desde la app o la tienda 3D llega aquí: se prepara y se entrega leyendo el código del cliente.
- **Plantas.** Cuidados, existencias y lo que hay que reponer.
- **Ventas.** Lo cobrado por día, lo que más sale y cómo pagan.

## Cómo se une a la tienda 3D

Sola, la app es una tienda de práctica completa: se puede pedir como cliente y cambiar de lado para entregarlo. Para unirla, en el [sistema de ventas](https://jeremysanchezdev.github.io/tiendas-3d/raiz-cuadrada/ventas/) de la PC se abre «Usar en otro equipo», que muestra dos códigos:

| Código            | Quién lo escanea | Qué permite                                                    |
| ----------------- | ---------------- | -------------------------------------------------------------- |
| Para quien vende  | el vendedor      | la misma caja en los dos equipos: ventas, existencias, pedidos |
| Para tus clientes | el cliente       | ver lo que queda y pedir; ni ve las ventas ni abre la caja     |

En la tienda 3D también se puede sacar un celular, escanear las plantas y pagar ahí mismo. Su código «Pasarlo a mi celular» trae esa lista a esta app, que la convierte en un pedido. Al entregar, quien vende lee el código del cliente y marca cada planta antes de dársela.

Con la tienda 3D abierta, el pedido del cliente llega ahí: quien atiende lo prepara, se camina hasta el mostrador y se recoge.

Como vendedor funciona sin internet: lo vendido se guarda y se envía al volver la conexión. Para pedir en la tienda de otra persona sí hace falta. El nombre, la dirección y las notas no salen del celular.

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

Con cada cambio, GitHub Actions compila la app, enciende un celular Android virtual, le cuelga una etiqueta QR frente a la cámara y hace una venta completa ([`venta.yaml`](.maestro/venta.yaml)) y un pedido de punta a punta ([`cliente.yaml`](.maestro/cliente.yaml)). Una etiqueta `v*` publica el APK.

El APK va firmado con la clave de desarrollo de Expo: sirve para instalarlo a mano, no para Google Play. Para iPhone, el mismo código se compila con una cuenta de desarrollo de Apple; ahí todavía no se ha probado.

## Licencias

Letra [Alegreya Sans](https://fonts.google.com/specimen/Alegreya+Sans), de Juan Pablo del Peral, con licencia [OFL](assets/fonts/LICENCIA-OFL.txt).
