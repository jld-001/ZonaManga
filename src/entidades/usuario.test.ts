import { describe, expect, it } from "vitest";
import { PoliticaMiembro } from "../politicas/politicaMiembro.js";
import { PoliticaRegular } from "../politicas/politicaRegular.js";
import { Usuario } from "./usuario.js";

function crearAna(): Usuario {
    return new Usuario(1, "Ana", new PoliticaRegular(), new PoliticaMiembro());
}

describe("Usuario", () => {
    it("guarda el nombre", () => {
        const usuario = crearAna();

        expect(usuario.nombre).toBe("Ana");
    });

    it("empieza sin suspender, sin préstamos y puede pedir uno", () => {
        const usuario = crearAna();

        expect(usuario.estaSuspendido()).toBe(false);
        expect(usuario.consultarPrestamosActivos()).toBe(0);
        expect(usuario.puedeSolicitarPrestamo()).toBe(true);
    });

    it("no registra una devolución si no tiene préstamos", () => {
        const usuario = crearAna();

        expect(usuario.registrarDevolucion()).toBe(false);
    });

    it("registra hasta tres préstamos y después ya no puede pedir más", () => {
        const usuario = crearAna();

        expect(usuario.registrarPrestamo()).toBe(true);
        expect(usuario.registrarPrestamo()).toBe(true);
        expect(usuario.registrarPrestamo()).toBe(true);

        expect(usuario.consultarPrestamosActivos()).toBe(3);
        expect(usuario.puedeSolicitarPrestamo()).toBe(false);
    });

    it("no registra un cuarto préstamo", () => {
        const usuario = crearAna();
        usuario.registrarPrestamo();
        usuario.registrarPrestamo();
        usuario.registrarPrestamo();

        expect(usuario.registrarPrestamo()).toBe(false);
        expect(usuario.consultarPrestamosActivos()).toBe(3);
    });

    it("al devolver uno de tres vuelve a poder pedir", () => {
        const usuario = crearAna();
        usuario.registrarPrestamo();
        usuario.registrarPrestamo();
        usuario.registrarPrestamo();

        expect(usuario.registrarDevolucion()).toBe(true);
        expect(usuario.consultarPrestamosActivos()).toBe(2);
        expect(usuario.puedeSolicitarPrestamo()).toBe(true);
    });

    it("suspendido no puede pedir ni registrar préstamos", () => {
        const usuario = crearAna();
        usuario.suspender();

        expect(usuario.estaSuspendido()).toBe(true);
        expect(usuario.puedeSolicitarPrestamo()).toBe(false);
        expect(usuario.registrarPrestamo()).toBe(false);
    });

    it("suspendido sí puede devolver", () => {
        const usuario = crearAna();
        usuario.registrarPrestamo();
        usuario.registrarPrestamo();
        usuario.suspender();

        expect(usuario.registrarDevolucion()).toBe(true);
        expect(usuario.consultarPrestamosActivos()).toBe(1);
    });

    it("al reactivarlo vuelve a poder pedir", () => {
        const usuario = crearAna();
        usuario.suspender();
        usuario.reactivar();

        expect(usuario.estaSuspendido()).toBe(false);
        expect(usuario.puedeSolicitarPrestamo()).toBe(true);
    });

    it("rechaza un nombre vacío", () => {
        expect(() => new Usuario(2, "   ", new PoliticaRegular(), new PoliticaMiembro())).toThrow("El nombre es obligatorio.");
    });
});
