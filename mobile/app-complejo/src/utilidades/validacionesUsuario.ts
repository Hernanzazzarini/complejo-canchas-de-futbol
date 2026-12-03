import { z } from "zod";

// Reglas de los formularios. Son las mismas que valida el backend
// (RegisterDto / LoginDto), así el usuario ve el error antes de enviar.

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Ingresá tu email").email("El email no es válido"),
  password: z.string().min(1, "Ingresá tu contraseña"),
});

export const registroSchema = z
  .object({
    nombre: z.string().trim().min(3, "El nombre debe tener al menos 3 caracteres"),
    email: z.string().trim().min(1, "Ingresá tu email").email("El email no es válido"),
    telefono: z
      .string()
      .trim()
      .regex(/^\d*$/, "Solo números, sin espacios ni guiones")
      .optional(),
    password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
    confirmar: z.string(),
  })
  .refine((datos) => datos.password === datos.confirmar, {
    message: "Las contraseñas no coinciden",
    path: ["confirmar"],
  });

export type LoginForm = z.infer<typeof loginSchema>;
export type RegistroForm = z.infer<typeof registroSchema>;
