import type { Biblioteca } from "../entidades/biblioteca.js";
import { Libro } from "../entidades/libro.js";

import type { DatosLibro } from "../dto/datoLibro.js";

import {
    crearExito,
    crearFallo
} from "../tipos/resultado.js";

import type { Resultado } from "../tipos/resultado.js";

import { procesarJson } from "../utilidades/procesarJson.js";
import type { ErrorJson } from "../utilidades/procesarJson.js";

import { validarDatosLibro } from "../validadores/validadorLibro.js";

import type {
    ErrorValidacionLibro
} from "../validadores/validadorLibro.js";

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

    public static importarLibro(
        biblioteca: Biblioteca,
        datos: unknown
    ): Resultado<Libro, ErrorImportacionLibro> {

        const resultado = validarDatosLibro(datos);

        if (!resultado.exito) {
            return resultado;
        }

        const { id, titulo, autor } = resultado.datos;

        if (biblioteca.existeLibro(id)) {
            return crearFallo("LIBRO_DUPLICADO");
        }

        const libro = new Libro(id, titulo, autor);

        if (!biblioteca.registrarLibro(libro)) {
            return crearFallo("ERROR_REGISTRO");
        }

        return crearExito(libro);
    }

    public static importarLibroDesdeJson(
        biblioteca: Biblioteca,
        contenido: string
    ): Resultado<Libro, ErrorImportacionLibro> {

        const resultado = procesarJson(contenido);

        if (!resultado.exito) {
            return resultado;
        }

        return this.importarLibro(
            biblioteca,
            resultado.datos
        );
    }
}