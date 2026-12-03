import { cliente } from "../api/cliente";
import type { Disponibilidad, NuevaReserva, Reserva } from "../tipos/reservas";

// =====================================================================
// SERVICIO DE RESERVAS — las pantallas llaman a estas funciones.
// =====================================================================

// GET /reservas/disponibilidad?canchaId=1&fecha=2026-12-02
// Devuelve los turnos del día, cada uno marcado como libre u ocupado
export async function obtenerDisponibilidad(canchaId: number, fecha: string): Promise<Disponibilidad> {
  const res = await cliente.get<Disponibilidad>("/reservas/disponibilidad", {
    params: { canchaId, fecha }, // axios los agrega a la URL
  });
  return res.data;
}

// POST /reservas — reserva un turno a nombre del usuario logueado.
// Si alguien lo reservó un segundo antes, el backend responde 409 (CONFLICTO).
export async function crearReserva(datos: NuevaReserva): Promise<Reserva> {
  const res = await cliente.post<Reserva>("/reservas", datos);
  return res.data;
}

// GET /reservas/mias — todas las reservas del usuario logueado (las más nuevas primero)
export async function listarMisReservas(): Promise<Reserva[]> {
    const res = await cliente.get<Reserva[]>("/reservas/mias");
    return res.data;
  }
  
  // PATCH /reservas/:id/cancelar — el backend no deja cancelar un turno que ya pasó
  export async function cancelarReserva(id: number): Promise<Reserva> {
    const res = await cliente.patch<Reserva>(`/reservas/${id}/cancelar`);
    return res.data;
  }

// GET /reservas?fecha=2026-12-03 — agenda del día (solo PROPIETARIO y ADMIN).
// El backend filtra solo: el dueño recibe las reservas de SUS canchas,
// el admin las de todos los complejos. Cada reserva trae el cliente.
export async function listarAgenda(fecha: string): Promise<Reserva[]> {
  const res = await cliente.get<Reserva[]>("/reservas", { params: { fecha } });
  return res.data;
}