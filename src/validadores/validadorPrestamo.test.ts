import { describe, expect, it } from "vitest";
import { validarDatosPrestamo } from "./validadorPrestamo.js";

const VALIDOS = { idLibro: 3, idUsuario: 2, idBibliotecario: 1 };

describe("validarDatosPrestamo: datos válidos", () => {
    it("acepta un objeto con los tres ids y los devuelve", () => {
        expect(validarDatosPrestamo(VALIDOS)).toEqual({ exito: true, datos: VALIDOS });
    });

    it("descarta los campos desconocidos, como un comentario", () => {
        const resultado = validarDatosPrestamo({ ...VALIDOS, comentario: "Lo recoge mañana" });

        expect(resultado).toEqual({ exito: true, datos: VALIDOS });
    });
});

describe("validarDatosPrestamo: campos que asigna el servidor", () => {
    it.each([
        ["un id", { id: 1 }],
        ["una fecha", { fechaPrestamo: "2020-01-01T00:00:00.000Z" }],
        ["un id nulo", { id: null }]
    ])("rechaza %s con CAMPO_NO_PERMITIDO", (_nombre, extra) => {
        expect(validarDatosPrestamo({ ...VALIDOS, ...extra })).toEqual({ exito: false, error: "CAMPO_NO_PERMITIDO" });
    });

    it("informa de la estructura antes que del campo no permitido", () => {
        expect(validarDatosPrestamo({ id: 1, idLibro: 3 })).toEqual({ exito: false, error: "ESTRUCTURA_PRESTAMO_INVALIDA" });
    });

    it("informa del campo no permitido antes que de un id inválido", () => {
        expect(validarDatosPrestamo({ ...VALIDOS, idLibro: 0, id: 1 })).toEqual({ exito: false, error: "CAMPO_NO_PERMITIDO" });
    });
});

describe("validarDatosPrestamo: estructura", () => {
    it.each([
        ["null", null],
        ["una lista", [3, 2, 1]],
        ["un texto", "préstamo"],
        ["un número", 4]
    ])("rechaza %s con ESTRUCTURA_PRESTAMO_INVALIDA", (_nombre, datos) => {
        expect(validarDatosPrestamo(datos)).toEqual({ exito: false, error: "ESTRUCTURA_PRESTAMO_INVALIDA" });
    });

    it.each(["idLibro", "idUsuario", "idBibliotecario"])(
        "rechaza un objeto sin %s con ESTRUCTURA_PRESTAMO_INVALIDA",
        campo => {
            const datos: Record<string, unknown> = { ...VALIDOS };
            delete datos[campo];

            expect(validarDatosPrestamo(datos)).toEqual({ exito: false, error: "ESTRUCTURA_PRESTAMO_INVALIDA" });
        }
    );
});

describe("validarDatosPrestamo: ids", () => {
    it.each(["idLibro", "idUsuario", "idBibliotecario"])(
        "rechaza %s escrito como texto con ID_INVALIDO",
        campo => {
            expect(validarDatosPrestamo({ ...VALIDOS, [campo]: "1" })).toEqual({ exito: false, error: "ID_INVALIDO" });
        }
    );

    it.each([0, -1, 1.5, null])("rechaza un id %s con ID_INVALIDO", valor => {
        expect(validarDatosPrestamo({ ...VALIDOS, idBibliotecario: valor })).toEqual({ exito: false, error: "ID_INVALIDO" });
    });
});
