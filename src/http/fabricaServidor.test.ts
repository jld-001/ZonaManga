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

const noSeUsa = async (): Promise<never> => {
    throw new Error("Esta prueba no usa este método");
};

const librosQuePierdenLaCarrera: RepositorioLibros = {
    existeLibro: async () => false,
    registrarLibro: async () => false,
    buscarLibroPorId: noSeUsa,
    obtenerLibros: noSeUsa,
    eliminarLibro: noSeUsa,
    consultarCantidadLibros: noSeUsa
};

async function enviarAlta(url: string, cuerpo: string): Promise<Response> {
    return fetch(`${url}/libros`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: cuerpo
    });
}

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

describe("Servidor HTTP: GET /libros/:id", () => {
    it("responde 200 con el libro en JSON", async () => {
        const { url } = await crearEscenario();

        const respuesta = await fetch(`${url}/libros/2`);

        expect(respuesta.status).toBe(200);
        expect(respuesta.headers.get("content-type")).toBe("application/json; charset=utf-8");
        expect(await respuesta.json()).toEqual(
            { id: 2, titulo: "Re:Zero, vol. 1", autor: "Tappei Nagatsuki", disponible: false }
        );
    });

    it("responde 404 con LIBRO_NO_ENCONTRADO si el libro no existe", async () => {
        const { url } = await crearEscenario();

        const respuesta = await fetch(`${url}/libros/99`);

        expect(respuesta.status).toBe(404);
        expect(await respuesta.json()).toEqual({
            error: "LIBRO_NO_ENCONTRADO",
            mensaje: "No existe ningún libro con ese id."
        });
    });

    it.each(["abc", "0", "-1", "1.5", "0x10", "1e3", "99999999999999999999"])(
        "responde 400 con ID_INVALIDO a /libros/%s",
        async textoId => {
            const { url } = await crearEscenario();

            const respuesta = await fetch(`${url}/libros/${textoId}`);

            expect(respuesta.status).toBe(400);
            expect(await respuesta.json()).toEqual({
                error: "ID_INVALIDO",
                mensaje: "El id debe ser un entero positivo."
            });
        }
    );

    it("responde 400 a /libros/ con la barra final, porque el id está vacío", async () => {
        const { url } = await crearEscenario();

        const respuesta = await fetch(`${url}/libros/`);

        expect(respuesta.status).toBe(400);
        expect(await respuesta.json()).toEqual({
            error: "ID_INVALIDO",
            mensaje: "El id debe ser un entero positivo."
        });
    });

    it("acepta ceros a la izquierda, porque solo hay dígitos", async () => {
        const { url } = await crearEscenario();

        const respuesta = await fetch(`${url}/libros/001`);

        expect(respuesta.status).toBe(200);
        expect(await respuesta.json()).toEqual(
            { id: 1, titulo: "One Piece, vol. 1", autor: "Eiichiro Oda", disponible: true }
        );
    });

    it("responde 500 si el repositorio falla al buscar el libro", async () => {
        const biblioteca = new Biblioteca(4, "Sin Libros", librosSinConexion, new RepositorioUsuariosMemoria(), new RepositorioBibliotecariosMemoria());
        const url = await arrancar(biblioteca);

        const respuesta = await fetch(`${url}/libros/1`);

        expect(respuesta.status).toBe(500);
        expect(await respuesta.json()).toEqual({
            error: "ERROR_INTERNO",
            mensaje: "Error interno del servidor."
        });
    });
});

