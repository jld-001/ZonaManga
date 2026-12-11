import type { Libro } from "../entidades/libro.js";
import type { RepositorioLibros } from "../interfaces/repositorioLibros.js";
import { esEnteroPositivo } from "../utilidades/typeGuards.js";

export class RepositorioLibrosMemoria implements RepositorioLibros {

    private readonly libros = new Map<number, Libro>();

    public existeLibro(id: number): boolean {
        return this.libros.has(id);
    }

    public registrarLibro(libro: Libro): boolean {
        if (!esEnteroPositivo(libro.id)) {
            return false;
        }
        if (this.existeLibro(libro.id)) {
            return false;
        }
        this.libros.set(libro.id, libro);
        return true;
    }

    public buscarLibroPorId(id: number): Libro | undefined {
        return this.libros.get(id);
    }

    public obtenerLibros(): Libro[] {
        return [...this.libros.values()];
    }

    public eliminarLibro(id: number): boolean {
        return this.libros.delete(id);
    }

    public consultarCantidadLibros(): number {
        return this.libros.size;
    }

}
