import { useFonts } from "expo-font";
export const useFuentes = (): boolean =>
  useFonts({
    "AlegreyaSans-Regular": require("@/assets/fonts/AlegreyaSans-Regular.ttf"),
    "AlegreyaSans-Medium": require("@/assets/fonts/AlegreyaSans-Medium.ttf"),
    "AlegreyaSans-Bold": require("@/assets/fonts/AlegreyaSans-Bold.ttf"),
    "AlegreyaSans-ExtraBold": require("@/assets/fonts/AlegreyaSans-ExtraBold.ttf"),
  })[0];
