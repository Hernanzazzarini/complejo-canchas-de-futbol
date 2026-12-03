import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { mensajeDeError } from "../api/errores";
import TarjetaReserva from "../componentes/TarjetaReserva";
import { cancelarReserva, listarMisReservas } from "../servicios/reservas";
import type { Reserva } from "../tipos/reservas";
import { textoFecha, yaPaso } from "../utilidades/fechas";
import { formatearHora } from "../utilidades/formato";

// PASO 4 — Mis reservas: próximas arriba, historial abajo
export default function PantallaMisReservas() {
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cancelandoId, setCancelandoId] = useState<number | null>(null);

  // GET /reservas/mias
  const cargar = async () => {
    setError(null);
    try {
      setReservas(await listarMisReservas());
    } catch (e) {
      setError(mensajeDeError(e));
    }
  };

  // Se ejecuta cada vez que la pantalla se muestra (también al volver a ella)
  useFocusEffect(
    useCallback(() => {
      cargar().finally(() => setCargando(false));
    }, []),
  );

  const refrescar = async () => {
    setRefrescando(true);
    await cargar();
    setRefrescando(false);
  };

  // Se separan en dos grupos
  const proximas = reservas
    .filter((r) => r.estado === "CONFIRMADA" && !yaPaso(r.fecha, r.horaInicio))
    .reverse(); // el backend las manda de la más nueva a la más vieja: se dan vuelta
  const historial = reservas.filter((r) => !proximas.includes(r));

  const secciones = [
    { titulo: "Próximos turnos", data: proximas },
    { titulo: "Historial", data: historial },
  ].filter((seccion) => seccion.data.length > 0); // no mostrar secciones vacías

  // 1) Pregunta si está seguro
  const pedirCancelar = (reserva: Reserva) => {
    Alert.alert(
      "Cancelar turno",
      `¿Seguro que querés cancelar el turno en ${reserva.cancha.nombre}, ` +
        `el ${textoFecha(reserva.fecha)} a las ${formatearHora(reserva.horaInicio)}?`,
      [
        { text: "No", style: "cancel" },
        { text: "Sí, cancelar", style: "destructive", onPress: () => cancelar(reserva) },
      ],
    );
  };

  // 2) PATCH /reservas/:id/cancelar
  const cancelar = async (reserva: Reserva) => {
    setCancelandoId(reserva.id);
    try {
      const actualizada = await cancelarReserva(reserva.id);
      // Se reemplaza en la lista la reserva vieja por la cancelada
      setReservas((lista) => lista.map((r) => (r.id === actualizada.id ? actualizada : r)));
    } catch (e) {
      Alert.alert("No se pudo cancelar", mensajeDeError(e));
    } finally {
      setCancelandoId(null);
    }
  };

  return (
    <SafeAreaView style={estilos.pantalla} edges={["top"]}>
      <View style={estilos.encabezado}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Text style={estilos.volver}>‹ Volver</Text>
        </Pressable>
        <Text style={estilos.titulo}>Mis reservas</Text>
      </View>

      {cargando ? (
        <ActivityIndicator size="large" color="#2e7d32" style={estilos.centro} />
      ) : (
        <SectionList
          sections={secciones}
          keyExtractor={(reserva) => String(reserva.id)}
          renderSectionHeader={({ section }) => (
            <Text style={estilos.seccion}>{section.titulo}</Text>
          )}
          renderItem={({ item }) => (
            <TarjetaReserva
              reserva={item}
              cancelando={cancelandoId === item.id}
              alCancelar={pedirCancelar}
            />
          )}
          contentContainerStyle={estilos.lista}
          stickySectionHeadersEnabled={false}
          refreshControl={
            <RefreshControl refreshing={refrescando} onRefresh={refrescar} colors={["#2e7d32"]} />
          }
          ListEmptyComponent={
            <Text style={estilos.vacio}>{error ?? "Todavía no hiciste ninguna reserva."}</Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: "#f5f5f5" },
  encabezado: { backgroundColor: "#2e7d32", paddingHorizontal: 20, paddingVertical: 14 },
  volver: { color: "#fff", fontSize: 16, marginBottom: 6 },
  titulo: { color: "#fff", fontSize: 24, fontWeight: "700" },
  centro: { flex: 1 },
  lista: { padding: 16, flexGrow: 1 },
  seccion: { fontSize: 16, fontWeight: "700", color: "#333", marginBottom: 10, marginTop: 4 },
  vacio: { textAlign: "center", color: "#666", marginTop: 40, fontSize: 15 },
});