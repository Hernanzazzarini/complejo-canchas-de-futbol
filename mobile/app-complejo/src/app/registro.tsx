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
import { registrar } from "../servicios/usuarios";
import { RegistroForm, registroSchema } from "../utilidades/validacionesUsuario";

export default function PantallaRegistro() {
  const [errorServidor, setErrorServidor] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<RegistroForm>({
    resolver: zodResolver(registroSchema),
    defaultValues: { nombre: "", email: "", telefono: "", password: "", confirmar: "" },
  });

  // POST /auth/register y después POST /auth/login automático
  const onSubmit = async (datos: RegistroForm) => {
    setErrorServidor(null);
    try {
      await registrar(datos);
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
        <Text style={estilos.titulo}>Crear cuenta</Text>

        <CampoFormulario control={control} nombre="nombre" etiqueta="Nombre y apellido" autoComplete="name" />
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
          nombre="telefono"
          etiqueta="Teléfono (opcional)"
          placeholder="3435123456"
          keyboardType="phone-pad"
        />
        <CampoFormulario control={control} nombre="password" etiqueta="Contraseña" secureTextEntry />
        <CampoFormulario control={control} nombre="confirmar" etiqueta="Repetir contraseña" secureTextEntry />

        {errorServidor && <Text style={estilos.errorServidor}>{errorServidor}</Text>}

        <Pressable
          style={[estilos.boton, isSubmitting && estilos.botonDeshabilitado]}
          onPress={handleSubmit(onSubmit)}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={estilos.textoBoton}>Registrarme</Text>
          )}
        </Pressable>

        <Link href="/login" style={estilos.enlace}>
          ¿Ya tenés cuenta? Ingresá
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: "#f5f5f5" },
  contenedor: { padding: 24, paddingTop: 60, flexGrow: 1, justifyContent: "center" },
  titulo: { fontSize: 26, fontWeight: "700", marginBottom: 24, textAlign: "center", color: "#2e7d32" },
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
