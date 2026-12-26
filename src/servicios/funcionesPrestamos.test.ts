import { assert, describe, expect, it } from "vitest";
import { Bibliotecario } from "../entidades/bibliotecario.js";
import type { EstadoLibro } from "../entidades/detalleDevolucion.js";
import { Libro } from "../entidades/libro.js";
import { Multa } from "../entidades/multa.js";
import { RegistroPrestamos } from "../entidades/registroPrestamos.js";
import { Usuario } from "../entidades/usuario.js";
import { PoliticaMiembro } from "../politicas/politicaMiembro.js";
import { PoliticaRegular } from "../politicas/politicaRegular.js";
import { crearPrestamo, finalizarPrestamo, finalizarPrestamoDetallado, prestarLibro } from "./funcionesPrestamos.js";

function crearUsuario(id: number, nombre: string): Usuario {
    return new Usuario(id, nombre, new PoliticaRegular(), new PoliticaMiembro());
}

function prestarAAna() {
    const libro = new Libro(1, "1984", "George Orwell");
    const usuario = crearUsuario(1, "Ana");
    const registro = new RegistroPrestamos();
    const bibliotecario = new Bibliotecario(1, "Roberto");

    const prestamo = crearPrestamo(1, libro, usuario, bibliotecario, registro);
    assert(prestamo !== null);

    return { prestamo, libro, usuario, bibliotecario, registro };
}

describe("prestarLibro", () => {
    it("presta un libro disponible y se lo apunta al usuario", () => {
        const libro = new Libro(1, "1984", "George Orwell");
        const ana = crearUsuario(1, "Ana");

        expect(prestarLibro(libro, ana)).toBe(true);
        expect(libro.estaDisponible()).toBe(false);
        expect(ana.consultarPrestamosActivos()).toBe(1);
    });

    it("no presta un libro que ya está prestado", () => {
        const libro = new Libro(1, "1984", "George Orwell");
        const carlos = crearUsuario(2, "Carlos");
        prestarLibro(libro, crearUsuario(1, "Ana"));

        expect(prestarLibro(libro, carlos)).toBe(false);
        expect(carlos.consultarPrestamosActivos()).toBe(0);
    });

    it("no presta a un usuario suspendido", () => {
        const libro = new Libro(2, "Física", "Serway");
        const carlos = crearUsuario(2, "Carlos");
        carlos.suspender();

        expect(prestarLibro(libro, carlos)).toBe(false);
        expect(libro.estaDisponible()).toBe(true);
        expect(carlos.consultarPrestamosActivos()).toBe(0);
    });

    it("vuelve a prestar cuando el usuario se reactiva", () => {
        const libro = new Libro(2, "Física", "Serway");
        const carlos = crearUsuario(2, "Carlos");
        carlos.suspender();
        carlos.reactivar();

        expect(carlos.estaSuspendido()).toBe(false);
        expect(carlos.puedeSolicitarPrestamo()).toBe(true);
        expect(prestarLibro(libro, carlos)).toBe(true);
    });

    it("presta hasta tres libros al mismo usuario", () => {
        const carlos = crearUsuario(2, "Carlos");

        expect(prestarLibro(new Libro(2, "Física", "Serway"), carlos)).toBe(true);
        expect(prestarLibro(new Libro(3, "Ficciones", "Jorge Luis Borges"), carlos)).toBe(true);
        expect(prestarLibro(new Libro(4, "Don Quijote", "Miguel de Cervantes"), carlos)).toBe(true);
        expect(carlos.consultarPrestamosActivos()).toBe(3);

        const evaluacion = carlos.evaluarSolicitudPrestamo();
        assert(!evaluacion.exito);
        expect(evaluacion.error).toBe("LIMITE_PRESTAMOS_ALCANZADO");
    });

    it("no presta un cuarto libro y lo deja disponible", () => {
        const carlos = crearUsuario(2, "Carlos");
        prestarLibro(new Libro(2, "Física", "Serway"), carlos);
        prestarLibro(new Libro(3, "Ficciones", "Jorge Luis Borges"), carlos);
        prestarLibro(new Libro(4, "Don Quijote", "Miguel de Cervantes"), carlos);
        const libro = new Libro(5, "El principito", "Antoine de Saint-Exupéry");

        expect(libro.estaDisponible()).toBe(true);
        expect(prestarLibro(libro, carlos)).toBe(false);
        expect(libro.estaDisponible()).toBe(true);
        expect(carlos.consultarPrestamosActivos()).toBe(3);
    });
});

