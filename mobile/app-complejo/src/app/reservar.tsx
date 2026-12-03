import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { mensajeDeError } from "../api/errores";
import GrillaTurnos from "../componentes/GrillaTurnos";
import SelectorFecha from "../componentes/SelectorFecha";
import { crearReserva, obtenerDisponibilidad } from "../servicios/reservas";
import type { Disponibilidad, Turno } from "../tipos/reservas";
import { proximosDias, textoFecha } from "../utilidades/fechas";
import { formatearHora, formatearPrecio } from "../utilidades/formato";

// Se calculan una sola vez: hoy y los 13 días siguientes
const DIAS = proximosDias(14);

// PASO 3 — Elegir fecha y turno de una cancha, y reservarlo
export default function PantallaReservar() {
  // Datos que manda el inicio al navegar: /reservar?canchaId=1&nombre=Cancha 1
  const { canchaId, nombre } = useLocalSearchParams<{ canchaId: string; nombre: string }>();

  const [fecha, setFecha] = useState(DIAS[0].iso);
  const [disponibilidad, setDisponibilidad] = useState<Disponibilidad | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [turnoElegido, setTurnoElegido] = useState<Turno | null>(null);
  const [reservando, setReservando] = useState(false);
  const [recargas, setRecargas] = useState(0); // al sumarle 1, se vuelven a pedir los turnos

  // Cada vez que cambia la fecha, se piden los turnos de ese día
  useEffect(() => {
    setCargando(true);
    setError(null);
    setTurnoElegido(null); // al cambiar de día se borra el turno elegido
    obtenerDisponibilidad(Number(canchaId), fecha)
      .then(setDisponibilidad)
      .catch((e) => setError(mensajeDeError(e)))
      .finally(() => setCargando(false));
  }, [canchaId, fecha, recargas]);

  // 1) Pregunta si está seguro
  const confirmarReserva = () => {
    if (!turnoElegido) return;
    Alert.alert(
      "Confirmar reserva",
      `${nombre}\n${textoFecha(fecha)}\n` +
        `${formatearHora(turnoElegido.horaInicio)} a ${formatearHora(turnoElegido.horaFin)}\n` +
        `Total: ${formatearPrecio(turnoElegido.precio)}`,
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Reservar", onPress: () => reservar(turnoElegido) },
      ],
    );
  };

  // 2) Crea la reserva en el backend (POST /reservas)
  const reservar = async (turno: Turno) => {
    setReservando(true);
    try {
      await crearReserva({
        canchaId: Number(canchaId),
        fecha,
        horaInicio: formatearHora(turno.horaInicio),
        horaFin: formatearHora(turno.horaFin),
      });
      Alert.alert("¡Listo! ⚽", "Tu turno quedó reservado.", [
        { text: "Seguir reservando" },
        { text: "Ver mis reservas", onPress: () => router.push("/mis-reservas") },
      ]);
    } catch (e) {
      // Ej: "Ese turno acaba de ser reservado" (otro lo reservó antes)
      Alert.alert("No se pudo reservar", mensajeDeError(e));
    } finally {
      setReservando(false);
      setRecargas((n) => n + 1); // se actualiza la grilla: el turno pasa a Ocupado
    }
  };

  return (
    <SafeAreaView style={estilos.pantalla} edges={["top", "bottom"]}>
      {/* Encabezado con botón volver */}
      <View style={estilos.encabezado}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Text style={estilos.volver}>‹ Volver</Text>
        </Pressable>
        <Text style={estilos.titulo}>{nombre}</Text>
        {disponibilidad?.telefonoPropietario && (
          <Text style={estilos.telefono}>📞 {disponibilidad.telefonoPropietario}</Text>
        )}
      </View>

      {/* Días */}
      <SelectorFecha dias={DIAS} seleccionada={fecha} alElegir={setFecha} />

      {/* Turnos del día */}
      <ScrollView contentContainerStyle={estilos.contenido}>
        <Text style={estilos.subtitulo}>Turnos del {textoFecha(fecha)}</Text>

        {cargando && <ActivityIndicator size="large" color="#2e7d32" style={estilos.cargando} />}

        {!cargando && error && <Text style={estilos.error}>{error}</Text>}

        {!cargando && disponibilidad && (
          <GrillaTurnos
            turnos={disponibilidad.turnos}
            seleccionado={turnoElegido}
            alElegir={setTurnoElegido}
          />
        )}
      </ScrollView>

      {/* Barra de abajo: aparece solo cuando hay un turno elegido */}
      {turnoElegido && (
        <View style={estilos.barra}>
          <View>
            <Text style={estilos.barraHora}>
              {formatearHora(turnoElegido.horaInicio)} a {formatearHora(turnoElegido.horaFin)}
            </Text>
            <Text style={estilos.barraPrecio}>{formatearPrecio(turnoElegido.precio)}</Text>
          </View>
          <Pressable
            style={[estilos.boton, reservando && estilos.botonDeshabilitado]}
            onPress={confirmarReserva}
            disabled={reservando}
          >
            {reservando ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={estilos.textoBoton}>Reservar</Text>
            )}
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: "#f5f5f5" },
  encabezado: { backgroundColor: "#2e7d32", paddingHorizontal: 20, paddingVertical: 14 },
  volver: { color: "#fff", fontSize: 16, marginBottom: 6 },
  titulo: { color: "#fff", fontSize: 24, fontWeight: "700" },
  telefono: { color: "#e8f5e9", fontSize: 14, marginTop: 2 },
  contenido: { paddingHorizontal: 16, paddingBottom: 24 },
  subtitulo: { fontSize: 16, fontWeight: "600", color: "#333", marginBottom: 12 },
  cargando: { marginTop: 30 },
  error: { color: "#d32f2f", textAlign: "center", marginTop: 20 },
  barra: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#ddd",
  },
  barraHora: { fontSize: 18, fontWeight: "700", color: "#333" },
  barraPrecio: { fontSize: 15, color: "#2e7d32", fontWeight: "600" },
  boton: { backgroundColor: "#2e7d32", paddingVertical: 12, paddingHorizontal: 28, borderRadius: 8 },
  botonDeshabilitado: { opacity: 0.6 },
  textoBoton: { color: "#fff", fontSize: 16, fontWeight: "700" },
});