describe("Servidor HTTP: POST /libros", () => {
    it("responde 201 con el libro creado y su Location", async () => {
        const { url } = await crearEscenario();

        const respuesta = await enviarAlta(url, JSON.stringify({ id: 5, titulo: "Naruto, vol. 1", autor: "Masashi Kishimoto" }));

        expect(respuesta.status).toBe(201);
        expect(respuesta.headers.get("content-type")).toBe("application/json; charset=utf-8");
        expect(respuesta.headers.get("location")).toBe("/libros/5");
        expect(await respuesta.json()).toEqual(
            { id: 5, titulo: "Naruto, vol. 1", autor: "Masashi Kishimoto", disponible: true }
        );

        const consulta = await fetch(`${url}/libros/5`);

        expect(consulta.status).toBe(200);
        expect(await consulta.json()).toEqual(
            { id: 5, titulo: "Naruto, vol. 1", autor: "Masashi Kishimoto", disponible: true }
        );
    });

    it("guarda el título y el autor sin espacios sobrantes", async () => {
        const { url } = await crearEscenario();

        const respuesta = await enviarAlta(url, JSON.stringify({ id: 5, titulo: "  Naruto, vol. 1  ", autor: " Masashi Kishimoto " }));

        expect(respuesta.status).toBe(201);
        expect(await respuesta.json()).toEqual(
            { id: 5, titulo: "Naruto, vol. 1", autor: "Masashi Kishimoto", disponible: true }
        );
    });

    it.each([
        { caso: "el JSON está roto", cuerpo: "{id: 5", error: "JSON_INVALIDO", mensaje: "El cuerpo de la petición no es un JSON válido." },
        { caso: "el cuerpo está vacío", cuerpo: "", error: "JSON_INVALIDO", mensaje: "El cuerpo de la petición no es un JSON válido." },
        { caso: "el cuerpo es una lista", cuerpo: "[]", error: "ESTRUCTURA_INVALIDA", mensaje: "El cuerpo debe ser un objeto con id, titulo y autor." },
        { caso: "el id llega como texto", cuerpo: '{"id":"5","titulo":"Naruto, vol. 1","autor":"Masashi Kishimoto"}', error: "ID_INVALIDO", mensaje: "El id debe ser un entero positivo." },
        { caso: "el título está en blanco", cuerpo: '{"id":5,"titulo":"   ","autor":"Masashi Kishimoto"}', error: "TITULO_INVALIDO", mensaje: "El título es obligatorio." },
        { caso: "falta el autor", cuerpo: '{"id":5,"titulo":"Naruto, vol. 1"}', error: "AUTOR_INVALIDO", mensaje: "El autor es obligatorio." }
    ])("responde 400 con $error si $caso", async ({ cuerpo, error, mensaje }) => {
        const { url } = await crearEscenario();

        const respuesta = await enviarAlta(url, cuerpo);

        expect(respuesta.status).toBe(400);
        expect(await respuesta.json()).toEqual({ error, mensaje });
    });

    it("responde 409 con LIBRO_DUPLICADO si el id ya existe y no cambia el libro guardado", async () => {
        const { url } = await crearEscenario();

        const respuesta = await enviarAlta(url, JSON.stringify({ id: 1, titulo: "Naruto, vol. 1", autor: "Masashi Kishimoto" }));

        expect(respuesta.status).toBe(409);
        expect(await respuesta.json()).toEqual({
            error: "LIBRO_DUPLICADO",
            mensaje: "Ya existe un libro con ese id."
        });

        const consulta = await fetch(`${url}/libros/1`);

        expect(await consulta.json()).toEqual(
            { id: 1, titulo: "One Piece, vol. 1", autor: "Eiichiro Oda", disponible: true }
        );
    });

    it("responde 409 con ERROR_REGISTRO si otra petición ocupa el id entre las dos esperas", async () => {
        const biblioteca = new Biblioteca(5, "Carrera", librosQuePierdenLaCarrera, new RepositorioUsuariosMemoria(), new RepositorioBibliotecariosMemoria());
        const url = await arrancar(biblioteca);

        const respuesta = await enviarAlta(url, JSON.stringify({ id: 5, titulo: "Naruto, vol. 1", autor: "Masashi Kishimoto" }));

        expect(respuesta.status).toBe(409);
        expect(await respuesta.json()).toEqual({
            error: "ERROR_REGISTRO",
            mensaje: "No se pudo registrar el libro: el id acaba de ocuparse."
        });
    });

    it("responde 500 si el repositorio falla al registrar", async () => {
        const biblioteca = new Biblioteca(6, "Sin Libros", librosSinConexion, new RepositorioUsuariosMemoria(), new RepositorioBibliotecariosMemoria());
        const url = await arrancar(biblioteca);

        const respuesta = await enviarAlta(url, JSON.stringify({ id: 5, titulo: "Naruto, vol. 1", autor: "Masashi Kishimoto" }));

        expect(respuesta.status).toBe(500);
        expect(await respuesta.json()).toEqual({
            error: "ERROR_INTERNO",
            mensaje: "Error interno del servidor."
        });
    });

    it("responde 404 a POST /libros/1", async () => {
        const { url } = await crearEscenario();

        const respuesta = await fetch(`${url}/libros/1`, { method: "POST", body: "{}" });

        expect(respuesta.status).toBe(404);
        expect(await respuesta.json()).toEqual({
            error: "RUTA_NO_ENCONTRADA",
            mensaje: "No existe ningún recurso en esa ruta."
        });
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

    it("responde 404 a /libros con un método que no atiende", async () => {
        const { url } = await crearEscenario();

        const respuesta = await fetch(`${url}/libros`, { method: "PUT" });

        expect(respuesta.status).toBe(404);
        expect(await respuesta.json()).toEqual({
            error: "RUTA_NO_ENCONTRADA",
            mensaje: "No existe ningún recurso en esa ruta."
        });
    });

    it("responde 404 a /libros/1 con un método que no es GET", async () => {
        const { url } = await crearEscenario();

        const respuesta = await fetch(`${url}/libros/1`, { method: "PUT" });

        expect(respuesta.status).toBe(404);
        expect(await respuesta.json()).toEqual({
            error: "RUTA_NO_ENCONTRADA",
            mensaje: "No existe ningún recurso en esa ruta."
        });
    });

    it("responde 404 a un id detrás de otro recurso", async () => {
        const { url } = await crearEscenario();

        const respuesta = await fetch(`${url}/mangas/1`);

        expect(respuesta.status).toBe(404);
        expect(await respuesta.json()).toEqual({
            error: "RUTA_NO_ENCONTRADA",
            mensaje: "No existe ningún recurso en esa ruta."
        });
    });

    it("responde 404 a una ruta con más piezas detrás del id", async () => {
        const { url } = await crearEscenario();

        const respuesta = await fetch(`${url}/libros/1/extra`);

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
