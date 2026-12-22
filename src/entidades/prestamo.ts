import type { Libro } from "./libro.js";
import type { Usuario } from "./usuario.js";
import type { Bibliotecario } from "./bibliotecario.js";

import type { Identificable } from "../interfaces/identificable.js";
import type { Descriptible } from "../interfaces/descriptible.js";
import type { EstadoPrestamo } from "../tipos/estadoPrestamo.js";

import type { EstadoLibro } from "./detalleDevolucion.js";
import { DetalleDevolucion } from "./detalleDevolucion.js";
import { DetalleAnulacion } from "./detalleAnulacion.js";
import { esEnteroPositivo, esFechaValida, esEnteroNoNegativo } from "../utilidades/typeGuards.js";

export class Prestamo implements Identificable, Descriptible {

    private static readonly milisegundosPorDia =
        1000 * 60 * 60 * 24;

    public readonly id: number;
    public readonly libro: Libro;
    public readonly usuario: Usuario;
    public readonly bibliotecario: Bibliotecario;

    public readonly plazoDias: number;
    public readonly tarifaMultaDiaria: number;

    private readonly fechaPrestamo: Date;
    private readonly fechaLimiteDevolucion: Date;

    private detalleDevolucion: DetalleDevolucion | null = null;
    private detalleAnulacion: DetalleAnulacion | null = null;

    constructor(
        id: number,
        libro: Libro,
        usuario: Usuario,
        fechaPrestamo: Date,
        bibliotecario: Bibliotecario
    ) {
        if (!esEnteroPositivo(id)) {
            throw new Error("El ID debe ser un entero positivo.");
        }

        if (
            !esFechaValida(fechaPrestamo)
        ) {
            throw new Error("La fecha del préstamo debe ser válida.");
        }

        const plazoDias = usuario.obtenerPlazoPrestamo();
        const tarifaMultaDiaria = usuario.obtenerTarifaMultaDiaria();

        if (!esEnteroPositivo(plazoDias)) {
            throw new Error("El plazo del préstamo no es válido.");
        }

        if (!esEnteroNoNegativo(tarifaMultaDiaria)) {
            throw new Error("La tarifa diaria de multa no es válida.");
        }

        this.id = id;
        this.libro = libro;
        this.usuario = usuario;
        this.bibliotecario = bibliotecario;

        this.fechaPrestamo = new Date(fechaPrestamo.getTime());

        this.plazoDias = plazoDias;

        this.tarifaMultaDiaria = tarifaMultaDiaria;

        this.fechaLimiteDevolucion = new Date(
            this.fechaPrestamo.getTime() +
            this.plazoDias * Prestamo.milisegundosPorDia
        );

        if (!esFechaValida(this.fechaLimiteDevolucion)) {
            throw new Error("La fecha límite no es válida.");
        }
    }

    public getFechaPrestamo(): Date {
        return new Date(this.fechaPrestamo.getTime());
    }

    public getFechaLimiteDevolucion(): Date {
        return new Date(
            this.fechaLimiteDevolucion.getTime()
        );
    }

    public estaActivo(): boolean {
        return !this.estaFinalizado() && !this.estaAnulado();
    }

    public estaFinalizado(): boolean {
        return this.detalleDevolucion !== null;
    }

    public estaAnulado(): boolean {
        return this.detalleAnulacion !== null;
    }

    public obtenerEstado(): EstadoPrestamo {
        if (this.estaAnulado()) {
            return "Anulado";
        }

        return this.estaFinalizado()
            ? "Finalizado"
            : "Activo";
    }

    public finalizar(
        fechaDevolucion: Date,
        estadoLibro: EstadoLibro,
        observaciones: string = ""
    ): boolean {
        if (!this.estaActivo()) {
            return false;
        }

        if (
            !esFechaValida(fechaDevolucion)
        ) {
            return false;
        }

        if (
            fechaDevolucion.getTime() <
            this.fechaPrestamo.getTime()
        ) {
            return false;
        }

        try {
            this.detalleDevolucion = new DetalleDevolucion(
                fechaDevolucion,
                estadoLibro,
                observaciones
            );

            return true;
        } catch {
            return false;
        }
    }

    public getDetalleDevolucion(): DetalleDevolucion | null {
        return this.detalleDevolucion;
    }

    public anular(fechaAnulacion: Date, motivo: string): boolean {
        if (!this.estaActivo()) {
            return false;
        }

        if (fechaAnulacion.getTime() < this.fechaPrestamo.getTime()) {
            return false;
        }

        try {
            this.detalleAnulacion = new DetalleAnulacion(
                fechaAnulacion,
                motivo
            );

            return true;
        } catch {
            return false;
        }
    }

    public getDetalleAnulacion(): DetalleAnulacion | null {
        return this.detalleAnulacion;
    }

    public calcularDuracionPrestamo(): number | null {
        if (this.detalleDevolucion === null) {
            return null;
        }

        const fechaDevolucion =
            this.detalleDevolucion.getFechaDevolucion();

        const diferencia =
            fechaDevolucion.getTime() -
            this.fechaPrestamo.getTime();

        return Math.floor(
            diferencia / Prestamo.milisegundosPorDia
        );
    }

    public calcularDiasRetraso(
        fechaReferencia: Date = new Date()
    ): number {
        const fecha =
            this.detalleDevolucion?.getFechaDevolucion() ??
            fechaReferencia;

        if (
            !esFechaValida(fecha) ||
            fecha.getTime() < this.fechaPrestamo.getTime()
        ) {
            throw new Error("La fecha de referencia no es válida.");
        }

        const diferencia =
            fecha.getTime() -
            this.fechaLimiteDevolucion.getTime();

        return Math.max(
            0,
            Math.ceil(
                diferencia / Prestamo.milisegundosPorDia
            )
        );
    }

    public estaVencido(
        fechaReferencia: Date = new Date()
    ): boolean {
        return this.estaActivo() &&
            this.calcularDiasRetraso(fechaReferencia) > 0;
    }

    public calcularMultaRetraso(
        fechaReferencia: Date = new Date()
    ): number {
        const monto =
            this.calcularDiasRetraso(fechaReferencia) *
            this.tarifaMultaDiaria;

        if (!esEnteroNoNegativo(monto)) {
            throw new Error("El monto de la multa no es válido.");
        }

        return monto;
    }

    public obtenerResumen(): string {
        const estado = this.estaActivo()
            ? "Activo"
            : "Inactivo";

        return `Usuario: ${this.usuario.nombre} | Libro: ${this.libro.titulo} | Bibliotecario: ${this.bibliotecario.nombre} | Estado: ${estado}`;
    }

    public obtenerDescripcion(): string {
        return `ID: ${this.id} | ${this.obtenerResumen()}`;
    }
}
