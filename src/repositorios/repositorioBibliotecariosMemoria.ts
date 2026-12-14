import type { Bibliotecario } from "../entidades/bibliotecario.js";
import type { RepositorioBibliotecarios } from "../interfaces/repositorioBibliotecarios.js";
import { esEnteroPositivo } from "../utilidades/typeGuards.js";

export class RepositorioBibliotecariosMemoria implements RepositorioBibliotecarios {

    private readonly bibliotecarios = new Map<number, Bibliotecario>();

    public async registrarBibliotecario(bibliotecario: Bibliotecario): Promise<boolean> {
        if (!esEnteroPositivo(bibliotecario.id)) {
            return false;
        }
        if (await this.existeBibliotecario(bibliotecario.id)) {
            return false;
        }
        this.bibliotecarios.set(bibliotecario.id, bibliotecario);
        return true;
    }

    public async buscarBibliotecarioPorId(id: number): Promise<Bibliotecario | undefined> {
        return this.bibliotecarios.get(id);
    }

    public async existeBibliotecario(id: number): Promise<boolean> {
        return this.bibliotecarios.has(id);
    }

    public async obtenerBibliotecarios(): Promise<Bibliotecario[]> {
        return [...this.bibliotecarios.values()];
    }

    public async consultarCantidadBibliotecarios(): Promise<number> {
        return this.bibliotecarios.size;
    }
}
