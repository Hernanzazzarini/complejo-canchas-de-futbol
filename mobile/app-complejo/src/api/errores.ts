import axios from "axios";

import type { RespuestaErrorNest } from "../tipos/api";

// Códigos propios de la app, según el status HTTP que responde NestJS
export type CodigoError =
  | "SIN_CONEXION" // no hubo respuesta: backend apagado o IP mal puesta en .env
  | "DATOS_INVALIDOS" // 400
  | "NO_AUTENTICADO" // 401
  | "SIN_PERMISO" // 403
  | "NO_ENCONTRADO" // 404
  | "CONFLICTO" // 409 (ej: el turno ya está ocupado, email repetido)
  | "ERROR";

const MENSAJE_SIN_CONEXION = "No pudimos conectarnos con el servidor. Revisá tu conexión e intentá de nuevo.";
const MENSAJE_GENERICO = "Algo salió mal. Intentá de nuevo.";

export class ErrorDeApi extends Error {
  readonly codigo: CodigoError;
  readonly status: number | null;

  constructor(codigo: CodigoError, mensaje: string, status: number | null = null) {
    super(mensaje);
    this.name = "ErrorDeApi";
    this.codigo = codigo;
    this.status = status;
  }
}

const codigoPorStatus = (status: number): CodigoError => {
  switch (status) {
    case 400:
      return "DATOS_INVALIDOS";
    case 401:
      return "NO_AUTENTICADO";
    case 403:
      return "SIN_PERMISO";
    case 404:
      return "NO_ENCONTRADO";
    case 409:
      return "CONFLICTO";
    default:
      return "ERROR";
  }
};

const esErrorNest = (valor: unknown): valor is RespuestaErrorNest =>
  typeof valor === "object" && valor !== null && "statusCode" in valor && "message" in valor;

// Convierte cualquier error de axios en un ErrorDeApi con un mensaje para mostrar
export const traducirError = (error: unknown): ErrorDeApi => {
  if (!axios.isAxiosError(error)) return new ErrorDeApi("ERROR", MENSAJE_GENERICO);

  if (error.response) {
    const { status, data } = error.response;
    let mensaje = MENSAJE_GENERICO;
    if (esErrorNest(data)) {
      // Si son varios mensajes de validación, se muestran uno por línea
      mensaje = Array.isArray(data.message) ? data.message.join("\n") : data.message;
    }
    return new ErrorDeApi(codigoPorStatus(status), mensaje, status);
  }

  if (error.request) return new ErrorDeApi("SIN_CONEXION", MENSAJE_SIN_CONEXION);

  return new ErrorDeApi("ERROR", MENSAJE_GENERICO);
};

// Saca el texto de cualquier error para mostrarlo en pantalla
export const mensajeDeError = (error: unknown, porDefecto: string = MENSAJE_GENERICO): string =>
  error instanceof Error && error.message.length > 0 ? error.message : porDefecto;
