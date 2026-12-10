import type { PoliticaPrestamo } from "../interfaces/politicaPrestamos.js";
import type { TipoPolitica } from "../tipos/tipoPolitica.js";

import { PoliticaRegular } from "./politicaRegular.js";
import { PoliticaMiembro } from "./politicaMiembro.js";
import { PoliticaEstudiante } from "./politicaEstudiante.js";
import { PoliticaInvestigador } from "./politicaInvestigador.js";

export function crearPolitica(tipo: TipoPolitica): PoliticaPrestamo {
    switch (tipo) {
        case "Regular":
            return new PoliticaRegular();
        case "Miembro":
            return new PoliticaMiembro();
        case "Estudiante":
            return new PoliticaEstudiante();
        case "Investigador":
            return new PoliticaInvestigador();
        default: {
            const tipoNoContemplado: never = tipo;
            throw new Error(`Tipo de política desconocido: ${tipoNoContemplado}`);
        }
    }
}
