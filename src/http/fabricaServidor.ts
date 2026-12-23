import type { IncomingMessage, Server, ServerResponse } from "node:http";
import type { Libro } from "../entidades/libro.js";
import type { Biblioteca } from "../servicios/biblioteca.js";
import { createServer } from "node:http";

interface LibroRespuesta {
    readonly id: number;
    readonly titulo: string;
    readonly autor: string;
    readonly disponible: boolean;
}

interface ErrorRespuesta {
    readonly error: string;
    readonly mensaje: string;
}

export function crearServidor(biblioteca: Biblioteca): Server {
    return createServer((peticion, respuesta) => {
        void atenderPeticion(biblioteca, peticion, respuesta);
    });
}

async function atenderPeticion(
    biblioteca: Biblioteca,
    peticion: IncomingMessage,
    respuesta: ServerResponse
): Promise<void> {
    try {
        const ruta = new URL(peticion.url ?? "/", "http://localhost").pathname;

        if (peticion.method === "GET" && ruta === "/libros") {
            const libros = await biblioteca.obtenerLibros();
            enviarJson(respuesta, 200, libros.map(convertirLibroARespuesta));
            return;
        }

        enviarError(respuesta, 404, "RUTA_NO_ENCONTRADA", "No existe ningún recurso en esa ruta.");
    } catch {
        enviarError(respuesta, 500, "ERROR_INTERNO", "Error interno del servidor.");
    }
}

function convertirLibroARespuesta(libro: Libro): LibroRespuesta {
    return {
        id: libro.id,
        titulo: libro.titulo,
        autor: libro.autor,
        disponible: libro.estaDisponible()
    };
}

function enviarError(respuesta: ServerResponse, estado: number, error: string, mensaje: string): void {
    const cuerpo: ErrorRespuesta = { error, mensaje };
    enviarJson(respuesta, estado, cuerpo);
}

function enviarJson(respuesta: ServerResponse, estado: number, cuerpo: unknown): void {
    respuesta.writeHead(estado, { "Content-Type": "application/json; charset=utf-8" });
    respuesta.end(JSON.stringify(cuerpo));
}
