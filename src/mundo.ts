/** Lo que las reglas de la tienda esperan encontrar y un celular no trae: guardado, azar seguro y consultas con límite de tiempo. */
import "expo-sqlite/localStorage/install";
import { getRandomValues } from "expo-crypto";

const G = globalThis as unknown as { crypto?: { getRandomValues?: unknown } };
if (!G.crypto?.getRandomValues) G.crypto = { ...G.crypto, getRandomValues };

const A = AbortSignal as unknown as { timeout?(ms: number): AbortSignal };
A.timeout ??= (ms) => {
  const c = new AbortController();
  setTimeout(() => c.abort(), ms);
  return c.signal;
};
