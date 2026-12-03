import { Pressable, StyleSheet, Text, View } from "react-native";

import type { Cancha } from "../tipos/reservas";
import { formatearPrecio } from "../utilidades/formato";

type Props = {
  cancha: Cancha;
  alTocar: (cancha: Cancha) => void;
};

// Tarjeta de una cancha en el listado del inicio
export default function TarjetaCancha({ cancha, alTocar }: Props) {
  return (
    <Pressable
      style={({ pressed }) => [estilos.tarjeta, pressed && estilos.presionada]}
      onPress={() => alTocar(cancha)}
    >
      <View style={estilos.fila}>
        <Text style={estilos.nombre}>⚽ {cancha.nombre}</Text>
        <Text style={estilos.precio}>{formatearPrecio(cancha.precioPorHora)}/h</Text>
      </View>

      <Text style={estilos.detalle}>{cancha.techada ? "🏠 Techada" : "☀️ Al aire libre"}</Text>
      {cancha.telefonoPropietario && (
        <Text style={estilos.detalle}>📞 {cancha.telefonoPropietario}</Text>
      )}

      <Text style={estilos.verTurnos}>Ver turnos disponibles ›</Text>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  tarjeta: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    gap: 4,
    elevation: 2, // sombra en Android
    shadowColor: "#000", // sombra en iPhone
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  presionada: { opacity: 0.7 },
  fila: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  nombre: { fontSize: 18, fontWeight: "700", color: "#333" },
  precio: { fontSize: 16, fontWeight: "700", color: "#2e7d32" },
  detalle: { fontSize: 14, color: "#666" },
  verTurnos: { fontSize: 14, fontWeight: "600", color: "#2e7d32", marginTop: 6 },
});