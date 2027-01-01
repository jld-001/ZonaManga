import type { IncomingMessage, Server, ServerResponse } from "node:http";
import type { Libro } from "../entidades/libro.js";
import type { Prestamo } from "../entidades/prestamo.js";
import type { Biblioteca } from "../servicios/biblioteca.js";
import type { ErrorImportacionLibro } from "../servicios/servicioImportacion.js";
import type { EstadoLibro } from "../tipos/estadoLibro.js";
import type { EstadoPrestamo } from "../tipos/estadoPrestamo.js";
import type { ErrorAnulacionPrestamo } from "../tipos/resultadoAnulacion.js";
import type { ErrorDevolucionPrestamo } from "../tipos/resultadoDevolucion.js";
import type { ErrorRealizacionPrestamo } from "../tipos/resultadoPrestamo.js";
import type { ErrorRetiradaLibro } from "../tipos/resultadoRetirada.js";
import type { ErrorValidacionAnulacion } from "../validadores/validadorAnulacion.js";
import type { ErrorValidacionDevolucion } from "../validadores/validadorDevolucion.js";
import type { ErrorValidacionPrestamo } from "../validadores/validadorPrestamo.js";
import { createServer } from "node:http";
import { text } from "node:stream/consumers";
import { ServicioImportacion } from "../servicios/servicioImportacion.js";
import { procesarJson } from "../utilidades/procesarJson.js";
import { esEnteroPositivo } from "../utilidades/typeGuards.js";
import { validarDatosAnulacion } from "../validadores/validadorAnulacion.js";
import { validarDatosDevolucion } from "../validadores/validadorDevolucion.js";
import { validarDatosPrestamo } from "../validadores/validadorPrestamo.js";

interface LibroRespuesta {
    readonly id: number;
    readonly titulo: string;
    readonly autor: string;
    readonly disponible: boolean;
}

interface DevolucionRespuesta {
    readonly fecha: string;
    readonly estadoLibro: EstadoLibro;
    readonly observaciones: string;
}

interface AnulacionRespuesta {
    readonly fecha: string;
    readonly motivo: string;
}

interface PrestamoRespuesta {
    readonly id: number;
    readonly idLibro: number;
    readonly idUsuario: number;
    readonly idBibliotecario: number;
    readonly estado: EstadoPrestamo;
    readonly fechaPrestamo: string;
    readonly fechaLimiteDevolucion: string;
    readonly devolucion: DevolucionRespuesta | null;
    readonly anulacion: AnulacionRespuesta | null;
}

type ErrorHttp = "RUTA_NO_ENCONTRADA" | "METODO_NO_PERMITIDO" | "ID_INVALIDO" | "LIBRO_NO_ENCONTRADO" | "PRESTAMO_NO_ENCONTRADO" | "ERROR_INTERNO" | ErrorImportacionLibro | ErrorRetiradaLibro | ErrorValidacionPrestamo | ErrorRealizacionPrestamo | ErrorValidacionDevolucion | ErrorDevolucionPrestamo | ErrorValidacionAnulacion | ErrorAnulacionPrestamo;

interface DefinicionError {
    readonly estado: number;
    readonly mensaje: string;
}

