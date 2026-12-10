
import type { Identificable } from "../interfaces/identificable.js";
import type { Pagable } from "../interfaces/pagable.js";
import { esEnteroPositivo } from "../utilidades/typeGuards.js";
export class Multa implements Identificable, Pagable {

    public readonly id: number;
    public readonly valorInicial: number;

    private saldoPendiente: number;

    constructor(id: number, valorInicial: number) {
        if (!esEnteroPositivo(id)) {
            throw new Error("El ID debe ser un entero positivo.");
        }

        if (!esEnteroPositivo(valorInicial)) {
            throw new Error("El valor inicial debe ser un entero positivo.");
        }

        this.id = id;
        this.valorInicial = valorInicial;
        this.saldoPendiente = valorInicial;
    }

    public getSaldo(): number {
        return this.saldoPendiente;
    }

    public estaPagada(): boolean {
        return this.saldoPendiente === 0;
    }

    public abonar(monto: number): boolean {
        if (!esEnteroPositivo(monto)) {
            return false;
        }

        if (monto > this.saldoPendiente) {
            return false;
        }

        this.saldoPendiente -= monto;

        return true;
    }
}
