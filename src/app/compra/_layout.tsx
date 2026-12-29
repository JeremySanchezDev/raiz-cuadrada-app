import { NativeTabs } from "expo-router/native-tabs";
import { unidades } from "@motor/dinero";
import { PESTANAS } from "@/components/pestanas";
import { useCarrito } from "@/compra";
import { useCompras } from "@/tienda";

export default function Pestanas() {
  const n = useCarrito((s) => unidades(s.lineas)),
    listos = useCompras((s) => s.compras.filter((c) => c.estado === "lista").length);
  return (
    <NativeTabs {...PESTANAS}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Plantas</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="leaf" md="potted_plant" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="pedido">
        <NativeTabs.Trigger.Label>Mi pedido</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="basket" md="shopping_basket" />
        {n > 0 && <NativeTabs.Trigger.Badge>{String(n)}</NativeTabs.Trigger.Badge>}
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="compras">
        <NativeTabs.Trigger.Label>Mis compras</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="shippingbox" md="package_2" />
        {listos > 0 && <NativeTabs.Trigger.Badge>{String(listos)}</NativeTabs.Trigger.Badge>}
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
