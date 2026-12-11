import type { Libro } from "../entidades/libro.js";
import type { RegistrableLibro } from "./registrableLibro.js";

export interface RepositorioLibros extends RegistrableLibro {
    buscarLibroPorId(id: number): Promise<Libro | undefined>;
    obtenerLibros(): Promise<Libro[]>;
    eliminarLibro(id: number): Promise<boolean>;
    consultarCantidadLibros(): Promise<number>;
}
