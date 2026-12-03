import { cliente } from "../api/cliente";
import type { Cancha } from "../tipos/reservas";

// =====================================================================
// SERVICIO DE CANCHAS — las pantallas llaman a estas funciones.
// =====================================================================

// GET /canchas — devuelve solo las canchas activas, ordenadas por nombre
export async function listarCanchas(): Promise<Cancha[]> {
  const res = await cliente.get<Cancha[]>("/canchas");
  return res.data;
}