describe("crearPrestamo", () => {
    it("crea el préstamo, presta el libro y lo apunta en el registro", () => {
        const libro = new Libro(1, "1984", "George Orwell");
        const usuario = crearUsuario(1, "Ana");
        const registro = new RegistroPrestamos();

        const prestamo = crearPrestamo(1, libro, usuario, new Bibliotecario(1, "Roberto"), registro);
        assert(prestamo !== null);

        expect(prestamo.estaActivo()).toBe(true);
        expect(prestamo.getDetalleDevolucion()).toBe(null);
        expect(prestamo.calcularDuracionPrestamo()).toBe(null);
        expect(libro.estaDisponible()).toBe(false);
        expect(usuario.consultarPrestamosActivos()).toBe(1);
        expect(registro.consultarCantidadPrestamos()).toBe(1);
    });

    it("no crea un préstamo con un id inválido", () => {
        const libro = new Libro(1, "1984", "George Orwell");
        const usuario = crearUsuario(1, "Ana");
        const registro = new RegistroPrestamos();

        expect(crearPrestamo(-1, libro, usuario, new Bibliotecario(1, "Roberto"), registro)).toBe(null);
        expect(libro.estaDisponible()).toBe(true);
        expect(usuario.consultarPrestamosActivos()).toBe(0);
        expect(registro.consultarCantidadPrestamos()).toBe(0);
    });

    it("no crea un préstamo para un usuario suspendido", () => {
        const libro = new Libro(1, "1984", "George Orwell");
        const usuario = crearUsuario(1, "Ana");
        const registro = new RegistroPrestamos();
        usuario.suspender();

        expect(crearPrestamo(2, libro, usuario, new Bibliotecario(1, "Roberto"), registro)).toBe(null);
        expect(libro.estaDisponible()).toBe(true);
        expect(registro.consultarCantidadPrestamos()).toBe(0);
    });

    it("no crea un préstamo con un id repetido", () => {
        const { usuario, registro } = prestarAAna();
        const libro = new Libro(2, "Física", "Serway");

        expect(crearPrestamo(1, libro, usuario, new Bibliotecario(1, "Roberto"), registro)).toBe(null);
        expect(libro.estaDisponible()).toBe(true);
        expect(usuario.consultarPrestamosActivos()).toBe(1);
        expect(registro.consultarCantidadPrestamos()).toBe(1);
    });

    it("guarda el bibliotecario que atiende el préstamo", () => {
        const { prestamo, bibliotecario } = prestarAAna();

        expect(prestamo.bibliotecario).toBe(bibliotecario);
    });

    it("no crea un préstamo si el bibliotecario está inactivo", () => {
        const { usuario, bibliotecario, registro } = prestarAAna();
        const libro = new Libro(2, "Física", "Serway");
        bibliotecario.desactivar();

        expect(crearPrestamo(2, libro, usuario, bibliotecario, registro)).toBe(null);
        expect(libro.estaDisponible()).toBe(true);
        expect(usuario.consultarPrestamosActivos()).toBe(1);
    });
});

describe("finalizarPrestamo", () => {
    it("finaliza el préstamo, devuelve el libro y conserva el historial", () => {
        const { prestamo, libro, usuario, registro } = prestarAAna();

        expect(finalizarPrestamo(prestamo, "Bueno")).toBe(true);
        expect(prestamo.estaActivo()).toBe(false);
        expect(libro.estaDisponible()).toBe(true);
        expect(usuario.consultarPrestamosActivos()).toBe(0);
        expect(registro.consultarCantidadPrestamos()).toBe(1);
    });

    it("no finaliza dos veces ni cambia el detalle de la devolución", () => {
        const { prestamo } = prestarAAna();

        expect(finalizarPrestamo(prestamo, "Dañado", "Presenta páginas rotas")).toBe(true);
        const detalle = prestamo.getDetalleDevolucion();

        expect(finalizarPrestamo(prestamo, "Bueno")).toBe(false);
        expect(prestamo.getDetalleDevolucion()).toBe(detalle);
    });

    it("no finaliza un libro dañado sin observaciones", () => {
        const { prestamo, libro, usuario } = prestarAAna();

        expect(finalizarPrestamo(prestamo, "Dañado", "")).toBe(false);
        expect(prestamo.estaActivo()).toBe(true);
        expect(prestamo.getDetalleDevolucion()).toBe(null);
        expect(libro.estaDisponible()).toBe(false);
        expect(usuario.consultarPrestamosActivos()).toBe(1);
    });

    it("guarda el detalle de un libro dañado con observaciones", () => {
        const { prestamo, libro, usuario } = prestarAAna();

        expect(finalizarPrestamo(prestamo, "Dañado", "Presenta páginas rotas")).toBe(true);
        expect(prestamo.estaActivo()).toBe(false);
        expect(libro.estaDisponible()).toBe(true);
        expect(usuario.consultarPrestamosActivos()).toBe(0);

        const detalle = prestamo.getDetalleDevolucion();
        assert(detalle !== null);
        expect(detalle.estadoLibro).toBe("Dañado");
        expect(detalle.presentaDanos()).toBe(true);
    });

    it("finaliza aunque el bibliotecario se haya desactivado", () => {
        const { prestamo, libro, usuario, bibliotecario } = prestarAAna();
        bibliotecario.desactivar();

        expect(prestamo.estaActivo()).toBe(true);
        expect(prestamo.bibliotecario.estaActivo()).toBe(false);
        expect(finalizarPrestamo(prestamo, "Bueno")).toBe(true);
        expect(libro.estaDisponible()).toBe(true);
        expect(usuario.consultarPrestamosActivos()).toBe(0);
    });
});

