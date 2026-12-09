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
        for (const elemento of this.elementos.values()) {
            if (condicion(elemento)) {
                return elemento;
            }
        }

        return undefined;
    }

    public filtrar(
        condicion: (elemento: T) => boolean
    ): T[] {
        const resultados: T[] = [];

        for (const elemento of this.elementos.values()) {
            if (condicion(elemento)) {
                resultados.push(elemento);
            }
        }

        return resultados;
    }

    public transformar<R>(
        transformacion: (elemento: T) => R
    ): R[] {
        const resultados: R[] = [];

        for (const elemento of this.elementos.values()) {
            resultados.push(transformacion(elemento));
        }

        return resultados;
    }

    public obtenerValores<K extends keyof T>(
        propiedad: K
    ): T[K][] {
        return obtenerValoresPropiedad(
            this.elementos.values(),
            propiedad
        );
    }

    public buscarPorPropiedad<K extends keyof T>(
        propiedad: K,
        valor: T[K]
    ): T | undefined {
        return buscarPorPropiedad(
            this.elementos.values(),
            propiedad,
            valor
        );
    }

    public filtrarPorPropiedad<K extends keyof T>(
        propiedad: K,
        valor: T[K]
    ): T[] {
        return filtrarPorPropiedad(
            this.elementos.values(),
            propiedad,
            valor
        );
    }

    public existePorPropiedad<K extends keyof T>(
        propiedad: K,
        valor: T[K]
    ): boolean {
        return existePorPropiedad(
            this.elementos.values(),
            propiedad,
            valor
        );
    }

    public obtenerValoresUnicos<K extends keyof T>(
        propiedad: K
    ): T[K][] {
        return obtenerValoresUnicos(
            this.elementos.values(),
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
