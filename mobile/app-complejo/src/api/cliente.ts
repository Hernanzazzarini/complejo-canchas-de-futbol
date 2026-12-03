import axios from "axios";

import { traducirError } from "./errores";

export const URL_API = process.env.EXPO_PUBLIC_API_URL;

if (!URL_API) {
  console.warn("Falta EXPO_PUBLIC_API_URL en el archivo .env: los pedidos a la API van a fallar.");
}

export const cliente = axios.create({
  baseURL: URL_API,
  timeout: 15_000,
});

// ---------- "Enchufes" que configura el servicio de usuarios (Paso 2) ----------
type ObtenerToken = () => Promise<string | null>;
type AlVencerLaSesion = () => void;

let obtenerToken: ObtenerToken = async () => null;
let alVencerLaSesion: AlVencerLaSesion = () => {};

export const definirObtenerToken = (funcion: ObtenerToken): void => {
  obtenerToken = funcion;
};

export const definirAlVencerLaSesion = (funcion: AlVencerLaSesion): void => {
  alVencerLaSesion = funcion;
};

// Antes de cada pedido: agrega el token JWT si hay sesión iniciada
cliente.interceptors.request.use(async (config) => {
  const token = await obtenerToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Después de cada pedido: traduce los errores de NestJS a un ErrorDeApi
cliente.interceptors.response.use(
  (respuesta) => respuesta,
  (error: unknown) => {
    const errorDeApi = traducirError(error);

    // 401 con token enviado = el token venció. (Un 401 en el login, sin token,
    // es "contraseña incorrecta" y no tiene que cerrar nada.)
    const seMandoToken =
      axios.isAxiosError(error) && Boolean(error.config?.headers?.Authorization);
    if (errorDeApi.codigo === "NO_AUTENTICADO" && seMandoToken) alVencerLaSesion();

    return Promise.reject(errorDeApi);
  },
);
