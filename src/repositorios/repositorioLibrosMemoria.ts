import type { Libro } from "../entidades/libro.js";
import type { RepositorioLibros } from "../interfaces/repositorioLibros.js";
import { esEnteroPositivo } from "../utilidades/typeGuards.js";

export class RepositorioLibrosMemoria implements RepositorioLibros {

    private readonly libros = new Map<number, Libro>();

    public async existeLibro(id: number): Promise<boolean> {
        return this.libros.has(id);
    }

    public async registrarLibro(libro: Libro): Promise<boolean> {
        if (!esEnteroPositivo(libro.id)) {
            return false;
        }
        if (await this.existeLibro(libro.id)) {
            return false;
        }
        this.libros.set(libro.id, libro);
        return true;
    }

    public async buscarLibroPorId(id: number): Promise<Libro | undefined> {
        return this.libros.get(id);
    }

    public async obtenerLibros(): Promise<Libro[]> {
        return [...this.libros.values()];
    }

    public async eliminarLibro(id: number): Promise<boolean> {
        return this.libros.delete(id);
    }

    public async consultarCantidadLibros(): Promise<number> {
        return this.libros.size;
    }

}
