import { describe, expect, it } from "vitest";
import { validarDatosPrestamo } from "./validadorPrestamo.js";

const VALIDOS = { id: 4, idLibro: 3, idUsuario: 2, idBibliotecario: 1 };

describe("validarDatosPrestamo: datos válidos", () => {
    it("acepta un objeto con los cuatro ids y los devuelve", () => {
        expect(validarDatosPrestamo(VALIDOS)).toEqual({ exito: true, datos: VALIDOS });
    });

    it("descarta los campos que no forman parte del préstamo, como una fecha", () => {
        const resultado = validarDatosPrestamo({ ...VALIDOS, fechaPrestamo: "2020-01-01T00:00:00.000Z" });

        expect(resultado).toEqual({ exito: true, datos: VALIDOS });
    });
});

describe("validarDatosPrestamo: estructura", () => {
    it.each([
        ["null", null],
        ["una lista", [4, 2, 2, 1]],
        ["un texto", "préstamo"],
        ["un número", 4]
    ])("rechaza %s con ESTRUCTURA_PRESTAMO_INVALIDA", (_nombre, datos) => {
        expect(validarDatosPrestamo(datos)).toEqual({ exito: false, error: "ESTRUCTURA_PRESTAMO_INVALIDA" });
    });

    it.each(["id", "idLibro", "idUsuario", "idBibliotecario"])(
        "rechaza un objeto sin %s con ESTRUCTURA_PRESTAMO_INVALIDA",
        campo => {
            const datos: Record<string, unknown> = { ...VALIDOS };
            delete datos[campo];

            expect(validarDatosPrestamo(datos)).toEqual({ exito: false, error: "ESTRUCTURA_PRESTAMO_INVALIDA" });
        }
    );
});

describe("validarDatosPrestamo: ids", () => {
    it.each(["id", "idLibro", "idUsuario", "idBibliotecario"])(
        "rechaza %s escrito como texto con ID_INVALIDO",
        campo => {
            expect(validarDatosPrestamo({ ...VALIDOS, [campo]: "1" })).toEqual({ exito: false, error: "ID_INVALIDO" });
        }
    );

    it.each([0, -1, 1.5, null])("rechaza un id %s con ID_INVALIDO", valor => {
        expect(validarDatosPrestamo({ ...VALIDOS, idBibliotecario: valor })).toEqual({ exito: false, error: "ID_INVALIDO" });
    });
});
