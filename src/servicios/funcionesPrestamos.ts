
import type { Libro } from "../entidades/libro.js";
import type { Usuario } from "../entidades/usuario.js";
import type { Bibliotecario } from "../entidades/bibliotecario.js";
import type { EstadoLibro } from "../entidades/detalleDevolucion.js";
import type { RegistroPrestamos } from "../entidades/registroPrestamos.js";
import type { ResultadoAnulacionPrestamo } from "../tipos/resultadoAnulacion.js";
import { Prestamo } from "../entidades/prestamo.js";
import { Multa } from "../entidades/multa.js";

import { crearExito, crearFallo } from "../tipos/resultado.js";
import { esEnteroPositivo, esTextoNoVacio } from "../utilidades/typeGuards.js";

export function prestarLibro(
    libro: Libro,
    usuario: Usuario
): boolean {
    if (
        !libro.estaDisponible() ||
        !usuario.puedeSolicitarPrestamo()
    ) {
        return false;
    }

    if (!libro.prestar()) {
        return false;
    }

    if (!usuario.registrarPrestamo()) {
        libro.devolver();

        return false;
    }

    return true;
}

export function crearPrestamo(
    id: number,
    libro: Libro,
    usuario: Usuario,
    bibliotecario: Bibliotecario,
    registro: RegistroPrestamos,
    fechaPrestamo: Date = new Date()
): Prestamo | null {
    if (!esEnteroPositivo(id)) {
        return null;
    }

    if (registro.existePrestamo(id)) {
        return null;
    }

    if (!bibliotecario.estaActivo()) {
        return null;
    }

    let prestamo: Prestamo;

    try {
        prestamo = new Prestamo(
            id,
            libro,
            usuario,
            fechaPrestamo,
            bibliotecario
        );
    } catch {
        return null;
    }

    if (!prestarLibro(libro, usuario)) {
        return null;
    }

    if (!registro.registrarPrestamo(prestamo)) {
        libro.devolver();
        usuario.registrarDevolucion();

        return null;
    }

    return prestamo;
}

export function finalizarPrestamo(
    prestamo: Prestamo,
    estadoLibro: EstadoLibro,
    observaciones: string = "",
    fechaDevolucion: Date = new Date()
): boolean {
    const libro = prestamo.libro;
    const usuario = prestamo.usuario;

    if (
        !prestamo.estaActivo() ||
        libro.estaDisponible() ||
        usuario.consultarPrestamosActivos() <= 0
    ) {
        return false;
    }

    let multa: Multa | null = null;

    try {
        const montoMulta =
            prestamo.calcularMultaRetraso(fechaDevolucion);

        if (montoMulta > 0) {
            if (usuario.buscarMultaPorId(prestamo.id) !== undefined) {
                return false;
            }

            multa = new Multa(prestamo.id, montoMulta);
        }
    } catch {
        return false;
    }

    if (
        !prestamo.finalizar(
            fechaDevolucion,
            estadoLibro,
            observaciones
        )
    ) {
        return false;
    }

    libro.devolver();
    usuario.registrarDevolucion();

    if (multa !== null) {
        usuario.registrarMulta(multa);
    }

    return true;
}

export function anularPrestamo(
    prestamo: Prestamo,
    motivo: string,
    fechaAnulacion: Date
): ResultadoAnulacionPrestamo {
    if (!prestamo.estaActivo()) {
        return crearFallo("PRESTAMO_NO_ACTIVO");
    }

    if (!esTextoNoVacio(motivo)) {
        return crearFallo("MOTIVO_INVALIDO");
    }

    if (!prestamo.anular(fechaAnulacion, motivo)) {
        return crearFallo("FECHA_INVALIDA");
    }

    prestamo.libro.devolver();
    prestamo.usuario.registrarDevolucion();

    return crearExito(undefined);
}
