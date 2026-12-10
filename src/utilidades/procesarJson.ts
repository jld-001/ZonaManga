import type { Resultado } from "../tipos/resultado.js";

import {
    crearExito,
    crearFallo
} from "../tipos/resultado.js";

export type ErrorJson = "JSON_INVALIDO";

export function procesarJson(
    contenido: string
): Resultado<unknown, ErrorJson> {
    try {
        const datos: unknown = JSON.parse(contenido);

        return crearExito(datos);
    } catch {
        return crearFallo("JSON_INVALIDO");
    }
}
