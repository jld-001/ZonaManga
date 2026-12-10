
import type { Identificable } from "../interfaces/identificable.js";
import type { EstadoLibro } from "../tipos/estadoLibro.js";
import type { EstadoPrestamo } from "../tipos/estadoPrestamo.js";
import type { TipoPolitica } from "../tipos/tipoPolitica.js";
import type { PerfilUsuario } from "../tipos/perfilUsuario.js";
import type { ResumenPrestamoDTO } from "../dto/resumenPrestamo.js";

import { ESTADOS_LIBRO } from "../tipos/estadoLibro.js";
import { ESTADOS_PRESTAMO } from "../tipos/estadoPrestamo.js";
import { TIPOS_POLITICA } from "../tipos/tipoPolitica.js";
import { PERFILES_USUARIO } from "../tipos/perfilUsuario.js";

export type TypeGuard<T> =
    (valor: unknown) => valor is T;

export function esObjeto(
    valor: unknown
): valor is object {
    return typeof valor === "object" &&
        valor !== null &&
        !Array.isArray(valor);
}

export function esTexto(
    valor: unknown
): valor is string {
    return typeof valor === "string";
}

export function esTextoNoVacio(
    valor: unknown
): boolean {
    return esTexto(valor) &&
        valor.trim().length > 0;
}

export function esEnteroPositivo(
    valor: unknown
): boolean {
    return typeof valor === "number" &&
        Number.isSafeInteger(valor) &&
        valor > 0;
}

export function esEnteroNoNegativo(
    valor: unknown
): boolean {
    return typeof valor === "number" &&
        Number.isSafeInteger(valor) &&
        valor >= 0;
}

export function esIdentificable(
    valor: unknown
): valor is Identificable {
    return esObjeto(valor) &&
        "id" in valor &&
        typeof valor.id === "number";
}

export function tieneMetodosDescriptible(
    valor: unknown
): boolean {
    return esObjeto(valor) &&
        "obtenerDescripcion" in valor &&
        typeof valor.obtenerDescripcion === "function";
}

export function tieneMetodosActivable(
    valor: unknown
): boolean {
    return esObjeto(valor) &&
        "estaActivo" in valor &&
        typeof valor.estaActivo === "function" &&
        "activar" in valor &&
        typeof valor.activar === "function" &&
        "desactivar" in valor &&
        typeof valor.desactivar === "function";
}

export function tieneMetodosPagable(
    valor: unknown
): boolean {
    return esObjeto(valor) &&
        "getSaldo" in valor &&
        typeof valor.getSaldo === "function" &&
        "estaPagada" in valor &&
        typeof valor.estaPagada === "function" &&
        "abonar" in valor &&
        typeof valor.abonar === "function";
}

export function esEstadoLibro(
    valor: unknown
): valor is EstadoLibro {
    return ESTADOS_LIBRO.some((estado) => estado === valor);
}

export function esEstadoPrestamo(
    valor: unknown
): valor is EstadoPrestamo {
    return ESTADOS_PRESTAMO.some((estado) => estado === valor);
}

export function esTipoPolitica(
    valor: unknown
): valor is TipoPolitica {
    return TIPOS_POLITICA.some((tipo) => tipo === valor);
}

export function esPerfilUsuario(
    valor: unknown
): valor is PerfilUsuario {
    return PERFILES_USUARIO.some((perfil) => perfil === valor);
}

export function esFechaValida(valor: unknown): valor is Date {
    return valor instanceof Date &&
        !Number.isNaN(valor.getTime());
}


export function esTextoFechaValida(valor: unknown): boolean {
    return esTexto(valor) &&
        esTextoNoVacio(valor) &&
        esFechaValida(new Date(valor));
}
export function esResumenPrestamoDTO(
    valor: unknown
): valor is ResumenPrestamoDTO {
    return esObjeto(valor) &&
        "id" in valor &&
        esEnteroPositivo(valor.id) &&
        "libro" in valor &&
        esTextoNoVacio(valor.libro) &&
        "usuario" in valor &&
        esTextoNoVacio(valor.usuario) &&
        "bibliotecario" in valor &&
        esTextoNoVacio(valor.bibliotecario) &&
        "estado" in valor &&
        esEstadoPrestamo(valor.estado) &&
        "fechaPrestamo" in valor &&
        esTextoFechaValida(valor.fechaPrestamo) &&
        "fechaLimiteDevolucion" in valor &&
        esTextoFechaValida(valor.fechaLimiteDevolucion) &&
        "plazoDias" in valor &&
        esEnteroPositivo(valor.plazoDias) &&
        "tarifaMultaDiaria" in valor &&
        esEnteroNoNegativo(valor.tarifaMultaDiaria);
}

export function esArregloDe<T>(
    valor: unknown,
    guardia: TypeGuard<T>
): valor is T[] {
    if (!Array.isArray(valor)) {
        return false;
    }

    for (const elemento of valor) {
        if (!guardia(elemento)) {
            return false;
        }
    }

    return true;
}

export function filtrarPorTipo<T>(
    elementos: readonly unknown[],
    guardia: TypeGuard<T>
): T[] {
    return elementos.filter(guardia);
}
