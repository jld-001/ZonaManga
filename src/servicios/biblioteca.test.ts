import { assert, describe, expect, it } from "vitest";
import { Bibliotecario } from "../entidades/bibliotecario.js";
import { Libro } from "../entidades/libro.js";
import { Usuario } from "../entidades/usuario.js";
import type { OyenteApartado } from "../interfaces/oyenteApartado.js";
import type { RepositorioBibliotecarios } from "../interfaces/repositorioBibliotecarios.js";
import type { RepositorioLibros } from "../interfaces/repositorioLibros.js";
import type { RepositorioUsuarios } from "../interfaces/repositorioUsuarios.js";
import { PoliticaMiembro } from "../politicas/politicaMiembro.js";
import { PoliticaRegular } from "../politicas/politicaRegular.js";
import { RepositorioBibliotecariosMemoria } from "../repositorios/repositorioBibliotecariosMemoria.js";
import { RepositorioLibrosMemoria } from "../repositorios/repositorioLibrosMemoria.js";
import { RepositorioUsuariosMemoria } from "../repositorios/repositorioUsuariosMemoria.js";
import type { Apartado } from "../tipos/apartado.js";
import type { Resultado } from "../tipos/resultado.js";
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

async function motivoDelFallo(resultado: Promise<Resultado<unknown, string>>): Promise<string> {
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

        const resultado = await biblioteca.realizarPrestamoDetallado(1, 1, 1, FECHA);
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

        expect((await biblioteca.realizarPrestamo(1, 1, 1, FECHA))?.id).toBe(1);
        expect(await biblioteca.realizarPrestamo(99, 1, 1, FECHA)).toBe(null);
    });

    it("rechaza cualquier id inválido", async () => {
        const { biblioteca } = await crearEscenario();

        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(0, 1, 1, FECHA))).toBe("ID_INVALIDO");
        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 1.5, 1, FECHA))).toBe("ID_INVALIDO");
        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 1, NaN, FECHA))).toBe("ID_INVALIDO");
    });

    it("rechaza una fecha inválida", async () => {
        const { biblioteca } = await crearEscenario();

        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 1, 1, new Date(NaN)))).toBe("FECHA_INVALIDA");
    });

    it("asigna ids consecutivos a los préstamos que crea", async () => {
        const { biblioteca } = await crearEscenario();

        expect((await biblioteca.realizarPrestamo(1, 1, 1, FECHA))?.id).toBe(1);
        expect((await biblioteca.realizarPrestamo(2, 2, 1, FECHA))?.id).toBe(2);
    });

    it("un préstamo rechazado no consume id", async () => {
        const { biblioteca } = await crearEscenario();

        expect(await biblioteca.realizarPrestamo(99, 1, 1, FECHA)).toBe(null);
        expect((await biblioteca.realizarPrestamo(1, 1, 1, FECHA))?.id).toBe(1);
    });

    it("informa primero del libro, después del usuario y después del bibliotecario", async () => {
        const biblioteca = crearBibliotecaEnMemoria(2, "Biblioteca Vacía");

        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 1, 1, FECHA))).toBe("LIBRO_NO_ENCONTRADO");

        await biblioteca.registrarLibro(new Libro(1, "1984", "George Orwell"));
        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 1, 1, FECHA))).toBe("USUARIO_NO_ENCONTRADO");

        await biblioteca.registrarUsuario(crearUsuario(1, "Ana"));
        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 1, 1, FECHA))).toBe("BIBLIOTECARIO_NO_ENCONTRADO");

        await biblioteca.registrarBibliotecario(new Bibliotecario(1, "Roberto"));
        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 1, 1, FECHA))).toBe("EXITO");
    });

    it("no presta si el bibliotecario está inactivo", async () => {
        const { biblioteca, roberto } = await crearEscenario();
        roberto.desactivar();

        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 1, 1, FECHA))).toBe("BIBLIOTECARIO_INACTIVO");
    });

    it("no presta un libro que ya está prestado", async () => {
        const { biblioteca } = await crearEscenario();
        await biblioteca.realizarPrestamoDetallado(1, 1, 1, FECHA);

        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 2, 1, FECHA))).toBe("LIBRO_NO_DISPONIBLE");
    });

    it("dice por qué el usuario no puede pedir", async () => {
        const { biblioteca, ana, carlos } = await crearEscenario();
        ana.suspender();
        carlos.registrarPrestamo();
        carlos.registrarPrestamo();
        carlos.registrarPrestamo();

        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 1, 1, FECHA))).toBe("USUARIO_SUSPENDIDO");
        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(2, 2, 1, FECHA))).toBe("LIMITE_PRESTAMOS_ALCANZADO");
    });

    it("con varios fallos a la vez informa del primero de la lista", async () => {
        const { biblioteca, ana, roberto } = await crearEscenario();
        await biblioteca.realizarPrestamoDetallado(1, 2, 1, FECHA);

        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(-1, 1, 1, new Date(NaN)))).toBe("ID_INVALIDO");
        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(2, 1, 1, new Date(NaN)))).toBe("FECHA_INVALIDA");

        ana.suspender();
        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 1, 1, FECHA))).toBe("LIBRO_NO_DISPONIBLE");

        roberto.desactivar();
        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 1, 1, FECHA))).toBe("BIBLIOTECARIO_INACTIVO");
    });

    it("un préstamo rechazado no cambia nada", async () => {
        const { biblioteca, libro, ana } = await crearEscenario();
        ana.suspender();

        await biblioteca.realizarPrestamoDetallado(1, 1, 1, FECHA);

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

        await expect(biblioteca.realizarPrestamoDetallado(1, 1, 1, FECHA)).rejects.toThrow("Sin conexión con la base de datos");
    });

    it("deja subir intacto el error del repositorio de bibliotecarios", async () => {
        const libros = new RepositorioLibrosMemoria();
        const usuarios = new RepositorioUsuariosMemoria();
        await libros.registrarLibro(new Libro(1, "1984", "George Orwell"));
        await usuarios.registrarUsuario(crearUsuario(1, "Ana"));
        const biblioteca = new Biblioteca(4, "Sin Bibliotecarios", libros, usuarios, bibliotecariosSinConexion);

        await expect(biblioteca.realizarPrestamoDetallado(1, 1, 1, FECHA)).rejects.toThrow("Sin conexión con la base de datos");
    });

    it("el error técnico gana aunque el libro tampoco exista, porque busca todo a la vez", async () => {
        const biblioteca = new Biblioteca(5, "A La Vez", new RepositorioLibrosMemoria(), usuariosSinConexion, new RepositorioBibliotecariosMemoria());

        await expect(biblioteca.realizarPrestamoDetallado(1, 1, 1, FECHA)).rejects.toThrow("Sin conexión con la base de datos");
    });
});

