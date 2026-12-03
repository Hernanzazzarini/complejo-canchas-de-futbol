import { Pressable, ScrollView, StyleSheet, Text } from "react-native";

import { DiaCalendario } from "../utilidades/fechas";

type Props = {
  dias: DiaCalendario[];
  seleccionada: string; // fecha elegida, "YYYY-MM-DD"
  alElegir: (iso: string) => void;
};

// Fila de días que se desliza de costado
export default function SelectorFecha({ dias, seleccionada, alElegir }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={estilos.fila}
    >
      {dias.map((dia) => {
        const activo = dia.iso === seleccionada;
        return (
          <Pressable
            key={dia.iso}
            style={[estilos.dia, activo && estilos.diaActivo]}
            onPress={() => alElegir(dia.iso)}
          >
            <Text style={[estilos.semana, activo && estilos.textoActivo]}>{dia.diaSemana}</Text>
            <Text style={[estilos.numero, activo && estilos.textoActivo]}>{dia.numero}</Text>
            <Text style={[estilos.mes, activo && estilos.textoActivo]}>{dia.mes}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  fila: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  dia: {
    width: 60,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
  },
  diaActivo: { backgroundColor: "#2e7d32", borderColor: "#2e7d32" },
  semana: { fontSize: 12, color: "#666" },
  numero: { fontSize: 20, fontWeight: "700", color: "#333" },
  mes: { fontSize: 12, color: "#666" },
  textoActivo: { color: "#fff" },
});