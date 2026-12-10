import type { PerfilUsuario } from "../tipos/perfilUsuario.js";
import type { TipoPolitica } from "../tipos/tipoPolitica.js";

import { Usuario } from "../entidades/usuario.js";
import { crearPolitica } from "../politicas/fabricaPoliticas.js";
import { esPerfilUsuario } from "../utilidades/typeGuards.js";

type ParPoliticas = {
    readonly base: TipoPolitica;
    readonly miembro: TipoPolitica;
};

const POLITICAS_POR_PERFIL: Readonly<Record<PerfilUsuario, ParPoliticas>> = {
    Regular: { base: "Regular", miembro: "Miembro" },
    Estudiante: { base: "Estudiante", miembro: "Estudiante" },
    Investigador: { base: "Investigador", miembro: "Investigador" }
};

export function crearUsuarioPorPerfil(
    id: number,
    nombre: string,
    perfil: PerfilUsuario
): Usuario {
    if (!esPerfilUsuario(perfil)) {
        throw new Error(`Perfil de usuario desconocido: ${perfil}`);
    }

    const { base, miembro } = POLITICAS_POR_PERFIL[perfil];

    return new Usuario(
        id,
        nombre,
        crearPolitica(base),
        crearPolitica(miembro)
    );
}
