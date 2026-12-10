export const PERFILES_USUARIO = ["Regular", "Estudiante", "Investigador"] as const;

export type PerfilUsuario = (typeof PERFILES_USUARIO)[number];