const ERRORES_HTTP: Readonly<Record<ErrorHttp, DefinicionError>> = {
    RUTA_NO_ENCONTRADA: { estado: 404, mensaje: "No existe ningún recurso en esa ruta." },
    METODO_NO_PERMITIDO: { estado: 405, mensaje: "La ruta existe, pero no admite ese método; la cabecera Allow indica cuáles admite." },
    ID_INVALIDO: { estado: 400, mensaje: "El id debe ser un entero positivo." },
    LIBRO_NO_ENCONTRADO: { estado: 404, mensaje: "No existe ningún libro con ese id." },
    PRESTAMO_NO_ENCONTRADO: { estado: 404, mensaje: "No existe ningún préstamo con ese id." },
    JSON_INVALIDO: { estado: 400, mensaje: "El cuerpo de la petición no es un JSON válido." },
    ESTRUCTURA_INVALIDA: { estado: 400, mensaje: "El cuerpo debe ser un objeto con id, titulo y autor." },
    TITULO_INVALIDO: { estado: 400, mensaje: "El título es obligatorio." },
    AUTOR_INVALIDO: { estado: 400, mensaje: "El autor es obligatorio." },
    LIBRO_DUPLICADO: { estado: 409, mensaje: "Ya existe un libro con ese id." },
    ERROR_REGISTRO: { estado: 409, mensaje: "No se pudo registrar el libro: el id acaba de ocuparse." },
    LIBRO_NO_DISPONIBLE: { estado: 409, mensaje: "El libro está prestado." },
    LIBRO_APARTADO: { estado: 409, mensaje: "El libro está apartado para un usuario de la lista de espera." },
    ERROR_RETIRADA: { estado: 409, mensaje: "No se pudo retirar el libro: cambió mientras se atendía la petición." },
    ESTRUCTURA_PRESTAMO_INVALIDA: { estado: 400, mensaje: "El cuerpo debe ser un objeto con idLibro, idUsuario e idBibliotecario." },
    CAMPO_NO_PERMITIDO: { estado: 400, mensaje: "El id y la fecha del préstamo los asigna el servidor; no los envíes." },
    USUARIO_NO_ENCONTRADO: { estado: 404, mensaje: "No existe ningún usuario con ese id." },
    BIBLIOTECARIO_NO_ENCONTRADO: { estado: 404, mensaje: "No existe ningún bibliotecario con ese id." },
    BIBLIOTECARIO_INACTIVO: { estado: 409, mensaje: "El bibliotecario está inactivo." },
    USUARIO_SUSPENDIDO: { estado: 409, mensaje: "El usuario está suspendido." },
    MULTAS_PENDIENTES: { estado: 409, mensaje: "El usuario tiene multas pendientes." },
    MEMBRESIA_INACTIVA: { estado: 409, mensaje: "La membresía del usuario está inactiva." },
    LIMITE_PRESTAMOS_ALCANZADO: { estado: 409, mensaje: "El usuario alcanzó el límite de préstamos activos." },
    ERROR_CREACION_PRESTAMO: { estado: 409, mensaje: "No se pudo crear el préstamo: cambió algo mientras se atendía la petición." },
    FECHA_INVALIDA: { estado: 500, mensaje: "Error interno del servidor." },
    ESTRUCTURA_DEVOLUCION_INVALIDA: { estado: 400, mensaje: "El cuerpo debe ser un objeto con estadoLibro y, si se quiere, observaciones en texto." },
    ESTADO_LIBRO_INVALIDO: { estado: 400, mensaje: "El estado del libro debe ser Bueno, Deteriorado o Dañado." },
    OBSERVACIONES_OBLIGATORIAS: { estado: 400, mensaje: "Las observaciones son obligatorias si el libro presenta daños." },
    PRESTAMO_NO_ACTIVO: { estado: 409, mensaje: "El préstamo ya no está activo." },
    ERROR_DEVOLUCION: { estado: 500, mensaje: "Error interno del servidor." },
    ESTRUCTURA_ANULACION_INVALIDA: { estado: 400, mensaje: "El cuerpo debe ser un objeto con motivo en texto." },
    MOTIVO_INVALIDO: { estado: 400, mensaje: "El motivo de la anulación es obligatorio." },
    ERROR_INTERNO: { estado: 500, mensaje: "Error interno del servidor." }
};

interface ErrorRespuesta {
    readonly error: ErrorHttp;
    readonly mensaje: string;
}

export interface ArchivoEstatico {
    readonly contenido: string;
    readonly tipo: string;
}

export type ArchivosEstaticos = Readonly<Record<string, ArchivoEstatico>>;

