
import type { Prestamo } from "../entidades/prestamo.js";
import type { Usuario } from "../entidades/usuario.js";
import type { EstadoLibro } from "../entidades/DetalleDevolucion.js";

import type { ResumenPrestamoDTO } from
    "../dto/resumenPrestamo.js";

import type { ReporteDevolucionDTO } from
    "../dto/reporteDevolucion.js";

import type { EstadisticasPrestamosDTO } from
    "../dto/estadisticasPrestamo.js";

import { RegistroGenerico } from "../colecciones/registroGenerico.js";

import { esFechaValida } from "../utilidades/typeGuards.js";

export class RegistroPrestamos {

    private readonly prestamos = new RegistroGenerico<Prestamo>();

    public registrarPrestamo(prestamo: Prestamo): boolean {

        return this.prestamos.registrar(prestamo)
    }

    public buscarPrestamoPorId(id: number): Prestamo | undefined {
        return this.prestamos.buscarPorId(id);
    }

    public existePrestamo(id: number): boolean {
        return this.prestamos.existe(id);
    }

    public obtenerPrestamos(): Prestamo[] {
        return this.prestamos.obtenerTodos();
    }

    public consultarCantidadPrestamos(): number {
        return this.prestamos.consultarCantidad();
    }

    public buscarPrestamoActivoPorLibro(
        idLibro: number
    ): Prestamo | undefined {
        return this.prestamos.buscar(
            prestamo =>
                prestamo.libro.id === idLibro &&
                prestamo.estaActivo()
        );
    }

    public buscarPrimerPrestamoActivoPorUsuario(
        usuario: Usuario
    ): Prestamo | undefined {
        return this.prestamos.buscar(
            prestamo =>
                prestamo.usuario.id === usuario.id &&
                prestamo.estaActivo()
        );
    }

    public buscarPrimerPrestamoActivoPorBibliotecario(
        idBibliotecario: number
    ): Prestamo | undefined {
        return this.prestamos.buscar(
            prestamo =>
                prestamo.bibliotecario.id === idBibliotecario &&
                prestamo.estaActivo()
        );
    }

    public buscarPrimeraDevolucionConDanos():
        Prestamo | undefined {
        return this.prestamos.buscar(
            prestamo =>
                prestamo.getDetalleDevolucion()
                    ?.presentaDanos() ?? false
        );
    }

    public buscarPrestamoActivoPorLibroYUsuario(
        idLibro: number,
        usuario: Usuario
    ): Prestamo | undefined {
        return this.prestamos.buscar(
            prestamo =>
                prestamo.libro.id === idLibro &&
                prestamo.usuario.id === usuario.id &&
                prestamo.estaActivo()
        );
    }

    public obtenerPrestamosActivos(): Prestamo[] {
        return this.prestamos.filtrar(
            prestamo => prestamo.estaActivo()
        );
    }

    public obtenerPrestamosFinalizados(): Prestamo[] {
        return this.prestamos.filtrar(
            prestamo => !prestamo.estaActivo()
        );
    }

    public obtenerHistorialUsuario(usuario: Usuario): Prestamo[] {
        return this.prestamos.filtrar(
            prestamo => prestamo.usuario.id === usuario.id
        );
    }

    public obtenerPrestamosActivosPorUsuario(
        usuario: Usuario
    ): Prestamo[] {
        return this.prestamos.filtrar(
            prestamo =>
                prestamo.usuario.id === usuario.id &&
                prestamo.estaActivo()
        );
    }

    public obtenerHistorialLibro(idLibro: number): Prestamo[] {
        return this.prestamos.filtrar(
            prestamo => prestamo.libro.id === idLibro
        );
    }

    public obtenerPrestamosPorBibliotecario(
        idBibliotecario: number
    ): Prestamo[] {
        return this.prestamos.filtrar(
            prestamo =>
                prestamo.bibliotecario.id === idBibliotecario
        );
    }

    public obtenerDevolucionesConDanos(): Prestamo[] {
        return this.prestamos.filtrar(
            prestamo =>
                prestamo.getDetalleDevolucion()
                    ?.presentaDanos() ?? false
        );
    }

    public obtenerPrestamosPorRangoFechas(
        inicio: Date,
        fin: Date
    ): Prestamo[] {
        if (!esFechaValida(inicio) || !esFechaValida(fin)) {
            return [];
        }

        const tiempoInicio = inicio.getTime();
        const tiempoFin = fin.getTime();

        if (
            tiempoInicio > tiempoFin
        ) {
            return [];
        }

        return this.prestamos.filtrar(prestamo => {
            const tiempoPrestamo =
                prestamo.getFechaPrestamo().getTime();

            return tiempoPrestamo >= tiempoInicio &&
                tiempoPrestamo <= tiempoFin;
        });
    }

