export const ESTADOS_LIBRO = ["Bueno", "Deteriorado", "Dañado"] as const;

export type EstadoLibro = (typeof ESTADOS_LIBRO)[number];
