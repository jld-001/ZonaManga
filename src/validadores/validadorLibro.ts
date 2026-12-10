import type { DatosLibro } from "../dto/datoLibro.js";
import type { Resultado } from "../tipos/resultado.js";

import {
    crearExito,
    crearFallo
} from "../tipos/resultado.js";

import {
    esObjeto,
    esTexto,
    esTextoNoVacio,
    esEnteroPositivo
} from "../utilidades/typeGuards.js";

export type ErrorValidacionLibro =
    "ESTRUCTURA_INVALIDA" |
    "ID_INVALIDO" |
    "TITULO_INVALIDO" |
    "AUTOR_INVALIDO";

export function validarDatosLibro(
    datos: unknown
): Resultado<DatosLibro, ErrorValidacionLibro> {

    if (!esObjeto(datos)) {
        return crearFallo("ESTRUCTURA_INVALIDA");
    }

    if (
        !("id" in datos) ||
        typeof datos.id !== "number" ||
        !esEnteroPositivo(datos.id)
    ) {
        return crearFallo("ID_INVALIDO");
    }

    if (
        !("titulo" in datos) ||
        !esTexto(datos.titulo) ||
        !esTextoNoVacio(datos.titulo)
    ) {
        return crearFallo("TITULO_INVALIDO");
    }

    if (
        !("autor" in datos) ||
        !esTexto(datos.autor) ||
        !esTextoNoVacio(datos.autor)
    ) {
        return crearFallo("AUTOR_INVALIDO");
    }

    return crearExito({
        id: datos.id,
        titulo: datos.titulo.trim(),
        autor: datos.autor.trim()
    });
}
