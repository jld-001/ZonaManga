import type { Libro } from "../entidades/libro.js";
import type { RepositorioLibros } from "../interfaces/repositorioLibros.js";
import { obtenerValoresUnicos } from "../utilidades/funcionesPropiedades.js";
import { esTextoNoVacio } from "../utilidades/typeGuards.js";

export class Catalogo {

    public readonly nombre: string;

    private readonly libros: RepositorioLibros;


    constructor(nombre: string, libros: RepositorioLibros) {
        if (!esTextoNoVacio(nombre)) {
            throw new Error(
                "El nombre del catálogo es obligatorio."
            );
        }

        this.nombre = nombre.trim();
        this.libros = libros;
    }


    public agregarLibro(libro: Libro): boolean {

        return this.libros.registrarLibro(libro);
    }


    public buscarLibroPorId(
        id: number
    ): Libro | undefined {

        return this.libros.buscarLibroPorId(id);
    }


    public existeLibro(id: number): boolean {

        return this.libros.existeLibro(id);
    }


    public consultarCantidadLibros(): number {

        return this.libros.consultarCantidadLibros();
    }


    public obtenerLibros(): Libro[] {

        return this.libros.obtenerLibros();
    }


    public obtenerLibrosDisponibles(): Libro[] {

        return this.libros.obtenerLibros().filter(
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

        return this.libros.eliminarLibro(id);
    }


    public obtenerIdsLibros(): number[] {

        return this.libros.obtenerLibros().map(
            libro => libro.id
        );
    }


    public obtenerAutoresUnicos(): string[] {
        return obtenerValoresUnicos(
            this.libros.obtenerLibros(),
            "autor"
        );
    }
}
