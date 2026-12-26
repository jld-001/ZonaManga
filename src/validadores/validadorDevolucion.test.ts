import { describe, expect, it } from "vitest";
import { validarDatosDevolucion } from "./validadorDevolucion.js";

describe("validarDatosDevolucion: datos válidos", () => {
    it("acepta el estado del libro con sus observaciones", () => {
        expect(validarDatosDevolucion({ estadoLibro: "Deteriorado", observaciones: "Esquina doblada" })).toEqual({
            exito: true,
            datos: { estadoLibro: "Deteriorado", observaciones: "Esquina doblada" }
        });
    });

    it("sin observaciones las deja como texto vacío", () => {
        expect(validarDatosDevolucion({ estadoLibro: "Bueno" })).toEqual({
            exito: true,
            datos: { estadoLibro: "Bueno", observaciones: "" }
        });
    });

    it("descarta los campos que no forman parte de la devolución, como una fecha", () => {
        expect(validarDatosDevolucion({ estadoLibro: "Bueno", fechaDevolucion: "2020-01-01T00:00:00.000Z" })).toEqual({
            exito: true,
            datos: { estadoLibro: "Bueno", observaciones: "" }
        });
    });

    it("deja al negocio la regla de las observaciones obligatorias", () => {
        expect(validarDatosDevolucion({ estadoLibro: "Dañado" })).toEqual({
            exito: true,
            datos: { estadoLibro: "Dañado", observaciones: "" }
        });
    });
});

describe("validarDatosDevolucion: estructura", () => {
    it.each([
        ["null", null],
        ["una lista", ["Bueno"]],
        ["un texto", "Bueno"],
        ["un objeto sin estadoLibro", { observaciones: "Sin tapa" }],
        ["unas observaciones que no son texto", { estadoLibro: "Dañado", observaciones: 5 }],
        ["unas observaciones nulas", { estadoLibro: "Bueno", observaciones: null }]
    ])("rechaza %s con ESTRUCTURA_DEVOLUCION_INVALIDA", (_nombre, datos) => {
        expect(validarDatosDevolucion(datos)).toEqual({ exito: false, error: "ESTRUCTURA_DEVOLUCION_INVALIDA" });
    });
});

describe("validarDatosDevolucion: estado del libro", () => {
    it.each(["Roto", "bueno", "", 1, null])("rechaza el estado %s con ESTADO_LIBRO_INVALIDO", estadoLibro => {
        expect(validarDatosDevolucion({ estadoLibro })).toEqual({ exito: false, error: "ESTADO_LIBRO_INVALIDO" });
    });
});
