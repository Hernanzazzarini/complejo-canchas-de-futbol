import { zodResolver } from "@hookform/resolvers/zod";
import { Link, router } from "expo-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
} from "react-native";

import { mensajeDeError } from "../api/errores";
import CampoFormulario from "../componentes/CampoFormulario";
import { iniciarSesion } from "../servicios/usuarios";
import { LoginForm, loginSchema } from "../utilidades/validacionesUsuario";

export default function PantallaLogin() {
  const [errorServidor, setErrorServidor] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  // POST /auth/login
  const onSubmit = async (datos: LoginForm) => {
    setErrorServidor(null);
    try {
      await iniciarSesion(datos);
      router.replace("/");
    } catch (e) {
      setErrorServidor(mensajeDeError(e));
    }
  };

  return (
    <KeyboardAvoidingView
      style={estilos.pantalla}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={estilos.contenedor} keyboardShouldPersistTaps="handled">
        <Text style={estilos.logo}>⚽</Text>
        <Text style={estilos.titulo}>Complejo Fútbol 5</Text>
        <Text style={estilos.subtitulo}>Ingresá para reservar tu turno</Text>

        <CampoFormulario
          control={control}
          nombre="email"
          etiqueta="Email"
          placeholder="tu@email.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
        <CampoFormulario
          control={control}
          nombre="password"
          etiqueta="Contraseña"
          secureTextEntry
          autoComplete="password"
        />

        {errorServidor && <Text style={estilos.errorServidor}>{errorServidor}</Text>}

        <Pressable
          style={[estilos.boton, isSubmitting && estilos.botonDeshabilitado]}
          onPress={handleSubmit(onSubmit)}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={estilos.textoBoton}>Ingresar</Text>
          )}
        </Pressable>

        <Link href="/registro" style={estilos.enlace}>
          ¿No tenés cuenta? Registrate
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: "#f5f5f5" },
  contenedor: { padding: 24, flexGrow: 1, justifyContent: "center" },
  logo: { fontSize: 56, textAlign: "center" },
  titulo: { fontSize: 26, fontWeight: "700", textAlign: "center", color: "#2e7d32" },
  subtitulo: { fontSize: 15, color: "#666", textAlign: "center", marginTop: 4, marginBottom: 28 },
  boton: {
    backgroundColor: "#2e7d32",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },
  botonDeshabilitado: { opacity: 0.6 },
  textoBoton: { color: "#fff", fontSize: 16, fontWeight: "600" },
  errorServidor: { color: "#d32f2f", textAlign: "center", marginBottom: 8 },
  enlace: { color: "#2e7d32", textAlign: "center", marginTop: 20, fontSize: 15 },
});
