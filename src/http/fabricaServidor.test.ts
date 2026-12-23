import type { Server } from "node:http";
import { afterEach, assert, describe, expect, it } from "vitest";
import { Libro } from "../entidades/libro.js";
import type { RepositorioLibros } from "../interfaces/repositorioLibros.js";
import { RepositorioBibliotecariosMemoria } from "../repositorios/repositorioBibliotecariosMemoria.js";
import { RepositorioUsuariosMemoria } from "../repositorios/repositorioUsuariosMemoria.js";
import { Biblioteca } from "../servicios/biblioteca.js";
import { crearBibliotecaEnMemoria } from "../servicios/fabricaBiblioteca.js";
import { crearServidor } from "./fabricaServidor.js";

const servidoresAbiertos: Server[] = [];

afterEach(async () => {
    for (const servidor of servidoresAbiertos.splice(0)) {
        await cerrar(servidor);
    }
});

async function arrancar(biblioteca: Biblioteca): Promise<string> {
    const servidor = crearServidor(biblioteca);
    servidoresAbiertos.push(servidor);

    await new Promise<void>(resolve => {
        servidor.listen(0, () => resolve());
    });

    const direccion = servidor.address();
    assert(direccion !== null && typeof direccion !== "string");

    return `http://localhost:${direccion.port}`;
}

async function cerrar(servidor: Server): Promise<void> {
    return new Promise<void>(resolve => {
        servidor.close(() => resolve());
    });
}

async function crearEscenario() {
    const biblioteca = crearBibliotecaEnMemoria(1, "Biblioteca de anime");
    const prestado = new Libro(2, "Re:Zero, vol. 1", "Tappei Nagatsuki");
    assert(prestado.prestar());

    assert(await biblioteca.registrarLibro(new Libro(1, "One Piece, vol. 1", "Eiichiro Oda")));
    assert(await biblioteca.registrarLibro(prestado));

    return { biblioteca, url: await arrancar(biblioteca) };
}

const fallarConexion = async (): Promise<never> => {
    throw new Error("Sin conexión con la base de datos");
};

const librosSinConexion: RepositorioLibros = {
    existeLibro: fallarConexion,
    registrarLibro: fallarConexion,
    buscarLibroPorId: fallarConexion,
    obtenerLibros: fallarConexion,
    eliminarLibro: fallarConexion,
    consultarCantidadLibros: fallarConexion
};

describe("Servidor HTTP: GET /libros", () => {
    it("responde 200 con los libros en JSON", async () => {
        const { url } = await crearEscenario();

        const respuesta = await fetch(`${url}/libros`);

        expect(respuesta.status).toBe(200);
        expect(respuesta.headers.get("content-type")).toBe("application/json; charset=utf-8");
        expect(await respuesta.json()).toEqual([
            { id: 1, titulo: "One Piece, vol. 1", autor: "Eiichiro Oda", disponible: true },
            { id: 2, titulo: "Re:Zero, vol. 1", autor: "Tappei Nagatsuki", disponible: false }
        ]);
    });

    it("responde una lista vacía si no hay libros", async () => {
        const url = await arrancar(crearBibliotecaEnMemoria(2, "Vacía"));

        const respuesta = await fetch(`${url}/libros`);

        expect(respuesta.status).toBe(200);
        expect(await respuesta.json()).toEqual([]);
    });

    it("no tiene en cuenta la consulta de la URL", async () => {
        const { url } = await crearEscenario();

        const respuesta = await fetch(`${url}/libros?formato=manga`);

        expect(respuesta.status).toBe(200);
        expect(await respuesta.json()).toHaveLength(2);
    });
});

describe("Servidor HTTP: rutas desconocidas", () => {
    it("responde 404 con código y mensaje a una ruta que no existe", async () => {
        const { url } = await crearEscenario();

        const respuesta = await fetch(`${url}/mangas`);

        expect(respuesta.status).toBe(404);
        expect(respuesta.headers.get("content-type")).toBe("application/json; charset=utf-8");
        expect(await respuesta.json()).toEqual({
            error: "RUTA_NO_ENCONTRADA",
            mensaje: "No existe ningún recurso en esa ruta."
        });
    });

    it("responde 404 a /libros con un método que no es GET", async () => {
        const { url } = await crearEscenario();

        const respuesta = await fetch(`${url}/libros`, { method: "PUT" });

        expect(respuesta.status).toBe(404);
        expect(await respuesta.json()).toEqual({
            error: "RUTA_NO_ENCONTRADA",
            mensaje: "No existe ningún recurso en esa ruta."
        });
    });
});

describe("Servidor HTTP: errores técnicos", () => {
    it("responde 500 si el repositorio falla y sigue atendiendo", async () => {
        const biblioteca = new Biblioteca(3, "Sin Libros", librosSinConexion, new RepositorioUsuariosMemoria(), new RepositorioBibliotecariosMemoria());
        const url = await arrancar(biblioteca);

        const respuesta = await fetch(`${url}/libros`);

        expect(respuesta.status).toBe(500);
        expect(await respuesta.json()).toEqual({
            error: "ERROR_INTERNO",
            mensaje: "Error interno del servidor."
        });

        const siguiente = await fetch(`${url}/mangas`);

        expect(siguiente.status).toBe(404);
        expect(await siguiente.json()).toEqual({
            error: "RUTA_NO_ENCONTRADA",
            mensaje: "No existe ningún recurso en esa ruta."
        });
    });
});
