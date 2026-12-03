// Tipos del usuario, iguales a los DTOs del backend (modules/auth/dtos/output)

export type RolUsuario = "CLIENTE" | "PROPIETARIO" | "ADMIN";

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
}

// Respuesta de POST /auth/login
export interface Sesion {
  accessToken: string;
  usuario: Usuario;
}
