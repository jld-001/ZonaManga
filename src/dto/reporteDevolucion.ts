
import type { EstadoLibro } from
    "../entidades/DetalleDevolucion.js";

export interface ReporteDevolucionDTO {

    readonly idPrestamo: number;
    readonly libro: string;
    readonly usuario: string;
    readonly fechaDevolucion: string;
    readonly estadoLibro: EstadoLibro;
    readonly observaciones: string;
    readonly duracionDias: number;
    readonly presentaDanos: boolean;

    readonly fechaLimiteDevolucion: string;
    readonly diasRetraso: number;
    readonly montoMulta: number;
}
