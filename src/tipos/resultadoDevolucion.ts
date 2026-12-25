import type { Resultado } from "./resultado.js";

export type ErrorDetalleDevolucion =
    "ESTADO_LIBRO_INVALIDO" |
    "OBSERVACIONES_OBLIGATORIAS";

export type ErrorDevolucionPrestamo =
    ErrorDetalleDevolucion |
    "PRESTAMO_NO_ENCONTRADO" |
    "PRESTAMO_NO_ACTIVO" |
    "FECHA_INVALIDA" |
    "ERROR_DEVOLUCION";

export type ResultadoDetalleDevolucion =
    Resultado<void, ErrorDetalleDevolucion>;

export type ResultadoDevolucionPrestamo =
    Resultado<void, ErrorDevolucionPrestamo>;
