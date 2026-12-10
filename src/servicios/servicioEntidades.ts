import type { Identificable } from "../interfaces/identificable.js";
import type { Descriptible } from "../interfaces/descriptible.js";
import type { Activable } from "../interfaces/activable.js";
import type { ConsultableEstado } from "../interfaces/consultableEstado.js";
import type { ConsultableSaldo } from "../interfaces/consultableSaldo.js";
import type { ConsultablePago } from "../interfaces/consultablePago.js";
import type { Abonable } from "../interfaces/abonable.js";
import type { Persona } from "../entidades/persona.js";

export class ServicioEntidades {

    public static obtenerDescripciones(
        entidades: readonly Descriptible[]
    ): string[] {
        return entidades.map(
            entidad => entidad.obtenerDescripcion()
        );
    }

    public static obtenerIds(
        entidades: readonly Identificable[]
    ): number[] {
        return entidades.map(
            entidad => entidad.id
        );
    }

    public static obtenerActivos<T extends ConsultableEstado>(
        entidades: readonly T[]
    ): T[] {
        return entidades.filter(
            entidad => entidad.estaActivo()
        );
    }

    public static desactivarTodos(
        entidades: readonly Activable[]
    ): number {
        let cantidad = 0;

        for (const entidad of entidades) {
            if (entidad.desactivar()) {
                cantidad++;
            }
        }

        return cantidad;
    }

    public static activarTodos(
        entidades: readonly Activable[]
    ): number {
        let cantidad = 0;

        for (const entidad of entidades) {
            if (entidad.activar()) {
                cantidad++;
            }
        }

        return cantidad;
    }

    public static calcularSaldoTotal(
        entidades: readonly ConsultableSaldo[]
    ): number {
        return entidades.reduce(
            (total, entidad) => total + entidad.getSaldo(),
            0
        );
    }

    public static obtenerPagosPendientes<T extends ConsultablePago>(
        entidades: readonly T[]
    ): T[] {
        return entidades.filter(
            entidad => !entidad.estaPagada()
        );
    }

    public static procesarAbono(
        entidad: Abonable,
        monto: number
    ): boolean {
        return entidad.abonar(monto);
    }

    public static obtenerRoles(
        personas: readonly Persona[]
    ): string[] {
        return personas.map(
            persona => persona.obtenerRol()
        );
    }
}
