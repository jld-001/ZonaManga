import { assert, describe, expect, it } from "vitest";
import { Bibliotecario } from "../entidades/bibliotecario.js";
import { Libro } from "../entidades/libro.js";
import { Usuario } from "../entidades/usuario.js";
import type { RepositorioBibliotecarios } from "../interfaces/repositorioBibliotecarios.js";
import type { RepositorioUsuarios } from "../interfaces/repositorioUsuarios.js";
import { PoliticaMiembro } from "../politicas/politicaMiembro.js";
import { PoliticaRegular } from "../politicas/politicaRegular.js";
import { RepositorioBibliotecariosMemoria } from "../repositorios/repositorioBibliotecariosMemoria.js";
import { RepositorioLibrosMemoria } from "../repositorios/repositorioLibrosMemoria.js";
import { RepositorioUsuariosMemoria } from "../repositorios/repositorioUsuariosMemoria.js";
import type { ResultadoRealizacionPrestamo } from "../tipos/resultadoPrestamo.js";
import { Biblioteca } from "./biblioteca.js";
import { crearBibliotecaEnMemoria } from "./fabricaBiblioteca.js";

const FECHA = new Date("2026-11-01T10:00:00Z");

function crearUsuario(id: number, nombre: string): Usuario {
    return new Usuario(id, nombre, new PoliticaRegular(), new PoliticaMiembro());
}

async function crearEscenario() {
    const biblioteca = crearBibliotecaEnMemoria(1, "Biblioteca Central");
    const libro = new Libro(1, "1984", "George Orwell");
    const otroLibro = new Libro(2, "Física", "Serway");
    const ana = crearUsuario(1, "Ana");
    const carlos = crearUsuario(2, "Carlos");
    const roberto = new Bibliotecario(1, "Roberto");

    assert(await biblioteca.registrarLibro(libro));
    assert(await biblioteca.registrarLibro(otroLibro));
    assert(await biblioteca.registrarUsuario(ana));
    assert(await biblioteca.registrarUsuario(carlos));
    assert(await biblioteca.registrarBibliotecario(roberto));

    return { biblioteca, libro, otroLibro, ana, carlos, roberto };
}

async function motivoDelFallo(resultado: Promise<ResultadoRealizacionPrestamo>): Promise<string> {
    const abierto = await resultado;

    return abierto.exito ? "EXITO" : abierto.error;
}

const fallarConexion = async (): Promise<never> => {
    throw new Error("Sin conexión con la base de datos");
};

const usuariosSinConexion: RepositorioUsuarios = {
    registrarUsuario: fallarConexion,
    buscarUsuarioPorId: fallarConexion,
    existeUsuario: fallarConexion,
    obtenerUsuarios: fallarConexion,
    consultarCantidadUsuarios: fallarConexion
};

const bibliotecariosSinConexion: RepositorioBibliotecarios = {
    registrarBibliotecario: fallarConexion,
    buscarBibliotecarioPorId: fallarConexion,
    existeBibliotecario: fallarConexion,
    obtenerBibliotecarios: fallarConexion,
    consultarCantidadBibliotecarios: fallarConexion
};

