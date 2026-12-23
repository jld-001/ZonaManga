import { describe, expect, it } from "vitest";
import { Libro } from "./libro.js";

describe("Libro", () => {
    it("guarda el id, el título y el autor", () => {
        const libro = new Libro(1, "1984", "George Orwell");

        expect(libro.id).toBe(1);
        expect(libro.titulo).toBe("1984");
        expect(libro.autor).toBe("George Orwell");
    });

    it("empieza disponible", () => {
        const libro = new Libro(1, "1984", "George Orwell");

        expect(libro.estaDisponible()).toBe(true);
    });

    it("se presta si está disponible", () => {
        const libro = new Libro(1, "1984", "George Orwell");

        expect(libro.prestar()).toBe(true);
        expect(libro.estaDisponible()).toBe(false);
    });

    it("no se presta si ya está prestado", () => {
        const libro = new Libro(1, "1984", "George Orwell");
        libro.prestar();

        expect(libro.prestar()).toBe(false);
        expect(libro.estaDisponible()).toBe(false);
    });

    it("vuelve a estar disponible al devolverlo", () => {
        const libro = new Libro(1, "1984", "George Orwell");
        libro.prestar();

        expect(libro.devolver()).toBe(true);
        expect(libro.estaDisponible()).toBe(true);
    });

    it("no se devuelve si no está prestado", () => {
        const libro = new Libro(1, "1984", "George Orwell");

        expect(libro.devolver()).toBe(false);
        expect(libro.estaDisponible()).toBe(true);
    });

    it("rechaza un id que no es un entero positivo", () => {
        expect(() => new Libro(-1, "1984", "George Orwell")).toThrow("El ID debe ser un entero positivo.");
    });

    it("rechaza un título vacío", () => {
        expect(() => new Libro(2, "   ", "George Orwell")).toThrow("El título es obligatorio.");
    });

    it("rechaza un autor vacío", () => {
        expect(() => new Libro(3, "1984", "   ")).toThrow("El autor es obligatorio.");
    });
});
