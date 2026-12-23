import { describe, expect, it } from "vitest";
import { Bibliotecario } from "./bibliotecario.js";

describe("Bibliotecario", () => {
    it("guarda el id y el nombre", () => {
        const bibliotecario = new Bibliotecario(1, "Roberto");

        expect(bibliotecario.id).toBe(1);
        expect(bibliotecario.nombre).toBe("Roberto");
    });

    it("empieza activo y no se activa dos veces", () => {
        const bibliotecario = new Bibliotecario(1, "Roberto");

        expect(bibliotecario.estaActivo()).toBe(true);
        expect(bibliotecario.activar()).toBe(false);
    });

    it("al desactivarlo deja de estar activo", () => {
        const bibliotecario = new Bibliotecario(1, "Roberto");

        expect(bibliotecario.desactivar()).toBe(true);
        expect(bibliotecario.estaActivo()).toBe(false);
    });

    it("no se desactiva dos veces", () => {
        const bibliotecario = new Bibliotecario(1, "Roberto");
        bibliotecario.desactivar();

        expect(bibliotecario.desactivar()).toBe(false);
    });

    it("se puede volver a activar", () => {
        const bibliotecario = new Bibliotecario(1, "Roberto");
        bibliotecario.desactivar();

        expect(bibliotecario.activar()).toBe(true);
        expect(bibliotecario.estaActivo()).toBe(true);
    });

    it("rechaza un id inválido", () => {
        expect(() => new Bibliotecario(0, "Roberto")).toThrow("El ID debe ser un entero positivo.");
    });

    it("rechaza un nombre vacío", () => {
        expect(() => new Bibliotecario(2, "   ")).toThrow("El nombre es obligatorio.");
    });
});
