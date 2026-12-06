export type EstadoLibro = "Bueno" | "Deteriorado" | "Dañado";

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
            !(fechaDevolucion instanceof Date) ||
            Number.isNaN(fechaDevolucion.getTime())
        ) {
            throw new Error("La fecha de devolución debe ser válida.");
        }

        if (!DetalleDevolucion.esEstadoValido(estadoLibro)) {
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

    private static esEstadoValido(estado: EstadoLibro): boolean {
        return estado === "Bueno" ||
            estado === "Deteriorado" ||
            estado === "Dañado";
    }
}