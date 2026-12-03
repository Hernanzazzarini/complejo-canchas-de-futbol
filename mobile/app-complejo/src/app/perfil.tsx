import { Redirect, router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { listarMisReservas } from "../servicios/reservas";
import { cerrarSesion, obtenerUsuarioActual } from "../servicios/usuarios";
import type { RolUsuario } from "../tipos/usuario";
import { yaPaso } from "../utilidades/fechas";

// Cómo mostrar cada rol
const NOMBRE_ROL: Record<RolUsuario, string> = {
  CLIENTE: "Cliente",
  PROPIETARIO: "Dueño de complejo",
  ADMIN: "Administrador",
};

// "Hernán Zazzarini" -> "HZ"
function iniciales(nombre: string): string {
  return nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((palabra) => palabra[0].toUpperCase())
    .join("");
}

// PASO 4.2 — Perfil: datos del usuario, resumen de reservas y cerrar sesión
export default function PantallaPerfil() {
  const usuario = obtenerUsuarioActual();
  const [proximos, setProximos] = useState<number | null>(null);
  const [jugados, setJugados] = useState<number | null>(null);

  // Cada vez que se abre la pantalla, se cuentan las reservas
  useFocusEffect(
    useCallback(() => {
      listarMisReservas()
        .then((reservas) => {
          const confirmadas = reservas.filter((r) => r.estado === "CONFIRMADA");
          setProximos(
            confirmadas.filter((r) => !yaPaso(r.fecha, r.horaInicio)).length
          );
          setJugados(
            confirmadas.filter((r) => yaPaso(r.fecha, r.horaInicio)).length
          );
        })
        .catch(() => {
          // Si falla (ej: sin red), los contadores quedan en "–"
        });
    }, [])
  );

  if (!usuario) return <Redirect href="/login" />;

  const pedirCerrarSesion = () => {
    Alert.alert("Cerrar sesión", "¿Seguro que querés salir?", [
      { text: "No", style: "cancel" },
      {
        text: "Sí, salir",
        style: "destructive",
        onPress: async () => {
          await cerrarSesion();
          if (router.canDismiss()) router.dismissAll(); // cierra todas las pantallas abiertas
          router.replace("/login");
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={estilos.pantalla} edges={["top"]}>
      <View style={estilos.encabezado}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Text style={estilos.volver}>‹ Volver</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={estilos.contenido}>
        {/* Franja verde: el avatar se "monta" encima */}
        <View style={estilos.franja} />

        {/* Avatar con iniciales */}
        <View style={estilos.avatar}>
          <Text style={estilos.textoAvatar}>{iniciales(usuario.nombre)}</Text>
        </View>
        <Text style={estilos.nombre}>{usuario.nombre}</Text>
        <Text style={estilos.email}>{usuario.email}</Text>
        <Text style={estilos.rol}>{NOMBRE_ROL[usuario.rol]}</Text>

        {/* Resumen */}
        <View style={estilos.resumen}>
          <View style={estilos.cuadro}>
            <Text style={estilos.numero}>{proximos ?? "–"}</Text>
            <Text style={estilos.etiqueta}>Próximos turnos</Text>
          </View>
          <View style={estilos.cuadro}>
            <Text style={estilos.numero}>{jugados ?? "–"}</Text>
            <Text style={estilos.etiqueta}>Partidos jugados</Text>
          </View>
        </View>

        <Pressable
          style={estilos.opcion}
          onPress={() => router.push("/mis-reservas")}
        >
          <Text style={estilos.textoOpcion}>📅 Mis reservas</Text>
          <Text style={estilos.flecha}>›</Text>
        </Pressable>

        <Pressable style={estilos.botonSalir} onPress={pedirCerrarSesion}>
          <Text style={estilos.textoSalir}>Cerrar sesión</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: "#f5f5f5" },
  encabezado: { backgroundColor: "#2e7d32", paddingHorizontal: 20, paddingVertical: 14 },
  franja: {
    alignSelf: "stretch", // ocupa todo el ancho
    marginHorizontal: -20, // compensa el padding de los costados del contenido
    height: 50,
    backgroundColor: "#2e7d32",
  },
  volver: { color: "#fff", fontSize: 16 },
  contenido: { alignItems: "center", paddingHorizontal: 20, paddingBottom: 30 },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#fff",
    borderWidth: 4,
    borderColor: "#2e7d32",
    justifyContent: "center",
    alignItems: "center",
    marginTop: -48, // sube el avatar para que quede "montado" sobre la franja verde
  },
  textoAvatar: { fontSize: 34, fontWeight: "700", color: "#2e7d32" },
  nombre: { fontSize: 22, fontWeight: "700", color: "#333", marginTop: 12 },
  email: { fontSize: 15, color: "#666", marginTop: 2 },
  rol: {
    fontSize: 13,
    fontWeight: "700",
    color: "#2e7d32",
    backgroundColor: "#e8f5e9",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: "hidden",
    marginTop: 8,
  },
  resumen: {
    flexDirection: "row",
    gap: 12,
    marginTop: 24,
    alignSelf: "stretch",
  },
  cuadro: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  numero: { fontSize: 28, fontWeight: "700", color: "#2e7d32" },
  etiqueta: { fontSize: 13, color: "#666", marginTop: 2 },
  opcion: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    alignSelf: "stretch",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
  },
  textoOpcion: { fontSize: 16, color: "#333", fontWeight: "600" },
  flecha: { fontSize: 22, color: "#999" },
  botonSalir: {
    alignSelf: "stretch",
    borderWidth: 1,
    borderColor: "#d32f2f",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 30,
  },
  textoSalir: { color: "#d32f2f", fontSize: 16, fontWeight: "600" },
});
