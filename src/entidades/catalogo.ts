import type { Libro } from "../entidades/libro.js";
import { RegistroGenerico } from "../colecciones/registroGenerico.js";
import { esTextoNoVacio } from "../utilidades/typeGuards.js";

export class Catalogo {

    public readonly nombre: string;

    private readonly libros =
        new RegistroGenerico<Libro>();


    constructor(nombre: string) {
        if (!esTextoNoVacio(nombre)) {
            throw new Error(
                "El nombre del catálogo es obligatorio."
            );
        }

        this.nombre = nombre.trim();
    }


    public agregarLibro(libro: Libro): boolean {

        return this.libros.registrar(libro);
    }


    public buscarLibroPorId(
        id: number
    ): Libro | undefined {

        return this.libros.buscarPorId(id);
    }


    public existeLibro(id: number): boolean {

        return this.libros.existe(id);
    }


    public consultarCantidadLibros(): number {

        return this.libros.consultarCantidad();
    }


    public obtenerLibros(): Libro[] {

        return this.libros.obtenerTodos();
    }


    public obtenerLibrosDisponibles(): Libro[] {

        return this.libros.obtenerTodos().filter(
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

        return this.libros.eliminar(id);
    }


    public obtenerIdsLibros(): number[] {

        return this.libros.obtenerIds();
    }


    public obtenerAutoresUnicos(): string[] {
        return this.libros.obtenerValoresUnicos("autor");
    }
}
