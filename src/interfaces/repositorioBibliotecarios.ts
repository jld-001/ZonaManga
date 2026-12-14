import type { Bibliotecario } from "../entidades/bibliotecario.js";

export interface RepositorioBibliotecarios {
    registrarBibliotecario(bibliotecario: Bibliotecario): Promise<boolean>;
    buscarBibliotecarioPorId(id: number): Promise<Bibliotecario | undefined>;
    existeBibliotecario(id: number): Promise<boolean>;
    obtenerBibliotecarios(): Promise<Bibliotecario[]>;
    consultarCantidadBibliotecarios(): Promise<number>;
}
