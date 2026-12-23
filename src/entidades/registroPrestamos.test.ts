import { assert, describe, expect, it } from "vitest";
import { PoliticaMiembro } from "../politicas/politicaMiembro.js";
import { PoliticaRegular } from "../politicas/politicaRegular.js";
import { Bibliotecario } from "./bibliotecario.js";
import { Libro } from "./libro.js";
import { Prestamo } from "./prestamo.js";
import { RegistroPrestamos } from "./registroPrestamos.js";
import { Usuario } from "./usuario.js";

function crearUsuario(id: number, nombre: string): Usuario {
    return new Usuario(id, nombre, new PoliticaRegular(), new PoliticaMiembro());
}

function crearEscenario() {
    const ana = crearUsuario(1, "Ana");
    const carlos = crearUsuario(2, "Carlos");
    const roberto = new Bibliotecario(1, "Roberto");
    const laura = new Bibliotecario(2, "Laura");

    const activo = new Prestamo(1, new Libro(1, "1984", "George Orwell"), ana, new Date("2026-11-01T10:00:00Z"), roberto);

    const finalizado = new Prestamo(2, new Libro(2, "Física", "Serway"), ana, new Date("2026-11-05T10:00:00Z"), roberto);
    assert(finalizado.finalizar(new Date("2026-11-10T10:00:00Z"), "Bueno"));

    const danado = new Prestamo(3, new Libro(3, "Ficciones", "Jorge Luis Borges"), carlos, new Date("2026-11-10T10:00:00Z"), laura);
    assert(danado.finalizar(new Date("2026-11-20T10:00:00Z"), "Dañado", "Tapa rota"));

    const anulado = new Prestamo(4, new Libro(4, "Don Quijote", "Miguel de Cervantes"), ana, new Date("2026-11-15T10:00:00Z"), laura);
    assert(anulado.anular(new Date("2026-11-16T10:00:00Z"), "Registrado por error"));

    const segundoActivo = new Prestamo(5, new Libro(5, "El principito", "Antoine de Saint-Exupéry"), ana, new Date("2026-11-18T10:00:00Z"), laura);

    const registro = new RegistroPrestamos();

    for (const prestamo of [activo, finalizado, danado, anulado, segundoActivo]) {
        assert(registro.registrarPrestamo(prestamo));
    }

    return { registro, ana, carlos, activo, finalizado, danado, anulado, segundoActivo };
}

