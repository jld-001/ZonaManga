
import type { Bibliotecario } from "./bibliotecario.js";
import { RegistroGenerico } from "../colecciones/registroGenerico.js";

export class RegistroBibliotecarios {

    private readonly bibliotecarios =
        new RegistroGenerico<Bibliotecario>();

    public registrarBibliotecario(
        bibliotecario: Bibliotecario
    ): boolean {
        return this.bibliotecarios.registrar(bibliotecario);
    }

    public buscarBibliotecarioPorId(
        id: number
    ): Bibliotecario | undefined {
        return this.bibliotecarios.buscarPorId(id);
    }

    public existeBibliotecario(id: number): boolean {
        return this.bibliotecarios.existe(id);
    }

    public obtenerBibliotecarios(): Bibliotecario[] {
        return this.bibliotecarios.obtenerTodos();
    }

    public consultarCantidadBibliotecarios(): number {
        return this.bibliotecarios.consultarCantidad();
    }

    public obtenerBibliotecariosActivos(): Bibliotecario[] {
        return this.bibliotecarios.filtrar(
            bibliotecario => bibliotecario.estaActivo()
        );
    }

    public obtenerBibliotecariosInactivos(): Bibliotecario[] {
        return this.bibliotecarios.filtrar(
            bibliotecario => !bibliotecario.estaActivo()
        );
    }

    public obtenerIdsBibliotecarios(): number[] {
        return this.bibliotecarios.obtenerIds();
    }
}
