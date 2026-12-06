
export interface ResumenPrestamoDTO {

    readonly id: number;
    readonly libro: string;
    readonly usuario: string;
    readonly bibliotecario: string;
    readonly estado: "Activo" | "Finalizado";
    readonly fechaPrestamo: string;

    readonly fechaLimiteDevolucion: string;
    readonly plazoDias: number;
    readonly tarifaMultaDiaria: number;
}