const noSeUsa = async (): Promise<never> => {
    throw new Error("Esta prueba no usa este método");
};

const librosSinConexion: RepositorioLibros = {
    existeLibro: fallarConexion,
    registrarLibro: fallarConexion,
    buscarLibroPorId: fallarConexion,
    obtenerLibros: fallarConexion,
    eliminarLibro: fallarConexion,
    consultarCantidadLibros: fallarConexion
};

const librosQueCambianAlBorrar: RepositorioLibros = {
    existeLibro: noSeUsa,
    registrarLibro: noSeUsa,
    buscarLibroPorId: async () => new Libro(1, "1984", "George Orwell"),
    obtenerLibros: noSeUsa,
    eliminarLibro: async () => false,
    consultarCantidadLibros: noSeUsa
};

describe("Biblioteca: retirar libros", () => {
    it("retira un libro disponible", async () => {
        const { biblioteca } = await crearEscenario();

        expect(await motivoDelFallo(biblioteca.retirarLibro(2))).toBe("EXITO");
        expect(await biblioteca.existeLibro(2)).toBe(false);
    });

    it("rechaza un id inválido", async () => {
        const { biblioteca } = await crearEscenario();

        expect(await motivoDelFallo(biblioteca.retirarLibro(0))).toBe("ID_INVALIDO");
    });

    it("no encuentra un libro que no existe", async () => {
        const { biblioteca } = await crearEscenario();

        expect(await motivoDelFallo(biblioteca.retirarLibro(99))).toBe("LIBRO_NO_ENCONTRADO");
    });

    it("no retira un libro prestado y lo conserva", async () => {
        const { biblioteca } = await crearEscenario();
        assert((await biblioteca.realizarPrestamoDetallado(1, 1, 1, FECHA)).exito);

        expect(await motivoDelFallo(biblioteca.retirarLibro(1))).toBe("LIBRO_NO_DISPONIBLE");
        expect(await biblioteca.existeLibro(1)).toBe(true);
    });

    it("da ERROR_RETIRADA si el libro cambia entre la búsqueda y el borrado", async () => {
        const biblioteca = new Biblioteca(6, "Cambia", librosQueCambianAlBorrar, new RepositorioUsuariosMemoria(), new RepositorioBibliotecariosMemoria());

        expect(await motivoDelFallo(biblioteca.retirarLibro(1))).toBe("ERROR_RETIRADA");
    });

    it("deja subir intacto el error del repositorio de libros", async () => {
        const biblioteca = new Biblioteca(7, "Sin Libros", librosSinConexion, new RepositorioUsuariosMemoria(), new RepositorioBibliotecariosMemoria());

        await expect(biblioteca.retirarLibro(1)).rejects.toThrow("Sin conexión con la base de datos");
    });
});

