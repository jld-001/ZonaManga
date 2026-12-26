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
    "ID_INVALIDO";

export function validarDatosPrestamo(
    datos: unknown
): Resultado<DatosPrestamo, ErrorValidacionPrestamo> {

    if (
        !esObjeto(datos) ||
        !("id" in datos) ||
        !("idLibro" in datos) ||
        !("idUsuario" in datos) ||
        !("idBibliotecario" in datos)
    ) {
        return crearFallo("ESTRUCTURA_PRESTAMO_INVALIDA");
    }

    const { id, idLibro, idUsuario, idBibliotecario } = datos;

    if (
        typeof id !== "number" || !esEnteroPositivo(id) ||
        typeof idLibro !== "number" || !esEnteroPositivo(idLibro) ||
        typeof idUsuario !== "number" || !esEnteroPositivo(idUsuario) ||
        typeof idBibliotecario !== "number" || !esEnteroPositivo(idBibliotecario)
    ) {
        return crearFallo("ID_INVALIDO");
    }

    return crearExito({ id, idLibro, idUsuario, idBibliotecario });
}