describe("RegistroPrestamos: guardar y buscar", () => {
    it("empieza vacío", () => {
        const registro = new RegistroPrestamos();

        expect(registro.consultarCantidadPrestamos()).toBe(0);
        expect(registro.obtenerPrestamos().length).toBe(0);
        expect(registro.buscarPrestamoPorId(1)).toBe(undefined);
        expect(registro.existePrestamo(1)).toBe(false);
    });

    it("guarda los préstamos que recibe y los encuentra por id", () => {
        const { registro, finalizado } = crearEscenario();

        expect(registro.consultarCantidadPrestamos()).toBe(5);
        expect(registro.existePrestamo(2)).toBe(true);
        expect(registro.buscarPrestamoPorId(2)).toBe(finalizado);
        expect(registro.existePrestamo(99)).toBe(false);
        expect(registro.buscarPrestamoPorId(99)).toBe(undefined);
    });

    it("no guarda dos veces el mismo préstamo ni otro con un id repetido", () => {
        const { registro, activo, ana } = crearEscenario();
        const repetido = new Prestamo(1, new Libro(6, "Rayuela", "Julio Cortázar"), ana, new Date("2026-11-20T10:00:00Z"), activo.bibliotecario);

        expect(registro.registrarPrestamo(activo)).toBe(false);
        expect(registro.registrarPrestamo(repetido)).toBe(false);
        expect(registro.consultarCantidadPrestamos()).toBe(5);
        expect(registro.buscarPrestamoPorId(1)).toBe(activo);
    });

    it("no cambia si se modifica la lista que entrega", () => {
        const { registro } = crearEscenario();
        const prestamos = registro.obtenerPrestamos();

        prestamos.length = 0;

        expect(registro.consultarCantidadPrestamos()).toBe(5);
        expect(registro.obtenerPrestamos().length).toBe(5);
    });

    it("busca el préstamo activo de un libro", () => {
        const { registro, activo, segundoActivo } = crearEscenario();

        expect(registro.buscarPrestamoActivoPorLibro(1)).toBe(activo);
        expect(registro.buscarPrestamoActivoPorLibro(5)).toBe(segundoActivo);
        expect(registro.buscarPrestamoActivoPorLibro(2)).toBe(undefined);
        expect(registro.buscarPrestamoActivoPorLibro(4)).toBe(undefined);
        expect(registro.buscarPrestamoActivoPorLibro(99)).toBe(undefined);
    });

    it("busca el primer préstamo activo de un usuario", () => {
        const { registro, ana, carlos, activo } = crearEscenario();

        expect(registro.buscarPrimerPrestamoActivoPorUsuario(ana)).toBe(activo);
        expect(registro.buscarPrimerPrestamoActivoPorUsuario(carlos)).toBe(undefined);
    });

    it("busca el primer préstamo activo de un bibliotecario", () => {
        const { registro, activo, segundoActivo } = crearEscenario();

        expect(registro.buscarPrimerPrestamoActivoPorBibliotecario(1)).toBe(activo);
        expect(registro.buscarPrimerPrestamoActivoPorBibliotecario(2)).toBe(segundoActivo);
        expect(registro.buscarPrimerPrestamoActivoPorBibliotecario(99)).toBe(undefined);
    });

    it("busca la primera devolución con daños", () => {
        const { registro, danado } = crearEscenario();

        expect(registro.buscarPrimeraDevolucionConDanos()).toBe(danado);
    });

    it("no encuentra devoluciones con daños si todas fueron en buen estado", () => {
        const { activo, finalizado } = crearEscenario();
        const registro = new RegistroPrestamos();
        registro.registrarPrestamo(activo);
        registro.registrarPrestamo(finalizado);

        expect(registro.buscarPrimeraDevolucionConDanos()).toBe(undefined);
    });

    it("busca el préstamo activo de un libro para un usuario", () => {
        const { registro, ana, carlos, activo, segundoActivo } = crearEscenario();

        expect(registro.buscarPrestamoActivoPorLibroYUsuario(1, ana)).toBe(activo);
        expect(registro.buscarPrestamoActivoPorLibroYUsuario(5, ana)).toBe(segundoActivo);
        expect(registro.buscarPrestamoActivoPorLibroYUsuario(1, carlos)).toBe(undefined);
        expect(registro.buscarPrestamoActivoPorLibroYUsuario(2, ana)).toBe(undefined);
    });

    it("reconoce al usuario por su id aunque llegue como otro objeto", () => {
        const { registro, activo } = crearEscenario();
        const otraAna = crearUsuario(1, "Ana");

        expect(registro.buscarPrimerPrestamoActivoPorUsuario(otraAna)).toBe(activo);
        expect(registro.buscarPrestamoActivoPorLibroYUsuario(1, otraAna)).toBe(activo);
    });

    it("no encuentra nada en un registro vacío", () => {
        const registro = new RegistroPrestamos();
        const ana = crearUsuario(1, "Ana");

        expect(registro.buscarPrestamoActivoPorLibro(1)).toBe(undefined);
        expect(registro.buscarPrimerPrestamoActivoPorUsuario(ana)).toBe(undefined);
        expect(registro.buscarPrimerPrestamoActivoPorBibliotecario(1)).toBe(undefined);
        expect(registro.buscarPrimeraDevolucionConDanos()).toBe(undefined);
        expect(registro.buscarPrestamoActivoPorLibroYUsuario(1, ana)).toBe(undefined);
    });
});