const DEVOLUCION = new Date("2026-11-05T10:00:00Z");

async function crearEscenarioConEspera() {
    const escenario = await crearEscenario();
    const beatriz = crearUsuario(3, "Beatriz");
    assert(await escenario.biblioteca.registrarUsuario(beatriz));

    const avisos: Apartado[] = [];
    const grabadora: OyenteApartado = {
        avisarApartado: apartado => {
            avisos.push(apartado);
        }
    };
    escenario.biblioteca.suscribirAvisosApartado(grabadora);

    assert((await escenario.biblioteca.realizarPrestamoDetallado(1, 1, 1, FECHA)).exito);

    return { ...escenario, beatriz, avisos };
}

describe("Biblioteca: apuntarse en la lista de espera", () => {
    it("apunta a los usuarios por orden de llegada", async () => {
        const { biblioteca } = await crearEscenarioConEspera();

        expect(await motivoDelFallo(biblioteca.apuntarEnListaEspera(1, 3))).toBe("EXITO");
        expect(await motivoDelFallo(biblioteca.apuntarEnListaEspera(1, 2))).toBe("EXITO");
        expect(biblioteca.obtenerListaEspera(1)).toEqual([3, 2]);
    });

    it("rechaza ids inválidos y libros o usuarios que no existen", async () => {
        const { biblioteca } = await crearEscenarioConEspera();

        expect(await motivoDelFallo(biblioteca.apuntarEnListaEspera(0, 2))).toBe("ID_INVALIDO");
        expect(await motivoDelFallo(biblioteca.apuntarEnListaEspera(1, -1))).toBe("ID_INVALIDO");
        expect(await motivoDelFallo(biblioteca.apuntarEnListaEspera(99, 99))).toBe("LIBRO_NO_ENCONTRADO");
        expect(await motivoDelFallo(biblioteca.apuntarEnListaEspera(1, 99))).toBe("USUARIO_NO_ENCONTRADO");
    });

    it("no apunta para un libro disponible", async () => {
        const { biblioteca } = await crearEscenarioConEspera();

        expect(await motivoDelFallo(biblioteca.apuntarEnListaEspera(2, 2))).toBe("LIBRO_DISPONIBLE");
    });

    it("no apunta dos veces ni a quien ya tiene el libro", async () => {
        const { biblioteca, carlos } = await crearEscenarioConEspera();
        await biblioteca.apuntarEnListaEspera(1, 2);
        carlos.suspender();

        expect(await motivoDelFallo(biblioteca.apuntarEnListaEspera(1, 2))).toBe("YA_EN_LISTA_ESPERA");
        expect(await motivoDelFallo(biblioteca.apuntarEnListaEspera(1, 1))).toBe("LIBRO_PRESTADO_AL_USUARIO");
    });

    it("dice por qué el usuario no puede apuntarse", async () => {
        const { biblioteca, carlos } = await crearEscenarioConEspera();
        carlos.suspender();

        expect(await motivoDelFallo(biblioteca.apuntarEnListaEspera(1, 2))).toBe("USUARIO_SUSPENDIDO");
        expect(biblioteca.obtenerListaEspera(1)).toEqual([]);
    });
});

