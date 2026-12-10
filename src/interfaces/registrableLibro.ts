import type { Libro } from "../entidades/libro.js";

export interface RegistrableLibro {
    existeLibro(id: number): boolean;
    registrarLibro(libro: Libro): boolean;

}
