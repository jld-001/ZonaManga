
import type { PoliticaPrestamo } from "../interfaces/politicaPrestamos.js";

export class PoliticaRegular implements PoliticaPrestamo {

    private static readonly maxPrestamosActivos = 3;
    private static readonly plazoPrestamo = 7;
    private static readonly tarifaMultaDiaria = 2000;

    public obtenerMaxPrestamosActivos(): number {
        return PoliticaRegular.maxPrestamosActivos;
    }

    public obtenerPlazoPrestamo(): number {
        return PoliticaRegular.plazoPrestamo;
    }

    public obtenerTarifaMultaDiaria(): number {
        return PoliticaRegular.tarifaMultaDiaria;
    }
}
