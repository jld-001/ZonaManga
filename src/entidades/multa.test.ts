import { describe, expect, it } from "vitest";
import { Multa } from "./multa.js";

describe("Multa", () => {
    it("guarda el id y el valor, y empieza sin pagar con todo el saldo", () => {
        const multa = new Multa(1, 10000);

        expect(multa.id).toBe(1);
        expect(multa.valorInicial).toBe(10000);
        expect(multa.getSaldo()).toBe(10000);
        expect(multa.estaPagada()).toBe(false);
    });

    it("no acepta abonos que no son un entero positivo", () => {
        const multa = new Multa(1, 10000);

        expect(multa.abonar(-1000)).toBe(false);
        expect(multa.abonar(0)).toBe(false);
        expect(multa.abonar(NaN)).toBe(false);
        expect(multa.abonar(Infinity)).toBe(false);
        expect(multa.abonar(1.5)).toBe(false);

        expect(multa.getSaldo()).toBe(10000);
    });

    it("no acepta un abono mayor que el saldo", () => {
        const multa = new Multa(1, 10000);

        expect(multa.abonar(15000)).toBe(false);
        expect(multa.getSaldo()).toBe(10000);
    });

    it("un abono parcial baja el saldo sin pagarla", () => {
        const multa = new Multa(1, 10000);

        expect(multa.abonar(4000)).toBe(true);
        expect(multa.getSaldo()).toBe(6000);
        expect(multa.estaPagada()).toBe(false);
    });

    it("queda pagada al abonar todo el saldo", () => {
        const multa = new Multa(1, 10000);
        multa.abonar(4000);

        expect(multa.abonar(6000)).toBe(true);
        expect(multa.getSaldo()).toBe(0);
        expect(multa.estaPagada()).toBe(true);
    });

    it("pagada no acepta más abonos", () => {
        const multa = new Multa(1, 10000);
        multa.abonar(10000);

        expect(multa.abonar(1000)).toBe(false);
        expect(multa.getSaldo()).toBe(0);
    });

    it("rechaza un valor inicial que no es un entero positivo", () => {
        expect(() => new Multa(2, -1000)).toThrow("El valor inicial debe ser un entero positivo.");
    });

    it("rechaza un id que no es un entero positivo", () => {
        expect(() => new Multa(-1, 10000)).toThrow("El ID debe ser un entero positivo.");
    });
});
