import type { Libro } from "../entidades/libro.js";
import type { RegistrableLibro } from "./registrableLibro.js";

export interface RepositorioLibros extends RegistrableLibro {
    buscarLibroPorId(id: number): Libro | undefined;
    obtenerLibros(): Libro[];
    eliminarLibro(id: number): boolean;
    consultarCantidadLibros(): number;
}
