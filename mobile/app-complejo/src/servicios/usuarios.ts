import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";

import { cliente, definirAlVencerLaSesion, definirObtenerToken } from "../api/cliente";
import type { Sesion, Usuario } from "../tipos/usuario";
import type { LoginForm, RegistroForm } from "../utilidades/validacionesUsuario";

// =====================================================================
// SERVICIO DE USUARIOS — login, registro y sesión.
// Las pantallas llaman a estas funciones y no saben nada de la API.
// =====================================================================

const CLAVE_TOKEN = "token-sesion"; // el token es secreto: va cifrado en SecureStore
const CLAVE_USUARIO = "usuario-sesion"; // copia del usuario, para abrir la app sin red

let usuarioActual: Usuario | null = null;
let tokenActual: string | null = null;
let restaurando = false; // true mientras se recupera la sesión al abrir la app

// ---------- Enchufes del cliente de Axios ----------
// 1) En cada pedido, el cliente pregunta qué token mandar
definirObtenerToken(async () => tokenActual);

// 2) Si la API responde 401 con token (token vencido), se cierra la sesión
definirAlVencerLaSesion(() => {
  void limpiarSesion();
  if (!restaurando) router.replace("/login");
});

// ---------- Funciones internas ----------
async function guardarUsuarioLocal(usuario: Usuario): Promise<void> {
  usuarioActual = usuario;
  await SecureStore.setItemAsync(CLAVE_USUARIO, JSON.stringify(usuario));
}

async function leerUsuarioLocal(): Promise<Usuario | null> {
  const texto = await SecureStore.getItemAsync(CLAVE_USUARIO);
  return texto ? (JSON.parse(texto) as Usuario) : null;
}

async function guardarSesion(sesion: Sesion): Promise<Usuario> {
  tokenActual = sesion.accessToken;
  await SecureStore.setItemAsync(CLAVE_TOKEN, sesion.accessToken);
  await guardarUsuarioLocal(sesion.usuario);
  return sesion.usuario;
}

async function limpiarSesion(): Promise<void> {
  tokenActual = null;
  usuarioActual = null;
  await SecureStore.deleteItemAsync(CLAVE_TOKEN);
  await SecureStore.deleteItemAsync(CLAVE_USUARIO);
}

// ---------- INICIAR SESIÓN: POST /auth/login ----------
export async function iniciarSesion(datos: LoginForm): Promise<Usuario> {
  const res = await cliente.post<Sesion>("/auth/login", {
    email: datos.email.trim().toLowerCase(),
    password: datos.password,
  });
  return guardarSesion(res.data);
}

// ---------- REGISTRARSE: POST /auth/register ----------
// El backend crea el usuario (rol CLIENTE) pero no devuelve token,
// así que después se inicia sesión con los mismos datos.
export async function registrar(datos: RegistroForm): Promise<Usuario> {
  await cliente.post<Usuario>("/auth/register", {
    nombre: datos.nombre.trim(),
    email: datos.email.trim().toLowerCase(),
    password: datos.password,
    ...(datos.telefono ? { telefono: datos.telefono } : {}), // vacío: no se manda
  });
  return iniciarSesion({ email: datos.email, password: datos.password });
}

// ---------- ¿QUIÉN ESTÁ LOGUEADO? ----------
export function obtenerUsuarioActual(): Usuario | null {
  return usuarioActual;
}

// ---------- RECUPERAR SESIÓN al abrir la app ----------
// Con token guardado pregunta a la API quién es (GET /auth/perfil).
// - Token vencido (401): se borra todo y hay que volver a ingresar.
// - Sin red: se sigue con la copia guardada del usuario.
export async function restaurarSesion(): Promise<Usuario | null> {
  const token = await SecureStore.getItemAsync(CLAVE_TOKEN);
  if (!token) return null;

  restaurando = true;
  tokenActual = token;
  try {
    const res = await cliente.get<Usuario>("/auth/perfil");
    await guardarUsuarioLocal(res.data);
    return usuarioActual;
  } catch (e) {
    if ((e as { codigo?: string }).codigo === "NO_AUTENTICADO") {
      await limpiarSesion();
      return null;
    }
    const copia = await leerUsuarioLocal();
    if (copia) {
      usuarioActual = copia;
      return copia;
    }
    tokenActual = null;
    return null;
  } finally {
    restaurando = false;
  }
}

// ---------- CERRAR SESIÓN ----------
export async function cerrarSesion(): Promise<void> {
  await limpiarSesion();
}
