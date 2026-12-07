
import type { Identificable } from "../interfaces/identificable.js";
import type { Activable } from "../interfaces/activable.js";
import { esEnteroPositivo, esTextoNoVacio } from "../utilidades/typeGuards.js";

export class Membresia implements Identificable, Activable {

    public readonly id: number;
    public readonly titular: string;

    private mesesVigencia: number;
    private activa = true;

    constructor(
        id: number,
        titular: string,
        mesesVigencia: number
    ) {
        if (!esEnteroPositivo(id)) {
            throw new Error("El ID debe ser un entero positivo.");
        }

        if (!esTextoNoVacio(titular)) {
            throw new Error("El nombre del titular es obligatorio.");
        }

        if (!esEnteroPositivo(mesesVigencia)) {
            throw new Error("La vigencia inicial debe ser un entero positivo.");
        }

        this.id = id;
        this.titular = titular.trim();
        this.mesesVigencia = mesesVigencia;
    }

    public estaActiva(): boolean {
        return this.activa;
    }

    public estaActivo(): boolean {
        return this.estaActiva();
    }

    public getMesesVigencia(): number {
        return this.mesesVigencia;
    }

    public activar(): boolean {
        if (this.estaActiva()) {
            return false;
        }

        this.activa = true;

        return true;
    }

    public desactivar(): boolean {
        if (!this.estaActiva()) {
            return false;
        }

        this.activa = false;

        return true;
    }

    public renovar(mesesAdicionales: number): boolean {
        if (!this.estaActiva()) {
            return false;
        }

        if (!Membresia.esCantidadMesesValida(mesesAdicionales)) {
            return false;
        }

        const nuevaVigencia =
            this.mesesVigencia + mesesAdicionales;

        if (!Membresia.esCantidadMesesValida(nuevaVigencia)) {
            return false;
        }

        this.mesesVigencia = nuevaVigencia;

        return true;
    }

    private static esCantidadMesesValida(meses: number): boolean {
        return Number.isSafeInteger(meses) && meses > 0;
    }
}
