// Funciones para mostrar datos lindos en pantalla.

// 12000 -> "$ 12.000"
export function formatearPrecio(valor: number): string {
    const entero = Math.round(valor).toString();
    // Pone un punto cada 3 cifras, contando desde la derecha
    return "$ " + entero.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }
  
  // "19:00:00" -> "19:00"
  export function formatearHora(hora: string): string {
    return hora.slice(0, 5);
  }