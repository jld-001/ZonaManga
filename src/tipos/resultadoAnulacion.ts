import type { Resultado } from "./resultado.js";

export type ErrorAnulacionPrestamo =
    "PRESTAMO_NO_ENCONTRADO" |
    "PRESTAMO_NO_ACTIVO" |
    "MOTIVO_INVALIDO" |
    "FECHA_INVALIDA";

export type ResultadoAnulacionPrestamo =
    Resultado<void, ErrorAnulacionPrestamo>;
