import type { EstadoLibro } from "../tipos/estadoLibro.js";
import type { ErrorDetalleDevolucion, ResultadoDetalleDevolucion } from "../tipos/resultadoDevolucion.js";
import { crearExito, crearFallo } from "../tipos/resultado.js";
import { esFechaValida, esEstadoLibro } from "../utilidades/typeGuards.js";

export type { EstadoLibro };

const MENSAJES_DETALLE_DEVOLUCION: Readonly<Record<ErrorDetalleDevolucion, string>> = {
    ESTADO_LIBRO_INVALIDO: "El estado físico del libro no es válido.",
    OBSERVACIONES_OBLIGATORIAS: "Las observaciones son obligatorias si el libro presenta daños."
};

export function validarDetalleDevolucion(
    estadoLibro: EstadoLibro,
    observaciones: string
): ResultadoDetalleDevolucion {
    if (!esEstadoLibro(estadoLibro)) {
        return crearFallo("ESTADO_LIBRO_INVALIDO");
    }

    if (
        estadoLibro !== "Bueno" &&
        observaciones.trim().length === 0
    ) {
        return crearFallo("OBSERVACIONES_OBLIGATORIAS");
    }

    return crearExito(undefined);
}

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

        const validacion = validarDetalleDevolucion(estadoLibro, observaciones);

        if (!validacion.exito) {
            throw new Error(MENSAJES_DETALLE_DEVOLUCION[validacion.error]);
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
