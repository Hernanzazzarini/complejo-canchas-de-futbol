import { Redirect, router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { mensajeDeError } from "../api/errores";
import TarjetaCancha from "../componentes/TarjetaCancha";
import { listarCanchas } from "../servicios/canchas";
import { obtenerUsuarioActual } from "../servicios/usuarios";
import type { Cancha } from "../tipos/reservas";

// Inicio: listado de canchas para reservar
export default function PantallaInicio() {
  const usuario = obtenerUsuarioActual();

  const [canchas, setCanchas] = useState<Cancha[]>([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pide las canchas a la API (GET /canchas)
  const cargarCanchas = async () => {
    setError(null);
    try {
      setCanchas(await listarCanchas());
    } catch (e) {
      setError(mensajeDeError(e));
    }
  };

  // Al abrir la pantalla
  useEffect(() => {
    if (usuario?.rol === "CLIENTE")
      cargarCanchas().finally(() => setCargando(false));
  }, [usuario]);

  // Al deslizar la lista hacia abajo
  const refrescar = async () => {
    setRefrescando(true);
    await cargarCanchas();
    setRefrescando(false);
  };

  // Sin sesión, a la pantalla de login
  if (!usuario) return <Redirect href="/login" />;

  // El dueño del complejo y el admin no reservan: van a su agenda
  if (usuario.rol !== "CLIENTE") return <Redirect href="/agenda" />;

  // Al tocar una cancha: abre la pantalla de reservar con su id y nombre
  const elegirCancha = (cancha: Cancha) => {
    router.push({
      pathname: "/reservar",
      params: { canchaId: String(cancha.id), nombre: cancha.nombre },
    });
  };

  return (
    <SafeAreaView style={estilos.pantalla} edges={["top"]}>
      {/* Encabezado */}
      <View style={estilos.encabezado}>
        <View>
          <Text style={estilos.saludo}>
            ¡Hola, {usuario.nombre.split(" ")[0]}!
          </Text>
          <Text style={estilos.subtitulo}>Elegí una cancha para reservar</Text>
        </View>
        <View style={estilos.acciones}>
          <Pressable
            style={estilos.botonHeader}
            onPress={() => router.push("/mis-reservas")}
          >
            <Text style={estilos.textoHeader}>📅 Mis reservas</Text>
          </Pressable>
          <Pressable
            style={estilos.botonPerfil}
            onPress={() => router.push("/perfil")}
          >
            <Text style={estilos.iconoPerfil}>👤</Text>
          </Pressable>
        </View>
      </View>

      {/* Contenido */}
      {cargando ? (
        <ActivityIndicator
          size="large"
          color="#2e7d32"
          style={estilos.centro}
        />
      ) : (
        <FlatList
          data={canchas}
          keyExtractor={(cancha) => String(cancha.id)}
          renderItem={({ item }) => (
            <TarjetaCancha cancha={item} alTocar={elegirCancha} />
          )}
          contentContainerStyle={estilos.lista}
          refreshControl={
            <RefreshControl
              refreshing={refrescando}
              onRefresh={refrescar}
              colors={["#2e7d32"]}
            />
          }
          ListEmptyComponent={
            <Text style={estilos.vacio}>
              {error ?? "Todavía no hay canchas cargadas."}
            </Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: "#f5f5f5" },
  encabezado: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#2e7d32",
  },
  saludo: { fontSize: 22, fontWeight: "700", color: "#fff" },
  subtitulo: { fontSize: 14, color: "#e8f5e9", marginTop: 2 },
  acciones: { flexDirection: "row", alignItems: "center", gap: 10 },
  botonHeader: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  textoHeader: { color: "#fff", fontSize: 14, fontWeight: "600" },
  botonPerfil: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  iconoPerfil: { fontSize: 20 },
  centro: { flex: 1 },
  lista: { padding: 16, flexGrow: 1 },
  vacio: { textAlign: "center", color: "#666", marginTop: 40, fontSize: 15 },
});
