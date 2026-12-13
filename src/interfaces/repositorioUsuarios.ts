import type { Usuario } from "../entidades/usuario.js";

export interface RepositorioUsuarios {
    registrarUsuario(usuario: Usuario): Promise<boolean>;
    buscarUsuarioPorId(id: number): Promise<Usuario | undefined>;
    existeUsuario(id: number): Promise<boolean>;
    obtenerUsuarios(): Promise<Usuario[]>;
    consultarCantidadUsuarios(): Promise<number>;
}
