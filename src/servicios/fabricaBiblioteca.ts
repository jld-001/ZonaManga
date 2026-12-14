import { Biblioteca } from "./biblioteca.js";
import { RepositorioLibrosMemoria } from "../repositorios/repositorioLibrosMemoria.js";
import { RepositorioUsuariosMemoria } from "../repositorios/repositorioUsuariosMemoria.js";
import { RepositorioBibliotecariosMemoria } from "../repositorios/repositorioBibliotecariosMemoria.js";

export function crearBibliotecaEnMemoria(
    id: number,
    nombre: string
): Biblioteca {
    return new Biblioteca(
        id,
        nombre,
        new RepositorioLibrosMemoria(),
        new RepositorioUsuariosMemoria(),
        new RepositorioBibliotecariosMemoria()
    );
}