describe("Biblioteca: devolver con lista de espera", () => {
    it("al devolver aparta el libro para el primero, le avisa solo a él y lo saca de la lista", async () => {
        const { biblioteca, avisos } = await crearEscenarioConEspera();
        await biblioteca.apuntarEnListaEspera(1, 2);
        await biblioteca.apuntarEnListaEspera(1, 3);

        expect(biblioteca.finalizarPrestamo(1, "Bueno", "", DEVOLUCION)).toBe(true);

        expect(avisos.length).toBe(1);
        expect(avisos[0]?.idLibro).toBe(1);
        expect(avisos[0]?.idUsuario).toBe(2);
        expect(biblioteca.obtenerListaEspera(1)).toEqual([3]);
    });

    it("el apartado dura dos días desde la devolución", async () => {
        const { biblioteca, avisos } = await crearEscenarioConEspera();
        await biblioteca.apuntarEnListaEspera(1, 2);

        biblioteca.finalizarPrestamo(1, "Bueno", "", DEVOLUCION);

        expect(avisos[0]?.fechaLimite.getTime()).toBe(new Date("2026-11-07T10:00:00Z").getTime());
    });

    it("sin nadie esperando no aparta ni avisa, y cualquiera puede llevárselo", async () => {
        const { biblioteca, avisos } = await crearEscenarioConEspera();

        biblioteca.finalizarPrestamo(1, "Bueno", "", DEVOLUCION);

        expect(avisos.length).toBe(0);
        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 3, 1, DEVOLUCION))).toBe("EXITO");
    });

    it("si la devolución falla, no aparta ni avisa", async () => {
        const { biblioteca, avisos } = await crearEscenarioConEspera();
        await biblioteca.apuntarEnListaEspera(1, 2);

        expect(biblioteca.finalizarPrestamo(99, "Bueno", "", DEVOLUCION)).toBe(false);
        expect(biblioteca.finalizarPrestamo(1, "Dañado", "", DEVOLUCION)).toBe(false);
        expect(avisos.length).toBe(0);
        expect(biblioteca.obtenerListaEspera(1)).toEqual([2]);
    });
});

describe("Biblioteca: motivo de una devolución fallida", () => {
    it("responde PRESTAMO_NO_ENCONTRADO si el préstamo no existe", async () => {
        const { biblioteca } = await crearEscenarioConEspera();

        expect(biblioteca.finalizarPrestamoDetallado(99, "Bueno", "", DEVOLUCION)).toEqual({ exito: false, error: "PRESTAMO_NO_ENCONTRADO" });
    });

    it("pasa el motivo del préstamo y no aparta el libro", async () => {
        const { biblioteca, avisos } = await crearEscenarioConEspera();
        await biblioteca.apuntarEnListaEspera(1, 2);

        expect(biblioteca.finalizarPrestamoDetallado(1, "Dañado", "", DEVOLUCION)).toEqual({ exito: false, error: "OBSERVACIONES_OBLIGATORIAS" });
        expect(avisos.length).toBe(0);
    });

    it("con éxito devuelve el resultado y aparta el libro para el siguiente", async () => {
        const { biblioteca, avisos } = await crearEscenarioConEspera();
        await biblioteca.apuntarEnListaEspera(1, 2);

        expect(biblioteca.finalizarPrestamoDetallado(1, "Bueno", "", DEVOLUCION)).toEqual({ exito: true, datos: undefined });
        expect(avisos.map(aviso => aviso.idUsuario)).toEqual([2]);
    });
});