describe("Biblioteca: prestar", () => {
    it("presta un libro disponible y guarda el préstamo", async () => {
        const { biblioteca, libro, ana } = await crearEscenario();

        const resultado = await biblioteca.realizarPrestamoDetallado(1, 1, 1, 1, FECHA);
        assert(resultado.exito);

        expect(resultado.datos.libro).toBe(libro);
        expect(resultado.datos.usuario).toBe(ana);
        expect(libro.estaDisponible()).toBe(false);
        expect(ana.consultarPrestamosActivos()).toBe(1);
        expect(biblioteca.consultarCantidadPrestamos()).toBe(1);
        expect(biblioteca.buscarPrestamoPorId(1)).toBe(resultado.datos);
    });

    it("realizarPrestamo entrega el préstamo o null", async () => {
        const { biblioteca } = await crearEscenario();

        expect((await biblioteca.realizarPrestamo(1, 1, 1, 1, FECHA))?.id).toBe(1);
        expect(await biblioteca.realizarPrestamo(2, 99, 1, 1, FECHA)).toBe(null);
    });

    it("rechaza cualquier id inválido", async () => {
        const { biblioteca } = await crearEscenario();

        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(-1, 1, 1, 1, FECHA))).toBe("ID_INVALIDO");
        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 0, 1, 1, FECHA))).toBe("ID_INVALIDO");
        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 1, 1.5, 1, FECHA))).toBe("ID_INVALIDO");
        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 1, 1, NaN, FECHA))).toBe("ID_INVALIDO");
    });

    it("rechaza una fecha inválida", async () => {
        const { biblioteca } = await crearEscenario();

        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 1, 1, 1, new Date(NaN)))).toBe("FECHA_INVALIDA");
    });

    it("rechaza un id de préstamo repetido", async () => {
        const { biblioteca } = await crearEscenario();
        await biblioteca.realizarPrestamoDetallado(1, 1, 1, 1, FECHA);

        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 2, 2, 1, FECHA))).toBe("ID_PRESTAMO_DUPLICADO");
    });

    it("informa primero del libro, después del usuario y después del bibliotecario", async () => {
        const biblioteca = crearBibliotecaEnMemoria(2, "Biblioteca Vacía");

        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 1, 1, 1, FECHA))).toBe("LIBRO_NO_ENCONTRADO");

        await biblioteca.registrarLibro(new Libro(1, "1984", "George Orwell"));
        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 1, 1, 1, FECHA))).toBe("USUARIO_NO_ENCONTRADO");

        await biblioteca.registrarUsuario(crearUsuario(1, "Ana"));
        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 1, 1, 1, FECHA))).toBe("BIBLIOTECARIO_NO_ENCONTRADO");

        await biblioteca.registrarBibliotecario(new Bibliotecario(1, "Roberto"));
        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 1, 1, 1, FECHA))).toBe("EXITO");
    });

    it("no presta si el bibliotecario está inactivo", async () => {
        const { biblioteca, roberto } = await crearEscenario();
        roberto.desactivar();

        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 1, 1, 1, FECHA))).toBe("BIBLIOTECARIO_INACTIVO");
    });

    it("no presta un libro que ya está prestado", async () => {
        const { biblioteca } = await crearEscenario();
        await biblioteca.realizarPrestamoDetallado(1, 1, 1, 1, FECHA);

        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(2, 1, 2, 1, FECHA))).toBe("LIBRO_NO_DISPONIBLE");
    });

    it("dice por qué el usuario no puede pedir", async () => {
        const { biblioteca, ana, carlos } = await crearEscenario();
        ana.suspender();
        carlos.registrarPrestamo();
        carlos.registrarPrestamo();
        carlos.registrarPrestamo();

        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 1, 1, 1, FECHA))).toBe("USUARIO_SUSPENDIDO");
        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(2, 2, 2, 1, FECHA))).toBe("LIMITE_PRESTAMOS_ALCANZADO");
    });

    it("con varios fallos a la vez informa del primero de la lista", async () => {
        const { biblioteca, ana, roberto } = await crearEscenario();
        await biblioteca.realizarPrestamoDetallado(1, 1, 2, 1, FECHA);

        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(-1, 2, 1, 1, new Date(NaN)))).toBe("ID_INVALIDO");
        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 2, 1, 1, new Date(NaN)))).toBe("FECHA_INVALIDA");

        ana.suspender();
        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(2, 1, 1, 1, FECHA))).toBe("LIBRO_NO_DISPONIBLE");

        roberto.desactivar();
        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(2, 1, 1, 1, FECHA))).toBe("BIBLIOTECARIO_INACTIVO");
    });

    it("un préstamo rechazado no cambia nada", async () => {
        const { biblioteca, libro, ana } = await crearEscenario();
        ana.suspender();

        await biblioteca.realizarPrestamoDetallado(1, 1, 1, 1, FECHA);

        expect(libro.estaDisponible()).toBe(true);
        expect(ana.consultarPrestamosActivos()).toBe(0);
        expect(biblioteca.consultarCantidadPrestamos()).toBe(0);
    });
});

describe("Biblioteca: errores técnicos al prestar", () => {
    it("deja subir intacto el error del repositorio de usuarios", async () => {
        const libros = new RepositorioLibrosMemoria();
        await libros.registrarLibro(new Libro(1, "1984", "George Orwell"));
        const biblioteca = new Biblioteca(3, "Sin Usuarios", libros, usuariosSinConexion, new RepositorioBibliotecariosMemoria());

        await expect(biblioteca.realizarPrestamoDetallado(1, 1, 1, 1, FECHA)).rejects.toThrow("Sin conexión con la base de datos");
    });

    it("deja subir intacto el error del repositorio de bibliotecarios", async () => {
        const libros = new RepositorioLibrosMemoria();
        const usuarios = new RepositorioUsuariosMemoria();
        await libros.registrarLibro(new Libro(1, "1984", "George Orwell"));
        await usuarios.registrarUsuario(crearUsuario(1, "Ana"));
        const biblioteca = new Biblioteca(4, "Sin Bibliotecarios", libros, usuarios, bibliotecariosSinConexion);

        await expect(biblioteca.realizarPrestamoDetallado(1, 1, 1, 1, FECHA)).rejects.toThrow("Sin conexión con la base de datos");
    });

    it("el error técnico gana aunque el libro tampoco exista, porque busca todo a la vez", async () => {
        const biblioteca = new Biblioteca(5, "A La Vez", new RepositorioLibrosMemoria(), usuariosSinConexion, new RepositorioBibliotecariosMemoria());

        await expect(biblioteca.realizarPrestamoDetallado(1, 1, 1, 1, FECHA)).rejects.toThrow("Sin conexión con la base de datos");
    });
});
