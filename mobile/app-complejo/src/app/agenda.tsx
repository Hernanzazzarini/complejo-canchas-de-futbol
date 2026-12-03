import { Redirect, router } from "expo-router";
import { useEffect, useState } from "react";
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
import SelectorFecha from "../componentes/SelectorFecha";
import TarjetaTurnoAgenda from "../componentes/TarjetaTurnoAgenda";
import { cancelarReserva, listarAgenda } from "../servicios/reservas";
import { obtenerUsuarioActual } from "../servicios/usuarios";
import type { Reserva } from "../tipos/reservas";
import { proximosDias, textoFecha } from "../utilidades/fechas";
import { formatearHora, formatearPrecio } from "../utilidades/formato";

const DIAS = proximosDias(14);

// Agrupa las reservas por cancha y las ordena por hora (de la más temprana a la más tarde)
function agruparPorCancha(reservas: Reserva[]) {
  const grupos = new Map<string, Reserva[]>();
  for (const reserva of reservas) {
    const nombre = reserva.cancha.nombre;
    grupos.set(nombre, [...(grupos.get(nombre) ?? []), reserva]);
  }
  return [...grupos.entries()]
    .sort(([a], [b]) => a.localeCompare(b)) // canchas en orden alfabético
    .map(([titulo, data]) => ({
      titulo,
      data: data.sort((a, b) => a.horaInicio.localeCompare(b.horaInicio)),
    }));
}

// AGENDA — pantalla de inicio del PROPIETARIO y del ADMIN
export default function PantallaAgenda() {
  const usuario = obtenerUsuarioActual();

  const [fecha, setFecha] = useState(DIAS[0].iso);
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cancelandoId, setCancelandoId] = useState<number | null>(null);

  // GET /reservas?fecha=...
  const cargar = async () => {
    setError(null);
    try {
      setReservas(await listarAgenda(fecha));
    } catch (e) {
      setReservas([]);
      setError(mensajeDeError(e));
    }
  };

  // Cada vez que cambia el día, se pide la agenda de ese día
  useEffect(() => {
    setCargando(true);
    cargar().finally(() => setCargando(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fecha]);

  const refrescar = async () => {
    setRefrescando(true);
    await cargar();
    setRefrescando(false);
  };

  // Protección: sin sesión al login; un cliente no tiene agenda
  if (!usuario) return <Redirect href="/login" />;
  if (usuario.rol === "CLIENTE") return <Redirect href="/" />;

  // Resumen del día: solo cuentan las confirmadas
  const confirmadas = reservas.filter((r) => r.estado === "CONFIRMADA");
  const totalDelDia = confirmadas.reduce((suma, r) => suma + r.precioTotal, 0);

  // 1) Pregunta si está seguro
  const pedirCancelar = (reserva: Reserva) => {
    Alert.alert(
      "Cancelar turno",
      `¿Cancelar el turno de ${reserva.usuario?.nombre ?? "este cliente"} en ` +
        `${reserva.cancha.nombre} a las ${formatearHora(reserva.horaInicio)}?\n\n` +
        "Avisale al cliente: la app no le manda ninguna notificación.",
      [
        { text: "No", style: "cancel" },
        { text: "Sí, cancelar", style: "destructive", onPress: () => cancelar(reserva) },
      ],
    );
  };

  // 2) PATCH /reservas/:id/cancelar (el dueño puede cancelar turnos de sus canchas)
  const cancelar = async (reserva: Reserva) => {
    setCancelandoId(reserva.id);
    try {
      const actualizada = await cancelarReserva(reserva.id);
      // Se conserva el cliente por si la respuesta no lo trae
      setReservas((lista) =>
        lista.map((r) => (r.id === actualizada.id ? { ...r, estado: actualizada.estado } : r)),
      );
    } catch (e) {
      Alert.alert("No se pudo cancelar", mensajeDeError(e));
    } finally {
      setCancelandoId(null);
    }
  };

  return (
    <SafeAreaView style={estilos.pantalla} edges={["top"]}>
      {/* Encabezado */}
      <View style={estilos.encabezado}>
        <View>
          <Text style={estilos.titulo}>Agenda</Text>
          <Text style={estilos.subtitulo}>
            {usuario.rol === "ADMIN" ? "Todos los complejos" : "Tus canchas"}
          </Text>
        </View>
        <Pressable style={estilos.botonPerfil} onPress={() => router.push("/perfil")}>
          <Text style={estilos.iconoPerfil}>👤</Text>
        </Pressable>
      </View>

      <SelectorFecha dias={DIAS} seleccionada={fecha} alElegir={setFecha} />

      {/* Resumen del día */}
      <View style={estilos.resumen}>
        <Text style={estilos.resumenFecha}>{textoFecha(fecha)}</Text>
        <Text style={estilos.resumenDatos}>
          {confirmadas.length} turno(s) · {formatearPrecio(totalDelDia)}
        </Text>
      </View>

      {cargando ? (
        <ActivityIndicator size="large" color="#2e7d32" style={estilos.centro} />
      ) : (
        <SectionList
          sections={agruparPorCancha(reservas)}
          keyExtractor={(reserva) => String(reserva.id)}
          renderSectionHeader={({ section }) => (
            <Text style={estilos.seccion}>⚽ {section.titulo}</Text>
          )}
          renderItem={({ item }) => (
            <TarjetaTurnoAgenda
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
            <Text style={estilos.vacio}>{error ?? "No hay turnos reservados para este día."}</Text>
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
  titulo: { fontSize: 24, fontWeight: "700", color: "#fff" },
  subtitulo: { fontSize: 14, color: "#e8f5e9", marginTop: 2 },
  botonPerfil: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  iconoPerfil: { fontSize: 20 },
  resumen: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 12,
    backgroundColor: "#e8f5e9",
    borderRadius: 10,
  },
  resumenFecha: { fontSize: 15, fontWeight: "700", color: "#2e7d32" },
  resumenDatos: { fontSize: 15, fontWeight: "600", color: "#2e7d32" },
  centro: { flex: 1 },
  lista: { paddingHorizontal: 16, paddingBottom: 24, flexGrow: 1 },
  seccion: { fontSize: 16, fontWeight: "700", color: "#333", marginTop: 8, marginBottom: 8 },
  vacio: { textAlign: "center", color: "#666", marginTop: 40, fontSize: 15 },
});