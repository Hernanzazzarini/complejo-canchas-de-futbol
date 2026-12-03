import { Redirect, router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { listarMisCanchas } from "../servicios/canchas";
import { listarAgenda, listarMisReservas } from "../servicios/reservas";
import { cerrarSesion, obtenerUsuarioActual } from "../servicios/usuarios";
import type { RolUsuario } from "../tipos/usuario";
import { fechaISO, yaPaso } from "../utilidades/fechas";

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

// Los dos números del resumen. Cambian según el rol.
type Resumen = {
  numero1: number;
  texto1: string;
  numero2: number;
  texto2: string;
};

// Cliente: sus próximos turnos y los partidos que ya jugó
async function resumenCliente(): Promise<Resumen> {
  const confirmadas = (await listarMisReservas()).filter((r) => r.estado === "CONFIRMADA");
  return {
    numero1: confirmadas.filter((r) => !yaPaso(r.fecha, r.horaInicio)).length,
    texto1: "Próximos turnos",
    numero2: confirmadas.filter((r) => yaPaso(r.fecha, r.horaInicio)).length,
    texto2: "Partidos jugados",
  };
}

// Dueño / admin: canchas activas y turnos confirmados de hoy
async function resumenGestor(): Promise<Resumen> {
  // Promise.all hace los dos pedidos AL MISMO TIEMPO y espera a que terminen ambos
  const [canchas, agendaDeHoy] = await Promise.all([
    listarMisCanchas(),
    listarAgenda(fechaISO(new Date())),
  ]);
  return {
    numero1: canchas.filter((c) => c.activa).length,
    texto1: "Canchas activas",
    numero2: agendaDeHoy.filter((r) => r.estado === "CONFIRMADA").length,
    texto2: "Turnos de hoy",
  };
}

// PERFIL: datos del usuario, resumen según el rol y cerrar sesión
export default function PantallaPerfil() {
  const usuario = obtenerUsuarioActual();
  const esCliente = usuario?.rol === "CLIENTE";
  const [resumen, setResumen] = useState<Resumen | null>(null);

  // Cada vez que se abre la pantalla, se arma el resumen que corresponde al rol
  useFocusEffect(
    useCallback(() => {
      if (!usuario) return;
      (esCliente ? resumenCliente() : resumenGestor())
        .then(setResumen)
        .catch(() => {
          // Si falla (ej: sin red), los números quedan en "–"
        });
    }, [usuario, esCliente]),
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

        {/* Resumen (cambia según el rol) */}
        <View style={estilos.resumen}>
          <View style={estilos.cuadro}>
            <Text style={estilos.numero}>{resumen?.numero1 ?? "–"}</Text>
            <Text style={estilos.etiqueta}>{resumen?.texto1 ?? " "}</Text>
          </View>
          <View style={estilos.cuadro}>
            <Text style={estilos.numero}>{resumen?.numero2 ?? "–"}</Text>
            <Text style={estilos.etiqueta}>{resumen?.texto2 ?? " "}</Text>
          </View>
        </View>

        {/* Accesos: el cliente va a sus reservas; el dueño vuelve a su agenda */}
        {esCliente ? (
          <Pressable style={estilos.opcion} onPress={() => router.push("/mis-reservas")}>
            <Text style={estilos.textoOpcion}>📅 Mis reservas</Text>
            <Text style={estilos.flecha}>›</Text>
          </Pressable>
        ) : (
          <>
            <Pressable style={estilos.opcion} onPress={() => router.back()}>
              <Text style={estilos.textoOpcion}>📋 Agenda</Text>
              <Text style={estilos.flecha}>›</Text>
            </Pressable>
            <Text style={estilos.aviso}>
              Para dar de alta canchas, cambiar precios o gestionar propietarios, ingresá desde la web.
            </Text>
          </>
        )}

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
  resumen: { flexDirection: "row", gap: 12, marginTop: 24, alignSelf: "stretch" },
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
  aviso: { fontSize: 13, color: "#666", textAlign: "center", marginTop: 12, paddingHorizontal: 8 },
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