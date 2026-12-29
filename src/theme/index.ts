/** Los mismos colores y letra de la tienda en la web: papel plastificado y tinta verde muy oscura. */
export const color = {
  savia: "#12291c",
  savia2: "#41594b",
  hoja: "#1f5a38",
  hoja2: "#174529",
  brote: "#9bd035",
  tierno: "#d6efb0",
  papel: "#fbfcf8",
  vidrio: "#e6f0ea",
  vidrio2: "#d3e2d9",
  linea: "#c3d2c8",
  borde: "#71877a",
  error: "#b3261e",
  blanco: "#ffffff",
} as const;
export const espacio = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 40 } as const;
/** El canto de las etiquetas de las mesas: apenas redondeado. */
export const canto = { sm: 6, md: 10, redondo: 999 } as const;
/** Lo mínimo que se acierta con el dedo. */
export const DEDO = 48;

const f = (peso: "Regular" | "Medium" | "Bold" | "ExtraBold"): string => `AlegreyaSans-${peso}`;
export const familia = { normal: f("Regular"), media: f("Medium"), fuerte: f("Bold"), titulo: f("ExtraBold") } as const;
export const letra = {
  portada: { fontFamily: familia.titulo, fontSize: 30, lineHeight: 34 },
  titulo: { fontFamily: familia.titulo, fontSize: 22, lineHeight: 26 },
  fuerte: { fontFamily: familia.fuerte, fontSize: 18, lineHeight: 23 },
  cuerpo: { fontFamily: familia.normal, fontSize: 18, lineHeight: 25 },
  menor: { fontFamily: familia.media, fontSize: 16, lineHeight: 21 },
} as const;
