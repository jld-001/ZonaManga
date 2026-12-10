export interface EstadisticasPrestamosDTO {

    readonly totalPrestamos: number;

    readonly prestamosActivos: number;

    readonly prestamosFinalizados: number;

    readonly devolucionesConDanos: number;

    readonly totalDiasPrestados: number;

    readonly promedioDuracionDias: number;
}