describe("Biblioteca: libro apartado", () => {
    it("otro usuario no puede llevarse un libro apartado", async () => {
        const { biblioteca } = await crearEscenarioConEspera();
        await biblioteca.apuntarEnListaEspera(1, 2);
        biblioteca.finalizarPrestamo(1, "Bueno", "", DEVOLUCION);

        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 3, 1, DEVOLUCION))).toBe("LIBRO_APARTADO");
    });

    it("no se puede retirar un libro apartado, y el titular aún puede llevárselo", async () => {
        const { biblioteca } = await crearEscenarioConEspera();
        await biblioteca.apuntarEnListaEspera(1, 2);
        biblioteca.finalizarPrestamo(1, "Bueno", "", DEVOLUCION);

        expect(await motivoDelFallo(biblioteca.retirarLibro(1))).toBe("LIBRO_APARTADO");
        expect(await biblioteca.existeLibro(1)).toBe(true);
        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 2, 1, DEVOLUCION))).toBe("EXITO");
    });

    it("cuando el apartado vence sin nadie más esperando, el libro ya se puede retirar", async () => {
        const { biblioteca } = await crearEscenarioConEspera();
        await biblioteca.apuntarEnListaEspera(1, 2);
        biblioteca.finalizarPrestamo(1, "Bueno", "", DEVOLUCION);
        biblioteca.revisarApartadosVencidos(new Date("2026-11-08T10:00:00Z"));

        expect(await motivoDelFallo(biblioteca.retirarLibro(1))).toBe("EXITO");
    });

    it("con el libro apartado para otro, sí se puede apuntar; el titular no", async () => {
        const { biblioteca } = await crearEscenarioConEspera();
        await biblioteca.apuntarEnListaEspera(1, 2);
        biblioteca.finalizarPrestamo(1, "Bueno", "", DEVOLUCION);

        expect(await motivoDelFallo(biblioteca.apuntarEnListaEspera(1, 3))).toBe("EXITO");
        expect(await motivoDelFallo(biblioteca.apuntarEnListaEspera(1, 2))).toBe("LIBRO_DISPONIBLE");
    });

    it("al titular sí se le presta y el apartado se retira", async () => {
        const { biblioteca, avisos } = await crearEscenarioConEspera();
        await biblioteca.apuntarEnListaEspera(1, 2);
        biblioteca.finalizarPrestamo(1, "Bueno", "", DEVOLUCION);

        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 2, 1, DEVOLUCION))).toBe("EXITO");

        biblioteca.revisarApartadosVencidos(new Date("2026-11-30T10:00:00Z"));
        expect(avisos.length).toBe(1);
    });

    it("si el titular se lo lleva, no se avisa al siguiente aunque pase el plazo", async () => {
        const { biblioteca, avisos } = await crearEscenarioConEspera();
        await biblioteca.apuntarEnListaEspera(1, 2);
        await biblioteca.apuntarEnListaEspera(1, 3);
        biblioteca.finalizarPrestamo(1, "Bueno", "", DEVOLUCION);
        await biblioteca.realizarPrestamoDetallado(1, 2, 1, DEVOLUCION);

        biblioteca.revisarApartadosVencidos(new Date("2026-11-07T10:00:00Z"));

        expect(avisos.length).toBe(1);
        expect(biblioteca.obtenerListaEspera(1)).toEqual([3]);
    });
});

