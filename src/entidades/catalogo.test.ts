import { describe, expect, it } from "vitest";
import type { RepositorioLibros } from "../interfaces/repositorioLibros.js";
import { Catalogo } from "./catalogo.js";
import { Libro } from "./libro.js";

function crearRepositorioCon(libros: Libro[]): RepositorioLibros {
    const noSeUsa = async (): Promise<never> => {
        throw new Error("Esta prueba no usa ese método del repositorio.");
    };

    return {
        existeLibro: async (id) => libros.some(libro => libro.id === id),
        registrarLibro: async (nuevo) => !libros.some(libro => libro.id === nuevo.id),
        buscarLibroPorId: async (id) => libros.find(libro => libro.id === id),
        obtenerLibros: async () => libros,
        eliminarLibro: noSeUsa,
        consultarCantidadLibros: async () => libros.length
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

    it("guarda el nombre sin espacios sobrantes", () => {
        const catalogo = new Catalogo("  Catálogo principal  ", crearRepositorioCon([]));

        expect(catalogo.nombre).toBe("Catálogo principal");
    });

    it("agrega un libro solo si el repositorio lo acepta", async () => {
        const catalogo = new Catalogo("Catálogo principal", crearRepositorioCon([new Libro(10, "1984", "George Orwell")]));

        expect(await catalogo.agregarLibro(new Libro(12, "Ficciones", "Jorge Luis Borges"))).toBe(true);
        expect(await catalogo.agregarLibro(new Libro(10, "Ficciones", "Jorge Luis Borges"))).toBe(false);
    });

    it("pide al repositorio la cantidad y la lista de libros", async () => {
        const catalogo = new Catalogo("Catálogo principal", crearRepositorioCon([new Libro(10, "1984", "George Orwell"), new Libro(11, "Física", "Serway")]));

        expect(await catalogo.consultarCantidadLibros()).toBe(2);
        expect((await catalogo.obtenerLibros()).length).toBe(2);
    });

    it("busca en el repositorio por id", async () => {
        const libroA = new Libro(10, "1984", "George Orwell");
        const catalogo = new Catalogo("Catálogo principal", crearRepositorioCon([libroA]));

        expect(await catalogo.buscarLibroPorId(10)).toBe(libroA);
        expect(await catalogo.buscarLibroPorId(99)).toBe(undefined);
        expect(await catalogo.existeLibro(10)).toBe(true);
    });
});
