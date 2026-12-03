import { Pressable, StyleSheet, Text, View } from "react-native";

import type { Turno } from "../tipos/reservas";
import { formatearHora, formatearPrecio } from "../utilidades/formato";

type Props = {
  turnos: Turno[];
  seleccionado: Turno | null;
  alElegir: (turno: Turno) => void;
};

// Grilla de horarios: verde = libre, gris = ocupado, verde oscuro = elegido
export default function GrillaTurnos({ turnos, seleccionado, alElegir }: Props) {
  return (
    <View style={estilos.grilla}>
      {turnos.map((turno) => {
        const elegido = seleccionado?.horaInicio === turno.horaInicio;
        return (
          <Pressable
            key={turno.horaInicio}
            style={[
              estilos.turno,
              !turno.disponible && estilos.ocupado,
              elegido && estilos.elegido,
            ]}
            disabled={!turno.disponible} // los ocupados no se pueden tocar
            onPress={() => alElegir(turno)}
          >
            <Text style={[estilos.hora, !turno.disponible && estilos.textoOcupado, elegido && estilos.textoElegido]}>
              {formatearHora(turno.horaInicio)}
            </Text>
            <Text style={[estilos.estado, !turno.disponible && estilos.textoOcupado, elegido && estilos.textoElegido]}>
              {turno.disponible ? formatearPrecio(turno.precio) : "Ocupado"}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  grilla: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  turno: {
    width: "31%", // 3 por fila
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    backgroundColor: "#e8f5e9",
    borderWidth: 1,
    borderColor: "#a5d6a7",
  },
  ocupado: { backgroundColor: "#eee", borderColor: "#ddd" },
  elegido: { backgroundColor: "#2e7d32", borderColor: "#2e7d32" },
  hora: { fontSize: 18, fontWeight: "700", color: "#2e7d32" },
  estado: { fontSize: 12, color: "#2e7d32", marginTop: 2 },
  textoOcupado: { color: "#999" },
  textoElegido: { color: "#fff" },
});