import type { Prestamo } from "../entidades/prestamo.js";
import type { ResumenPrestamoDTO } from "./resumenPrestamo.js";
import type { ReporteDevolucionDTO } from "./reporteDevolucion.js";

export function convertirPrestamoAResumen(
    prestamo: Prestamo
): ResumenPrestamoDTO {
    return {
        id: prestamo.id,
        libro: prestamo.libro.titulo,
        usuario: prestamo.usuario.nombre,
        bibliotecario: prestamo.bibliotecario.nombre,
        estado: prestamo.estaActivo()
            ? "Activo"
            : "Finalizado",
        fechaPrestamo: prestamo
            .getFechaPrestamo()
            .toISOString(),
        fechaLimiteDevolucion: prestamo
            .getFechaLimiteDevolucion()
            .toISOString(),
        plazoDias: prestamo.plazoDias,
        tarifaMultaDiaria: prestamo.tarifaMultaDiaria
    };
}

export function convertirPrestamoAReporteDevolucion(
    prestamo: Prestamo
): ReporteDevolucionDTO {
    const detalle = prestamo.getDetalleDevolucion();

    const duracion = prestamo.calcularDuracionPrestamo();

    if (detalle === null || duracion === null) {
        throw new Error("El préstamo debe estar finalizado.");
    }

    return {
        idPrestamo: prestamo.id,
        libro: prestamo.libro.titulo,
        usuario: prestamo.usuario.nombre,
        fechaDevolucion: detalle
            .getFechaDevolucion()
            .toISOString(),
        estadoLibro: detalle.estadoLibro,
        observaciones: detalle.observaciones,
        duracionDias: duracion,
        presentaDanos: detalle.presentaDanos(),
        fechaLimiteDevolucion: prestamo
            .getFechaLimiteDevolucion()
            .toISOString(),
        diasRetraso: prestamo.calcularDiasRetraso(),
        montoMulta: prestamo.calcularMultaRetraso()
    };
}
