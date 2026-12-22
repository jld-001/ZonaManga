import type { Apartado } from "../tipos/apartado.js";

export interface OyenteApartado {
    avisarApartado(apartado: Apartado): void;
}
