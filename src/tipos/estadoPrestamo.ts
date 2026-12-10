export const ESTADOS_PRESTAMO = ["Activo", "Finalizado"] as const;

export type EstadoPrestamo = (typeof ESTADOS_PRESTAMO)[number];
