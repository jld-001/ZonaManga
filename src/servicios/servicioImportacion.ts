import type { RegistrableLibro } from "../interfaces/registrableLibro.js";
import type { DatosLibro } from "../dto/datoLibro.js";
import type { Resultado } from "../tipos/resultado.js";
import type { ErrorJson } from "../utilidades/procesarJson.js";

import type {
    ErrorValidacionLibro
} from "../validadores/validadorLibro.js";

import { Libro } from "../entidades/libro.js";

import {
    crearExito,
    crearFallo
} from "../tipos/resultado.js";

import { procesarJson } from "../utilidades/procesarJson.js";
import { validarDatosLibro } from "../validadores/validadorLibro.js";

export type {
    ErrorValidacionLibro
} from "../validadores/validadorLibro.js";

export type ErrorImportacionLibro =
    ErrorJson |
    ErrorValidacionLibro |
    "LIBRO_DUPLICADO" |
    "ERROR_REGISTRO";

export class ServicioImportacion {

    public static validarDatosLibro(
        datos: unknown
    ): Resultado<DatosLibro, ErrorValidacionLibro> {
        return validarDatosLibro(datos);
    }

    public static async importarLibro(
        registro: RegistrableLibro,
        datos: unknown
    ): Promise<Resultado<Libro, ErrorImportacionLibro>> {

        const resultado = validarDatosLibro(datos);

        if (!resultado.exito) {
            return resultado;
        }

        const { id, titulo, autor } = resultado.datos;

        if (await registro.existeLibro(id)) {
            return crearFallo("LIBRO_DUPLICADO");
        }

        const libro = new Libro(id, titulo, autor);

        if (!(await registro.registrarLibro(libro))) {
            return crearFallo("ERROR_REGISTRO");
        }

        return crearExito(libro);
    }

    public static async importarLibroDesdeJson(
        registro: RegistrableLibro,
        contenido: string
    ): Promise<Resultado<Libro, ErrorImportacionLibro>> {

        const resultado = procesarJson(contenido);

        if (!resultado.exito) {
            return resultado;
        }

        return this.importarLibro(
            registro,
            resultado.datos
        );
    }
}
