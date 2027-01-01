import type { Server } from "node:http";
import { afterEach, assert, describe, expect, it, vi } from "vitest";
import { Bibliotecario } from "../entidades/bibliotecario.js";
import { Libro } from "../entidades/libro.js";
import { Usuario } from "../entidades/usuario.js";
import type { RepositorioLibros } from "../interfaces/repositorioLibros.js";
import { PoliticaMiembro } from "../politicas/politicaMiembro.js";
import { PoliticaRegular } from "../politicas/politicaRegular.js";
import { RepositorioBibliotecariosMemoria } from "../repositorios/repositorioBibliotecariosMemoria.js";
import { RepositorioUsuariosMemoria } from "../repositorios/repositorioUsuariosMemoria.js";
import { Biblioteca } from "../servicios/biblioteca.js";
import { crearBibliotecaEnMemoria } from "../servicios/fabricaBiblioteca.js";
import { crearFallo } from "../tipos/resultado.js";
import type { ArchivosEstaticos } from "./fabricaServidor.js";
import { crearServidor } from "./fabricaServidor.js";

const servidoresAbiertos: Server[] = [];

afterEach(async () => {
    for (const servidor of servidoresAbiertos.splice(0)) {
        await cerrar(servidor);
    }
});

const PAGINA_PRUEBA = "<!doctype html><h1>Catálogo de prueba</h1>";

const SCRIPT_PRUEBA = "console.log(\"script de prueba\");";

const ARCHIVOS_PRUEBA: ArchivosEstaticos = {
    "/": { contenido: PAGINA_PRUEBA, tipo: "text/html; charset=utf-8" },
    "/prueba.js": { contenido: SCRIPT_PRUEBA, tipo: "text/javascript; charset=utf-8" }
};

async function arrancar(biblioteca: Biblioteca): Promise<string> {
    const servidor = crearServidor(biblioteca, ARCHIVOS_PRUEBA);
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

const librosQueCambianAlBorrar: RepositorioLibros = {
    existeLibro: noSeUsa,
    registrarLibro: noSeUsa,
    buscarLibroPorId: async () => new Libro(1, "One Piece, vol. 1", "Eiichiro Oda"),
    obtenerLibros: noSeUsa,
    eliminarLibro: async () => false,
    consultarCantidadLibros: noSeUsa
};

async function crearEscenarioConApartado() {
    const biblioteca = crearBibliotecaEnMemoria(7, "Con apartado");
    assert(await biblioteca.registrarLibro(new Libro(1, "One Piece, vol. 1", "Eiichiro Oda")));
    assert(await biblioteca.registrarUsuario(new Usuario(1, "Ana", new PoliticaRegular(), new PoliticaMiembro())));
    assert(await biblioteca.registrarUsuario(new Usuario(2, "Carlos", new PoliticaRegular(), new PoliticaMiembro())));
    assert(await biblioteca.registrarBibliotecario(new Bibliotecario(1, "Roberto")));
    assert((await biblioteca.realizarPrestamoDetallado(1, 1, 1, new Date("2026-11-01T10:00:00Z"))).exito);
    assert((await biblioteca.apuntarEnListaEspera(1, 2)).exito);
    assert(biblioteca.finalizarPrestamo(1, "Bueno", "", new Date("2026-11-05T10:00:00Z")));

    return { biblioteca, url: await arrancar(biblioteca) };
}

async function crearEscenarioConPrestamos() {
    const biblioteca = crearBibliotecaEnMemoria(8, "Con préstamos");
    assert(await biblioteca.registrarLibro(new Libro(1, "One Piece, vol. 1", "Eiichiro Oda")));
    assert(await biblioteca.registrarLibro(new Libro(2, "Re:Zero, vol. 1", "Tappei Nagatsuki")));
    assert(await biblioteca.registrarLibro(new Libro(3, "Spy x Family, vol. 1", "Tatsuya Endo")));
    assert(await biblioteca.registrarUsuario(new Usuario(1, "Ana", new PoliticaRegular(), new PoliticaMiembro())));
    assert(await biblioteca.registrarUsuario(new Usuario(2, "Carlos", new PoliticaRegular(), new PoliticaMiembro())));
    assert(await biblioteca.registrarBibliotecario(new Bibliotecario(1, "Roberto")));

    assert((await biblioteca.realizarPrestamoDetallado(1, 1, 1, new Date("2026-11-01T10:00:00Z"))).exito);
    assert((await biblioteca.realizarPrestamoDetallado(2, 2, 1, new Date("2026-11-01T10:00:00Z"))).exito);
    assert(biblioteca.finalizarPrestamo(2, "Deteriorado", "Esquina doblada", new Date("2026-11-05T10:00:00Z")));
    assert((await biblioteca.realizarPrestamoDetallado(3, 1, 1, new Date("2026-11-02T10:00:00Z"))).exito);
    assert(biblioteca.anularPrestamo(3, "Se registró por error", new Date("2026-11-02T11:00:00Z")).exito);

    return { biblioteca, url: await arrancar(biblioteca) };
}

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

    it("responde 405 a POST /libros/1 con Allow: GET, DELETE", async () => {
        const { url } = await crearEscenario();

        const respuesta = await fetch(`${url}/libros/1`, { method: "POST", body: "{}" });

        await esperarMetodoNoPermitido(respuesta, "GET, DELETE");
    });
});

