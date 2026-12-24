import type { Resultado } from "./resultado.js";

export type ErrorRetiradaLibro =
    "ID_INVALIDO" |
    "LIBRO_NO_ENCONTRADO" |
    "LIBRO_NO_DISPONIBLE" |
    "LIBRO_APARTADO" |
    "ERROR_RETIRADA";

export type ResultadoRetiradaLibro =
    Resultado<void, ErrorRetiradaLibro>;
