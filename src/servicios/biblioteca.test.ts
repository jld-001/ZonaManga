import { assert, describe, expect, it } from "vitest";
import { Bibliotecario } from "../entidades/bibliotecario.js";
import { Libro } from "../entidades/libro.js";
import { Usuario } from "../entidades/usuario.js";
import type { OyenteApartado } from "../interfaces/oyenteApartado.js";
import type { RepositorioBibliotecarios } from "../interfaces/repositorioBibliotecarios.js";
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

    assert((await escenario.biblioteca.realizarPrestamoDetallado(1, 1, 1, 1, FECHA)).exito);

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
        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(2, 1, 3, 1, DEVOLUCION))).toBe("EXITO");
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

describe("Biblioteca: libro apartado", () => {
    it("otro usuario no puede llevarse un libro apartado", async () => {
        const { biblioteca } = await crearEscenarioConEspera();
        await biblioteca.apuntarEnListaEspera(1, 2);
        biblioteca.finalizarPrestamo(1, "Bueno", "", DEVOLUCION);

        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(2, 1, 3, 1, DEVOLUCION))).toBe("LIBRO_APARTADO");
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

        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(2, 1, 2, 1, DEVOLUCION))).toBe("EXITO");

        biblioteca.revisarApartadosVencidos(new Date("2026-11-30T10:00:00Z"));
        expect(avisos.length).toBe(1);
    });

    it("si el titular se lo lleva, no se avisa al siguiente aunque pase el plazo", async () => {
        const { biblioteca, avisos } = await crearEscenarioConEspera();
        await biblioteca.apuntarEnListaEspera(1, 2);
        await biblioteca.apuntarEnListaEspera(1, 3);
        biblioteca.finalizarPrestamo(1, "Bueno", "", DEVOLUCION);
        await biblioteca.realizarPrestamoDetallado(2, 1, 2, 1, DEVOLUCION);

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

        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(2, 1, 3, 1, new Date("2026-11-20T10:00:00Z")))).toBe("LIBRO_APARTADO");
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
        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(2, 1, 3, 1, new Date("2026-11-07T10:00:00Z")))).toBe("EXITO");
    });

    it("cambiar la fecha del aviso recibido no cambia el apartado", async () => {
        const { biblioteca, avisos } = await crearEscenarioConEspera();
        await biblioteca.apuntarEnListaEspera(1, 2);
        biblioteca.finalizarPrestamo(1, "Bueno", "", DEVOLUCION);

        avisos[0]?.fechaLimite.setFullYear(2000);
        biblioteca.revisarApartadosVencidos(new Date("2026-11-06T10:00:00Z"));

        expect(await motivoDelFallo(biblioteca.realizarPrestamoDetallado(2, 1, 3, 1, new Date("2026-11-06T10:00:00Z")))).toBe("LIBRO_APARTADO");
    });
});
