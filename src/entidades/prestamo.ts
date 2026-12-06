
import type { Libro } from "./libro.js";
import type { Usuario } from "./usuario.js";
import type { Bibliotecario } from "./bibliotecario.js";

import type { Identificable } from "../interfaces/identificable.js";
import type { Descriptible } from "../interfaces/descriptible.js";

import { DetalleDevolucion } from "./DetalleDevolucion.js";
import type { EstadoLibro } from "./DetalleDevolucion.js";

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

    constructor(
        id: number,
        libro: Libro,
        usuario: Usuario,
        fechaPrestamo: Date,
        bibliotecario: Bibliotecario
    ) {
        if (!Number.isSafeInteger(id) || id <= 0) {
            throw new Error("El ID debe ser un entero positivo.");
        }

        if (
            !(fechaPrestamo instanceof Date) ||
            Number.isNaN(fechaPrestamo.getTime())
        ) {
            throw new Error("La fecha del préstamo debe ser válida.");
        }

        this.id = id;
        this.libro = libro;
        this.usuario = usuario;
        this.bibliotecario = bibliotecario;

        this.fechaPrestamo = new Date(fechaPrestamo.getTime());

        this.plazoDias = usuario.obtenerPlazoPrestamo();

        this.tarifaMultaDiaria =
            usuario.obtenerTarifaMultaDiaria();

        this.fechaLimiteDevolucion = new Date(
            this.fechaPrestamo.getTime() +
            this.plazoDias * Prestamo.milisegundosPorDia
        );

        if (Number.isNaN(this.fechaLimiteDevolucion.getTime())) {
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
        return this.detalleDevolucion === null;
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
            !(fechaDevolucion instanceof Date) ||
            Number.isNaN(fechaDevolucion.getTime())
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
            !(fecha instanceof Date) ||
            Number.isNaN(fecha.getTime()) ||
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

        if (!Number.isSafeInteger(monto)) {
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