interface ContextoPeticion {
    readonly biblioteca: Biblioteca;
    readonly peticion: IncomingMessage;
    readonly respuesta: ServerResponse;
}

interface Ruta {
    readonly metodo: "GET" | "POST" | "DELETE";
    readonly patron: readonly string[];
    readonly atender: (contexto: ContextoPeticion, textoId: string) => Promise<void>;
}

const RUTAS: readonly Ruta[] = [
    {
        metodo: "GET",
        patron: ["libros"],
        atender: ({ biblioteca, respuesta }) => atenderListaLibros(biblioteca, respuesta)
    },
    {
        metodo: "POST",
        patron: ["libros"],
        atender: ({ biblioteca, peticion, respuesta }) => atenderAltaLibro(biblioteca, peticion, respuesta)
    },
    {
        metodo: "GET",
        patron: ["libros", ":id"],
        atender: ({ biblioteca, respuesta }, textoId) =>
            atenderConId(textoId, respuesta, (id) => atenderLibro(biblioteca, id, respuesta))
    },
    {
        metodo: "DELETE",
        patron: ["libros", ":id"],
        atender: ({ biblioteca, respuesta }, textoId) =>
            atenderConId(textoId, respuesta, (id) => atenderRetiradaLibro(biblioteca, id, respuesta))
    },
    {
        metodo: "POST",
        patron: ["prestamos"],
        atender: ({ biblioteca, peticion, respuesta }) => atenderAltaPrestamo(biblioteca, peticion, respuesta)
    },
    {
        metodo: "GET",
        patron: ["prestamos", ":id"],
        atender: ({ biblioteca, respuesta }, textoId) =>
            atenderConId(textoId, respuesta, (id) => atenderPrestamo(biblioteca, id, respuesta))
    },
    {
        metodo: "POST",
        patron: ["prestamos", ":id", "devolucion"],
        atender: ({ biblioteca, peticion, respuesta }, textoId) =>
            atenderConId(textoId, respuesta, (id) => atenderDevolucionPrestamo(biblioteca, id, peticion, respuesta))
    },
    {
        metodo: "POST",
        patron: ["prestamos", ":id", "anulacion"],
        atender: ({ biblioteca, peticion, respuesta }, textoId) =>
            atenderConId(textoId, respuesta, (id) => atenderAnulacionPrestamo(biblioteca, id, peticion, respuesta))
    }
];

export function crearServidor(biblioteca: Biblioteca, archivos: ArchivosEstaticos): Server {
    const rutas = [...crearRutasEstaticas(archivos), ...RUTAS];

    return createServer((peticion, respuesta) => {
        void atenderPeticion(biblioteca, rutas, peticion, respuesta);
    });
}

function crearRutasEstaticas(archivos: ArchivosEstaticos): Ruta[] {
    return Object.entries(archivos).map(([url, archivo]) => ({
        metodo: "GET",
        patron: url.split("/").slice(1),
        atender: async ({ respuesta }) => enviarArchivo(respuesta, 200, archivo)
    }));
}

async function atenderPeticion(
    biblioteca: Biblioteca,
    rutas: readonly Ruta[],
    peticion: IncomingMessage,
    respuesta: ServerResponse
): Promise<void> {
    try {
        const ruta = new URL(peticion.url ?? "/", "http://localhost").pathname;
        const partes = ruta.split("/").slice(1);

        for (const candidata of rutas) {
            const textoId = coincidir(candidata.patron, partes);

            if (textoId !== undefined && candidata.metodo === peticion.method) {
                await candidata.atender({ biblioteca, peticion, respuesta }, textoId);
                return;
            }
        }

        const permitidos = rutas
            .filter((candidata) => coincidir(candidata.patron, partes) !== undefined)
            .map((candidata) => candidata.metodo);

        if (permitidos.length > 0) {
            enviarError(respuesta, "METODO_NO_PERMITIDO", { Allow: permitidos.join(", ") });
            return;
        }

        enviarError(respuesta, "RUTA_NO_ENCONTRADA");
    } catch {
        enviarError(respuesta, "ERROR_INTERNO");
    }
}

