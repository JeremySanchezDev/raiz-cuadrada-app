import { color, familia } from "@/theme";

/** Las pestañas de los dos roles se ven igual. */
export const PESTANAS = {
  labelVisibilityMode: "labeled",
  backgroundColor: color.blanco,
  tintColor: color.hoja,
  indicatorColor: color.tierno,
  rippleColor: color.vidrio,
  badgeBackgroundColor: color.hoja,
  labelStyle: {
    default: { fontFamily: familia.media, color: color.savia2 },
    selected: { fontFamily: familia.fuerte, color: color.savia },
  },
  iconColor: { default: color.savia2, selected: color.savia },
} as const;
