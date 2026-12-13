import type { Usuario } from "../entidades/usuario.js";
import type { RepositorioUsuarios } from "../interfaces/repositorioUsuarios.js";
import { esEnteroPositivo } from "../utilidades/typeGuards.js";

export class RepositorioUsuariosMemoria implements RepositorioUsuarios {

    private readonly usuarios = new Map<number, Usuario>();

    public async registrarUsuario(usuario: Usuario): Promise<boolean> {
        if (!esEnteroPositivo(usuario.id)) {
            return false;
        }
        if (await this.existeUsuario(usuario.id)) {
            return false;
        }
        this.usuarios.set(usuario.id, usuario);
        return true;
    }

    public async buscarUsuarioPorId(id: number): Promise<Usuario | undefined> {
        return this.usuarios.get(id);
    }

    public async existeUsuario(id: number): Promise<boolean> {
        return this.usuarios.has(id);
    }

    public async obtenerUsuarios(): Promise<Usuario[]> {
        return [...this.usuarios.values()];
    }

    public async consultarCantidadUsuarios(): Promise<number> {
        return this.usuarios.size;
    }
}