describe("Biblioteca: vencimiento del apartado", () => {
    it("el apartado no vence solo: hace falta revisarlo", async () => {
        const { biblioteca } = await crearEscenarioConEspera();
        await biblioteca.apuntarEnListaEspera(1, 2);
        biblioteca.finalizarPrestamo(1, "Bueno", "", DEVOLUCION);

        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 3, 1, new Date("2026-11-20T10:00:00Z")))).toBe("LIBRO_APARTADO");
    });

    it("un segundo antes de la hora límite sigue apartado", async () => {
        const { biblioteca, avisos } = await crearEscenarioConEspera();
        await biblioteca.apuntarEnListaEspera(1, 2);
        await biblioteca.apuntarEnListaEspera(1, 3);
        biblioteca.finalizarPrestamo(1, "Bueno", "", DEVOLUCION);

        biblioteca.revisarApartadosVencidos(new Date("2026-11-07T09:59:59Z"));

        expect(avisos.length).toBe(1);
        expect(biblioteca.obtenerListaEspera(1)).toEqual([3]);
    });

    it("a la hora límite exacta ya venció y pasa al siguiente, con plazo nuevo", async () => {
        const { biblioteca, avisos } = await crearEscenarioConEspera();
        await biblioteca.apuntarEnListaEspera(1, 2);
        await biblioteca.apuntarEnListaEspera(1, 3);
        biblioteca.finalizarPrestamo(1, "Bueno", "", DEVOLUCION);

        biblioteca.revisarApartadosVencidos(new Date("2026-11-07T10:00:00Z"));

        expect(avisos.length).toBe(2);
        expect(avisos[1]?.idUsuario).toBe(3);
        expect(avisos[1]?.fechaLimite.getTime()).toBe(new Date("2026-11-09T10:00:00Z").getTime());
        expect(biblioteca.obtenerListaEspera(1)).toEqual([]);
    });

    it("si ya no queda nadie, el libro queda libre", async () => {
        const { biblioteca, avisos } = await crearEscenarioConEspera();
        await biblioteca.apuntarEnListaEspera(1, 2);
        biblioteca.finalizarPrestamo(1, "Bueno", "", DEVOLUCION);

        biblioteca.revisarApartadosVencidos(new Date("2026-11-07T10:00:00Z"));

        expect(avisos.length).toBe(1);
        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 3, 1, new Date("2026-11-07T10:00:00Z")))).toBe("EXITO");
    });

    it("cambiar la fecha del aviso recibido no cambia el apartado", async () => {
        const { biblioteca, avisos } = await crearEscenarioConEspera();
        await biblioteca.apuntarEnListaEspera(1, 2);
        biblioteca.finalizarPrestamo(1, "Bueno", "", DEVOLUCION);

        avisos[0]?.fechaLimite.setFullYear(2000);
        biblioteca.revisarApartadosVencidos(new Date("2026-11-06T10:00:00Z"));

        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(1, 3, 1, new Date("2026-11-06T10:00:00Z")))).toBe("LIBRO_APARTADO");
    });
});

const ANULACION = new Date("2026-11-02T10:00:00Z");

function motivoDe(resultado: Resultado<unknown, string>): string {
    return resultado.exito ? "EXITO" : resultado.error;
}

