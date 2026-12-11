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


    public async agregarLibro(libro: Libro): Promise<boolean> {

        return this.libros.registrarLibro(libro);
    }


    public async buscarLibroPorId(
        id: number
    ): Promise<Libro | undefined> {

        return this.libros.buscarLibroPorId(id);
    }


    public async existeLibro(id: number): Promise<boolean> {

        return this.libros.existeLibro(id);
    }


    public async consultarCantidadLibros(): Promise<number> {

        return this.libros.consultarCantidadLibros();
    }


    public async obtenerLibros(): Promise<Libro[]> {

        return this.libros.obtenerLibros();
    }


    public async obtenerLibrosDisponibles(): Promise<Libro[]> {

        const libros = await this.libros.obtenerLibros();

        return libros.filter(
            libro => libro.estaDisponible()
        );
    }


    public async eliminarLibro(id: number): Promise<boolean> {

        const libro = await this.buscarLibroPorId(id);

        if (libro === undefined) {
            return false;
        }

        if (!libro.estaDisponible()) {
            return false;
        }

        return this.libros.eliminarLibro(id);
    }


    public async obtenerIdsLibros(): Promise<number[]> {

        const libros = await this.libros.obtenerLibros();

        return libros.map(
            libro => libro.id
        );
    }


    public async obtenerAutoresUnicos(): Promise<string[]> {
        return obtenerValoresUnicos(
            await this.libros.obtenerLibros(),
            "autor"
        );
    }
}
