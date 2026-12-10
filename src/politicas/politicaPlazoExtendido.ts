import type { PoliticaPrestamo } from "../interfaces/politicaPrestamos.js";
import { esEnteroPositivo } from "../utilidades/typeGuards.js";

export class PoliticaPlazoExtendido implements PoliticaPrestamo {

    constructor(
        private readonly politicaBase: PoliticaPrestamo,
        private readonly diasAdicionales: number
    ) {
        if (
            !esEnteroPositivo(diasAdicionales)
        ) {
            throw new Error(
                "Los días adicionales deben ser un entero positivo."
            );
        }
    }

    public obtenerMaxPrestamosActivos(): number {
        return this.politicaBase.obtenerMaxPrestamosActivos();
    }

    public obtenerPlazoPrestamo(): number {
        const plazo =
            this.politicaBase.obtenerPlazoPrestamo() +
            this.diasAdicionales;

        if (!esEnteroPositivo(plazo)) {
            throw new Error("El plazo resultante no es válido.");
        }

        return plazo;
    }

    public obtenerTarifaMultaDiaria(): number {
        return this.politicaBase.obtenerTarifaMultaDiaria();
    }
}
