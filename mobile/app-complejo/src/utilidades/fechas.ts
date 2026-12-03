// Funciones para trabajar con fechas.
// El backend usa fechas en formato "YYYY-MM-DD" (ej: "2026-12-02").

const DIAS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

export type DiaCalendario = {
  iso: string; // "2026-12-02" -> lo que se manda al backend
  diaSemana: string; // "Mié"
  numero: number; // 2
  mes: string; // "dic"
};

// Date -> "2026-12-02" (en horario local del celular)
export function fechaISO(fecha: Date): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

// Los próximos `cantidad` días, empezando por hoy
export function proximosDias(cantidad: number): DiaCalendario[] {
  const dias: DiaCalendario[] = [];
  for (let i = 0; i < cantidad; i++) {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() + i);
    dias.push({
      iso: fechaISO(fecha),
      diaSemana: i === 0 ? "Hoy" : DIAS[fecha.getDay()],
      numero: fecha.getDate(),
      mes: MESES[fecha.getMonth()],
    });
  }
  return dias;
}

// "2026-12-02" -> "Mié 2 de dic"
export function textoFecha(iso: string): string {
  const [anio, mes, dia] = iso.split("-").map(Number);
  const fecha = new Date(anio, mes - 1, dia);
  return `${DIAS[fecha.getDay()]} ${dia} de ${MESES[mes - 1]}`;
}

// ¿El turno ya empezó o ya pasó? (misma regla que usa el backend)
// fecha: "2026-12-02" · hora: "19:00:00"
export function yaPaso(fecha: string, hora: string): boolean {
    const ahora = new Date();
    const hoy = fechaISO(ahora);
    if (fecha !== hoy) return fecha < hoy; // las fechas "YYYY-MM-DD" se comparan como texto
    const [hh, mm] = hora.split(":").map(Number);
    return hh * 60 + mm <= ahora.getHours() * 60 + ahora.getMinutes();
  }