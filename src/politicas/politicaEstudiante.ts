import type { PoliticaPrestamo } from "../interfaces/politicaPrestamos.js";

export class PoliticaEstudiante implements PoliticaPrestamo {

    public obtenerMaxPrestamosActivos(): number {
        return 5;
    }

    public obtenerPlazoPrestamo(): number {
        return 21;
    }

    public obtenerTarifaMultaDiaria(): number {
        return 1000;
    }
}
