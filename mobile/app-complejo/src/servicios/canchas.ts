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

// GET /canchas/mias — canchas del dueño logueado, incluidas las dadas de baja
// (el ADMIN recibe las de todos los complejos). Requiere rol PROPIETARIO o ADMIN.
export async function listarMisCanchas(): Promise<Cancha[]> {
  const res = await cliente.get<Cancha[]>("/canchas/mias");
  return res.data;
}