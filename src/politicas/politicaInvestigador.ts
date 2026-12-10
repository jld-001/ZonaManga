import type { PoliticaPrestamo } from "../interfaces/politicaPrestamos.js";

export class PoliticaInvestigador implements PoliticaPrestamo {

    public obtenerMaxPrestamosActivos(): number {
        return 8;
    }

    public obtenerPlazoPrestamo(): number {
        return 30;
    }

    public obtenerTarifaMultaDiaria(): number {
        return 500;
    }
}
