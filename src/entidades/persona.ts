
import type { Identificable } from "../interfaces/identificable.js";
import type { Descriptible } from "../interfaces/descriptible.js";

export abstract class Persona implements Identificable, Descriptible {

    public readonly id: number;
    public readonly nombre: string;

    constructor(id: number, nombre: string) {
        if (!Number.isSafeInteger(id) || id <= 0) {
            throw new Error("El ID debe ser un entero positivo.");
        }

        if (nombre.trim().length === 0) {
            throw new Error("El nombre es obligatorio.");
        }

        this.id = id;
        this.nombre = nombre.trim();
    }

    protected formatearEstado(estado: string): string {
        return `Estado: ${estado}`;
    }

    public abstract obtenerRol(): string;

    public obtenerInformacionPersonal(): string {
        return `ID: ${this.id} | Nombre: ${this.nombre}`;
    }

    public obtenerDescripcion(): string {
        return `${this.obtenerInformacionPersonal()} | Rol: ${this.obtenerRol()}`;
    }
}