    public obtenerIdsPrestamos(): number[] {
        return this.prestamos.obtenerIds();
    }

    public obtenerTitulosLibrosPrestados(): string[] {
        return this.obtenerPrestamosActivos().map(
            prestamo => prestamo.libro.titulo
        );
    }

    public obtenerResumenesTextuales(): string[] {
        return this.prestamos.transformar(
            prestamo => prestamo.obtenerResumen()
        );
    }

    private convertirAResumen(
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

    public obtenerResumenesPrestamos(): ResumenPrestamoDTO[] {
        return this.prestamos.transformar(
            prestamo => this.convertirAResumen(prestamo)
        );
    }

    public obtenerResumenesPrestamosActivos():
        ResumenPrestamoDTO[] {
        return this.obtenerPrestamosActivos().map(
            prestamo => this.convertirAResumen(prestamo)
        );
    }

    public obtenerResumenHistorialUsuario(
        usuario: Usuario
    ): ResumenPrestamoDTO[] {
        return this.obtenerHistorialUsuario(usuario).map(
            prestamo => this.convertirAResumen(prestamo)
        );
    }

    private convertirAReporteDevolucion(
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

    public obtenerReportesDevoluciones():
        ReporteDevolucionDTO[] {
        return this.obtenerPrestamosFinalizados().map(
            prestamo =>
                this.convertirAReporteDevolucion(prestamo)
        );
    }

    public obtenerReportesDevolucionesConDanos():
        ReporteDevolucionDTO[] {
        return this.obtenerDevolucionesConDanos().map(
            prestamo =>
                this.convertirAReporteDevolucion(prestamo)
        );
    }

    public existenPrestamosActivos(): boolean {
        return this.prestamos.buscar(
            prestamo => prestamo.estaActivo()
        ) !== undefined;
    }

    public usuarioTienePrestamosActivos(
        usuario: Usuario
    ): boolean {
        return this.prestamos.buscar(
            prestamo =>
                prestamo.usuario.id === usuario.id &&
                prestamo.estaActivo()
        ) !== undefined;
    }

    public libroTienePrestamoActivo(idLibro: number): boolean {
        return this.prestamos.buscar(
            prestamo =>
                prestamo.libro.id === idLibro &&
                prestamo.estaActivo()
        ) !== undefined;
    }

    public existenDevolucionesConDanos(): boolean {
        return this.prestamos.buscar(
            prestamo =>
                prestamo.getDetalleDevolucion()
                    ?.presentaDanos() ?? false
        ) !== undefined;
    }

    public todosLosPrestamosEstanFinalizados(): boolean {
        return !this.existenPrestamosActivos();
    }
    public todosLosPrestamosFinalizadosSinDanos(): boolean {
        return this.obtenerPrestamosFinalizados().every(
            prestamo =>
                prestamo.getDetalleDevolucion()
                    ?.presentaDanos() === false
        );
    }

    public todosLosPrestamosSonConsistentes(): boolean {
        return this.obtenerPrestamos().every(prestamo => {
            if (prestamo.estaActivo()) {
                return !prestamo.libro.estaDisponible() &&
                    prestamo.usuario.consultarPrestamosActivos() > 0;
            }

            return prestamo.getDetalleDevolucion() !== null;
        });
    }

    public calcularTotalDiasPrestados(): number {
        return this.obtenerPrestamosFinalizados().reduce(
            (total, prestamo) =>
                total +
                (prestamo.calcularDuracionPrestamo() ?? 0),
            0
        );
    }

    public calcularPromedioDuracionPrestamos(): number {
        const finalizados = this.obtenerPrestamosFinalizados();

        if (finalizados.length === 0) {
            return 0;
        }

        const totalDias = finalizados.reduce(
            (total, prestamo) =>
                total +
                (prestamo.calcularDuracionPrestamo() ?? 0),
            0
        );

        return totalDias / finalizados.length;
    }

    public obtenerPrestamoDeMayorDuracion():
        Prestamo | undefined {
        return this.obtenerPrestamosFinalizados()
            .reduce<Prestamo | undefined>(
                (mayor, prestamo) => {
                    if (mayor === undefined) {
                        return prestamo;
                    }

                    const duracionActual =
                        prestamo.calcularDuracionPrestamo() ?? 0;

                    const duracionMayor =
                        mayor.calcularDuracionPrestamo() ?? 0;

                    return duracionActual > duracionMayor
                        ? prestamo
                        : mayor;
                },
                undefined
            );
    }

    public contabilizarPrestamosPorLibro():
        Record<number, number> {
        return this.obtenerPrestamos().reduce<Record<number, number>>(
            (acumulador, prestamo) => {
                const idLibro = prestamo.libro.id;

                acumulador[idLibro] =
                    (acumulador[idLibro] ?? 0) + 1;

                return acumulador;
            },
            {}
        );
    }

    public contabilizarPrestamosPorEstadoFisico():
        Record<EstadoLibro, number> {
        return this.obtenerPrestamosFinalizados()
            .reduce<Record<EstadoLibro, number>>(
                (acumulador, prestamo) => {
                    const detalle =
                        prestamo.getDetalleDevolucion();

                    if (detalle !== null) {
                        acumulador[detalle.estadoLibro]++;
                    }

                    return acumulador;
                },
                {
                    Bueno: 0,
                    Deteriorado: 0,
                    Dañado: 0
                }
            );
    }

    public obtenerEstadisticasGenerales():
        EstadisticasPrestamosDTO {
        const estadisticas = this.obtenerPrestamos().reduce(
            (acumulador, prestamo) => {
                acumulador.totalPrestamos++;

                if (prestamo.estaActivo()) {
                    acumulador.prestamosActivos++;
                } else {
                    acumulador.prestamosFinalizados++;

                    acumulador.totalDiasPrestados +=
                        prestamo.calcularDuracionPrestamo() ?? 0;

                    if (
                        prestamo.getDetalleDevolucion()
                            ?.presentaDanos()
                    ) {
                        acumulador.devolucionesConDanos++;
                    }
                }

                return acumulador;
            },
            {
                totalPrestamos: 0,
                prestamosActivos: 0,
                prestamosFinalizados: 0,
                devolucionesConDanos: 0,
                totalDiasPrestados: 0
            }
        );

        const promedioDuracionDias =
            estadisticas.prestamosFinalizados === 0
                ? 0
                : estadisticas.totalDiasPrestados /
                estadisticas.prestamosFinalizados;

        return {
            ...estadisticas,
            promedioDuracionDias
        };
    }

    public obtenerIdsLibrosUnicos(): number[] {
        const ids = this.prestamos.transformar(
            prestamo => prestamo.libro.id
        );

        return [...new Set(ids)];
    }

    public obtenerIdsBibliotecariosUnicos(): number[] {
        const ids = this.prestamos.transformar(
            prestamo => prestamo.bibliotecario.id
        );

        return [...new Set(ids)];
    }

    public obtenerUsuariosUnicos(): Usuario[] {
        const usuarios = new Map<number, Usuario>();

        for (const prestamo of this.obtenerPrestamos()) {
            if (!usuarios.has(prestamo.usuario.id)) {
                usuarios.set(
                    prestamo.usuario.id,
                    prestamo.usuario
                );
            }
        }

        return [...usuarios.values()];
    }

    public consultarCantidadUsuariosConPrestamos(): number {
        return this.obtenerUsuariosUnicos().length;
    }

    public obtenerPrestamosVencidos(
        fechaReferencia: Date = new Date()
    ): Prestamo[] {
        this.validarFechaReferencia(fechaReferencia);

        return this.prestamos.filtrar(
            prestamo =>
                this.cumpleCriterioVencimiento(prestamo, fechaReferencia)
        );
    }

    public existenPrestamosVencidos(
        fechaReferencia: Date = new Date()
    ): boolean {
        this.validarFechaReferencia(fechaReferencia);

        return this.prestamos.buscar(
            prestamo => this.cumpleCriterioVencimiento(
                prestamo,
                fechaReferencia
            )
        ) !== undefined;
    }

    public obtenerResumenesPrestamosVencidos(
        fechaReferencia: Date = new Date()
    ): ResumenPrestamoDTO[] {
        return this.obtenerPrestamosVencidos(fechaReferencia)
            .map(prestamo => this.convertirAResumen(prestamo));
    }

    private cumpleCriterioVencimiento(
        prestamo: Prestamo,
        fechaReferencia: Date
    ): boolean {
        return (
            prestamo.getFechaPrestamo().getTime() <=
            fechaReferencia.getTime() &&
            prestamo.estaVencido(fechaReferencia)
        );
    }

    private validarFechaReferencia(fechaReferencia: Date): void {
        if (!esFechaValida(fechaReferencia)) {
            throw new Error("La fecha de referencia no es válida.");
        }
    }
}
