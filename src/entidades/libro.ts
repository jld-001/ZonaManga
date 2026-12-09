import type { Identificable } from "../interfaces/identificable.js";
import type { Descriptible } from "../interfaces/descriptible.js";
import { esEnteroPositivo, esTextoNoVacio } from "../utilidades/typeGuards.js";

export class Libro implements Identificable, Descriptible {

    public readonly id: number;
    public readonly titulo: string;
    public readonly autor: string;
    private disponible = true;

    constructor(id: number, titulo: string, autor: string) {
        if (!esEnteroPositivo(id)) {
            throw new Error("El ID debe ser un entero positivo.");
        }

        if (!esTextoNoVacio(titulo)) {
            throw new Error("El título es obligatorio.");
        }

        if (!esTextoNoVacio(autor)) {
            throw new Error("El autor es obligatorio.");
        }

        this.id = id;
        this.titulo = titulo.trim();
        this.autor = autor.trim();
    }

    public estaDisponible(): boolean {
        return this.disponible;
    }

    public prestar(): boolean {
        if (!this.estaDisponible()) {
            return false;
        }

        this.disponible = false;

        return true;
    }

    public devolver(): boolean {
        if (this.estaDisponible()) {
            return false;
        }

        this.disponible = true;

        return true;
    }

    public obtenerDescripcion(): string {
        const estado = this.estaDisponible()
            ? "Disponible"
            : "Prestado";

        return `ID: ${this.id} | Título: ${this.titulo} | Autor: ${this.autor} | Estado: ${estado}`;
    }
}
