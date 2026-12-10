import type { EstadoLibro } from "../tipos/estadoLibro.js";
import { esFechaValida, esEstadoLibro } from "../utilidades/typeGuards.js";

export type { EstadoLibro };

export class DetalleDevolucion {

    private readonly fechaDevolucion: Date;
    public readonly estadoLibro: EstadoLibro;
    public readonly observaciones: string;

    constructor(
        fechaDevolucion: Date,
        estadoLibro: EstadoLibro,
        observaciones: string = ""
    ) {
        if (
            !esFechaValida(fechaDevolucion)
        ) {
            throw new Error("La fecha de devolución debe ser válida.");
        }

        if (!esEstadoLibro(estadoLibro)) {
            throw new Error("El estado físico del libro no es válido.");
        }

        if (
            estadoLibro !== "Bueno" &&
            observaciones.trim().length === 0
        ) {
            throw new Error(
                "Las observaciones son obligatorias si el libro presenta daños."
            );
        }

        this.fechaDevolucion = new Date(fechaDevolucion.getTime());
        this.estadoLibro = estadoLibro;
        this.observaciones = observaciones.trim();
    }

    public getFechaDevolucion(): Date {
        return new Date(this.fechaDevolucion.getTime());
    }

    public presentaDanos(): boolean {
        return this.estadoLibro !== "Bueno";
    }

    public obtenerResumen(): string {
        return `Estado: ${this.estadoLibro} | Observaciones: ${this.observaciones || "Sin observaciones"}`;
    }
}
