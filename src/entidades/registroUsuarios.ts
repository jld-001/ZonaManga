
import type { Usuario } from "./usuario.js";
import { RegistroGenerico } from "../colecciones/registroGenerico.js";

export class RegistroUsuarios {

    private readonly usuarios =
        new RegistroGenerico<Usuario>();

    public registrarUsuario(usuario: Usuario): boolean {
        return this.usuarios.registrar(usuario);
    }

    public buscarUsuarioPorId(id: number): Usuario | undefined {
        return this.usuarios.buscarPorId(id);
    }

    public existeUsuario(id: number): boolean {
        return this.usuarios.existe(id);
    }

    public obtenerUsuarios(): Usuario[] {
        return this.usuarios.obtenerTodos();
    }

    public consultarCantidadUsuarios(): number {
        return this.usuarios.consultarCantidad();
    }

    public obtenerUsuariosSuspendidos(): Usuario[] {
        return this.usuarios.filtrar(
            usuario => usuario.estaSuspendido()
        );
    }

    public obtenerUsuariosNoSuspendidos(): Usuario[] {
        return this.usuarios.filtrar(
            usuario => !usuario.estaSuspendido()
        );
    }

    public obtenerUsuariosConPrestamosActivos(): Usuario[] {
        return this.usuarios.filtrar(
            usuario => usuario.consultarPrestamosActivos() > 0
        );
    }

    public obtenerIdsUsuarios(): number[] {
        return this.usuarios.obtenerIds();
    }
}
