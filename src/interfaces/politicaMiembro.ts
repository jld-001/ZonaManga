
import type { PoliticaPrestamo } from "../interfaces/politicaPrestamos.js";

export class PoliticaMiembro implements PoliticaPrestamo {

    private static readonly maxPrestamosActivos = 3;
    private static readonly plazoPrestamo = 15;
    private static readonly tarifaMultaDiaria = 1000;

    public obtenerMaxPrestamosActivos(): number {
        return PoliticaMiembro.maxPrestamosActivos;
    }

    public obtenerPlazoPrestamo(): number {
        return PoliticaMiembro.plazoPrestamo;
    }

    public obtenerTarifaMultaDiaria(): number {
        return PoliticaMiembro.tarifaMultaDiaria;
    }
}
