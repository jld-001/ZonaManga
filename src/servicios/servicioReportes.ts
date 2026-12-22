
import type { ResumenPrestamoDTO } from "../dto/resumenPrestamo.js";
import type { ReporteDevolucionDTO } from "../dto/reporteDevolucion.js";

import type {
    ResumenPrestamoCompactoDTO,
    ReporteDevolucionCompactoDTO,
    CantidadPrestamosPorEstado,
    CantidadDevolucionesPorEstado,
    PrestamosAgrupadosPorEstado,
    MultasPorUsuario,
    ReporteBibliotecaDTO
} from "../dto/reportesBiblioteca.js";

export class ServicioReportes {

    public static convertirAResumenCompacto(
        prestamo: ResumenPrestamoDTO
    ): ResumenPrestamoCompactoDTO {
        return {
            id: prestamo.id,
            libro: prestamo.libro,
            usuario: prestamo.usuario,
            estado: prestamo.estado,
            fechaLimiteDevolucion:
                prestamo.fechaLimiteDevolucion
        };
    }

    public static obtenerResumenesCompactos(
        prestamos: readonly ResumenPrestamoDTO[]
    ): ResumenPrestamoCompactoDTO[] {
        return prestamos.map(
            prestamo => this.convertirAResumenCompacto(
                prestamo
            )
        );
    }

    public static convertirAReporteCompacto(
        reporte: ReporteDevolucionDTO
    ): ReporteDevolucionCompactoDTO {
        const {
            observaciones,
            ...reporteCompacto
        } = reporte;

        return reporteCompacto;
    }

    public static obtenerReportesCompactos(
        reportes: readonly ReporteDevolucionDTO[]
    ): ReporteDevolucionCompactoDTO[] {
        return reportes.map(
            reporte => this.convertirAReporteCompacto(
                reporte
            )
        );
    }

    public static contabilizarPrestamosPorEstado(
        prestamos: readonly ResumenPrestamoDTO[]
    ): CantidadPrestamosPorEstado {
        const cantidades: CantidadPrestamosPorEstado = {
            Activo: 0,
            Finalizado: 0,
            Anulado: 0
        };

        for (const prestamo of prestamos) {
            cantidades[prestamo.estado]++;
        }

        return cantidades;
    }

    public static contabilizarDevolucionesPorEstado(
        reportes: readonly ReporteDevolucionDTO[]
    ): CantidadDevolucionesPorEstado {
        const cantidades: CantidadDevolucionesPorEstado = {
            Bueno: 0,
            Deteriorado: 0,
            Dañado: 0
        };

        for (const reporte of reportes) {
            cantidades[reporte.estadoLibro]++;
        }

        return cantidades;
    }

    public static agruparPrestamosPorEstado(
        prestamos: readonly ResumenPrestamoDTO[]
    ): PrestamosAgrupadosPorEstado {
        const agrupados: PrestamosAgrupadosPorEstado = {
            Activo: [],
            Finalizado: [],
            Anulado: []
        };

        for (const prestamo of prestamos) {
            agrupados[prestamo.estado].push(
                this.convertirAResumenCompacto(prestamo)
            );
        }

        return agrupados;
    }

    public static contabilizarMultasPorUsuario(
        reportes: readonly ReporteDevolucionDTO[]
    ): MultasPorUsuario {
        const cantidades: MultasPorUsuario =
            Object.create(null);

        for (const reporte of reportes) {
            cantidades[reporte.usuario] =
                (cantidades[reporte.usuario] ?? 0) +
                reporte.montoMulta;
        }

        return cantidades;
    }

    public static calcularTotalMultasGeneradas(
        reportes: readonly ReporteDevolucionDTO[]
    ): number {
        return reportes.reduce(
            (total, reporte) => total + reporte.montoMulta,
            0
        );
    }

    public static generarReporte(
        prestamos: readonly ResumenPrestamoDTO[],
        devoluciones: readonly ReporteDevolucionDTO[]
    ): ReporteBibliotecaDTO {
        return {
            totalPrestamos: prestamos.filter(
                prestamo => prestamo.estado !== "Anulado"
            ).length,
            prestamosPorEstado:
                this.contabilizarPrestamosPorEstado(
                    prestamos
                ),

            devolucionesPorEstado:
                this.contabilizarDevolucionesPorEstado(
                    devoluciones
                ),

            totalMultasGeneradas:
                this.calcularTotalMultasGeneradas(
                    devoluciones
                ),

            resumenes:
                this.obtenerResumenesCompactos(
                    prestamos
                )
        };
    }
}
