import type { EstadoPrestamo } from "../tipos/estadoPrestamo.js";

export interface ResumenPrestamoDTO {

    readonly id: number;
    readonly libro: string;
    readonly usuario: string;
    readonly bibliotecario: string;
    readonly estado: EstadoPrestamo;
    readonly fechaPrestamo: string;

    readonly fechaLimiteDevolucion: string;
    readonly plazoDias: number;
    readonly tarifaMultaDiaria: number;
}