describe("finalizarPrestamoDetallado", () => {
    const UN_MES = 30 * 24 * 60 * 60 * 1000;

    it("con éxito devuelve un resultado sin datos", () => {
        const { prestamo } = prestarAAna();

        expect(finalizarPrestamoDetallado(prestamo, "Bueno")).toEqual({ exito: true, datos: undefined });
    });

    it("responde PRESTAMO_NO_ACTIVO si ya se devolvió", () => {
        const { prestamo } = prestarAAna();
        assert(finalizarPrestamo(prestamo, "Bueno"));

        expect(finalizarPrestamoDetallado(prestamo, "Bueno")).toEqual({ exito: false, error: "PRESTAMO_NO_ACTIVO" });
    });

    it("responde ESTADO_LIBRO_INVALIDO si el estado no existe", () => {
        const { prestamo } = prestarAAna();
        const estado = "Roto" as unknown as EstadoLibro;

        expect(finalizarPrestamoDetallado(prestamo, estado, "Sin tapa")).toEqual({ exito: false, error: "ESTADO_LIBRO_INVALIDO" });
    });

    it("responde OBSERVACIONES_OBLIGATORIAS si un libro deteriorado llega sin observaciones", () => {
        const { prestamo } = prestarAAna();

        expect(finalizarPrestamoDetallado(prestamo, "Deteriorado", "   ")).toEqual({ exito: false, error: "OBSERVACIONES_OBLIGATORIAS" });
    });

    it.each([
        ["inválida", new Date(Number.NaN)],
        ["anterior al préstamo", new Date("2000-01-01T00:00:00Z")]
    ])("responde FECHA_INVALIDA con una fecha %s, sin cambiar nada", (_nombre, fecha) => {
        const { prestamo, libro, usuario } = prestarAAna();

        expect(finalizarPrestamoDetallado(prestamo, "Bueno", "", fecha)).toEqual({ exito: false, error: "FECHA_INVALIDA" });
        expect(prestamo.estaActivo()).toBe(true);
        expect(libro.estaDisponible()).toBe(false);
        expect(usuario.consultarPrestamosActivos()).toBe(1);
    });

    it("responde ERROR_DEVOLUCION si el libro ya figura como disponible", () => {
        const { prestamo, libro } = prestarAAna();
        assert(libro.devolver());

        expect(finalizarPrestamoDetallado(prestamo, "Bueno")).toEqual({ exito: false, error: "ERROR_DEVOLUCION" });
        expect(prestamo.estaActivo()).toBe(true);
    });

    it("responde ERROR_DEVOLUCION si la multa por retraso ya existía, y no registra otra", () => {
        const { prestamo, usuario } = prestarAAna();
        const tarde = new Date(prestamo.getFechaPrestamo().getTime() + UN_MES);
        assert(usuario.registrarMulta(new Multa(prestamo.id, 5)));

        expect(finalizarPrestamoDetallado(prestamo, "Bueno", "", tarde)).toEqual({ exito: false, error: "ERROR_DEVOLUCION" });
        expect(usuario.obtenerMultas()).toHaveLength(1);
        expect(prestamo.estaActivo()).toBe(true);
    });
});
