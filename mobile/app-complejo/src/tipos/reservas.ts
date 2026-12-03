// Tipos de canchas y reservas, iguales a los DTOs del backend (modules/reservas/dtos/output)
import type { Usuario } from "./usuario";

export interface Cancha {
  id: number;
  nombre: string;
  techada: boolean;
  precioPorHora: number;
  activa: boolean;
  propietarioId: number;
  telefonoPropietario: string | null;
}

// Un horario de la grilla de GET /reservas/disponibilidad
export interface Turno {
  horaInicio: string; // "19:00:00"
  horaFin: string; // "20:00:00"
  disponible: boolean;
  precio: number;
}

export interface Disponibilidad {
  canchaId: number;
  cancha: string;
  telefonoPropietario: string | null;
  fecha: string; // "2026-09-25"
  turnos: Turno[];
}

export type EstadoReserva = "CONFIRMADA" | "CANCELADA";

export interface Reserva {
  id: number;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  estado: EstadoReserva;
  precioTotal: number;
  cancha: Cancha;
  usuario?: Usuario;
}

// Lo que se manda en POST /reservas (igual a CrearReservaDto del backend)
export interface NuevaReserva {
  canchaId: number;
  fecha: string; // "2026-12-02"
  horaInicio: string; // "19:00"
  horaFin: string; // "20:00"
}