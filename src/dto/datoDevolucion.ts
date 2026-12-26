import type { EstadoLibro } from "../tipos/estadoLibro.js";

export interface DatosDevolucion {
    readonly estadoLibro: EstadoLibro;
    readonly observaciones: string;
}
