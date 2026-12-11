import type { Libro } from "../entidades/libro.js";

export interface RegistrableLibro {
    existeLibro(id: number): Promise<boolean>;
    registrarLibro(libro: Libro): Promise<boolean>;

}
