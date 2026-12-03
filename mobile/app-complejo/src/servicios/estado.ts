import { cliente } from "../api/cliente";
import type { EstadoApi } from "../tipos/api";

// GET / — confirma que el backend responde y que la base de datos está conectada
export async function consultarEstadoApi(): Promise<EstadoApi> {
  const res = await cliente.get<EstadoApi>("/");
  return res.data;
}
