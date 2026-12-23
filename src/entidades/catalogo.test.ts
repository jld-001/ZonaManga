import { describe, expect, it } from "vitest";
import type { RepositorioLibros } from "../interfaces/repositorioLibros.js";
import { Catalogo } from "./catalogo.js";
import { Libro } from "./libro.js";

function crearRepositorioCon(libros: Libro[]): RepositorioLibros {
    const noSeUsa = async (): Promise<never> => {
        throw new Error("Esta prueba no usa ese método del repositorio.");
    };

    return {
        existeLibro: noSeUsa,
        registrarLibro: noSeUsa,
        buscarLibroPorId: noSeUsa,
        obtenerLibros: async () => libros,
        eliminarLibro: noSeUsa,
        consultarCantidadLibros: noSeUsa
    };
}

describe("Catalogo", () => {
    it("entrega solo los libros disponibles", async () => {
        const libroA = new Libro(10, "1984", "George Orwell");
        const libroB = new Libro(11, "Física", "Serway");
        const catalogo = new Catalogo("Catálogo principal", crearRepositorioCon([libroA, libroB]));

        expect((await catalogo.obtenerLibrosDisponibles()).length).toBe(2);

        libroA.prestar();

        const disponibles = await catalogo.obtenerLibrosDisponibles();
        expect(disponibles.length).toBe(1);
        expect(disponibles[0]).toBe(libroB);
    });

    it("no cambia si se modifica la lista de disponibles que entrega", async () => {
        const libroA = new Libro(10, "1984", "George Orwell");
        const libroB = new Libro(11, "Física", "Serway");
        const catalogo = new Catalogo("Catálogo principal", crearRepositorioCon([libroA, libroB]));
        libroA.prestar();

        const disponibles = await catalogo.obtenerLibrosDisponibles();
        disponibles.length = 0;

        expect((await catalogo.obtenerLibrosDisponibles()).length).toBe(1);
    });

    it("rechaza un nombre vacío", () => {
        expect(() => new Catalogo("   ", crearRepositorioCon([]))).toThrow("El nombre del catálogo es obligatorio.");
    });
});
