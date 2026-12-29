import { NativeTabs } from "expo-router/native-tabs";
import { porAtender } from "@motor/ventas/resumen";
import { PESTANAS } from "@/components/pestanas";
import { useDatos } from "@/tienda";

export default function Pestanas() {
  const esperan = porAtender(useDatos()).length;
  return (
    <NativeTabs {...PESTANAS}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Cobrar</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="basket" md="point_of_sale" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="pedidos">
        <NativeTabs.Trigger.Label>Pedidos</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="shippingbox" md="package_2" />
        {esperan > 0 && <NativeTabs.Trigger.Badge>{String(esperan)}</NativeTabs.Trigger.Badge>}
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="plantas">
        <NativeTabs.Trigger.Label>Plantas</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="leaf" md="potted_plant" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="ventas">
        <NativeTabs.Trigger.Label>Ventas</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="chart.bar" md="bar_chart" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