describe("Servidor HTTP: DELETE /libros/:id", () => {
    it("responde 204 sin cuerpo y el libro deja de existir", async () => {
        const { url } = await crearEscenario();

        const respuesta = await fetch(`${url}/libros/1`, { method: "DELETE" });

        expect(respuesta.status).toBe(204);
        expect(respuesta.headers.get("content-type")).toBeNull();
        expect(await respuesta.text()).toBe("");

        const consulta = await fetch(`${url}/libros/1`);

        expect(consulta.status).toBe(404);
        expect(await consulta.json()).toEqual({
            error: "LIBRO_NO_ENCONTRADO",
            mensaje: "No existe ningún libro con ese id."
        });
    });

    it("responde 404 con LIBRO_NO_ENCONTRADO si el libro no existe", async () => {
        const { url } = await crearEscenario();

        const respuesta = await fetch(`${url}/libros/99`, { method: "DELETE" });

        expect(respuesta.status).toBe(404);
        expect(await respuesta.json()).toEqual({
            error: "LIBRO_NO_ENCONTRADO",
            mensaje: "No existe ningún libro con ese id."
        });
    });

    it("responde 400 con ID_INVALIDO si el id no es válido", async () => {
        const { url } = await crearEscenario();

        const respuesta = await fetch(`${url}/libros/abc`, { method: "DELETE" });

        expect(respuesta.status).toBe(400);
        expect(await respuesta.json()).toEqual({
            error: "ID_INVALIDO",
            mensaje: "El id debe ser un entero positivo."
        });
    });

    it("responde 409 con LIBRO_NO_DISPONIBLE si el libro está prestado, y lo conserva", async () => {
        const { url } = await crearEscenario();

        const respuesta = await fetch(`${url}/libros/2`, { method: "DELETE" });

        expect(respuesta.status).toBe(409);
        expect(await respuesta.json()).toEqual({
            error: "LIBRO_NO_DISPONIBLE",
            mensaje: "El libro está prestado."
        });

        const consulta = await fetch(`${url}/libros/2`);

        expect(consulta.status).toBe(200);
        expect(await consulta.json()).toEqual(
            { id: 2, titulo: "Re:Zero, vol. 1", autor: "Tappei Nagatsuki", disponible: false }
        );
    });

    it("responde 409 con LIBRO_APARTADO si el libro espera a alguien de la lista", async () => {
        const { url } = await crearEscenarioConApartado();

        const respuesta = await fetch(`${url}/libros/1`, { method: "DELETE" });

        expect(respuesta.status).toBe(409);
        expect(await respuesta.json()).toEqual({
            error: "LIBRO_APARTADO",
            mensaje: "El libro está apartado para un usuario de la lista de espera."
        });
    });

    it("responde 409 con ERROR_RETIRADA si el libro cambia mientras se atiende", async () => {
        const biblioteca = new Biblioteca(8, "Cambia", librosQueCambianAlBorrar, new RepositorioUsuariosMemoria(), new RepositorioBibliotecariosMemoria());
        const url = await arrancar(biblioteca);

        const respuesta = await fetch(`${url}/libros/1`, { method: "DELETE" });

        expect(respuesta.status).toBe(409);
        expect(await respuesta.json()).toEqual({
            error: "ERROR_RETIRADA",
            mensaje: "No se pudo retirar el libro: cambió mientras se atendía la petición."
        });
    });

    it("responde 500 si el repositorio falla al retirar", async () => {
        const biblioteca = new Biblioteca(9, "Sin Libros", librosSinConexion, new RepositorioUsuariosMemoria(), new RepositorioBibliotecariosMemoria());
        const url = await arrancar(biblioteca);

        const respuesta = await fetch(`${url}/libros/1`, { method: "DELETE" });

        expect(respuesta.status).toBe(500);
        expect(await respuesta.json()).toEqual({
            error: "ERROR_INTERNO",
            mensaje: "Error interno del servidor."
        });
    });

    it("responde 405 a DELETE /libros, sin id, con Allow: GET, POST", async () => {
        const { url } = await crearEscenario();

        const respuesta = await fetch(`${url}/libros`, { method: "DELETE" });

        await esperarMetodoNoPermitido(respuesta, "GET, POST");
    });
});

