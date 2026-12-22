import { esFechaValida, esTextoNoVacio } from "../utilidades/typeGuards.js";

export class DetalleAnulacion {

    private readonly fechaAnulacion: Date;
    public readonly motivo: string;

    constructor(fechaAnulacion: Date, motivo: string) {
        if (!esFechaValida(fechaAnulacion)) {
            throw new Error("La fecha de anulación debe ser válida.");
        }

        if (!esTextoNoVacio(motivo)) {
            throw new Error("El motivo de la anulación es obligatorio.");
        }

        this.fechaAnulacion = new Date(fechaAnulacion.getTime());
        this.motivo = motivo.trim();
    }

    public getFechaAnulacion(): Date {
        return new Date(this.fechaAnulacion.getTime());
    }
}
