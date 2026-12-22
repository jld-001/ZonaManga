import type { Resultado } from "./resultado.js";
import type { ErrorSolicitudPrestamo } from "./resultadoPrestamo.js";

export type ErrorListaEspera =
    ErrorSolicitudPrestamo |
    "ID_INVALIDO" |
    "LIBRO_NO_ENCONTRADO" |
    "USUARIO_NO_ENCONTRADO" |
    "LIBRO_DISPONIBLE" |
    "YA_EN_LISTA_ESPERA" |
    "LIBRO_PRESTADO_AL_USUARIO";

export type ResultadoListaEspera =
    Resultado<void, ErrorListaEspera>;
