export const TIPOS_POLITICA = ["Regular", "Miembro", "Estudiante", "Investigador"] as const;

export type TipoPolitica = (typeof TIPOS_POLITICA)[number];
