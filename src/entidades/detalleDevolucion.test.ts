import { describe, expect, it } from "vitest";
import type { EstadoLibro } from "../tipos/estadoLibro.js";
import { DetalleDevolucion } from "./detalleDevolucion.js";

describe("DetalleDevolucion", () => {
    it("guarda el estado y las observaciones de un libro dañado", () => {
        const detalle = new DetalleDevolucion(new Date("2026-11-25T10:00:00Z"), "Dañado", "Presenta páginas rotas");

        expect(detalle.estadoLibro).toBe("Dañado");
        expect(detalle.presentaDanos()).toBe(true);
        expect(detalle.observaciones).toBe("Presenta páginas rotas");
    });

    it("no cambia si se modifica la fecha que recibió", () => {
        const fecha = new Date("2026-11-25T10:00:00Z");
        const detalle = new DetalleDevolucion(fecha, "Bueno");

        fecha.setFullYear(2000);

        expect(detalle.getFechaDevolucion().getTime()).toBe(new Date("2026-11-25T10:00:00Z").getTime());
    });

    it("no cambia si se modifica la fecha que entrega", () => {
        const detalle = new DetalleDevolucion(new Date("2026-11-25T10:00:00Z"), "Bueno");

        detalle.getFechaDevolucion().setFullYear(1990);

        expect(detalle.getFechaDevolucion().getTime()).toBe(new Date("2026-11-25T10:00:00Z").getTime());
    });

    it("un libro en buen estado no presenta daños ni necesita observaciones", () => {
        const detalle = new DetalleDevolucion(new Date("2026-11-25T10:00:00Z"), "Bueno");

        expect(detalle.presentaDanos()).toBe(false);
        expect(detalle.observaciones).toBe("");
    });

    it("rechaza un libro dañado sin observaciones", () => {
        expect(() => new DetalleDevolucion(new Date("2026-11-25T10:00:00Z"), "Dañado", "")).toThrow("Las observaciones son obligatorias si el libro presenta daños.");
    });

    it("rechaza un libro deteriorado con observaciones en blanco", () => {
        expect(() => new DetalleDevolucion(new Date("2026-11-25T10:00:00Z"), "Deteriorado", "   ")).toThrow("Las observaciones son obligatorias si el libro presenta daños.");
    });

    it("rechaza una fecha inválida", () => {
        expect(() => new DetalleDevolucion(new Date(NaN), "Bueno")).toThrow("La fecha de devolución debe ser válida.");
    });

    it("guarda las observaciones sin espacios sobrantes", () => {
        const detalle = new DetalleDevolucion(new Date("2026-11-25T10:00:00Z"), "Dañado", "  Presenta páginas rotas  ");

        expect(detalle.observaciones).toBe("Presenta páginas rotas");
    });

    it("rechaza un estado del libro que no existe", () => {
        const estado = "Roto" as unknown as EstadoLibro;

        expect(() => new DetalleDevolucion(new Date("2026-11-25T10:00:00Z"), estado, "Sin tapa")).toThrow("El estado físico del libro no es válido.");
    });
});
