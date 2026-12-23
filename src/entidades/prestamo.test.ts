import { describe, expect, it } from "vitest";
import { PoliticaMiembro } from "../politicas/politicaMiembro.js";
import { PoliticaRegular } from "../politicas/politicaRegular.js";
import { Bibliotecario } from "./bibliotecario.js";
import { Libro } from "./libro.js";
import { Prestamo } from "./prestamo.js";
import { Usuario } from "./usuario.js";

function crearPrestamoDeAna(fecha: Date = new Date("2026-11-20T10:00:00Z")): Prestamo {
    const libro = new Libro(1, "1984", "George Orwell");
    const usuario = new Usuario(1, "Ana", new PoliticaRegular(), new PoliticaMiembro());
    const bibliotecario = new Bibliotecario(1, "Roberto");

    return new Prestamo(1, libro, usuario, fecha, bibliotecario);
}

describe("Prestamo", () => {
    it("guarda el id, el libro, el usuario y el bibliotecario que recibe", () => {
        const libro = new Libro(1, "1984", "George Orwell");
        const usuario = new Usuario(1, "Ana", new PoliticaRegular(), new PoliticaMiembro());
        const bibliotecario = new Bibliotecario(1, "Roberto");

        const prestamo = new Prestamo(1, libro, usuario, new Date("2026-11-20T10:00:00Z"), bibliotecario);

        expect(prestamo.id).toBe(1);
        expect(prestamo.libro).toBe(libro);
        expect(prestamo.usuario).toBe(usuario);
        expect(prestamo.bibliotecario).toBe(bibliotecario);
    });

    it("empieza activo y sin duración", () => {
        const prestamo = crearPrestamoDeAna();

        expect(prestamo.estaActivo()).toBe(true);
        expect(prestamo.calcularDuracionPrestamo()).toBe(null);
    });

    it("no cambia si se modifica la fecha que recibió", () => {
        const fecha = new Date("2026-11-20T10:00:00Z");
        const prestamo = crearPrestamoDeAna(fecha);

        fecha.setFullYear(2000);

        expect(prestamo.getFechaPrestamo().getTime()).toBe(new Date("2026-11-20T10:00:00Z").getTime());
    });

    it("no cambia si se modifica la fecha que entrega", () => {
        const prestamo = crearPrestamoDeAna();

        prestamo.getFechaPrestamo().setFullYear(1990);

        expect(prestamo.getFechaPrestamo().getTime()).toBe(new Date("2026-11-20T10:00:00Z").getTime());
    });

    it("al finalizar deja de estar activo", () => {
        const prestamo = crearPrestamoDeAna();

        expect(prestamo.finalizar(new Date("2026-11-25T10:00:00Z"), "Bueno")).toBe(true);
        expect(prestamo.estaActivo()).toBe(false);
    });

    it("no se finaliza dos veces", () => {
        const prestamo = crearPrestamoDeAna();
        prestamo.finalizar(new Date("2026-11-25T10:00:00Z"), "Bueno");

        expect(prestamo.finalizar(new Date("2026-11-26T10:00:00Z"), "Bueno")).toBe(false);
    });

    it("cuenta la duración en días", () => {
        const prestamo = crearPrestamoDeAna();
        prestamo.finalizar(new Date("2026-11-25T10:00:00Z"), "Bueno");

        expect(prestamo.calcularDuracionPrestamo()).toBe(5);
    });

    it("cuenta solo los días completos", () => {
        const prestamo = crearPrestamoDeAna();

        expect(prestamo.finalizar(new Date("2026-11-25T15:00:00Z"), "Bueno")).toBe(true);
        expect(prestamo.calcularDuracionPrestamo()).toBe(5);
    });

    it("no se finaliza con una fecha anterior al préstamo", () => {
        const prestamo = crearPrestamoDeAna();

        expect(prestamo.finalizar(new Date("2026-11-19T10:00:00Z"), "Bueno")).toBe(false);
        expect(prestamo.estaActivo()).toBe(true);
        expect(prestamo.getDetalleDevolucion()).toBe(null);
    });

    it("no se finaliza con una fecha inválida", () => {
        const prestamo = crearPrestamoDeAna();

        expect(prestamo.finalizar(new Date(NaN), "Bueno")).toBe(false);
        expect(prestamo.estaActivo()).toBe(true);
        expect(prestamo.getDetalleDevolucion()).toBe(null);
    });

    it("rechaza un id inválido", () => {
        const libro = new Libro(1, "1984", "George Orwell");
        const usuario = new Usuario(1, "Ana", new PoliticaRegular(), new PoliticaMiembro());
        const bibliotecario = new Bibliotecario(1, "Roberto");

        expect(() => new Prestamo(-1, libro, usuario, new Date(), bibliotecario)).toThrow("El ID debe ser un entero positivo.");
    });

    it("rechaza una fecha de préstamo inválida", () => {
        const libro = new Libro(1, "1984", "George Orwell");
        const usuario = new Usuario(1, "Ana", new PoliticaRegular(), new PoliticaMiembro());
        const bibliotecario = new Bibliotecario(1, "Roberto");

        expect(() => new Prestamo(1, libro, usuario, new Date(NaN), bibliotecario)).toThrow("La fecha del préstamo debe ser válida.");
    });
});
