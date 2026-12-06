
import type { Identificable } from "../interfaces/identificable.js";

import {
    obtenerValoresPropiedad,
    buscarPorPropiedad,
    filtrarPorPropiedad,
    existePorPropiedad,
    obtenerValoresUnicos
} from "../utilidades/funcionesPropiedades.js";

export class RegistroGenerico<T extends Identificable> {

    private readonly elementos = new Map<number, T>();

    public registrar(elemento: T): boolean {
        if (!this.esIdValido(elemento.id)) {
            return false;
        }

        if (this.existe(elemento.id)) {
            return false;
        }

        this.elementos.set(elemento.id, elemento);

        return true;
    }

    public buscarPorId(id: number): T | undefined {
        return this.elementos.get(id);
    }

    public existe(id: number): boolean {
        return this.elementos.has(id);
    }

    public obtenerTodos(): T[] {
        return [...this.elementos.values()];
    }

    public consultarCantidad(): number {
        return this.elementos.size;
    }

    public estaVacio(): boolean {
        return this.elementos.size === 0;
    }

    public obtenerIds(): number[] {
        return [...this.elementos.keys()];
    }

    public buscar(
        condicion: (elemento: T) => boolean
    ): T | undefined {
        return this.obtenerTodos().find(condicion);
    }

    public filtrar(
        condicion: (elemento: T) => boolean
    ): T[] {
        return this.obtenerTodos().filter(condicion);
    }

    public transformar<R>(
        transformacion: (elemento: T) => R
    ): R[] {
        return this.obtenerTodos().map(transformacion);
    }

    public obtenerValores<K extends keyof T>(
        propiedad: K
    ): T[K][] {
        return obtenerValoresPropiedad(
            this.obtenerTodos(),
            propiedad
        );
    }

    public buscarPorPropiedad<K extends keyof T>(
        propiedad: K,
        valor: T[K]
    ): T | undefined {
        return buscarPorPropiedad(
            this.obtenerTodos(),
            propiedad,
            valor
        );
    }

    public filtrarPorPropiedad<K extends keyof T>(
        propiedad: K,
        valor: T[K]
    ): T[] {
        return filtrarPorPropiedad(
            this.obtenerTodos(),
            propiedad,
            valor
        );
    }

    public existePorPropiedad<K extends keyof T>(
        propiedad: K,
        valor: T[K]
    ): boolean {
        return existePorPropiedad(
            this.obtenerTodos(),
            propiedad,
            valor
        );
    }

    public obtenerValoresUnicos<K extends keyof T>(
        propiedad: K
    ): T[K][] {
        return obtenerValoresUnicos(
            this.obtenerTodos(),
            propiedad
        );
    }

    public eliminar(id: number): boolean {
        return this.elementos.delete(id);
    }

    private esIdValido(id: number): boolean {
        return Number.isSafeInteger(id) && id > 0;
    }
}
