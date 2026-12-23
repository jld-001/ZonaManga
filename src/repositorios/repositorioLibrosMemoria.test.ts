import { describe, expect, it } from "vitest";
import { Libro } from "../entidades/libro.js";
import { RepositorioLibrosMemoria } from "./repositorioLibrosMemoria.js";

describe("RepositorioLibrosMemoria", () => {
    it("empieza vacío", async () => {
        const repositorio = new RepositorioLibrosMemoria();

        expect(await repositorio.consultarCantidadLibros()).toBe(0);
        expect((await repositorio.obtenerLibros()).length).toBe(0);
    });

    it("registra libros nuevos", async () => {
        const repositorio = new RepositorioLibrosMemoria();

        expect(await repositorio.registrarLibro(new Libro(10, "1984", "George Orwell"))).toBe(true);
        expect(await repositorio.registrarLibro(new Libro(11, "Física", "Serway"))).toBe(true);
        expect(await repositorio.consultarCantidadLibros()).toBe(2);
    });

    it("rechaza un libro con un id repetido", async () => {
        const repositorio = new RepositorioLibrosMemoria();
        const libro = new Libro(10, "1984", "George Orwell");
        await repositorio.registrarLibro(libro);
        await repositorio.registrarLibro(new Libro(11, "Física", "Serway"));

        expect(await repositorio.registrarLibro(new Libro(10, "Ficciones", "Jorge Luis Borges"))).toBe(false);
        expect(await repositorio.registrarLibro(libro)).toBe(false);
        expect(await repositorio.consultarCantidadLibros()).toBe(2);
    });

    it("busca un libro por su id", async () => {
        const repositorio = new RepositorioLibrosMemoria();
        const libroA = new Libro(10, "1984", "George Orwell");
        const libroB = new Libro(11, "Física", "Serway");
        await repositorio.registrarLibro(libroA);
        await repositorio.registrarLibro(libroB);

        expect(await repositorio.buscarLibroPorId(10)).toBe(libroA);
        expect(await repositorio.buscarLibroPorId(11)).toBe(libroB);
        expect(await repositorio.buscarLibroPorId(99)).toBe(undefined);
    });

    it("entrega todos los libros con los mismos objetos que recibió", async () => {
        const repositorio = new RepositorioLibrosMemoria();
        const libroA = new Libro(10, "1984", "George Orwell");
        await repositorio.registrarLibro(libroA);
        await repositorio.registrarLibro(new Libro(11, "Física", "Serway"));

        const libros = await repositorio.obtenerLibros();

        expect(libros.length).toBe(2);
        expect(libros[0]).toBe(libroA);
    });

    it("no cambia si se modifica la lista que entrega", async () => {
        const repositorio = new RepositorioLibrosMemoria();
        await repositorio.registrarLibro(new Libro(10, "1984", "George Orwell"));
        await repositorio.registrarLibro(new Libro(11, "Física", "Serway"));
        const libros = await repositorio.obtenerLibros();

        libros.push(new Libro(12, "Ficciones", "Jorge Luis Borges"));
        expect(await repositorio.consultarCantidadLibros()).toBe(2);

        libros.length = 0;
        expect(await repositorio.consultarCantidadLibros()).toBe(2);
    });
});
