/**
 * Dibuja un código QR en PNG para ponerlo delante de la cámara del celular virtual.
 *   node guiones/cartel.mjs <texto> <salida.png>
 */
import { writeFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";
import { encode } from "uqr";

const [, , texto, salida] = process.argv,
  { size, data } = encode(texto, { ecc: "M", border: 4 }),
  m = Math.ceil(800 / size),
  lado = size * m,
  filas = Buffer.alloc((lado + 1) * lado);
for (let y = 0; y < lado; y++)
  for (let x = 0; x < lado; x++) filas[y * (lado + 1) + x + 1] = data[Math.floor(y / m)][Math.floor(x / m)] ? 0 : 255;
const parte = (tipo, d) => {
    const c = Buffer.concat([Buffer.from(tipo), d]),
      n = Buffer.alloc(4),
      s = Buffer.alloc(4);
    n.writeUInt32BE(d.length);
    s.writeUInt32BE(crc32(c));
    return Buffer.concat([n, c, s]);
  },
  cabeza = Buffer.alloc(13);
cabeza.writeUInt32BE(lado, 0);
cabeza.writeUInt32BE(lado, 4);
cabeza[8] = 8;
writeFileSync(
  salida,
  Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    parte("IHDR", cabeza),
    parte("IDAT", deflateSync(filas)),
    parte("IEND", Buffer.alloc(0)),
  ]),
);
