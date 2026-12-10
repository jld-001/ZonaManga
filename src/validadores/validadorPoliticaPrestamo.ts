import type { PoliticaPrestamo } from "../interfaces/politicaPrestamos.js";
import type { Resultado } from "../tipos/resultado.js";

import {
    crearExito,
    crearFallo
} from "../tipos/resultado.js";

import {
    esEnteroPositivo,
    esEnteroNoNegativo
} from "../utilidades/typeGuards.js";

export type ErrorContratoPolitica =
    "LIMITE_INVALIDO" |
    "PLAZO_INVALIDO" |
    "TARIFA_INVALIDA" |
    "ERROR_EJECUCION_POLITICA";

export function validarContratoPolitica(
    politica: PoliticaPrestamo
): Resultado<void, ErrorContratoPolitica> {

    try {
        if (!esEnteroPositivo(
            politica.obtenerMaxPrestamosActivos()
        )) {
            return crearFallo("LIMITE_INVALIDO");
        }

        if (!esEnteroPositivo(
            politica.obtenerPlazoPrestamo()
        )) {
            return crearFallo("PLAZO_INVALIDO");
        }

        if (!esEnteroNoNegativo(
            politica.obtenerTarifaMultaDiaria()
        )) {
            return crearFallo("TARIFA_INVALIDA");
        }

        return crearExito(undefined);

    } catch {
        return crearFallo("ERROR_EJECUCION_POLITICA");
    }
}