describe("Servidor HTTP: GET /prestamos/:id", () => {
    it("responde 200 con un préstamo activo, sus fechas en ISO y sin detalles", async () => {
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await fetch(`${url}/prestamos/1`);

        expect(respuesta.status).toBe(200);
        expect(respuesta.headers.get("content-type")).toBe("application/json; charset=utf-8");
        expect(await respuesta.json()).toEqual({
            id: 1,
            idLibro: 1,
            idUsuario: 1,
            idBibliotecario: 1,
            estado: "Activo",
            fechaPrestamo: "2026-11-01T10:00:00.000Z",
            fechaLimiteDevolucion: "2026-11-08T10:00:00.000Z",
            devolucion: null,
            anulacion: null
        });
    });

    it("responde 200 con un préstamo finalizado y los datos de su devolución", async () => {
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await fetch(`${url}/prestamos/2`);

        expect(respuesta.status).toBe(200);
        expect(await respuesta.json()).toEqual({
            id: 2,
            idLibro: 2,
            idUsuario: 2,
            idBibliotecario: 1,
            estado: "Finalizado",
            fechaPrestamo: "2026-11-01T10:00:00.000Z",
            fechaLimiteDevolucion: "2026-11-08T10:00:00.000Z",
            devolucion: {
                fecha: "2026-11-05T10:00:00.000Z",
                estadoLibro: "Deteriorado",
                observaciones: "Esquina doblada"
            },
            anulacion: null
        });
    });

    it("responde 200 con un préstamo anulado y los datos de su anulación", async () => {
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await fetch(`${url}/prestamos/3`);

        expect(respuesta.status).toBe(200);
        expect(await respuesta.json()).toEqual({
            id: 3,
            idLibro: 3,
            idUsuario: 1,
            idBibliotecario: 1,
            estado: "Anulado",
            fechaPrestamo: "2026-11-02T10:00:00.000Z",
            fechaLimiteDevolucion: "2026-11-09T10:00:00.000Z",
            devolucion: null,
            anulacion: {
                fecha: "2026-11-02T11:00:00.000Z",
                motivo: "Se registró por error"
            }
        });
    });

    it("responde 404 con PRESTAMO_NO_ENCONTRADO si el préstamo no existe", async () => {
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await fetch(`${url}/prestamos/99`);

        expect(respuesta.status).toBe(404);
        expect(await respuesta.json()).toEqual({
            error: "PRESTAMO_NO_ENCONTRADO",
            mensaje: "No existe ningún préstamo con ese id."
        });
    });

    it("responde 400 con ID_INVALIDO si el id no es válido", async () => {
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await fetch(`${url}/prestamos/abc`);

        expect(respuesta.status).toBe(400);
        expect(await respuesta.json()).toEqual({
            error: "ID_INVALIDO",
            mensaje: "El id debe ser un entero positivo."
        });
    });

    it("responde 405 a DELETE /prestamos/1 con Allow: GET", async () => {
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await fetch(`${url}/prestamos/1`, { method: "DELETE" });

        await esperarMetodoNoPermitido(respuesta, "GET");
    });
});

const ALTA_VALIDA = { idLibro: 3, idUsuario: 2, idBibliotecario: 1 };

