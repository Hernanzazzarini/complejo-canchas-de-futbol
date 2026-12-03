import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { restaurarSesion } from "../servicios/usuarios";

export default function RootLayout() {
  const [listo, setListo] = useState(false);

  // Al abrir la app: si hay un token guardado, se recupera la sesión
  useEffect(() => {
    restaurarSesion().finally(() => setListo(true));
  }, []);

  // Mientras se recupera la sesión se muestra un indicador de carga
  if (!listo) {
    return (
      <View style={estilos.cargando}>
        <ActivityIndicator size="large" color="#2e7d32" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}

const estilos = StyleSheet.create({
  cargando: { flex: 1, justifyContent: "center", alignItems: "center" },
});