function coincidir(patron: readonly string[], partes: readonly string[]): string | undefined {
    if (patron.length !== partes.length) {
        return undefined;
    }

    let textoId = "";

    for (const [posicion, pieza] of patron.entries()) {
        const parte = partes[posicion];

        if (parte === undefined) {
            return undefined;
        }

        if (pieza === ":id") {
            textoId = parte;
        } else if (pieza !== parte) {
            return undefined;
        }
    }

    return textoId;
}

async function atenderListaLibros(biblioteca: Biblioteca, respuesta: ServerResponse): Promise<void> {
    const libros = await biblioteca.obtenerLibros();
    enviarJson(respuesta, 200, libros.map(convertirLibroARespuesta));
}

async function atenderAltaLibro(
    biblioteca: Biblioteca,
    peticion: IncomingMessage,
    respuesta: ServerResponse
): Promise<void> {
    const contenido = await text(peticion);
    const resultado = await ServicioImportacion.importarLibroDesdeJson(biblioteca, contenido);

    if (!resultado.exito) {
        enviarError(respuesta, resultado.error);
        return;
    }

    const libro = resultado.datos;
    enviarJson(respuesta, 201, convertirLibroARespuesta(libro), { Location: `/libros/${libro.id}` });
}

async function atenderLibro(biblioteca: Biblioteca, id: number, respuesta: ServerResponse): Promise<void> {
    const libro = await biblioteca.buscarLibroPorId(id);

    if (libro === undefined) {
        enviarError(respuesta, "LIBRO_NO_ENCONTRADO");
        return;
    }

    enviarJson(respuesta, 200, convertirLibroARespuesta(libro));
}

async function atenderRetiradaLibro(biblioteca: Biblioteca, id: number, respuesta: ServerResponse): Promise<void> {
    const resultado = await biblioteca.retirarLibro(id);

    if (!resultado.exito) {
        enviarError(respuesta, resultado.error);
        return;
    }

    respuesta.writeHead(204);
    respuesta.end();
}

async function atenderAltaPrestamo(
    biblioteca: Biblioteca,
    peticion: IncomingMessage,
    respuesta: ServerResponse
): Promise<void> {
    const json = procesarJson(await text(peticion));

    if (!json.exito) {
        enviarError(respuesta, json.error);
        return;
    }

    const datos = validarDatosPrestamo(json.datos);

    if (!datos.exito) {
        enviarError(respuesta, datos.error);
        return;
    }

    const { idLibro, idUsuario, idBibliotecario } = datos.datos;
    const resultado = await biblioteca.realizarPrestamoDetallado(idLibro, idUsuario, idBibliotecario);

    if (!resultado.exito) {
        enviarError(respuesta, resultado.error);
        return;
    }

    const prestamo = resultado.datos;
    enviarJson(respuesta, 201, convertirPrestamoARespuesta(prestamo), { Location: `/prestamos/${prestamo.id}` });
}

async function atenderDevolucionPrestamo(
    biblioteca: Biblioteca,
    id: number,
    peticion: IncomingMessage,
    respuesta: ServerResponse
): Promise<void> {
    const json = procesarJson(await text(peticion));

    if (!json.exito) {
        enviarError(respuesta, json.error);
        return;
    }

    const datos = validarDatosDevolucion(json.datos);

    if (!datos.exito) {
        enviarError(respuesta, datos.error);
        return;
    }

    const { estadoLibro, observaciones } = datos.datos;
    const resultado = biblioteca.finalizarPrestamoDetallado(id, estadoLibro, observaciones);

    if (!resultado.exito) {
        enviarError(respuesta, resultado.error);
        return;
    }

    await atenderPrestamo(biblioteca, id, respuesta);
}

