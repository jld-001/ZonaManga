
import type { Identificable } from "../interfaces/identificable.js";
import type { Descriptible } from "../interfaces/descriptible.js";

export class Libro implements Identificable, Descriptible {

    private disponible = true;

    constructor(
        public readonly id: number,
        public readonly titulo: string,
        public readonly autor: string
    ) {
        if (!Number.isSafeInteger(id) || id <= 0) {
            throw new Error("El ID debe ser un entero positivo.");
        }

        if (titulo.trim().length === 0) {
            throw new Error("El título es obligatorio.");
        }

        if (autor.trim().length === 0) {
            throw new Error("El autor es obligatorio.");
        }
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
