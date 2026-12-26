import type { DatosAnulacion } from "../dto/datoAnulacion.js";
import type { Resultado } from "../tipos/resultado.js";

import {
    crearExito,
    crearFallo
} from "../tipos/resultado.js";

import {
    esObjeto,
    esTexto
} from "../utilidades/typeGuards.js";

export type ErrorValidacionAnulacion =
    "ESTRUCTURA_ANULACION_INVALIDA";

export function validarDatosAnulacion(
    datos: unknown
): Resultado<DatosAnulacion, ErrorValidacionAnulacion> {

    if (!esObjeto(datos) || !("motivo" in datos)) {
        return crearFallo("ESTRUCTURA_ANULACION_INVALIDA");
    }

    const { motivo } = datos;

    if (!esTexto(motivo)) {
        return crearFallo("ESTRUCTURA_ANULACION_INVALIDA");
    }

    return crearExito({ motivo });
}
