import type {
    ErrorRealizacionPrestamo
} from "../tipos/resultadoPrestamo.js";

import {
    casoNoContemplado
} from "../tipos/resultado.js";

export function obtenerMensajeErrorPrestamo(
    error: ErrorRealizacionPrestamo
): string {
    switch (error) {
        case "USUARIO_SUSPENDIDO":
            return "El usuario está suspendido.";

        case "MULTAS_PENDIENTES":
            return "El usuario tiene multas pendientes.";

        case "MEMBRESIA_INACTIVA":
            return "La membresía del usuario está inactiva.";

        case "LIMITE_PRESTAMOS_ALCANZADO":
            return "El usuario alcanzó el límite de préstamos.";

        case "ID_INVALIDO":
            return "Uno de los identificadores no es válido.";

        case "ID_PRESTAMO_DUPLICADO":
            return "El identificador del préstamo ya existe.";

        case "LIBRO_NO_ENCONTRADO":
            return "No se encontró el libro solicitado.";

        case "USUARIO_NO_ENCONTRADO":
            return "No se encontró el usuario.";

        case "BIBLIOTECARIO_NO_ENCONTRADO":
            return "No se encontró el bibliotecario.";

        case "BIBLIOTECARIO_INACTIVO":
            return "El bibliotecario está inactivo.";

        case "LIBRO_NO_DISPONIBLE":
            return "El libro no está disponible.";

        case "LIBRO_APARTADO":
            return "El libro está apartado para otro usuario.";

        case "FECHA_INVALIDA":
            return "La fecha del préstamo no es válida.";

        case "ERROR_CREACION_PRESTAMO":
            return "No se pudo completar la creación del préstamo.";

        default:
            return casoNoContemplado(error);
    }
}
