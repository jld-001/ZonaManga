
import type { PoliticaPrestamo } from "../interfaces/politicaPrestamos.js";

import type {
    ConfiguracionPolitica,
    ConfiguracionPoliticaCompleta,
    CambiosConfiguracionPolitica,
    ConfiguracionPoliticaProtegida
} from "../interfaces/configuracionPolitica.js";

import { PoliticaRegular } from "./politicaRegular.js";

import {
    esEnteroPositivo,
    esEnteroNoNegativo
} from "../utilidades/typeGuards.js";

export class PoliticaConfigurable implements PoliticaPrestamo {

    private static readonly configuracionPredeterminada:
        ConfiguracionPoliticaProtegida =
        PoliticaConfigurable.extraerConfiguracion(
            new PoliticaRegular()
        );

    private configuracion: ConfiguracionPoliticaProtegida;

    constructor(configuracion: ConfiguracionPolitica = {}) {
        const configuracionCompleta: ConfiguracionPoliticaCompleta = {
            maxPrestamosActivos:
                configuracion.maxPrestamosActivos ??
                PoliticaConfigurable.configuracionPredeterminada.maxPrestamosActivos,

            plazoPrestamo:
                configuracion.plazoPrestamo ??
                PoliticaConfigurable.configuracionPredeterminada.plazoPrestamo,

            tarifaMultaDiaria:
                configuracion.tarifaMultaDiaria ??
                PoliticaConfigurable.configuracionPredeterminada.tarifaMultaDiaria
        };

        if (!PoliticaConfigurable.esConfiguracionValida(
            configuracionCompleta
        )) {
            throw new Error(
                "La configuración de préstamo no es válida."
            );
        }

        this.configuracion = Object.freeze(
            configuracionCompleta
        );
    }

    public obtenerMaxPrestamosActivos(): number {
        return this.configuracion.maxPrestamosActivos;
    }

    public obtenerPlazoPrestamo(): number {
        return this.configuracion.plazoPrestamo;
    }

    public obtenerTarifaMultaDiaria(): number {
        return this.configuracion.tarifaMultaDiaria;
    }

    public obtenerConfiguracion(): ConfiguracionPoliticaProtegida {
        return Object.freeze({
            ...this.configuracion
        });
    }

    public actualizarConfiguracion(
        cambios: CambiosConfiguracionPolitica
    ): boolean {
        const nuevaConfiguracion: ConfiguracionPoliticaCompleta = {
            ...this.configuracion,
            ...cambios
        };

        if (!PoliticaConfigurable.esConfiguracionValida(
            nuevaConfiguracion
        )) {
            return false;
        }

        this.configuracion = Object.freeze(
            nuevaConfiguracion
        );

        return true;
    }

    public restablecerConfiguracion(): void {
        this.configuracion =
            PoliticaConfigurable.configuracionPredeterminada;
    }

    private static extraerConfiguracion(
        politica: PoliticaPrestamo
    ): ConfiguracionPoliticaProtegida {
        return Object.freeze({
            maxPrestamosActivos: politica.obtenerMaxPrestamosActivos(),
            plazoPrestamo: politica.obtenerPlazoPrestamo(),
            tarifaMultaDiaria: politica.obtenerTarifaMultaDiaria()
        });
    }

    private static esConfiguracionValida(
        configuracion: ConfiguracionPoliticaCompleta
    ): boolean {
        return esEnteroPositivo(configuracion.maxPrestamosActivos) &&
            esEnteroPositivo(configuracion.plazoPrestamo) &&
            esEnteroNoNegativo(configuracion.tarifaMultaDiaria);
    }
}
