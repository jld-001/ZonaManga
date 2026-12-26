import type { DatosDevolucion } from "../dto/datoDevolucion.js";
import type { Resultado } from "../tipos/resultado.js";

import {
    crearExito,
    crearFallo
} from "../tipos/resultado.js";

import {
    esObjeto,
    esTexto,
    esEstadoLibro
} from "../utilidades/typeGuards.js";

export type ErrorValidacionDevolucion =
    "ESTRUCTURA_DEVOLUCION_INVALIDA" |
    "ESTADO_LIBRO_INVALIDO";

export function validarDatosDevolucion(
    datos: unknown
): Resultado<DatosDevolucion, ErrorValidacionDevolucion> {

    if (!esObjeto(datos) || !("estadoLibro" in datos)) {
        return crearFallo("ESTRUCTURA_DEVOLUCION_INVALIDA");
    }

    const { estadoLibro } = datos;
    const observaciones = "observaciones" in datos ? datos.observaciones : "";

    if (!esTexto(observaciones)) {
        return crearFallo("ESTRUCTURA_DEVOLUCION_INVALIDA");
    }

    if (!esEstadoLibro(estadoLibro)) {
        return crearFallo("ESTADO_LIBRO_INVALIDO");
    }

    return crearExito({ estadoLibro, observaciones });
}