describe("Biblioteca: anular un préstamo", () => {
    it("anula un préstamo activo, libera el libro y lo deja en el historial como anulado", async () => {
        const { biblioteca, libro, ana } = await crearEscenarioConEspera();

        expect(motivoDe(biblioteca.anularPrestamo(1, "Registrado por error", ANULACION))).toBe("EXITO");

        expect(libro.estaDisponible()).toBe(true);
        expect(ana.consultarPrestamosActivos()).toBe(0);
        expect(biblioteca.consultarCantidadPrestamos()).toBe(1);
        expect(biblioteca.buscarPrestamoPorId(1)?.obtenerEstado()).toBe("Anulado");
    });

    it("guarda el motivo sin espacios sobrantes", async () => {
        const { biblioteca } = await crearEscenarioConEspera();

        biblioteca.anularPrestamo(1, "  Registrado por error  ", ANULACION);

        expect(biblioteca.buscarPrestamoPorId(1)?.getDetalleAnulacion()?.motivo).toBe("Registrado por error");
    });

    it("un préstamo vencido se puede anular y no genera multa", async () => {
        const { biblioteca } = await crearEscenarioConEspera();

        expect(motivoDe(biblioteca.anularPrestamo(1, "Registrado por error", new Date("2026-11-20T10:00:00Z")))).toBe("EXITO");
        expect(await biblioteca.consultarSaldoMultasUsuario(1)).toBe(0);
    });

    it("informa de cada fallo en orden: no encontrado, no activo, motivo y fecha", async () => {
        const { biblioteca } = await crearEscenarioConEspera();
        await biblioteca.realizarPrestamoDetallado(2, 2, 1, FECHA);
        biblioteca.finalizarPrestamo(2, "Bueno", "", DEVOLUCION);

        expect(motivoDe(biblioteca.anularPrestamo(99, "Registrado por error", ANULACION))).toBe("PRESTAMO_NO_ENCONTRADO");
        expect(motivoDe(biblioteca.anularPrestamo(2, "   ", new Date(NaN)))).toBe("PRESTAMO_NO_ACTIVO");
        expect(motivoDe(biblioteca.anularPrestamo(1, "   ", new Date(NaN)))).toBe("MOTIVO_INVALIDO");
        expect(motivoDe(biblioteca.anularPrestamo(1, "Registrado por error", new Date(NaN)))).toBe("FECHA_INVALIDA");
        expect(motivoDe(biblioteca.anularPrestamo(1, "Registrado por error", new Date("2026-10-01T10:00:00Z")))).toBe("FECHA_INVALIDA");
    });

    it("no se anula dos veces", async () => {
        const { biblioteca } = await crearEscenarioConEspera();
        biblioteca.anularPrestamo(1, "Registrado por error", ANULACION);

        expect(motivoDe(biblioteca.anularPrestamo(1, "Registrado por error", ANULACION))).toBe("PRESTAMO_NO_ACTIVO");
    });

    it("un intento fallido no cambia nada", async () => {
        const { biblioteca, libro, ana } = await crearEscenarioConEspera();

        biblioteca.anularPrestamo(1, "   ", ANULACION);

        expect(libro.estaDisponible()).toBe(false);
        expect(ana.consultarPrestamosActivos()).toBe(1);
        expect(biblioteca.buscarPrestamoPorId(1)?.estaActivo()).toBe(true);
    });

    it("el id de un préstamo anulado no se reutiliza", async () => {
        const { biblioteca } = await crearEscenarioConEspera();
        const anulado = biblioteca.buscarPrestamoPorId(1);
        biblioteca.anularPrestamo(1, "Registrado por error", ANULACION);

        expect((await biblioteca.realizarPrestamo(1, 2, 1, ANULACION))?.id).toBe(2);
        expect(biblioteca.buscarPrestamoPorId(1)).toBe(anulado);
    });

    it("no cuenta el préstamo anulado en las estadísticas", async () => {
        const { biblioteca } = await crearEscenarioConEspera();
        biblioteca.anularPrestamo(1, "Registrado por error", ANULACION);

        expect(biblioteca.obtenerEstadisticasPrestamos().totalPrestamos).toBe(0);
    });
});

describe("Biblioteca: anular con lista de espera", () => {
    it("al anular aparta el libro para el siguiente y le avisa, con plazo desde la anulación", async () => {
        const { biblioteca, avisos } = await crearEscenarioConEspera();
        await biblioteca.apuntarEnListaEspera(1, 2);

        biblioteca.anularPrestamo(1, "Registrado por error", ANULACION);

        expect(avisos.length).toBe(1);
        expect(avisos[0]?.idUsuario).toBe(2);
        expect(avisos[0]?.fechaLimite.getTime()).toBe(new Date("2026-11-04T10:00:00Z").getTime());
        expect(biblioteca.obtenerListaEspera(1)).toEqual([]);
    });

    it("si falla la anulación, no aparta ni avisa", async () => {
        const { biblioteca, avisos } = await crearEscenarioConEspera();
        await biblioteca.apuntarEnListaEspera(1, 2);

        biblioteca.anularPrestamo(1, "   ", ANULACION);

        expect(avisos.length).toBe(0);
        expect(biblioteca.obtenerListaEspera(1)).toEqual([2]);
    });

    it("si se anula el préstamo del titular del apartado, no recupera su turno", async () => {
        const { biblioteca, avisos } = await crearEscenarioConEspera();
        await biblioteca.apuntarEnListaEspera(1, 2);
        await biblioteca.apuntarEnListaEspera(1, 3);
        biblioteca.finalizarPrestamo(1, "Bueno", "", DEVOLUCION);
        await biblioteca.realizarPrestamoDetallado(1, 2, 1, DEVOLUCION);

        biblioteca.anularPrestamo(2, "Registrado por error", new Date("2026-11-06T10:00:00Z"));

        expect(avisos.length).toBe(2);
        expect(avisos[1]?.idUsuario).toBe(3);
        expect(biblioteca.obtenerListaEspera(1)).toEqual([]);
    });
});
