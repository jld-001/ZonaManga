
import type { PoliticaPrestamo } from "../interfaces/politicaPrestamos.js";

import type {
    ConfiguracionPolitica,
    ConfiguracionPoliticaCompleta,
    CambiosConfiguracionPolitica,
    ConfiguracionPoliticaProtegida
} from "../interfaces/configuracionPolitica.js";

export class PoliticaConfigurable implements PoliticaPrestamo {

    private static readonly configuracionPredeterminada:
        ConfiguracionPoliticaProtegida = Object.freeze({
            maxPrestamosActivos: 3,
            plazoPrestamo: 7,
            tarifaMultaDiaria: 2000
        });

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

    private static esConfiguracionValida(
        configuracion: ConfiguracionPoliticaCompleta
    ): boolean {
        return Number.isSafeInteger(
            configuracion.maxPrestamosActivos
        ) &&
            configuracion.maxPrestamosActivos > 0 &&
            Number.isSafeInteger(
                configuracion.plazoPrestamo
            ) &&
            configuracion.plazoPrestamo > 0 &&
            Number.isSafeInteger(
                configuracion.tarifaMultaDiaria
            ) &&
            configuracion.tarifaMultaDiaria >= 0;
    }
}
