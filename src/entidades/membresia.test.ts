import { describe, expect, it } from "vitest";
import { Membresia } from "./membresia.js";

describe("Membresia", () => {
    it("guarda el id y el titular, y empieza activa con su vigencia", () => {
        const membresia = new Membresia(1, "Carlos", 6);

        expect(membresia.id).toBe(1);
        expect(membresia.titular).toBe("Carlos");
        expect(membresia.estaActiva()).toBe(true);
        expect(membresia.getMesesVigencia()).toBe(6);
    });

    it("al renovarla suma los meses", () => {
        const membresia = new Membresia(1, "Carlos", 6);

        expect(membresia.renovar(3)).toBe(true);
        expect(membresia.getMesesVigencia()).toBe(9);
    });

    it("no se renueva con meses que no son un entero positivo", () => {
        const membresia = new Membresia(1, "Carlos", 6);

        expect(membresia.renovar(-2)).toBe(false);
        expect(membresia.renovar(0)).toBe(false);
        expect(membresia.renovar(1.5)).toBe(false);
        expect(membresia.renovar(NaN)).toBe(false);
        expect(membresia.renovar(Infinity)).toBe(false);

        expect(membresia.getMesesVigencia()).toBe(6);
    });

    it("no se activa si ya está activa", () => {
        const membresia = new Membresia(1, "Carlos", 6);

        expect(membresia.activar()).toBe(false);
    });

    it("se desactiva si está activa", () => {
        const membresia = new Membresia(1, "Carlos", 6);

        expect(membresia.desactivar()).toBe(true);
        expect(membresia.estaActiva()).toBe(false);
    });

    it("no se desactiva si ya está inactiva", () => {
        const membresia = new Membresia(1, "Carlos", 6);
        membresia.desactivar();

        expect(membresia.desactivar()).toBe(false);
    });

    it("inactiva no se renueva", () => {
        const membresia = new Membresia(1, "Carlos", 6);
        membresia.desactivar();

        expect(membresia.renovar(3)).toBe(false);
        expect(membresia.getMesesVigencia()).toBe(6);
    });

    it("se vuelve a activar si está inactiva", () => {
        const membresia = new Membresia(1, "Carlos", 6);
        membresia.desactivar();

        expect(membresia.activar()).toBe(true);
        expect(membresia.estaActiva()).toBe(true);
    });

    it("rechaza una vigencia inicial que no es un entero positivo", () => {
        expect(() => new Membresia(2, "Ana", 0)).toThrow("La vigencia inicial debe ser un entero positivo.");
    });

    it("rechaza un id que no es un entero positivo", () => {
        expect(() => new Membresia(-1, "Ana", 6)).toThrow("El ID debe ser un entero positivo.");
    });

    it("rechaza un titular vacío", () => {
        expect(() => new Membresia(3, "   ", 6)).toThrow("El nombre del titular es obligatorio.");
    });
});
