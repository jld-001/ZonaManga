
import type { ResumenPrestamoDTO } from "./resumenPrestamo.js";
import type { ReporteDevolucionDTO } from "./reporteDevolucion.js";
import type { EstadoLibro } from "../entidades/DetalleDevolucion.js";

export type ResumenPrestamoCompactoDTO = Pick<
    ResumenPrestamoDTO,
    "id" |
    "libro" |
    "usuario" |
    "estado" |
    "fechaLimiteDevolucion"
>;

export type ReporteDevolucionCompactoDTO = Omit<
    ReporteDevolucionDTO,
    "observaciones"
>;

export type EstadoPrestamo =
    ResumenPrestamoDTO["estado"];

export type CantidadPrestamosPorEstado =
    Record<EstadoPrestamo, number>;

export type CantidadDevolucionesPorEstado =
    Record<EstadoLibro, number>;

export type PrestamosAgrupadosPorEstado =
    Record<EstadoPrestamo, ResumenPrestamoCompactoDTO[]>;

export type MultasPorUsuario =
    Record<string, number>;

export interface ReporteBibliotecaDTO {

    readonly totalPrestamos: number;

    readonly prestamosPorEstado: Readonly<CantidadPrestamosPorEstado>;

    readonly devolucionesPorEstado: Readonly<CantidadDevolucionesPorEstado>;

    readonly totalMultasGeneradas: number;

    readonly resumenes: readonly ResumenPrestamoCompactoDTO[];
}