async function enviarPrestamo(url: string, cuerpo: string): Promise<Response> {
    return fetch(`${url}/prestamos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: cuerpo
    });
}

async function esperarError(respuesta: Response, estado: number, error: string, mensaje: string): Promise<void> {
    expect(respuesta.status).toBe(estado);
    expect(await respuesta.json()).toEqual({ error, mensaje });
}

async function esperarMetodoNoPermitido(respuesta: Response, allow: string): Promise<void> {
    expect(respuesta.headers.get("allow")).toBe(allow);
    await esperarError(respuesta, 405, "METODO_NO_PERMITIDO", "La ruta existe, pero no admite ese método; la cabecera Allow indica cuáles admite.");
}

describe("Servidor HTTP: POST /prestamos", () => {
    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it("responde 201 con el préstamo, su Location y la fecha del reloj del servidor", async () => {
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date("2026-12-25T10:00:00Z"));
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await enviarPrestamo(url, JSON.stringify(ALTA_VALIDA));

        expect(respuesta.status).toBe(201);
        expect(respuesta.headers.get("location")).toBe("/prestamos/4");
        expect(await respuesta.json()).toEqual({
            id: 4,
            idLibro: 3,
            idUsuario: 2,
            idBibliotecario: 1,
            estado: "Activo",
            fechaPrestamo: "2026-12-25T10:00:00.000Z",
            fechaLimiteDevolucion: "2027-01-01T10:00:00.000Z",
            devolucion: null,
            anulacion: null
        });
    });

    it("guarda el préstamo: se puede consultar y el libro deja de estar disponible", async () => {
        const { url } = await crearEscenarioConPrestamos();

        await enviarPrestamo(url, JSON.stringify(ALTA_VALIDA));

        expect((await fetch(`${url}/prestamos/4`)).status).toBe(200);
        expect(await (await fetch(`${url}/libros/3`)).json()).toEqual(
            { id: 3, titulo: "Spy x Family, vol. 1", autor: "Tatsuya Endo", disponible: false }
        );
    });

    it.each([
        ["el id", { id: 1 }],
        ["la fecha", { fechaPrestamo: "2030-01-01T00:00:00.000Z" }]
    ])("responde 400 con CAMPO_NO_PERMITIDO si el cliente envía %s, y no crea el préstamo", async (_campo, extra) => {
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await enviarPrestamo(url, JSON.stringify({ ...ALTA_VALIDA, ...extra }));

        await esperarError(respuesta, 400, "CAMPO_NO_PERMITIDO", "El id y la fecha del préstamo los asigna el servidor; no los envíes.");
        expect((await fetch(`${url}/prestamos/4`)).status).toBe(404);
    });

    it("responde 400 con JSON_INVALIDO si el cuerpo no es JSON", async () => {
        const { url } = await crearEscenarioConPrestamos();

        await esperarError(await enviarPrestamo(url, "{\"idLibro\": 3,"), 400, "JSON_INVALIDO", "El cuerpo de la petición no es un JSON válido.");
    });

    it("responde 400 con ESTRUCTURA_PRESTAMO_INVALIDA si falta un campo", async () => {
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await enviarPrestamo(url, JSON.stringify({ idLibro: 3, idUsuario: 2 }));

        await esperarError(respuesta, 400, "ESTRUCTURA_PRESTAMO_INVALIDA", "El cuerpo debe ser un objeto con idLibro, idUsuario e idBibliotecario.");
    });

    it("responde 400 con ID_INVALIDO si un id no es un entero positivo", async () => {
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await enviarPrestamo(url, JSON.stringify({ ...ALTA_VALIDA, idLibro: 0 }));

        await esperarError(respuesta, 400, "ID_INVALIDO", "El id debe ser un entero positivo.");
    });

    it.each([
        ["idLibro", "LIBRO_NO_ENCONTRADO", "No existe ningún libro con ese id."],
        ["idUsuario", "USUARIO_NO_ENCONTRADO", "No existe ningún usuario con ese id."],
        ["idBibliotecario", "BIBLIOTECARIO_NO_ENCONTRADO", "No existe ningún bibliotecario con ese id."]
    ])("responde 404 si %s no existe", async (campo, error, mensaje) => {
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await enviarPrestamo(url, JSON.stringify({ ...ALTA_VALIDA, [campo]: 99 }));

        await esperarError(respuesta, 404, error, mensaje);
    });

    it("responde 409 con LIBRO_NO_DISPONIBLE si el libro está prestado, y no crea el préstamo", async () => {
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await enviarPrestamo(url, JSON.stringify({ ...ALTA_VALIDA, idLibro: 1 }));

        await esperarError(respuesta, 409, "LIBRO_NO_DISPONIBLE", "El libro está prestado.");
        expect((await fetch(`${url}/prestamos/4`)).status).toBe(404);
    });

    it("responde 409 con USUARIO_SUSPENDIDO si el socio está suspendido", async () => {
        const { biblioteca, url } = await crearEscenarioConPrestamos();
        assert(await biblioteca.suspenderUsuario(2));

        const respuesta = await enviarPrestamo(url, JSON.stringify(ALTA_VALIDA));

        await esperarError(respuesta, 409, "USUARIO_SUSPENDIDO", "El usuario está suspendido.");
    });

    it("responde 409 con BIBLIOTECARIO_INACTIVO si el bibliotecario está desactivado", async () => {
        const { biblioteca, url } = await crearEscenarioConPrestamos();
        assert(await biblioteca.desactivarBibliotecario(1));

        const respuesta = await enviarPrestamo(url, JSON.stringify(ALTA_VALIDA));

        await esperarError(respuesta, 409, "BIBLIOTECARIO_INACTIVO", "El bibliotecario está inactivo.");
    });

    it("responde 409 con LIBRO_APARTADO si el libro espera a otro socio de la lista", async () => {
        const { url } = await crearEscenarioConApartado();

        const respuesta = await enviarPrestamo(url, JSON.stringify({ idLibro: 1, idUsuario: 1, idBibliotecario: 1 }));

        await esperarError(respuesta, 409, "LIBRO_APARTADO", "El libro está apartado para un usuario de la lista de espera.");
    });

    it.each([
        ["MULTAS_PENDIENTES", 409, "El usuario tiene multas pendientes."],
        ["MEMBRESIA_INACTIVA", 409, "La membresía del usuario está inactiva."],
        ["LIMITE_PRESTAMOS_ALCANZADO", 409, "El usuario alcanzó el límite de préstamos activos."],
        ["ERROR_CREACION_PRESTAMO", 409, "No se pudo crear el préstamo: cambió algo mientras se atendía la petición."]
    ] as const)("traduce %s del negocio a %i con su mensaje", async (error, estado, mensaje) => {
        const { biblioteca, url } = await crearEscenarioConPrestamos();
        vi.spyOn(biblioteca, "realizarPrestamoDetallado").mockResolvedValue(crearFallo(error));

        const respuesta = await enviarPrestamo(url, JSON.stringify(ALTA_VALIDA));

        await esperarError(respuesta, estado, error, mensaje);
    });

    it("responde 500 con un mensaje genérico si el reloj del servidor da una fecha inválida", async () => {
        const { url } = await crearEscenarioConPrestamos();
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(Number.NaN);

        const respuesta = await enviarPrestamo(url, JSON.stringify(ALTA_VALIDA));

        await esperarError(respuesta, 500, "FECHA_INVALIDA", "Error interno del servidor.");
    });

    it("responde 500 si el repositorio falla al buscar el libro", async () => {
        const biblioteca = new Biblioteca(5, "Sin Libros", librosSinConexion, new RepositorioUsuariosMemoria(), new RepositorioBibliotecariosMemoria());
        const url = await arrancar(biblioteca);

        const respuesta = await enviarPrestamo(url, JSON.stringify(ALTA_VALIDA));

        await esperarError(respuesta, 500, "ERROR_INTERNO", "Error interno del servidor.");
    });

    it.each([
        ["POST", "/prestamos/1", "GET"],
        ["GET", "/prestamos", "POST"]
    ])("responde 405 a %s %s con Allow: %s", async (metodo, ruta, allow) => {
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await fetch(`${url}${ruta}`, { method: metodo });

        await esperarMetodoNoPermitido(respuesta, allow);
    });
});

async function enviarDevolucion(url: string, idPrestamo: string, cuerpo: string): Promise<Response> {
    return fetch(`${url}/prestamos/${idPrestamo}/devolucion`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: cuerpo
    });
}

describe("Servidor HTTP: POST /prestamos/:id/devolucion", () => {
    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it("responde 200 con el préstamo finalizado, la fecha del servidor y el libro disponible", async () => {
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date("2026-11-05T10:00:00Z"));
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await enviarDevolucion(url, "1", JSON.stringify({ estadoLibro: "Deteriorado", observaciones: "  Esquina doblada " }));

        expect(respuesta.status).toBe(200);
        expect(await respuesta.json()).toEqual({
            id: 1,
            idLibro: 1,
            idUsuario: 1,
            idBibliotecario: 1,
            estado: "Finalizado",
            fechaPrestamo: "2026-11-01T10:00:00.000Z",
            fechaLimiteDevolucion: "2026-11-08T10:00:00.000Z",
            devolucion: {
                fecha: "2026-11-05T10:00:00.000Z",
                estadoLibro: "Deteriorado",
                observaciones: "Esquina doblada"
            },
            anulacion: null
        });
        expect(await (await fetch(`${url}/libros/1`)).json()).toMatchObject({ disponible: true });
    });

    it("acepta un libro en buen estado sin observaciones", async () => {
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await enviarDevolucion(url, "1", JSON.stringify({ estadoLibro: "Bueno" }));

        expect(respuesta.status).toBe(200);
        expect(await respuesta.json()).toMatchObject({ estado: "Finalizado", devolucion: { estadoLibro: "Bueno", observaciones: "" } });
    });

    it("no acepta la fecha del cliente: usa siempre la del servidor", async () => {
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date("2026-11-20T10:00:00Z"));
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await enviarDevolucion(url, "1", JSON.stringify({ estadoLibro: "Bueno", fechaDevolucion: "2026-11-02T10:00:00.000Z" }));

        expect(await respuesta.json()).toMatchObject({ devolucion: { fecha: "2026-11-20T10:00:00.000Z" } });
    });

    it("responde 400 con JSON_INVALIDO si el cuerpo no es JSON", async () => {
        const { url } = await crearEscenarioConPrestamos();

        await esperarError(await enviarDevolucion(url, "1", "{\"estadoLibro\":"), 400, "JSON_INVALIDO", "El cuerpo de la petición no es un JSON válido.");
    });

    it("responde 400 con ESTRUCTURA_DEVOLUCION_INVALIDA si falta estadoLibro", async () => {
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await enviarDevolucion(url, "1", JSON.stringify({ observaciones: "Sin tapa" }));

        await esperarError(respuesta, 400, "ESTRUCTURA_DEVOLUCION_INVALIDA", "El cuerpo debe ser un objeto con estadoLibro y, si se quiere, observaciones en texto.");
    });

    it("responde 400 con ESTADO_LIBRO_INVALIDO si el estado no existe", async () => {
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await enviarDevolucion(url, "1", JSON.stringify({ estadoLibro: "Roto" }));

        await esperarError(respuesta, 400, "ESTADO_LIBRO_INVALIDO", "El estado del libro debe ser Bueno, Deteriorado o Dañado.");
    });

    it("responde 400 con OBSERVACIONES_OBLIGATORIAS si un libro dañado llega sin ellas, y el préstamo sigue activo", async () => {
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await enviarDevolucion(url, "1", JSON.stringify({ estadoLibro: "Dañado" }));

        await esperarError(respuesta, 400, "OBSERVACIONES_OBLIGATORIAS", "Las observaciones son obligatorias si el libro presenta daños.");
        expect(await (await fetch(`${url}/prestamos/1`)).json()).toMatchObject({ estado: "Activo" });
    });

    it("responde 400 con ID_INVALIDO si el id de la URL no es válido", async () => {
        const { url } = await crearEscenarioConPrestamos();

        await esperarError(await enviarDevolucion(url, "abc", JSON.stringify({ estadoLibro: "Bueno" })), 400, "ID_INVALIDO", "El id debe ser un entero positivo.");
    });

    it("responde 404 con PRESTAMO_NO_ENCONTRADO si el préstamo no existe", async () => {
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await enviarDevolucion(url, "99", JSON.stringify({ estadoLibro: "Bueno" }));

        await esperarError(respuesta, 404, "PRESTAMO_NO_ENCONTRADO", "No existe ningún préstamo con ese id.");
    });

    it.each([
        ["finalizado", "2"],
        ["anulado", "3"]
    ])("responde 409 con PRESTAMO_NO_ACTIVO si el préstamo ya está %s", async (_estado, idPrestamo) => {
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await enviarDevolucion(url, idPrestamo, JSON.stringify({ estadoLibro: "Bueno" }));

        await esperarError(respuesta, 409, "PRESTAMO_NO_ACTIVO", "El préstamo ya no está activo.");
    });

    it("responde 500 con un mensaje genérico si el reloj del servidor da una fecha inválida", async () => {
        const { url } = await crearEscenarioConPrestamos();
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(Number.NaN);

        const respuesta = await enviarDevolucion(url, "1", JSON.stringify({ estadoLibro: "Bueno" }));

        await esperarError(respuesta, 500, "FECHA_INVALIDA", "Error interno del servidor.");
    });

    it("traduce ERROR_DEVOLUCION del negocio a 500 con un mensaje genérico", async () => {
        const { biblioteca, url } = await crearEscenarioConPrestamos();
        vi.spyOn(biblioteca, "finalizarPrestamoDetallado").mockReturnValue(crearFallo("ERROR_DEVOLUCION"));

        const respuesta = await enviarDevolucion(url, "1", JSON.stringify({ estadoLibro: "Bueno" }));

        await esperarError(respuesta, 500, "ERROR_DEVOLUCION", "Error interno del servidor.");
    });

    it("responde 405 a GET /prestamos/1/devolucion con Allow: POST", async () => {
        const { url } = await crearEscenarioConPrestamos();

        await esperarMetodoNoPermitido(await fetch(`${url}/prestamos/1/devolucion`), "POST");
    });

    it.each([
        ["POST", "/prestamos/1/entrega"],
        ["POST", "/libros/1/devolucion"]
    ])("responde 404 a %s %s", async (metodo, ruta) => {
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await fetch(`${url}${ruta}`, { method: metodo });

        await esperarError(respuesta, 404, "RUTA_NO_ENCONTRADA", "No existe ningún recurso en esa ruta.");
    });
});

async function enviarAnulacion(url: string, idPrestamo: string, cuerpo: string): Promise<Response> {
    return fetch(`${url}/prestamos/${idPrestamo}/anulacion`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: cuerpo
    });
}

describe("Servidor HTTP: POST /prestamos/:id/anulacion", () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    it("responde 200 con el préstamo anulado, la fecha del servidor y el libro disponible", async () => {
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date("2026-11-01T12:00:00Z"));
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await enviarAnulacion(url, "1", JSON.stringify({ motivo: "  Se registró por error " }));

        expect(respuesta.status).toBe(200);
        expect(await respuesta.json()).toEqual({
            id: 1,
            idLibro: 1,
            idUsuario: 1,
            idBibliotecario: 1,
            estado: "Anulado",
            fechaPrestamo: "2026-11-01T10:00:00.000Z",
            fechaLimiteDevolucion: "2026-11-08T10:00:00.000Z",
            devolucion: null,
            anulacion: {
                fecha: "2026-11-01T12:00:00.000Z",
                motivo: "Se registró por error"
            }
        });
        expect(await (await fetch(`${url}/libros/1`)).json()).toMatchObject({ disponible: true });
    });

    it("no acepta la fecha del cliente: usa siempre la del servidor", async () => {
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date("2026-11-03T10:00:00Z"));
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await enviarAnulacion(url, "1", JSON.stringify({ motivo: "Duplicado", fechaAnulacion: "2026-11-01T11:00:00.000Z" }));

        expect(await respuesta.json()).toMatchObject({ anulacion: { fecha: "2026-11-03T10:00:00.000Z" } });
    });

    it("responde 400 con JSON_INVALIDO si el cuerpo no es JSON", async () => {
        const { url } = await crearEscenarioConPrestamos();

        await esperarError(await enviarAnulacion(url, "1", "{\"motivo\":"), 400, "JSON_INVALIDO", "El cuerpo de la petición no es un JSON válido.");
    });

    it("responde 400 con ESTRUCTURA_ANULACION_INVALIDA si falta el motivo", async () => {
        const { url } = await crearEscenarioConPrestamos();

        await esperarError(await enviarAnulacion(url, "1", "{}"), 400, "ESTRUCTURA_ANULACION_INVALIDA", "El cuerpo debe ser un objeto con motivo en texto.");
    });

    it("responde 400 con MOTIVO_INVALIDO si el motivo está en blanco, y el préstamo sigue activo", async () => {
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await enviarAnulacion(url, "1", JSON.stringify({ motivo: "   " }));

        await esperarError(respuesta, 400, "MOTIVO_INVALIDO", "El motivo de la anulación es obligatorio.");
        expect(await (await fetch(`${url}/prestamos/1`)).json()).toMatchObject({ estado: "Activo" });
    });

    it("responde 400 con ID_INVALIDO si el id de la URL no es válido", async () => {
        const { url } = await crearEscenarioConPrestamos();

        await esperarError(await enviarAnulacion(url, "0", JSON.stringify({ motivo: "Duplicado" })), 400, "ID_INVALIDO", "El id debe ser un entero positivo.");
    });

    it("responde 404 con PRESTAMO_NO_ENCONTRADO si el préstamo no existe", async () => {
        const { url } = await crearEscenarioConPrestamos();

        await esperarError(await enviarAnulacion(url, "99", JSON.stringify({ motivo: "Duplicado" })), 404, "PRESTAMO_NO_ENCONTRADO", "No existe ningún préstamo con ese id.");
    });

    it.each([
        ["finalizado", "2"],
        ["anulado", "3"]
    ])("responde 409 con PRESTAMO_NO_ACTIVO si el préstamo ya está %s", async (_estado, idPrestamo) => {
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await enviarAnulacion(url, idPrestamo, JSON.stringify({ motivo: "Duplicado" }));

        await esperarError(respuesta, 409, "PRESTAMO_NO_ACTIVO", "El préstamo ya no está activo.");
    });

    it("responde 500 con un mensaje genérico si el reloj del servidor da una fecha inválida", async () => {
        const { url } = await crearEscenarioConPrestamos();
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(Number.NaN);

        const respuesta = await enviarAnulacion(url, "1", JSON.stringify({ motivo: "Duplicado" }));

        await esperarError(respuesta, 500, "FECHA_INVALIDA", "Error interno del servidor.");
    });

    it("responde 405 a GET /prestamos/1/anulacion con Allow: POST", async () => {
        const { url } = await crearEscenarioConPrestamos();

        await esperarMetodoNoPermitido(await fetch(`${url}/prestamos/1/anulacion`), "POST");
    });

    it("responde 404 a POST /libros/1/anulacion", async () => {
        const { url } = await crearEscenarioConPrestamos();

        const respuesta = await fetch(`${url}/libros/1/anulacion`, { method: "POST" });

        await esperarError(respuesta, 404, "RUTA_NO_ENCONTRADA", "No existe ningún recurso en esa ruta.");
    });
});

describe("Servidor HTTP: GET /", () => {
    it("responde 200 con la página y Content-Type text/html", async () => {
        const { url } = await crearEscenario();

        const respuesta = await fetch(`${url}/`);

        expect(respuesta.status).toBe(200);
        expect(respuesta.headers.get("content-type")).toBe("text/html; charset=utf-8");
        expect(await respuesta.text()).toBe(PAGINA_PRUEBA);
    });

    it("responde 405 a POST / con Allow: GET", async () => {
        const { url } = await crearEscenario();

        const respuesta = await fetch(`${url}/`, { method: "POST" });

        await esperarMetodoNoPermitido(respuesta, "GET");
    });

    it("entrega cada archivo de la colección con su propio Content-Type", async () => {
        const { url } = await crearEscenario();

        const respuesta = await fetch(`${url}/prueba.js`);

        expect(respuesta.status).toBe(200);
        expect(respuesta.headers.get("content-type")).toBe("text/javascript; charset=utf-8");
        expect(await respuesta.text()).toBe(SCRIPT_PRUEBA);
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

    it("responde 405 a PUT /libros con Allow: GET, POST", async () => {
        const { url } = await crearEscenario();

        const respuesta = await fetch(`${url}/libros`, { method: "PUT" });

        await esperarMetodoNoPermitido(respuesta, "GET, POST");
    });

    it("responde 405 a PUT /libros/1 con Allow: GET, DELETE", async () => {
        const { url } = await crearEscenario();

        const respuesta = await fetch(`${url}/libros/1`, { method: "PUT" });

        await esperarMetodoNoPermitido(respuesta, "GET, DELETE");
    });

    it("responde 405 aunque el id no sea válido: primero se mira si la ruta admite el método", async () => {
        const { url } = await crearEscenario();

        const respuesta = await fetch(`${url}/libros/abc`, { method: "PUT" });

        await esperarMetodoNoPermitido(respuesta, "GET, DELETE");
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
