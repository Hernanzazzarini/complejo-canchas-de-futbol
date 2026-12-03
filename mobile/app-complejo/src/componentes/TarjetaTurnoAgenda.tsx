import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

import type { Reserva } from "../tipos/reservas";
import { yaPaso } from "../utilidades/fechas";
import { formatearHora, formatearPrecio } from "../utilidades/formato";

type Props = {
  reserva: Reserva;
  cancelando: boolean;
  alCancelar: (reserva: Reserva) => void;
};

// Un turno en la agenda del dueño: horario a la izquierda, cliente a la derecha
export default function TarjetaTurnoAgenda({ reserva, cancelando, alCancelar }: Props) {
  const cancelada = reserva.estado === "CANCELADA";
  const pasada = yaPaso(reserva.fecha, reserva.horaInicio);
  const sePuedeCancelar = !cancelada && !pasada;

  return (
    <View style={[estilos.tarjeta, cancelada && estilos.apagada]}>
      {/* Columna del horario */}
      <View style={[estilos.horario, cancelada && estilos.horarioCancelado]}>
        <Text style={estilos.hora}>{formatearHora(reserva.horaInicio)}</Text>
        <Text style={estilos.horaFin}>a {formatearHora(reserva.horaFin)}</Text>
      </View>

      {/* Datos del cliente */}
      <View style={estilos.datos}>
        <Text style={[estilos.cliente, cancelada && estilos.tachado]}>
          👤 {reserva.usuario?.nombre ?? "Cliente"}
        </Text>
        {reserva.usuario?.email && <Text style={estilos.email}>{reserva.usuario.email}</Text>}
        <Text style={estilos.precio}>
          {formatearPrecio(reserva.precioTotal)}
          {cancelada && <Text style={estilos.textoCancelada}>  · Cancelada</Text>}
          {!cancelada && pasada && <Text style={estilos.textoJugada}>  · Jugado</Text>}
        </Text>

        {sePuedeCancelar && (
          <Pressable
            style={estilos.botonCancelar}
            onPress={() => alCancelar(reserva)}
            disabled={cancelando}
          >
            {cancelando ? (
              <ActivityIndicator color="#d32f2f" size="small" />
            ) : (
              <Text style={estilos.textoBoton}>Cancelar</Text>
            )}
          </Pressable>
        )}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  tarjeta: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 10,
    overflow: "hidden",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  apagada: { opacity: 0.55 },
  horario: {
    width: 78,
    backgroundColor: "#2e7d32",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 12,
  },
  horarioCancelado: { backgroundColor: "#9e9e9e" },
  hora: { color: "#fff", fontSize: 20, fontWeight: "700" },
  horaFin: { color: "#e8f5e9", fontSize: 12 },
  datos: { flex: 1, padding: 12, gap: 2 },
  cliente: { fontSize: 16, fontWeight: "700", color: "#333" },
  tachado: { textDecorationLine: "line-through" },
  email: { fontSize: 13, color: "#666" },
  precio: { fontSize: 14, fontWeight: "600", color: "#2e7d32", marginTop: 2 },
  textoCancelada: { color: "#d32f2f", fontWeight: "700" },
  textoJugada: { color: "#666", fontWeight: "700" },
  botonCancelar: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: "#d32f2f",
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 14,
    marginTop: 8,
    minWidth: 90,
    alignItems: "center",
  },
  textoBoton: { color: "#d32f2f", fontWeight: "600", fontSize: 14 },
});