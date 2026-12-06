
import type { Libro } from "../entidades/libro.js";

export class Catalogo {

    public readonly nombre: string;

    private readonly libros = new Map<number, Libro>();


    constructor(nombre: string) {

        if (nombre.trim().length === 0) {

            throw new Error(
                "El nombre del catálogo es obligatorio."
            );
        }

        this.nombre = nombre.trim();
    }


    public agregarLibro(libro: Libro): boolean {

        if (this.libros.has(libro.id)) {
            return false;
        }

        this.libros.set(libro.id, libro);

        return true;
    }


    public buscarLibroPorId(
        id: number
    ): Libro | undefined {

        return this.libros.get(id);
    }


    public existeLibro(id: number): boolean {

        return this.libros.has(id);
    }


    public consultarCantidadLibros(): number {

        return this.libros.size;
    }


    public obtenerLibros(): Libro[] {

        return [...this.libros.values()];
    }


    public obtenerLibrosDisponibles(): Libro[] {

        return this.obtenerLibros().filter(
            libro => libro.estaDisponible()
        );
    }


    public eliminarLibro(id: number): boolean {

        const libro = this.buscarLibroPorId(id);

        if (libro === undefined) {
            return false;
        }

        if (!libro.estaDisponible()) {
            return false;
        }

        return this.libros.delete(id);
    }


    public obtenerIdsLibros(): number[] {

        return [...this.libros.keys()];
    }


    public obtenerAutoresUnicos(): string[] {

        const autores = this.obtenerLibros().map(
            libro => libro.autor
        );

        return [...new Set(autores)];
    }
}
