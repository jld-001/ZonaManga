import type { Resultado } from "./resultado.js";
import type { Prestamo } from "../entidades/prestamo.js";

export type ErrorSolicitudPrestamo =
    "USUARIO_SUSPENDIDO" |
    "MULTAS_PENDIENTES" |
    "MEMBRESIA_INACTIVA" |
    "LIMITE_PRESTAMOS_ALCANZADO";

export type ErrorRealizacionPrestamo =
    ErrorSolicitudPrestamo |
    "ID_INVALIDO" |
    "ID_PRESTAMO_DUPLICADO" |
    "LIBRO_NO_ENCONTRADO" |
    "USUARIO_NO_ENCONTRADO" |
    "BIBLIOTECARIO_NO_ENCONTRADO" |
    "BIBLIOTECARIO_INACTIVO" |
    "LIBRO_NO_DISPONIBLE" |
    "LIBRO_APARTADO" |
    "FECHA_INVALIDA" |
    "ERROR_CREACION_PRESTAMO";

export type ResultadoSolicitudPrestamo =
    Resultado<void, ErrorSolicitudPrestamo>;

export type ResultadoRealizacionPrestamo =
    Resultado<Prestamo, ErrorRealizacionPrestamo>;