async function atenderAnulacionPrestamo(
    biblioteca: Biblioteca,
    id: number,
    peticion: IncomingMessage,
    respuesta: ServerResponse
): Promise<void> {
    const json = procesarJson(await text(peticion));

    if (!json.exito) {
        enviarError(respuesta, json.error);
        return;
    }

    const datos = validarDatosAnulacion(json.datos);

    if (!datos.exito) {
        enviarError(respuesta, datos.error);
        return;
    }

    const resultado = biblioteca.anularPrestamo(id, datos.datos.motivo);

    if (!resultado.exito) {
        enviarError(respuesta, resultado.error);
        return;
    }

    await atenderPrestamo(biblioteca, id, respuesta);
}

async function atenderPrestamo(biblioteca: Biblioteca, id: number, respuesta: ServerResponse): Promise<void> {
    const prestamo = biblioteca.buscarPrestamoPorId(id);

    if (prestamo === undefined) {
        enviarError(respuesta, "PRESTAMO_NO_ENCONTRADO");
        return;
    }

    enviarJson(respuesta, 200, convertirPrestamoARespuesta(prestamo));
}

async function atenderConId(
    textoId: string,
    respuesta: ServerResponse,
    atender: (id: number) => Promise<void>
): Promise<void> {
    const id = convertirTextoAId(textoId);

    if (id === undefined) {
        enviarError(respuesta, "ID_INVALIDO");
        return;
    }

    await atender(id);
}

function convertirTextoAId(texto: string): number | undefined {
    if (!/^[0-9]+$/.test(texto)) {
        return undefined;
    }

    const id = Number(texto);

    return esEnteroPositivo(id) ? id : undefined;
}

function convertirLibroARespuesta(libro: Libro): LibroRespuesta {
    return {
        id: libro.id,
        titulo: libro.titulo,
        autor: libro.autor,
        disponible: libro.estaDisponible()
    };
}

function convertirPrestamoARespuesta(prestamo: Prestamo): PrestamoRespuesta {
    const devolucion = prestamo.getDetalleDevolucion();
    const anulacion = prestamo.getDetalleAnulacion();

    return {
        id: prestamo.id,
        idLibro: prestamo.libro.id,
        idUsuario: prestamo.usuario.id,
        idBibliotecario: prestamo.bibliotecario.id,
        estado: prestamo.obtenerEstado(),
        fechaPrestamo: prestamo.getFechaPrestamo().toISOString(),
        fechaLimiteDevolucion: prestamo.getFechaLimiteDevolucion().toISOString(),
        devolucion: devolucion === null
            ? null
            : {
                fecha: devolucion.getFechaDevolucion().toISOString(),
                estadoLibro: devolucion.estadoLibro,
                observaciones: devolucion.observaciones
            },
        anulacion: anulacion === null
            ? null
            : {
                fecha: anulacion.getFechaAnulacion().toISOString(),
                motivo: anulacion.motivo
            }
    };
}

function enviarError(
    respuesta: ServerResponse,
    error: ErrorHttp,
    cabeceras: Readonly<Record<string, string>> = {}
): void {
    const { estado, mensaje } = ERRORES_HTTP[error];
    const cuerpo: ErrorRespuesta = { error, mensaje };
    enviarJson(respuesta, estado, cuerpo, cabeceras);
}

function enviarJson(
    respuesta: ServerResponse,
    estado: number,
    cuerpo: unknown,
    cabeceras: Readonly<Record<string, string>> = {}
): void {
    respuesta.writeHead(estado, { "Content-Type": "application/json; charset=utf-8", ...cabeceras });
    respuesta.end(JSON.stringify(cuerpo));
}

function enviarArchivo(respuesta: ServerResponse, estado: number, archivo: ArchivoEstatico): void {
    respuesta.writeHead(estado, { "Content-Type": archivo.tipo });
    respuesta.end(archivo.contenido);
}
