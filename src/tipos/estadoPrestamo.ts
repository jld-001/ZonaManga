export const ESTADOS_PRESTAMO = ["Activo", "Finalizado", "Anulado"] as const;

export type EstadoPrestamo = (typeof ESTADOS_PRESTAMO)[number];
