import type { DatosPrestamo } from "../dto/datoPrestamo.js";
import type { Resultado } from "../tipos/resultado.js";

import {
    crearExito,
    crearFallo
} from "../tipos/resultado.js";

import {
    esObjeto,
    esEnteroPositivo
} from "../utilidades/typeGuards.js";

export type ErrorValidacionPrestamo =
    "ESTRUCTURA_PRESTAMO_INVALIDA" |
    "CAMPO_NO_PERMITIDO" |
    "ID_INVALIDO";

export function validarDatosPrestamo(
    datos: unknown
): Resultado<DatosPrestamo, ErrorValidacionPrestamo> {

    if (
        !esObjeto(datos) ||
        !("idLibro" in datos) ||
        !("idUsuario" in datos) ||
        !("idBibliotecario" in datos)
    ) {
        return crearFallo("ESTRUCTURA_PRESTAMO_INVALIDA");
    }

    if ("id" in datos || "fechaPrestamo" in datos) {
        return crearFallo("CAMPO_NO_PERMITIDO");
    }

    const { idLibro, idUsuario, idBibliotecario } = datos;

    if (
        typeof idLibro !== "number" || !esEnteroPositivo(idLibro) ||
        typeof idUsuario !== "number" || !esEnteroPositivo(idUsuario) ||
        typeof idBibliotecario !== "number" || !esEnteroPositivo(idBibliotecario)
    ) {
        return crearFallo("ID_INVALIDO");
    }

    return crearExito({ idLibro, idUsuario, idBibliotecario });
}
