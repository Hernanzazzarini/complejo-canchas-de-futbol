// Formato de error que devuelve NestJS por defecto.
// "message" es un texto o, si falló la validación de un DTO, una lista de textos.
export interface RespuestaErrorNest {
  statusCode: number;
  message: string | string[];
  error?: string;
}

// Respuesta de GET / (estado de la API y de la base de datos)
export interface EstadoApi {
  estado: "ok" | "degradado";
  servicio: string;
  baseDatos: string;
  uptime: number;
  timestamp: string;
}
