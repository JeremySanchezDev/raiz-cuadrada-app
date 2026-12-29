import type { ReactNode } from "react";
import { View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { color } from "@/theme";

/** Los mismos dibujos de línea de la web, para que app y tienda hablen igual. */
const TRAZOS = {
  buscar: "M10.500 4.500a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15 15l5 5",
  mas: "M12 5.500v13M5.500 12h13",
  menos: "M5.500 12h13",
  cerrar: "M6 6l12 12M18 6L6 18",
  alerta: "M12 4.500l8.500 15h-17zM12 10.500v4M12 17h.100",
  bien: "M5 12.700l4.600 4.500L19 7.500",
  sigue: "M9.500 5.500L16 12l-6.500 6.500",
  enviar: "M12 15V4M7.500 8L12 3.800 16.500 8M5 13v6.500h14V13",
  qr: "M4.500 4.500h5.500v5.500H4.500zM14 4.500h5.500v5.500H14zM4.500 14h5.500v5.500H4.500zM14 14h2v2h-2zM19.500 14v2.500M14 19.500h2.500M19.500 19.500h-.100",
  escanear: "M4 8.500V4h4.500M15.500 4H20v4.500M20 15.500V20h-4.500M8.500 20H4v-4.500M4.500 12h15",
  luz: "M9 3.500h6l-1 6h3.500L10 20.500l1.500-8H8z",
  equipos: "M3.500 5h12v8.500h-12zM7 17h5M9.500 13.500V17M17 9.500h4v10h-4zM19 17.200h.100",
  persona:
    "M12 4.200a3.800 3.800 0 1 0 0 7.600 3.800 3.800 0 0 0 0-7.600zM4.800 20c.500-4 3.300-6 7.200-6s6.700 2 7.200 6",
  canasta: "M3.500 10h17l-1.800 9.500H5.300zM8 10l3-5.500M16 10l-3-5.500M9.500 13.500v2.500M14.500 13.500v2.500",
  caja: "M4 10h16v9.500H4zM6.500 10l1.500-5.500h8L17.500 10M8 14h.100M12 14h.100M16 14h.100M10 17h4",
  gota: "M12 3.800c3.400 4 5.400 6.900 5.400 9.700a5.400 5.400 0 01-10.800 0c0-2.800 2-5.700 5.400-9.700zM9.600 14.200a2.600 2.600 0 002 2.200",
  huella:
    "M12 12.200c-2.500 0-4.700 2.300-4.700 4.300 0 1.300 1 2 2.200 2 1 0 1.500-.5 2.500-.5s1.500.5 2.500.5c1.200 0 2.200-.7 2.200-2 0-2-2.200-4.300-4.700-4.300zM5.400 11.400v.8M9.200 6.800v1M14.800 6.800v1M18.600 11.400v.8",
  hoja: "M5.200 18.800C3.900 10.500 9 5 19.400 4.700c.4 9.300-4.900 15.300-12.300 13.500M4 21c2-5 5.500-8.500 10-10.500",
} as const;
export type NombreIcono = keyof typeof TRAZOS;

export function Icono({ de, t = 22, tinta = "savia" }: { de: NombreIcono; t?: number; tinta?: keyof typeof color }) {
  return (
    <Dibujo t={t} tinta={color[tinta]}>
      <Path d={TRAZOS[de]} />
    </Dibujo>
  );
}
function Dibujo({ t, tinta, children }: { t: number; tinta: string; children: ReactNode }) {
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg
        viewBox="0 0 24 24"
        width={t}
        height={t}
        fill="none"
        stroke={tinta}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </Svg>
    </View>
  );
}
/** Cuánta luz pide: el sol con rayos, el círculo lleno o el medio en sombra. */
export function SignoLuz({ luz, t = 22 }: { luz: "sol" | "media" | "sombra"; t?: number }) {
  return (
    <Dibujo t={t} tinta={color.savia}>
      {luz === "sol" && (
        <>
          <Circle cx={12} cy={12} r={3.9} fill={color.savia} />
          <Path d="M12 3.200v2M12 18.800v2M3.200 12h2M18.800 12h2M5.800 5.800l1.400 1.400M16.800 16.800l1.400 1.400M18.200 5.800l-1.400 1.400M7.200 16.800l-1.400 1.400" />
        </>
      )}
      {luz === "media" && <Circle cx={12} cy={12} r={5.4} fill={color.savia} />}
      {luz === "sombra" && (
        <>
          <Circle cx={12} cy={12} r={6} />
          <Path d="M12 6a6 6 0 000 12z" fill={color.savia} />
        </>
      )}
    </Dibujo>
  );
}
