import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

import type { Reserva } from "../tipos/reservas";
import { textoFecha, yaPaso } from "../utilidades/fechas";
import { formatearHora, formatearPrecio } from "../utilidades/formato";

type Props = {
  reserva: Reserva;
  cancelando: boolean; // true mientras se cancela ESTA reserva
  alCancelar: (reserva: Reserva) => void;
};

// Una reserva en "Mis reservas", con su estado y el botón para cancelar
export default function TarjetaReserva({ reserva, cancelando, alCancelar }: Props) {
  const pasada = yaPaso(reserva.fecha, reserva.horaInicio);
  const cancelada = reserva.estado === "CANCELADA";

  // Qué etiqueta mostrar según el estado
  const etiqueta = cancelada
    ? { texto: "Cancelada", estilo: estilos.etiquetaCancelada }
    : pasada
      ? { texto: "Jugada", estilo: estilos.etiquetaJugada }
      : { texto: "Confirmada", estilo: estilos.etiquetaConfirmada };

  // Solo se puede cancelar si está confirmada y todavía no pasó
  const sePuedeCancelar = !cancelada && !pasada;

  return (
    <View style={[estilos.tarjeta, (cancelada || pasada) && estilos.apagada]}>
      <View style={estilos.fila}>
        <Text style={estilos.cancha}>⚽ {reserva.cancha.nombre}</Text>
        <Text style={[estilos.etiqueta, etiqueta.estilo]}>{etiqueta.texto}</Text>
      </View>

      <Text style={estilos.dato}>📅 {textoFecha(reserva.fecha)}</Text>
      <Text style={estilos.dato}>
        🕒 {formatearHora(reserva.horaInicio)} a {formatearHora(reserva.horaFin)}
      </Text>
      <Text style={estilos.precio}>{formatearPrecio(reserva.precioTotal)}</Text>

      {sePuedeCancelar && (
        <Pressable
          style={estilos.botonCancelar}
          onPress={() => alCancelar(reserva)}
          disabled={cancelando}
        >
          {cancelando ? (
            <ActivityIndicator color="#d32f2f" />
          ) : (
            <Text style={estilos.textoCancelar}>Cancelar turno</Text>
          )}
        </Pressable>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  tarjeta: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    gap: 4,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  apagada: { opacity: 0.6 },
  fila: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cancha: { fontSize: 18, fontWeight: "700", color: "#333" },
  etiqueta: {
    fontSize: 12,
    fontWeight: "700",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    overflow: "hidden",
  },
  etiquetaConfirmada: { backgroundColor: "#e8f5e9", color: "#2e7d32" },
  etiquetaJugada: { backgroundColor: "#eee", color: "#666" },
  etiquetaCancelada: { backgroundColor: "#ffebee", color: "#d32f2f" },
  dato: { fontSize: 15, color: "#555" },
  precio: { fontSize: 15, fontWeight: "700", color: "#2e7d32", marginTop: 2 },
  botonCancelar: {
    borderWidth: 1,
    borderColor: "#d32f2f",
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 10,
  },
  textoCancelar: { color: "#d32f2f", fontWeight: "600", fontSize: 15 },
});