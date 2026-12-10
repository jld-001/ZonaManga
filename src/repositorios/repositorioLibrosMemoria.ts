import type { Libro } from "../entidades/libro.js";
import type { RegistrableLibro } from "../interfaces/registrableLibro.js";

export class RepositorioLibrosMemoria implements RegistrableLibro {

    private readonly libros = new Map<number, Libro>();

    public existeLibro(id: number): boolean {
        return this.libros.has(id);
    }

    public registrarLibro(libro: Libro): boolean {
        if (this.existeLibro(libro.id)) {
            return false;
        }
        this.libros.set(libro.id, libro);
        return true;
    }

    public buscarLibroPorId(id: number): Libro | undefined {
        return this.libros.get(id);
    }

    public consultarCantidadLibros(): number {
        return this.libros.size;
    }

}
