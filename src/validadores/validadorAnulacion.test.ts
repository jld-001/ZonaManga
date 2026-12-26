import { describe, expect, it } from "vitest";
import { validarDatosAnulacion } from "./validadorAnulacion.js";

describe("validarDatosAnulacion: datos válidos", () => {
    it("acepta un motivo en texto", () => {
        expect(validarDatosAnulacion({ motivo: "Se registró por error" })).toEqual({
            exito: true,
            datos: { motivo: "Se registró por error" }
        });
    });

    it("descarta los campos que no forman parte de la anulación, como una fecha", () => {
        expect(validarDatosAnulacion({ motivo: "Se registró por error", fechaAnulacion: "2020-01-01T00:00:00.000Z" })).toEqual({
            exito: true,
            datos: { motivo: "Se registró por error" }
        });
    });

    it("deja al negocio la regla del motivo vacío", () => {
        expect(validarDatosAnulacion({ motivo: "   " })).toEqual({
            exito: true,
            datos: { motivo: "   " }
        });
    });
});

describe("validarDatosAnulacion: estructura", () => {
    it.each([
        ["null", null],
        ["una lista", ["Se registró por error"]],
        ["un texto", "Se registró por error"],
        ["un objeto sin motivo", {}],
        ["un motivo que no es texto", { motivo: 5 }],
        ["un motivo nulo", { motivo: null }]
    ])("rechaza %s con ESTRUCTURA_ANULACION_INVALIDA", (_nombre, datos) => {
        expect(validarDatosAnulacion(datos)).toEqual({ exito: false, error: "ESTRUCTURA_ANULACION_INVALIDA" });
    });
});
