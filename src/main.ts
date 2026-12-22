import { Libro } from "./entidades/libro.js";
import { Usuario } from "./entidades/usuario.js";
import { Membresia } from "./entidades/membresia.js";
import { Multa } from "./entidades/multa.js";
import { Catalogo } from "./entidades/catalogo.js";
import { Bibliotecario } from "./entidades/bibliotecario.js";
import { Prestamo } from "./entidades/prestamo.js";
import { DetalleDevolucion } from "./entidades/detalleDevolucion.js";
import { RegistroPrestamos } from "./entidades/registroPrestamos.js";
import { prestarLibro } from "./servicios/funcionesPrestamos.js";
import { Biblioteca } from "./servicios/biblioteca.js";
import { crearBibliotecaEnMemoria } from "./servicios/fabricaBiblioteca.js";

import {
    crearPrestamo,
    finalizarPrestamo
} from "./servicios/funcionesPrestamos.js";

import { Persona } from "./entidades/persona.js";

import type { Identificable } from "./interfaces/identificable.js";
import type { Descriptible } from "./interfaces/descriptible.js";
import type { Activable } from "./interfaces/activable.js";
import type { Pagable } from "./interfaces/pagable.js";

import { ServicioEntidades } from "./servicios/servicioEntidades.js";

import { PoliticaRegular } from "./politicas/politicaRegular.js";
import { PoliticaMiembro } from "./politicas/politicaMiembro.js";
import type { PoliticaPrestamo } from "./interfaces/politicaPrestamos.js";

import {
    identidad,
    obtenerPrimero,
    obtenerUltimo,
    obtenerElementoPorIndice,
    copiarElementos,
    combinarElementos,
    filtrarElementos,
    transformarElementos,
    buscarElemento,
    crearPar
} from "./utilidades/funcionesGenericas.js";

import { Coleccion } from "./colecciones/coleccion.js";

import { RegistroGenerico } from "./colecciones/registroGenerico.js";

import {
    obtenerPropiedad,
    obtenerValoresPropiedad,
    buscarPorPropiedad,
    filtrarPorPropiedad,
    existePorPropiedad,
    compararPorPropiedad,
    obtenerValoresUnicos
} from "./utilidades/funcionesPropiedades.js";

import { PoliticaConfigurable } from "./politicas/politicaConfigurable.js";

import type {
    ConfiguracionPolitica,
    ConfiguracionPoliticaCompleta,
    CambiosConfiguracionPolitica,
    ConfiguracionPoliticaProtegida
} from "./interfaces/configuracionPolitica.js";

import { ServicioReportes } from "./servicios/servicioReportes.js";

import type {
    ResumenPrestamoCompactoDTO,
    ReporteDevolucionCompactoDTO,
    CantidadPrestamosPorEstado,
    CantidadDevolucionesPorEstado,
    PrestamosAgrupadosPorEstado,
    MultasPorUsuario,
    ReporteBibliotecaDTO
} from "./dto/reportesBiblioteca.js";


import {
    esObjeto,
    esTexto,
    esTextoNoVacio,
    esEnteroPositivo,
    esEnteroNoNegativo,
    esIdentificable,
    tieneMetodosDescriptible,
    tieneMetodosActivable,
    tieneMetodosPagable,
    esEstadoLibro,
    esEstadoPrestamo,
    esTipoPolitica,
    esPerfilUsuario,
    esFechaValida,
    esResumenPrestamoDTO,
    esArregloDe,
    filtrarPorTipo
} from "./utilidades/typeGuards.js";

import type {
    TypeGuard
} from "./utilidades/typeGuards.js";

import type { ResumenPrestamoDTO } from "./dto/resumenPrestamo.js";

import {
    convertirPrestamoAResumen,
    convertirPrestamoAReporteDevolucion
} from "./dto/conversoresPrestamo.js";

import { ServicioImportacion } from "./servicios/servicioImportacion.js";
import { procesarJson } from "./utilidades/procesarJson.js";

import { validarDatosLibro } from "./validadores/validadorLibro.js";

import { PoliticaEstudiante } from "./politicas/politicaEstudiante.js";
import { PoliticaInvestigador } from "./politicas/politicaInvestigador.js";
import { PoliticaPlazoExtendido } from "./politicas/politicaPlazoExtendido.js";
import { crearPolitica } from "./politicas/fabricaPoliticas.js";
import { TIPOS_POLITICA } from "./tipos/tipoPolitica.js";
import type { TipoPolitica } from "./tipos/tipoPolitica.js";
import { crearUsuarioPorPerfil } from "./servicios/fabricaUsuarios.js";
import type { PerfilUsuario } from "./tipos/perfilUsuario.js";

import { validarContratoPolitica } from "./validadores/validadorPoliticaPrestamo.js";

import type { ConsultableEstado } from "./interfaces/consultableEstado.js";
import type { ConsultableSaldo } from "./interfaces/consultableSaldo.js";
import type { ConsultablePago } from "./interfaces/consultablePago.js";
import type { Abonable } from "./interfaces/abonable.js";

import type { RegistrableLibro } from "./interfaces/registrableLibro.js";
import type { RepositorioLibros } from "./interfaces/repositorioLibros.js";
import { RepositorioLibrosMemoria } from "./repositorios/repositorioLibrosMemoria.js";
import type { RepositorioUsuarios } from "./interfaces/repositorioUsuarios.js";
import { RepositorioUsuariosMemoria } from "./repositorios/repositorioUsuariosMemoria.js";
import type { RepositorioBibliotecarios } from "./interfaces/repositorioBibliotecarios.js";
import { ListaEspera } from "./entidades/listaEspera.js";
import type { OyenteApartado } from "./interfaces/oyenteApartado.js";
import type { Apartado } from "./tipos/apartado.js";
import { RepositorioBibliotecariosMemoria } from "./repositorios/repositorioBibliotecariosMemoria.js";
import { esTextoFechaValida } from "./utilidades/typeGuards.js";


const politicaRegularPredeterminada = new PoliticaRegular();

const politicaMiembroPredeterminada = new PoliticaMiembro();

function crearUsuario(id: number, nombre: string): Usuario {
    return new Usuario(
        id,
        nombre,
        politicaRegularPredeterminada,
        politicaMiembroPredeterminada
    );
}
class PersonaPrueba extends Persona {

    public override obtenerRol(): string {
        return "Persona";
    }
}

{
    console.log("===== LIBRO =====");

    const libro = new Libro(1, "1984", "George Orwell");

    console.assert(libro.id === 1);
    console.assert(libro.titulo === "1984");
    console.assert(libro.autor === "George Orwell");

    console.assert(libro.estaDisponible() === true);

    console.assert(libro.prestar() === true);
    console.assert(libro.estaDisponible() === false);

    console.assert(libro.prestar() === false);

    console.assert(libro.devolver() === true);
    console.assert(libro.estaDisponible() === true);

    console.assert(libro.devolver() === false);

    let errorDetectado = false;

    try {
        new Libro(-1, "1984", "George Orwell");
    } catch {
        errorDetectado = true;
    }

    console.assert(errorDetectado);

    errorDetectado = false;

    try {
        new Libro(2, "   ", "George Orwell");
    } catch {
        errorDetectado = true;
    }

    console.assert(errorDetectado);

    errorDetectado = false;

    try {
        new Libro(3, "1984", "   ");
    } catch {
        errorDetectado = true;
    }

    console.assert(errorDetectado);

    console.log("Disponibilidad:", libro.estaDisponible());
}


// ==========================================
// PRUEBAS DE USUARIO
// ==========================================

{
    console.log("===== USUARIO =====");

    const usuario = crearUsuario(1, "Ana");

    console.assert(usuario.nombre === "Ana");
    console.assert(usuario.estaSuspendido() === false);
    console.assert(usuario.consultarPrestamosActivos() === 0);
    console.assert(usuario.puedeSolicitarPrestamo() === true);

    console.assert(usuario.registrarDevolucion() === false);

    console.assert(usuario.registrarPrestamo() === true);
    console.assert(usuario.registrarPrestamo() === true);
    console.assert(usuario.registrarPrestamo() === true);

    console.assert(usuario.consultarPrestamosActivos() === 3);
    console.assert(usuario.puedeSolicitarPrestamo() === false);

    // No permitir un cuarto préstamo.

    console.assert(usuario.registrarPrestamo() === false);
    console.assert(usuario.consultarPrestamosActivos() === 3);

    // Registrar una devolución.

    console.assert(usuario.registrarDevolucion() === true);
    console.assert(usuario.consultarPrestamosActivos() === 2);
    console.assert(usuario.puedeSolicitarPrestamo() === true);

    // Suspender al usuario.

    usuario.suspender();

    console.assert(usuario.estaSuspendido() === true);
    console.assert(usuario.puedeSolicitarPrestamo() === false);
    console.assert(usuario.registrarPrestamo() === false);

    // Un usuario suspendido sí puede devolver libros.

    console.assert(usuario.registrarDevolucion() === true);
    console.assert(usuario.consultarPrestamosActivos() === 1);

    // Reactivar al usuario.

    usuario.reactivar();

    console.assert(usuario.estaSuspendido() === false);
    console.assert(usuario.puedeSolicitarPrestamo() === true);

    let errorDetectado = false;

    try {
        crearUsuario(2, "   ");
    } catch {
        errorDetectado = true;
    }

    console.assert(errorDetectado);

    console.log(
        "Préstamos activos:",
        usuario.consultarPrestamosActivos()
    );
}


// ==========================================
// EJERCICIO 22 - MEMBRESÍA
// ==========================================

{
    console.log("===== MEMBRESÍA =====");

    const membresia = new Membresia(1, "Carlos", 6);

    console.assert(membresia.id === 1);
    console.assert(membresia.titular === "Carlos");
    console.assert(membresia.estaActiva() === true);
    console.assert(membresia.getMesesVigencia() === 6);

    // Renovación válida.

    console.assert(membresia.renovar(3) === true);
    console.assert(membresia.getMesesVigencia() === 9);

    // Renovaciones inválidas.

    console.assert(membresia.renovar(-2) === false);
    console.assert(membresia.renovar(0) === false);
    console.assert(membresia.renovar(1.5) === false);
    console.assert(membresia.renovar(NaN) === false);
    console.assert(membresia.renovar(Infinity) === false);

    console.assert(membresia.getMesesVigencia() === 9);

    // Activación y desactivación.

    console.assert(membresia.activar() === false);

    console.assert(membresia.desactivar() === true);
    console.assert(membresia.estaActiva() === false);

    console.assert(membresia.desactivar() === false);

    console.assert(membresia.renovar(3) === false);
    console.assert(membresia.getMesesVigencia() === 9);

    console.assert(membresia.activar() === true);
    console.assert(membresia.estaActiva() === true);

    // Constructor inválido.

    let errorDetectado = false;

    try {
        new Membresia(2, "Ana", 0);
    } catch {
        errorDetectado = true;
    }

    console.assert(errorDetectado);

    console.log(
        "Meses de vigencia:",
        membresia.getMesesVigencia()
    );
}


// ==========================================
// EJERCICIO 23 - MULTA
// ==========================================

{
    console.log("===== MULTA =====");

    const multa = new Multa(1, 10000);

    console.assert(multa.id === 1);
    console.assert(multa.valorInicial === 10000);
    console.assert(multa.getSaldo() === 10000);
    console.assert(multa.estaPagada() === false);

    // Abonos inválidos.

    console.assert(multa.abonar(-1000) === false);
    console.assert(multa.abonar(0) === false);
    console.assert(multa.abonar(NaN) === false);
    console.assert(multa.abonar(Infinity) === false);
    console.assert(multa.abonar(1.5) === false);
    console.assert(multa.abonar(15000) === false);

    console.assert(multa.getSaldo() === 10000);

    // Abono parcial.

    console.assert(multa.abonar(4000) === true);
    console.assert(multa.getSaldo() === 6000);
    console.assert(multa.estaPagada() === false);

    console.log("Saldo pendiente:", multa.getSaldo());

    // Pago completo.

    console.assert(multa.abonar(6000) === true);
    console.assert(multa.getSaldo() === 0);
    console.assert(multa.estaPagada() === true);

    // No permitir pagos adicionales.

    console.assert(multa.abonar(1000) === false);
    console.assert(multa.getSaldo() === 0);

    // Constructor inválido.

    let errorDetectado = false;

    try {
        new Multa(2, -1000);
    } catch {
        errorDetectado = true;
    }

    console.assert(errorDetectado);

    console.log("Multa pagada:", multa.estaPagada());
}


// ==========================================
// EJERCICIO 24 - COLABORACIÓN ENTRE OBJETOS
// ==========================================

{
    console.log("===== PRESTAR LIBRO =====");

    const libro1 = new Libro(1, "1984", "George Orwell");
    const libro2 = new Libro(2, "Física", "Serway");
    const libro3 = new Libro(3, "Ficciones", "Jorge Luis Borges");
    const libro4 = new Libro(4, "Don Quijote", "Miguel de Cervantes");
    const libro5 = new Libro(5, "El principito", "Antoine de Saint-Exupéry");

    const usuario1 = crearUsuario(1, "Ana");
    const usuario2 = crearUsuario(2, "Carlos");

    console.assert(prestarLibro(libro1, usuario1) === true);

    console.assert(libro1.estaDisponible() === false);
    console.assert(usuario1.consultarPrestamosActivos() === 1);

    console.assert(prestarLibro(libro1, usuario2) === false);
    console.assert(usuario2.consultarPrestamosActivos() === 0);

    usuario2.suspender();

    console.assert(prestarLibro(libro2, usuario2) === false);
    console.assert(libro2.estaDisponible() === true);
    console.assert(usuario2.consultarPrestamosActivos() === 0);

    usuario2.reactivar();

    console.assert(!usuario2.estaSuspendido());
    console.assert(usuario2.puedeSolicitarPrestamo());

    console.assert(prestarLibro(libro2, usuario2) === true);
    console.assert(prestarLibro(libro3, usuario2) === true);
    console.assert(prestarLibro(libro4, usuario2) === true);

    console.assert(usuario2.consultarPrestamosActivos() === 3);

    const evaluacion = usuario2.evaluarSolicitudPrestamo();

    console.assert(
        !evaluacion.exito &&
        evaluacion.error === "LIMITE_PRESTAMOS_ALCANZADO"
    );

    console.assert(libro5.estaDisponible());
    console.assert(prestarLibro(libro5, usuario2) === false);

    console.assert(libro5.estaDisponible() === true);
    console.assert(usuario2.consultarPrestamosActivos() === 3);

    console.log(
        "Préstamos activos:",
        usuario2.consultarPrestamosActivos()
    );
}


// ==========================================
// EJERCICIO 25 - CLASE PRESTAMO
// ACTUALIZADO AL EJERCICIO 29
// ==========================================

{
    console.log("===== CLASE PRESTAMO =====");

    const libro = new Libro(1, "1984", "George Orwell");
    const usuario = crearUsuario(1, "Ana");
    const bibliotecario = new Bibliotecario(1, "Roberto");

    const fecha = new Date("2026-11-20T10:00:00Z");
    const fechaOriginal = fecha.getTime();

    const prestamo = new Prestamo(
        1,
        libro,
        usuario,
        fecha,
        bibliotecario
    );

    console.assert(prestamo.id === 1);
    console.assert(prestamo.libro === libro);
    console.assert(prestamo.usuario === usuario);
    console.assert(prestamo.bibliotecario === bibliotecario);
    console.assert(prestamo.estaActivo() === true);

    // Comprobar copia defensiva del constructor.

    fecha.setFullYear(2000);

    console.assert(
        prestamo.getFechaPrestamo().getTime() === fechaOriginal
    );

    // Comprobar copia defensiva del getter.

    const fechaExterna = prestamo.getFechaPrestamo();

    fechaExterna.setFullYear(1990);

    console.assert(
        prestamo.getFechaPrestamo().getTime() === fechaOriginal
    );

    console.log(prestamo.obtenerResumen());

    // Finalizar el préstamo.

    console.assert(
        prestamo.finalizar(
            new Date("2026-11-25T10:00:00Z"),
            "Bueno"
        ) === true
    );

    console.assert(prestamo.estaActivo() === false);

    console.assert(
        prestamo.finalizar(
            new Date("2026-11-26T10:00:00Z"),
            "Bueno"
        ) === false
    );

    console.assert(prestamo.calcularDuracionPrestamo() === 5);

    console.log(prestamo.obtenerResumen());

    // Constructor inválido.

    let errorDetectado = false;

    try {
        new Prestamo(
            -1,
            libro,
            usuario,
            new Date(),
            bibliotecario
        );
    } catch {
        errorDetectado = true;
    }

    console.assert(errorDetectado);
}


// ==========================================
// EJERCICIO 26 - CICLO DE VIDA DEL PRÉSTAMO
// ACTUALIZADO AL EJERCICIO 30
// ==========================================

{
    console.log("===== CICLO DE VIDA DEL PRÉSTAMO =====");

    const registro = new RegistroPrestamos();

    const libro = new Libro(1, "1984", "George Orwell");
    const usuario = crearUsuario(1, "Ana");
    const bibliotecario = new Bibliotecario(1, "Roberto");

    const prestamo = crearPrestamo(
        1,
        libro,
        usuario,
        bibliotecario,
        registro
    );

    console.assert(prestamo !== null);

    if (prestamo !== null) {
        console.assert(prestamo.estaActivo() === true);
        console.assert(libro.estaDisponible() === false);
        console.assert(usuario.consultarPrestamosActivos() === 1);
        console.assert(registro.consultarCantidadPrestamos() === 1);

        console.log(prestamo.obtenerResumen());

        // Finalizar correctamente.

        console.assert(
            finalizarPrestamo(prestamo, "Bueno") === true
        );

        console.assert(prestamo.estaActivo() === false);
        console.assert(libro.estaDisponible() === true);
        console.assert(usuario.consultarPrestamosActivos() === 0);

        // No permitir una segunda devolución.

        console.assert(
            finalizarPrestamo(prestamo, "Bueno") === false
        );

        // Conservar el historial.

        console.assert(
            registro.consultarCantidadPrestamos() === 1
        );

        console.log(prestamo.obtenerResumen());
    }

    // Identificador inválido.

    console.assert(
        crearPrestamo(
            -1,
            libro,
            usuario,
            bibliotecario,
            registro
        ) === null
    );

    console.assert(libro.estaDisponible() === true);
    console.assert(usuario.consultarPrestamosActivos() === 0);

    // Usuario suspendido.

    usuario.suspender();

    console.assert(
        crearPrestamo(
            2,
            libro,
            usuario,
            bibliotecario,
            registro
        ) === null
    );

    console.assert(libro.estaDisponible() === true);

    usuario.reactivar();

    console.assert(
        registro.consultarCantidadPrestamos() === 1
    );
}


{
    console.log("===== BIBLIOTECARIO =====");

    const registro = new RegistroPrestamos();

    const bibliotecario = new Bibliotecario(1, "Roberto");

    console.assert(bibliotecario.id === 1);
    console.assert(bibliotecario.nombre === "Roberto");
    console.assert(bibliotecario.estaActivo() === true);

    console.assert(bibliotecario.activar() === false);

    console.assert(bibliotecario.desactivar() === true);
    console.assert(bibliotecario.estaActivo() === false);

    console.assert(bibliotecario.desactivar() === false);

    console.assert(bibliotecario.activar() === true);

    const libro1 = new Libro(1, "1984", "George Orwell");
    const libro2 = new Libro(2, "Física", "Serway");
    const usuario = crearUsuario(1, "Ana");

    // Bibliotecario activo.

    const prestamo1 = crearPrestamo(
        1,
        libro1,
        usuario,
        bibliotecario,
        registro
    );

    console.assert(prestamo1 !== null);

    if (prestamo1 !== null) {
        console.assert(
            prestamo1.bibliotecario === bibliotecario
        );

        console.log(prestamo1.obtenerResumen());
    }

    // Bibliotecario inactivo.

    bibliotecario.desactivar();

    const prestamo2 = crearPrestamo(
        2,
        libro2,
        usuario,
        bibliotecario,
        registro
    );

    console.assert(prestamo2 === null);
    console.assert(libro2.estaDisponible() === true);
    console.assert(usuario.consultarPrestamosActivos() === 1);

    // Desactivar al bibliotecario no cancela el préstamo.

    if (prestamo1 !== null) {
        console.assert(prestamo1.estaActivo() === true);

        console.assert(
            prestamo1.bibliotecario.estaActivo() === false
        );

        // La devolución debe permitirse.

        console.assert(
            finalizarPrestamo(prestamo1, "Bueno") === true
        );

        console.assert(libro1.estaDisponible() === true);
        console.assert(usuario.consultarPrestamosActivos() === 0);

        console.log(prestamo1.obtenerResumen());
    }

    // Constructor inválido.

    let errorDetectado = false;

    try {
        new Bibliotecario(0, "Roberto");
    } catch {
        errorDetectado = true;
    }

    console.assert(errorDetectado);

    errorDetectado = false;

    try {
        new Bibliotecario(2, "   ");
    } catch {
        errorDetectado = true;
    }

    console.assert(errorDetectado);
}



{
    console.log("===== CATÁLOGO =====");

    const catalogo = new Catalogo("Catálogo principal", new RepositorioLibrosMemoria());

    const libroA = new Libro(10, "1984", "George Orwell");
    const libroB = new Libro(11, "Física", "Serway");
    const libroC = new Libro(10, "Ficciones", "Jorge Luis Borges");

    // Estado inicial.

    console.assert(await catalogo.consultarCantidadLibros() === 0);
    console.assert((await catalogo.obtenerLibros()).length === 0);

    // Registrar libros.

    console.assert(await catalogo.agregarLibro(libroA) === true);
    console.assert(await catalogo.agregarLibro(libroB) === true);

    console.assert(await catalogo.consultarCantidadLibros() === 2);

    // Rechazar duplicados.

    console.assert(await catalogo.agregarLibro(libroC) === false);
    console.assert(await catalogo.agregarLibro(libroA) === false);

    console.assert(await catalogo.consultarCantidadLibros() === 2);

    // Buscar libros.

    console.assert(await catalogo.buscarLibroPorId(10) === libroA);
    console.assert(await catalogo.buscarLibroPorId(11) === libroB);
    console.assert(await catalogo.buscarLibroPorId(99) === undefined);

    // Consultar todos los libros.

    console.assert((await catalogo.obtenerLibros()).length === 2);

    // Consultar libros disponibles.

    console.assert(
        (await catalogo.obtenerLibrosDisponibles()).length === 2
    );

    libroA.prestar();

    console.assert(
        (await catalogo.obtenerLibrosDisponibles()).length === 1
    );

    console.assert(
        (await catalogo.obtenerLibrosDisponibles())[0] === libroB
    );

    // Proteger la colección interna.

    const coleccionExterna = await catalogo.obtenerLibros();

    coleccionExterna.push(libroC);

    console.assert(
        await catalogo.consultarCantidadLibros() === 2
    );

    coleccionExterna.length = 0;

    console.assert(
        await catalogo.consultarCantidadLibros() === 2
    );

    // Proteger también la estructura del array filtrado.

    const disponibles = await catalogo.obtenerLibrosDisponibles();

    disponibles.length = 0;

    console.assert(
        (await catalogo.obtenerLibrosDisponibles()).length === 1
    );

    // Comprobar referencias.

    console.assert((await catalogo.obtenerLibros())[0] === libroA);

    // Constructor inválido.

    let errorDetectado = false;

    try {
        new Catalogo("   ", new RepositorioLibrosMemoria());
    } catch {
        errorDetectado = true;
    }

    console.assert(errorDetectado);

    console.log("Nombre:", catalogo.nombre);

    console.log(
        "Cantidad de libros:",
        await catalogo.consultarCantidadLibros()
    );

    console.log(
        "Libros registrados:",
        (await catalogo.obtenerLibros()).map(libro => libro.titulo)
    );

    console.log(
        "Libros disponibles:",
        (await catalogo.obtenerLibrosDisponibles()).map(libro => libro.titulo)
    );
}


{
    console.log("===== DETALLE DE DEVOLUCIÓN =====");

    const fecha = new Date("2026-11-25T10:00:00Z");
    const fechaOriginal = fecha.getTime();

    const detalle = new DetalleDevolucion(
        fecha,
        "Dañado",
        "Presenta páginas rotas"
    );

    console.assert(detalle.estadoLibro === "Dañado");
    console.assert(detalle.presentaDanos() === true);

    console.assert(
        detalle.observaciones === "Presenta páginas rotas"
    );

    // Copia defensiva del constructor.

    fecha.setFullYear(2000);

    console.assert(
        detalle.getFechaDevolucion().getTime() === fechaOriginal
    );

    // Copia defensiva del getter.

    const fechaExterna = detalle.getFechaDevolucion();

    fechaExterna.setFullYear(1990);

    console.assert(
        detalle.getFechaDevolucion().getTime() === fechaOriginal
    );

    // Libro en buen estado.

    const detalleBueno = new DetalleDevolucion(
        new Date(),
        "Bueno"
    );

    console.assert(detalleBueno.presentaDanos() === false);
    console.assert(detalleBueno.observaciones === "");

    // Libro dañado sin observaciones.

    let errorDetectado = false;

    try {
        new DetalleDevolucion(new Date(), "Dañado", "");
    } catch {
        errorDetectado = true;
    }

    console.assert(errorDetectado);

    // Libro deteriorado sin observaciones.

    errorDetectado = false;

    try {
        new DetalleDevolucion(
            new Date(),
            "Deteriorado",
            "   "
        );
    } catch {
        errorDetectado = true;
    }

    console.assert(errorDetectado);

    // Fecha inválida.

    errorDetectado = false;

    try {
        new DetalleDevolucion(new Date(NaN), "Bueno");
    } catch {
        errorDetectado = true;
    }

    console.assert(errorDetectado);

    console.log(detalle.obtenerResumen());
}


{
    console.log("===== COMPOSICIÓN =====");

    const registro = new RegistroPrestamos();

    const libro = new Libro(29, "1984", "George Orwell");
    const usuario = crearUsuario(1, "Ana");
    const bibliotecario = new Bibliotecario(29, "Roberto");

    const prestamo = crearPrestamo(
        29,
        libro,
        usuario,
        bibliotecario,
        registro
    );

    console.assert(prestamo !== null);

    if (prestamo !== null) {

        // Estado inicial.

        console.assert(prestamo.estaActivo() === true);
        console.assert(prestamo.getDetalleDevolucion() === null);
        console.assert(prestamo.calcularDuracionPrestamo() === null);

        // Devolución inválida.

        console.assert(
            finalizarPrestamo(prestamo, "Dañado", "") === false
        );

        console.assert(prestamo.estaActivo() === true);
        console.assert(prestamo.getDetalleDevolucion() === null);
        console.assert(libro.estaDisponible() === false);

        console.assert(
            usuario.consultarPrestamosActivos() === 1
        );

        // Devolución válida.

        console.assert(
            finalizarPrestamo(
                prestamo,
                "Dañado",
                "Presenta páginas rotas"
            ) === true
        );

        console.assert(prestamo.estaActivo() === false);
        console.assert(libro.estaDisponible() === true);

        console.assert(
            usuario.consultarPrestamosActivos() === 0
        );

        const detalle = prestamo.getDetalleDevolucion();

        console.assert(detalle !== null);

        if (detalle !== null) {
            console.assert(detalle.estadoLibro === "Dañado");
            console.assert(detalle.presentaDanos() === true);

            console.log(detalle.obtenerResumen());
        }

        // No permitir una segunda devolución.

        console.assert(
            finalizarPrestamo(prestamo, "Bueno") === false
        );

        console.assert(
            prestamo.getDetalleDevolucion() === detalle
        );

        console.log(prestamo.obtenerResumen());

        console.log(
            "Duración del préstamo:",
            prestamo.calcularDuracionPrestamo()
        );
    }
}



{
    console.log("===== DURACIÓN DEL PRÉSTAMO =====");

    const libro = new Libro(30, "Física", "Serway");
    const usuario = crearUsuario(1, "Carlos");
    const bibliotecario = new Bibliotecario(30, "Laura");

    const prestamo = new Prestamo(
        30,
        libro,
        usuario,
        new Date("2026-11-20T10:00:00Z"),
        bibliotecario
    );

    console.assert(prestamo.calcularDuracionPrestamo() === null);

    // Fecha anterior al préstamo.

    console.assert(
        prestamo.finalizar(
            new Date("2026-11-19T10:00:00Z"),
            "Bueno"
        ) === false
    );

    // Fecha inválida.

    console.assert(
        prestamo.finalizar(new Date(NaN), "Bueno") === false
    );

    console.assert(prestamo.estaActivo() === true);

    console.assert(prestamo.getDetalleDevolucion() === null);

    // Fecha válida: cinco días y cinco horas.

    console.assert(
        prestamo.finalizar(
            new Date("2026-11-25T15:00:00Z"),
            "Bueno"
        ) === true
    );

    console.assert(prestamo.calcularDuracionPrestamo() === 5);

    console.log(
        "Días completos:",
        prestamo.calcularDuracionPrestamo()
    );
}


// ==========================================
// EJERCICIO 30 - REGISTRO DE PRÉSTAMOS
// ==========================================

{
    console.log("===== REGISTRO DE PRÉSTAMOS =====");

    const registro = new RegistroPrestamos();

    const libroA = new Libro(30, "1984", "George Orwell");

    const libroB = new Libro(
        31,
        "Ficciones",
        "Jorge Luis Borges"
    );

    const usuario = crearUsuario(1, "Ana");

    const bibliotecario = new Bibliotecario(30, "Roberto");

    // Estado inicial.

    console.assert(
        registro.consultarCantidadPrestamos() === 0
    );

    console.assert(
        registro.obtenerPrestamos().length === 0
    );

    console.assert(
        registro.buscarPrestamoPorId(1) === undefined
    );

    console.assert(registro.existePrestamo(1) === false);

    // Crear y almacenar un préstamo.

    const prestamoA = crearPrestamo(
        1,
        libroA,
        usuario,
        bibliotecario,
        registro
    );

    console.assert(prestamoA !== null);

    console.assert(
        registro.consultarCantidadPrestamos() === 1
    );

    console.assert(registro.existePrestamo(1) === true);

    console.assert(
        registro.buscarPrestamoPorId(1) === prestamoA
    );

    console.assert(libroA.estaDisponible() === false);

    console.assert(
        usuario.consultarPrestamosActivos() === 1
    );

    // Intentar registrar directamente el mismo préstamo.

    if (prestamoA !== null) {
        console.assert(
            registro.registrarPrestamo(prestamoA) === false
        );
    }

    console.assert(
        registro.consultarCantidadPrestamos() === 1
    );

    // Rechazar identificadores duplicados.

    const prestamoB = crearPrestamo(
        1,
        libroB,
        usuario,
        bibliotecario,
        registro
    );

    console.assert(prestamoB === null);

    console.assert(
        registro.consultarCantidadPrestamos() === 1
    );

    console.assert(libroB.estaDisponible() === true);

    console.assert(
        usuario.consultarPrestamosActivos() === 1
    );

    console.log("Préstamo duplicado:", prestamoB);

    // Registrar otro préstamo válido.

    const prestamoC = crearPrestamo(
        2,
        libroB,
        usuario,
        bibliotecario,
        registro
    );

    console.assert(prestamoC !== null);

    console.assert(
        registro.consultarCantidadPrestamos() === 2
    );

    console.assert(
        usuario.consultarPrestamosActivos() === 2
    );

    console.assert(libroB.estaDisponible() === false);

    // Finalizar un préstamo registrado.

    if (prestamoA !== null) {

        console.assert(
            finalizarPrestamo(prestamoA, "Bueno") === true
        );

        console.assert(prestamoA.estaActivo() === false);

        console.assert(
            registro.consultarCantidadPrestamos() === 2
        );

        console.assert(
            registro.buscarPrestamoPorId(1) === prestamoA
        );

        console.assert(
            registro.buscarPrestamoPorId(1)?.estaActivo() === false
        );

        console.assert(libroA.estaDisponible() === true);

        console.assert(
            usuario.consultarPrestamosActivos() === 1
        );
    }

    // No permitir reutilizar identificadores históricos.

    const prestamoD = crearPrestamo(
        1,
        libroA,
        usuario,
        bibliotecario,
        registro
    );

    console.assert(prestamoD === null);

    console.assert(libroA.estaDisponible() === true);

    console.assert(
        registro.consultarCantidadPrestamos() === 2
    );

    // Proteger la colección interna.

    const prestamosExternos = registro.obtenerPrestamos();

    if (prestamoC !== null) {
        prestamosExternos.push(prestamoC);
    }

    console.assert(
        registro.consultarCantidadPrestamos() === 2
    );

    prestamosExternos.length = 0;

    console.assert(
        registro.consultarCantidadPrestamos() === 2
    );

    // Bibliotecario inactivo.

    bibliotecario.desactivar();

    console.assert(
        crearPrestamo(
            3,
            libroA,
            usuario,
            bibliotecario,
            registro
        ) === null
    );

    console.assert(libroA.estaDisponible() === true);

    console.assert(
        registro.consultarCantidadPrestamos() === 2
    );

    bibliotecario.activar();

    // Usuario suspendido.

    usuario.suspender();

    console.assert(
        crearPrestamo(
            3,
            libroA,
            usuario,
            bibliotecario,
            registro
        ) === null
    );

    console.assert(libroA.estaDisponible() === true);

    console.assert(
        registro.consultarCantidadPrestamos() === 2
    );

    usuario.reactivar();

    // Mostrar resultados finales.

    console.log(
        "Total de préstamos registrados:",
        registro.consultarCantidadPrestamos()
    );

    console.log(
        "Préstamos activos del usuario:",
        usuario.consultarPrestamosActivos()
    );

    console.log("===== HISTORIAL =====");

    registro.obtenerPrestamos().forEach(prestamo => {
        console.log(prestamo.obtenerResumen());
    });
}


// ==========================================
// EJERCICIO 31 - BÚSQUEDAS AVANZADAS
// ==========================================

{
    console.log("===== BÚSQUEDAS AVANZADAS =====");

    const registro = new RegistroPrestamos();

    const libro1 = new Libro(1, "1984", "George Orwell");
    const libro2 = new Libro(2, "Física", "Serway");
    const libro3 = new Libro(3, "Ficciones", "Jorge Luis Borges");
    const libro4 = new Libro(4, "Don Quijote", "Miguel de Cervantes");

    const usuario1 = crearUsuario(1, "Ana");
    const usuario2 = crearUsuario(2, "Carlos");
    const usuario3 = crearUsuario(3, "Ana");

    const bibliotecario1 = new Bibliotecario(1, "Roberto");
    const bibliotecario2 = new Bibliotecario(2, "Laura");


    // Preparar los préstamos.

    const prestamo1 = crearPrestamo(
        1,
        libro1,
        usuario1,
        bibliotecario1,
        registro
    );

    console.assert(prestamo1 !== null);

    // Finalizar el primer préstamo con daños.

    if (prestamo1 !== null) {
        console.assert(
            finalizarPrestamo(
                prestamo1,
                "Dañado",
                "Presenta páginas rotas"
            ) === true
        );
    }

    const prestamo2 = crearPrestamo(
        2,
        libro2,
        usuario2,
        bibliotecario2,
        registro
    );

    const prestamo3 = crearPrestamo(
        3,
        libro1,
        usuario2,
        bibliotecario1,
        registro
    );

    const prestamo4 = crearPrestamo(
        4,
        libro3,
        usuario1,
        bibliotecario2,
        registro
    );

    const prestamo5 = crearPrestamo(
        5,
        libro4,
        usuario1,
        bibliotecario1,
        registro
    );

    console.assert(prestamo2 !== null);
    console.assert(prestamo3 !== null);
    console.assert(prestamo4 !== null);
    console.assert(prestamo5 !== null);


    // Prueba 1: Buscar préstamos activos por libro.

    console.assert(
        registro.buscarPrestamoActivoPorLibro(1) === prestamo3
    );

    console.assert(
        registro.buscarPrestamoActivoPorLibro(2) === prestamo2
    );

    console.assert(
        registro.buscarPrestamoActivoPorLibro(3) === prestamo4
    );

    console.assert(
        registro.buscarPrestamoActivoPorLibro(99) === undefined
    );


    // Prueba 2: Buscar préstamos activos por usuario.

    console.assert(
        registro.buscarPrimerPrestamoActivoPorUsuario(usuario1)
        === prestamo4
    );

    console.assert(
        registro.buscarPrimerPrestamoActivoPorUsuario(usuario2)
        === prestamo2
    );

    // Mismo nombre, diferente instancia.

    console.assert(
        registro.buscarPrimerPrestamoActivoPorUsuario(usuario3)
        === undefined
    );


    // Prueba 3: Buscar préstamos activos por bibliotecario.

    console.assert(
        registro.buscarPrimerPrestamoActivoPorBibliotecario(1)
        === prestamo3
    );

    console.assert(
        registro.buscarPrimerPrestamoActivoPorBibliotecario(2)
        === prestamo2
    );

    console.assert(
        registro.buscarPrimerPrestamoActivoPorBibliotecario(99)
        === undefined
    );


    // Prueba 4: Bibliotecario inactivo.

    bibliotecario1.desactivar();

    console.assert(
        registro.buscarPrimerPrestamoActivoPorBibliotecario(1)
        === prestamo3
    );

    bibliotecario1.activar();


    // Prueba 5: Buscar devoluciones con daños.

    console.assert(
        registro.buscarPrimeraDevolucionConDanos() === prestamo1
    );


    // Prueba 6: Buscar por libro y usuario.

    console.assert(
        registro.buscarPrestamoActivoPorLibroYUsuario(
            1,
            usuario2
        ) === prestamo3
    );

    console.assert(
        registro.buscarPrestamoActivoPorLibroYUsuario(
            1,
            usuario1
        ) === undefined
    );

    console.assert(
        registro.buscarPrestamoActivoPorLibroYUsuario(
            3,
            usuario1
        ) === prestamo4
    );

    console.assert(
        registro.buscarPrestamoActivoPorLibroYUsuario(
            99,
            usuario1
        ) === undefined
    );


    // Prueba 7: Las búsquedas no modifican el estado.

    console.assert(
        registro.consultarCantidadPrestamos() === 5
    );

    console.assert(
        usuario1.consultarPrestamosActivos() === 2
    );

    console.assert(
        usuario2.consultarPrestamosActivos() === 2
    );

    console.assert(libro1.estaDisponible() === false);


    // Prueba 8: Finalizar un préstamo y volver a buscar.

    if (prestamo3 !== null) {
        console.assert(
            finalizarPrestamo(prestamo3, "Bueno") === true
        );
    }

    console.assert(
        registro.buscarPrestamoActivoPorLibro(1) === undefined
    );

    console.assert(
        registro.buscarPrestamoPorId(3) === prestamo3
    );

    console.assert(
        usuario2.consultarPrestamosActivos() === 1
    );

    console.assert(libro1.estaDisponible() === true);


    // Prueba 9: Registro vacío.

    const registroVacio = new RegistroPrestamos();

    console.assert(
        registroVacio.buscarPrestamoActivoPorLibro(1)
        === undefined
    );

    console.assert(
        registroVacio.buscarPrimerPrestamoActivoPorUsuario(usuario1)
        === undefined
    );

    console.assert(
        registroVacio.buscarPrimerPrestamoActivoPorBibliotecario(1)
        === undefined
    );

    console.assert(
        registroVacio.buscarPrimeraDevolucionConDanos()
        === undefined
    );

    console.assert(
        registroVacio.buscarPrestamoActivoPorLibroYUsuario(1, usuario1)
        === undefined
    );


    // Prueba 10: Préstamo activo sin detalle de devolución.

    const registroSinDanos = new RegistroPrestamos();

    const libroSinDanos = new Libro(10, "Física", "Serway");

    const usuarioSinDanos = crearUsuario(1, "La  ura");

    const prestamoSinDanos = crearPrestamo(
        10,
        libroSinDanos,
        usuarioSinDanos,
        bibliotecario1,
        registroSinDanos
    );

    console.assert(prestamoSinDanos !== null);

    console.assert(
        registroSinDanos.buscarPrimeraDevolucionConDanos()
        === undefined
    );

    if (prestamoSinDanos !== null) {

        console.assert(
            finalizarPrestamo(prestamoSinDanos, "Bueno") === true
        );
    }

    console.assert(
        registroSinDanos.buscarPrimeraDevolucionConDanos()
        === undefined
    );


    // Mostrar resultados.

    console.log(
        "Primer préstamo activo de Ana:",
        registro.buscarPrimerPrestamoActivoPorUsuario(usuario1)?.id
    );

    console.log(
        "Primer préstamo activo de Carlos:",
        registro.buscarPrimerPrestamoActivoPorUsuario(usuario2)?.id
    );

    console.log(
        "Primera devolución con daños:",
        registro.buscarPrimeraDevolucionConDanos()?.id
    );

    console.log(
        "Total de préstamos registrados:",
        registro.consultarCantidadPrestamos()
    );
}


// ==========================================
// EJERCICIO 32 - FILTRADO DE PRÉSTAMOS
// ==========================================

{
    console.log("===== FILTRADO DE PRÉSTAMOS =====");

    const registro = new RegistroPrestamos();

    const libro1 = new Libro(1, "1984", "George Orwell");
    const libro2 = new Libro(2, "Física", "Serway");
    const libro3 = new Libro(3, "Ficciones", "Jorge Luis Borges");
    const libro4 = new Libro(4, "Don Quijote", "Miguel de Cervantes");

    const usuario1 = crearUsuario(1, "Ana");
    const usuario2 = crearUsuario(2, "Carlos");
    const usuario3 = crearUsuario(3, "Ana");

    const bibliotecario1 = new Bibliotecario(1, "Roberto");
    const bibliotecario2 = new Bibliotecario(2, "Laura");


    // Crear préstamos.

    const prestamo1 = crearPrestamo(
        1, libro1, usuario1, bibliotecario1, registro
    );

    console.assert(prestamo1 !== null);

    if (prestamo1 !== null) {

        console.assert(
            finalizarPrestamo(
                prestamo1,
                "Dañado",
                "Presenta páginas rotas"
            ) === true
        );
    }

    const prestamo2 = crearPrestamo(
        2, libro2, usuario2, bibliotecario2, registro
    );

    console.assert(prestamo2 !== null);

    if (prestamo2 !== null) {

        console.assert(
            finalizarPrestamo(prestamo2, "Bueno") === true
        );
    }

    const prestamo3 = crearPrestamo(
        3, libro1, usuario2, bibliotecario1, registro
    );

    const prestamo4 = crearPrestamo(
        4, libro3, usuario1, bibliotecario2, registro
    );

    const prestamo5 = crearPrestamo(
        5, libro4, usuario1, bibliotecario1, registro
    );

    console.assert(prestamo3 !== null);
    console.assert(prestamo4 !== null);
    console.assert(prestamo5 !== null);


    // Prueba 1: Préstamos activos.

    const activos = registro.obtenerPrestamosActivos();

    console.assert(activos.length === 3);
    console.assert(activos[0] === prestamo3);
    console.assert(activos[1] === prestamo4);
    console.assert(activos[2] === prestamo5);


    // Prueba 2: Préstamos finalizados.

    const finalizados = registro.obtenerPrestamosFinalizados();

    console.assert(finalizados.length === 2);
    console.assert(finalizados[0] === prestamo1);
    console.assert(finalizados[1] === prestamo2);


    // Prueba 3: Historial de usuarios.

    const historialAna = registro.obtenerHistorialUsuario(usuario1);

    console.assert(historialAna.length === 3);
    console.assert(historialAna[0] === prestamo1);
    console.assert(historialAna[1] === prestamo4);
    console.assert(historialAna[2] === prestamo5);

    console.assert(
        registro.obtenerHistorialUsuario(usuario2).length === 2
    );

    // Usuario con el mismo nombre, pero diferente instancia.

    console.assert(
        registro.obtenerHistorialUsuario(usuario3).length === 0
    );


    // Prueba 4: Préstamos activos por usuario.

    const activosAna =
        registro.obtenerPrestamosActivosPorUsuario(usuario1);

    console.assert(activosAna.length === 2);
    console.assert(activosAna[0] === prestamo4);
    console.assert(activosAna[1] === prestamo5);

    console.assert(
        registro.obtenerPrestamosActivosPorUsuario(usuario2)
            .length === 1
    );

    console.assert(
        registro.obtenerPrestamosActivosPorUsuario(usuario3)
            .length === 0
    );


    // Prueba 5: Historial de libros.

    const historialLibro = registro.obtenerHistorialLibro(1);

    console.assert(historialLibro.length === 2);
    console.assert(historialLibro[0] === prestamo1);
    console.assert(historialLibro[1] === prestamo3);

    console.assert(
        registro.obtenerHistorialLibro(99).length === 0
    );


    // Prueba 6: Historial de bibliotecarios.

    const prestamosRoberto =
        registro.obtenerPrestamosPorBibliotecario(1);

    console.assert(prestamosRoberto.length === 3);
    console.assert(prestamosRoberto[0] === prestamo1);
    console.assert(prestamosRoberto[1] === prestamo3);
    console.assert(prestamosRoberto[2] === prestamo5);

    console.assert(
        registro.obtenerPrestamosPorBibliotecario(99)
            .length === 0
    );

    bibliotecario1.desactivar();

    console.assert(
        registro.obtenerPrestamosPorBibliotecario(1)
            .length === 3
    );

    bibliotecario1.activar();


    // Prueba 7: Devoluciones con daños.

    const devolucionesConDanos =
        registro.obtenerDevolucionesConDanos();

    console.assert(devolucionesConDanos.length === 1);
    console.assert(devolucionesConDanos[0] === prestamo1);


    // Prueba 8: Protección de la colección interna.

    activos.length = 0;
    finalizados.length = 0;
    historialAna.length = 0;

    console.assert(
        registro.consultarCantidadPrestamos() === 5
    );

    console.assert(
        registro.obtenerPrestamosActivos().length === 3
    );


    // Prueba 9: Finalizar y consultar nuevamente.

    if (prestamo3 !== null) {

        console.assert(
            finalizarPrestamo(
                prestamo3,
                "Deteriorado",
                "Cubierta desgastada"
            ) === true
        );
    }

    console.assert(
        registro.obtenerPrestamosActivos().length === 2
    );

    console.assert(
        registro.obtenerPrestamosFinalizados().length === 3
    );

    console.assert(
        registro.obtenerDevolucionesConDanos().length === 2
    );

    console.assert(
        registro.consultarCantidadPrestamos() === 5
    );


    // Prueba 10: Registro vacío.

    const registroVacio = new RegistroPrestamos();

    console.assert(
        registroVacio.obtenerPrestamosActivos().length === 0
    );

    console.assert(
        registroVacio.obtenerPrestamosFinalizados().length === 0
    );

    console.assert(
        registroVacio.obtenerHistorialUsuario(usuario1)
            .length === 0
    );

    console.assert(
        registroVacio.obtenerDevolucionesConDanos().length === 0
    );


    // Mostrar resultados.

    console.log(
        "Préstamos activos:",
        registro.obtenerPrestamosActivos().map(p => p.id)
    );

    console.log(
        "Préstamos finalizados:",
        registro.obtenerPrestamosFinalizados().map(p => p.id)
    );

    console.log(
        "Historial de Ana:",
        registro.obtenerHistorialUsuario(usuario1).map(p => p.id)
    );

    console.log(
        "Devoluciones con daños:",
        registro.obtenerDevolucionesConDanos().map(p => p.id)
    );
}


// ==========================================
// EJERCICIO 32 - FILTRADO POR FECHAS
// ==========================================

{
    console.log("===== FILTRADO POR FECHAS =====");

    const registro = new RegistroPrestamos();

    const usuario = crearUsuario(1, "Ana");

    const bibliotecario = new Bibliotecario(1, "Roberto");

    const prestamo1 = new Prestamo(
        1,
        new Libro(1, "1984", "George Orwell"),
        usuario,
        new Date("2026-11-01T00:00:00Z"),
        bibliotecario
    );

    const prestamo2 = new Prestamo(
        2,
        new Libro(2, "Física", "Serway"),
        usuario,
        new Date("2026-11-10T00:00:00Z"),
        bibliotecario
    );

    const prestamo3 = new Prestamo(
        3,
        new Libro(3, "Ficciones", "Jorge Luis Borges"),
        usuario,
        new Date("2026-11-20T00:00:00Z"),
        bibliotecario
    );

    console.assert(registro.registrarPrestamo(prestamo1));
    console.assert(registro.registrarPrestamo(prestamo2));
    console.assert(registro.registrarPrestamo(prestamo3));


    // Prueba 1: Rango válido.

    const resultados = registro.obtenerPrestamosPorRangoFechas(
        new Date("2026-11-10T00:00:00Z"),
        new Date("2026-11-20T00:00:00Z")
    );

    console.assert(resultados.length === 2);
    console.assert(resultados[0] === prestamo2);
    console.assert(resultados[1] === prestamo3);


    // Prueba 2: Rango sin coincidencias.

    console.assert(
        registro.obtenerPrestamosPorRangoFechas(
            new Date("2026-10-01T00:00:00Z"),
            new Date("2026-10-31T23:59:59Z")
        ).length === 0
    );


    // Prueba 3: Rango invertido.

    console.assert(
        registro.obtenerPrestamosPorRangoFechas(
            new Date("2026-11-20T00:00:00Z"),
            new Date("2026-11-01T00:00:00Z")
        ).length === 0
    );


    // Prueba 4: Fecha inicial inválida.

    console.assert(
        registro.obtenerPrestamosPorRangoFechas(
            new Date(NaN),
            new Date("2026-11-20T00:00:00Z")
        ).length === 0
    );


    // Prueba 5: Fecha final inválida.

    console.assert(
        registro.obtenerPrestamosPorRangoFechas(
            new Date("2026-11-01T00:00:00Z"),
            new Date(NaN)
        ).length === 0
    );


    // Prueba 6: Límites iguales.

    console.assert(
        registro.obtenerPrestamosPorRangoFechas(
            new Date("2026-11-10T00:00:00Z"),
            new Date("2026-11-10T00:00:00Z")
        )[0] === prestamo2
    );


    // Prueba 7: Incluir todos los préstamos.

    console.assert(
        registro.obtenerPrestamosPorRangoFechas(
            new Date("2026-11-01T00:00:00Z"),
            new Date("2026-11-30T23:59:59Z")
        ).length === 3
    );


    // Prueba 8: Proteger la colección interna.

    console.log(
        "Préstamos encontrados:",
        resultados.map(p => p.id)
    );

    resultados.length = 0;

    console.assert(
        registro.consultarCantidadPrestamos() === 3
    );


    // ==========================================
    // EJERCICIO 33 - TRANSFORMACIÓN CON MAP
    // ==========================================

    {
        console.log("===== TRANSFORMACIÓN CON MAP =====");

        const registro = new RegistroPrestamos();

        const libro1 = new Libro(1, "1984", "George Orwell");
        const libro2 = new Libro(2, "Física", "Serway");
        const libro3 = new Libro(3, "Ficciones", "Jorge Luis Borges");
        const libro4 = new Libro(4, "Don Quijote", "Miguel de Cervantes");

        const usuario1 = crearUsuario(1, "Ana");
        const usuario2 = crearUsuario(2, "Carlos");
        const usuario3 = crearUsuario(3, "Ana");

        const bibliotecario1 = new Bibliotecario(1, "Roberto");
        const bibliotecario2 = new Bibliotecario(2, "Laura");


        // Preparar préstamos.

        const prestamo1 = crearPrestamo(
            1, libro1, usuario1, bibliotecario1, registro
        );

        const prestamo2 = crearPrestamo(
            2, libro2, usuario2, bibliotecario2, registro
        );

        const prestamo3 = crearPrestamo(
            3, libro3, usuario1, bibliotecario1, registro
        );

        const prestamo4 = crearPrestamo(
            4, libro4, usuario2, bibliotecario2, registro
        );

        console.assert(prestamo1 !== null);
        console.assert(prestamo2 !== null);
        console.assert(prestamo3 !== null);
        console.assert(prestamo4 !== null);


        // Finalizar dos préstamos.

        if (prestamo1 !== null) {

            console.assert(
                finalizarPrestamo(
                    prestamo1,
                    "Dañado",
                    "Presenta páginas rotas"
                ) === true
            );
        }

        if (prestamo2 !== null) {

            console.assert(
                finalizarPrestamo(prestamo2, "Bueno") === true
            );
        }


        // Prueba 1: Obtener identificadores.

        const ids = registro.obtenerIdsPrestamos();

        console.assert(ids.length === 4);
        console.assert(ids[0] === 1);
        console.assert(ids[1] === 2);
        console.assert(ids[2] === 3);
        console.assert(ids[3] === 4);

        console.log("Identificadores:", ids);


        // Prueba 2: Obtener títulos de libros prestados.

        const titulos = registro.obtenerTitulosLibrosPrestados();

        console.assert(titulos.length === 2);
        console.assert(titulos[0] === "Ficciones");
        console.assert(titulos[1] === "Don Quijote");

        console.log("Libros prestados:", titulos);


        // Prueba 3: Resúmenes textuales.

        const textos = registro.obtenerResumenesTextuales();

        console.assert(textos.length === 4);

        console.assert(
            textos.every(texto => typeof texto === "string")
        );

        console.assert(
            textos[0] === prestamo1?.obtenerResumen()
        );

        console.log("Resúmenes textuales:", textos);


        // Prueba 4: DTO de todos los préstamos.

        const resumenes = registro.obtenerResumenesPrestamos();

        console.assert(resumenes.length === 4);

        const resumen1 = resumenes[0];

        console.assert(resumen1 !== undefined);

        if (resumen1 !== undefined) {

            console.assert(resumen1.id === 1);
            console.assert(resumen1.libro === "1984");
            console.assert(resumen1.usuario === "Ana");
            console.assert(resumen1.bibliotecario === "Roberto");
            console.assert(resumen1.estado === "Finalizado");

            console.assert(
                resumen1.fechaPrestamo === prestamo1
                    ?.getFechaPrestamo()
                    .toISOString()
            );

            // El DTO no contiene métodos de la entidad.

            console.assert(
                !("finalizar" in resumen1)
            );

            console.assert(
                !("detalleDevolucion" in resumen1)
            );
        }

        console.table(resumenes);


        // Prueba 5: DTO de préstamos activos.

        const resumenesActivos =
            registro.obtenerResumenesPrestamosActivos();

        console.assert(resumenesActivos.length === 2);
        console.assert(resumenesActivos[0]?.id === 3);
        console.assert(resumenesActivos[1]?.id === 4);

        console.assert(
            resumenesActivos.every(
                resumen => resumen.estado === "Activo"
            )
        );


        // Prueba 6: Historial de un usuario.

        const historialAna =
            registro.obtenerResumenHistorialUsuario(usuario1);

        console.assert(historialAna.length === 2);
        console.assert(historialAna[0]?.id === 1);
        console.assert(historialAna[1]?.id === 3);

        console.assert(
            registro.obtenerResumenHistorialUsuario(usuario3)
                .length === 0
        );

        console.log("Historial de Ana:");

        console.table(historialAna);


        // Prueba 7: Reportes de devoluciones.

        const reportes = registro.obtenerReportesDevoluciones();

        console.assert(reportes.length === 2);

        const reporte1 = reportes[0];

        if (reporte1 !== undefined) {

            console.assert(reporte1.idPrestamo === 1);
            console.assert(reporte1.libro === "1984");
            console.assert(reporte1.usuario === "Ana");
            console.assert(reporte1.estadoLibro === "Dañado");
            console.assert(reporte1.presentaDanos === true);

            console.assert(
                reporte1.observaciones === "Presenta páginas rotas"
            );

            console.assert(
                reporte1.duracionDias === prestamo1
                    ?.calcularDuracionPrestamo()
            );
        }

        console.assert(reportes[1]?.estadoLibro === "Bueno");
        console.assert(reportes[1]?.presentaDanos === false);

        console.log("Reportes de devoluciones:");

        console.table(reportes);


        // Prueba 8: Reportes de devoluciones con daños.

        const reportesConDanos =
            registro.obtenerReportesDevolucionesConDanos();

        console.assert(reportesConDanos.length === 1);

        console.assert(
            reportesConDanos[0]?.idPrestamo === 1
        );

        console.assert(
            reportesConDanos[0]?.presentaDanos === true
        );


        // Prueba 9: Protección de las colecciones.

        ids.length = 0;
        titulos.length = 0;
        resumenes.length = 0;
        reportes.length = 0;

        console.assert(
            registro.consultarCantidadPrestamos() === 4
        );

        console.assert(
            registro.obtenerResumenesPrestamos().length === 4
        );


        // Prueba 10: Los DTO son independientes de la entidad.

        const resumenAnterior = registro
            .obtenerResumenesPrestamosActivos()
            .find(resumen => resumen.id === 3);

        console.assert(resumenAnterior?.estado === "Activo");

        if (prestamo3 !== null) {

            console.assert(
                finalizarPrestamo(prestamo3, "Bueno") === true
            );
        }

        // El DTO anterior conserva su información.

        console.assert(resumenAnterior?.estado === "Activo");

        // Una nueva consulta refleja el estado actualizado.

        const resumenActual = registro
            .obtenerResumenesPrestamos()
            .find(resumen => resumen.id === 3);

        console.assert(resumenActual?.estado === "Finalizado");

        console.assert(
            registro.obtenerResumenesPrestamosActivos().length === 1
        );


        // Prueba 11: Registro vacío.

        const registroVacio = new RegistroPrestamos();

        console.assert(
            registroVacio.obtenerIdsPrestamos().length === 0
        );

        console.assert(
            registroVacio.obtenerTitulosLibrosPrestados().length === 0
        );

        console.assert(
            registroVacio.obtenerResumenesTextuales().length === 0
        );

        console.assert(
            registroVacio.obtenerResumenesPrestamos().length === 0
        );

        console.assert(
            registroVacio.obtenerResumenesPrestamosActivos()
                .length === 0
        );

        console.assert(
            registroVacio.obtenerResumenHistorialUsuario(usuario1)
                .length === 0
        );

        console.assert(
            registroVacio.obtenerReportesDevoluciones().length === 0
        );

        console.assert(
            registroVacio.obtenerReportesDevolucionesConDanos()
                .length === 0
        );


        // Mostrar estado final.

        console.log("Préstamos activos restantes:");

        console.table(
            registro.obtenerResumenesPrestamosActivos()
        );

        console.log("Total de préstamos registrados:",
            registro.consultarCantidadPrestamos()
        );

        console.log("===== FIN DEL EJERCICIO 33 =====");
    }

    {
        console.log("===== SOME Y EVERY =====");

        const registro = new RegistroPrestamos();

        const libro1 = new Libro(1, "1984", "George Orwell");
        const libro2 = new Libro(2, "Física", "Serway");

        const usuario1 = crearUsuario(1, "Ana");
        const usuario2 = crearUsuario(2, "Carlos");

        const bibliotecario = new Bibliotecario(1, "Roberto");

        // Registro vacío.

        console.assert(
            registro.existenPrestamosActivos() === false
        );

        console.assert(
            registro.todosLosPrestamosEstanFinalizados() === true
        );

        console.assert(
            registro.existenDevolucionesConDanos() === false
        );

        console.assert(
            registro.todosLosPrestamosFinalizadosSinDanos() === true
        );

        console.assert(
            registro.todosLosPrestamosSonConsistentes() === true
        );

        // Crear préstamos.

        const prestamo1 = crearPrestamo(
            1, libro1, usuario1, bibliotecario, registro
        );

        const prestamo2 = crearPrestamo(
            2, libro2, usuario2, bibliotecario, registro
        );

        console.assert(prestamo1 !== null);
        console.assert(prestamo2 !== null);

        console.assert(
            registro.existenPrestamosActivos() === true
        );

        console.assert(
            registro.usuarioTienePrestamosActivos(usuario1) === true
        );

        console.assert(
            registro.usuarioTienePrestamosActivos(
                crearUsuario(3, "Ana")
            ) === false
        );

        console.assert(
            registro.libroTienePrestamoActivo(1) === true
        );

        console.assert(
            registro.libroTienePrestamoActivo(99) === false
        );

        console.assert(
            registro.todosLosPrestamosEstanFinalizados() === false
        );

        console.assert(
            registro.todosLosPrestamosSonConsistentes() === true
        );

        // Finalizar el primer préstamo con daños.

        if (prestamo1 !== null) {

            console.assert(
                finalizarPrestamo(
                    prestamo1,
                    "Dañado",
                    "Páginas rotas"
                ) === true
            );
        }

        console.assert(
            registro.existenDevolucionesConDanos() === true
        );

        console.assert(
            registro.usuarioTienePrestamosActivos(usuario1) === false
        );

        console.assert(
            registro.todosLosPrestamosFinalizadosSinDanos() === false
        );

        // Finalizar el segundo préstamo.

        if (prestamo2 !== null) {

            console.assert(
                finalizarPrestamo(prestamo2, "Bueno") === true
            );
        }

        console.assert(
            registro.existenPrestamosActivos() === false
        );

        console.assert(
            registro.todosLosPrestamosEstanFinalizados() === true
        );

        console.assert(
            registro.todosLosPrestamosSonConsistentes() === true
        );

        console.log(
            "Existen préstamos activos:",
            registro.existenPrestamosActivos()
        );

        console.log(
            "Todos finalizados:",
            registro.todosLosPrestamosEstanFinalizados()
        );

        console.log(
            "Existen devoluciones con daños:",
            registro.existenDevolucionesConDanos()
        );

        // Prueba aislada de una inconsistencia.

        const registroInconsistente = new RegistroPrestamos();

        const prestamoIncorrecto = new Prestamo(
            99,
            new Libro(99, "Hamlet", "Shakespeare"),
            crearUsuario(1, "Laura"),
            new Date(),
            bibliotecario
        );

        registroInconsistente.registrarPrestamo(
            prestamoIncorrecto
        );

        console.assert(
            registroInconsistente.todosLosPrestamosSonConsistentes()
            === false
        );
    }

    {
        console.log("===== REDUCE Y ESTADÍSTICAS =====");

        const registro = new RegistroPrestamos();

        const libro1 = new Libro(10, "1984", "George Orwell");
        const libro2 = new Libro(20, "Física", "Serway");
        const libro3 = new Libro(30, "Ficciones", "Borges");

        const usuario = crearUsuario(1, "Ana");

        const bibliotecario = new Bibliotecario(1, "Roberto");

        const prestamo1 = new Prestamo(
            1,
            libro1,
            usuario,
            new Date("2026-11-01T00:00:00Z"),
            bibliotecario
        );

        const prestamo2 = new Prestamo(
            2,
            libro2,
            usuario,
            new Date("2026-11-01T00:00:00Z"),
            bibliotecario
        );

        const prestamo3 = new Prestamo(
            3,
            libro1,
            usuario,
            new Date("2026-11-10T00:00:00Z"),
            bibliotecario
        );

        const prestamo4 = new Prestamo(
            4,
            libro3,
            usuario,
            new Date("2026-11-20T00:00:00Z"),
            bibliotecario
        );

        // Duración: 5 días.

        console.assert(
            prestamo1.finalizar(
                new Date("2026-11-06T00:00:00Z"),
                "Bueno"
            )
        );

        // Duración: 8 días.

        console.assert(
            prestamo2.finalizar(
                new Date("2026-11-09T00:00:00Z"),
                "Dañado",
                "Páginas rotas"
            )
        );

        // Duración: 2 días.

        console.assert(
            prestamo3.finalizar(
                new Date("2026-11-12T00:00:00Z"),
                "Deteriorado",
                "Cubierta desgastada"
            )
        );

        // El préstamo 4 permanece activo.

        console.assert(registro.registrarPrestamo(prestamo1));
        console.assert(registro.registrarPrestamo(prestamo2));
        console.assert(registro.registrarPrestamo(prestamo3));
        console.assert(registro.registrarPrestamo(prestamo4));

        // Prueba 1: Total de días.

        console.assert(
            registro.calcularTotalDiasPrestados() === 15
        );

        // Prueba 2: Promedio.

        console.assert(
            registro.calcularPromedioDuracionPrestamos() === 5
        );

        // Prueba 3: Préstamo de mayor duración.

        console.assert(
            registro.obtenerPrestamoDeMayorDuracion() === prestamo2
        );

        // Prueba 4: Agrupación por libro.

        const cantidades = registro.contabilizarPrestamosPorLibro();

        console.assert(cantidades[10] === 2);
        console.assert(cantidades[20] === 1);
        console.assert(cantidades[30] === 1);
        console.assert(cantidades[99] === undefined);

        // Prueba 5: Agrupación por estado físico.

        const estados =
            registro.contabilizarPrestamosPorEstadoFisico();

        console.assert(estados.Bueno === 1);
        console.assert(estados.Deteriorado === 1);
        console.assert(estados.Dañado === 1);

        // Prueba 6: Estadísticas generales.

        const estadisticas = registro.obtenerEstadisticasGenerales();

        console.assert(estadisticas.totalPrestamos === 4);
        console.assert(estadisticas.prestamosActivos === 1);
        console.assert(estadisticas.prestamosFinalizados === 3);
        console.assert(estadisticas.devolucionesConDanos === 2);
        console.assert(estadisticas.totalDiasPrestados === 15);
        console.assert(estadisticas.promedioDuracionDias === 5);

        // Prueba 7: Registro vacío.

        const registroVacio = new RegistroPrestamos();

        console.assert(
            registroVacio.calcularTotalDiasPrestados() === 0
        );

        console.assert(
            registroVacio.calcularPromedioDuracionPrestamos() === 0
        );

        console.assert(
            registroVacio.obtenerPrestamoDeMayorDuracion() === undefined
        );

        console.assert(
            Object.keys(
                registroVacio.contabilizarPrestamosPorLibro()
            ).length === 0
        );

        console.assert(
            registroVacio.obtenerEstadisticasGenerales()
                .totalPrestamos === 0
        );

        console.assert(
            registroVacio.obtenerEstadisticasGenerales()
                .promedioDuracionDias === 0
        );

        // Prueba 8: Las estadísticas no modifican el registro.

        console.assert(
            registro.consultarCantidadPrestamos() === 4
        );

        console.assert(prestamo4.estaActivo() === true);

        // Mostrar resultados.

        console.log(
            "Total de días:",
            registro.calcularTotalDiasPrestados()
        );

        console.log(
            "Promedio:",
            registro.calcularPromedioDuracionPrestamos()
        );

        console.log(
            "Préstamo de mayor duración:",
            registro.obtenerPrestamoDeMayorDuracion()?.id
        );

        console.log("Préstamos por libro:", cantidades);

        console.log("Estados físicos:", estados);

        console.table(estadisticas);
    }


    // ==========================================
    // EJERCICIO 36 - CATÁLOGO CON MAP
    // ==========================================

    {
        console.log("===== CATÁLOGO CON MAP =====");

        const catalogo = new Catalogo("Catálogo principal", new RepositorioLibrosMemoria());

        const libro1 = new Libro(1, "1984", "George Orwell");

        const libro2 = new Libro(
            2,
            "Rebelión en la granja",
            "George Orwell"
        );

        const libro3 = new Libro(
            3,
            "Ficciones",
            "Jorge Luis Borges"
        );

        const libroDuplicado = new Libro(
            1,
            "Hamlet",
            "Shakespeare"
        );

        // Estado inicial.

        console.assert(
            await catalogo.consultarCantidadLibros() === 0
        );

        console.assert(await catalogo.existeLibro(1) === false);

        console.assert(
            await catalogo.buscarLibroPorId(1) === undefined
        );

        console.assert(await catalogo.eliminarLibro(1) === false);

        // Agregar libros.

        console.assert(await catalogo.agregarLibro(libro1) === true);
        console.assert(await catalogo.agregarLibro(libro2) === true);
        console.assert(await catalogo.agregarLibro(libro3) === true);

        console.assert(
            await catalogo.consultarCantidadLibros() === 3
        );

        // Rechazar identificadores duplicados.

        console.assert(
            await catalogo.agregarLibro(libroDuplicado) === false
        );

        console.assert(
            await catalogo.buscarLibroPorId(1) === libro1
        );

        console.assert(
            await catalogo.consultarCantidadLibros() === 3
        );

        // Buscar mediante Map.

        console.assert(await catalogo.existeLibro(2) === true);

        console.assert(
            await catalogo.buscarLibroPorId(2) === libro2
        );

        console.assert(await catalogo.existeLibro(99) === false);

        // Obtener identificadores.

        const ids = await catalogo.obtenerIdsLibros();

        console.assert(ids.length === 3);
        console.assert(ids[0] === 1);
        console.assert(ids[1] === 2);
        console.assert(ids[2] === 3);

        // Obtener autores únicos.

        const autores = await catalogo.obtenerAutoresUnicos();

        console.assert(autores.length === 2);

        console.assert(
            autores.includes("George Orwell")
        );

        console.assert(
            autores.includes("Jorge Luis Borges")
        );

        console.log("Autores únicos:", autores);

        // Eliminar un libro prestado.

        console.assert(libro2.prestar() === true);

        console.assert(
            await catalogo.eliminarLibro(2) === false
        );

        console.assert(await catalogo.existeLibro(2) === true);

        console.assert(
            await catalogo.consultarCantidadLibros() === 3
        );

        // Eliminar un libro disponible.

        console.assert(
            await catalogo.eliminarLibro(1) === true
        );

        console.assert(await catalogo.existeLibro(1) === false);

        console.assert(
            await catalogo.buscarLibroPorId(1) === undefined
        );

        console.assert(
            await catalogo.consultarCantidadLibros() === 2
        );

        // No eliminar nuevamente el mismo libro.

        console.assert(
            await catalogo.eliminarLibro(1) === false
        );

        // Devolver un libro y eliminarlo.

        console.assert(libro2.devolver() === true);

        console.assert(
            await catalogo.eliminarLibro(2) === true
        );

        console.assert(
            await catalogo.consultarCantidadLibros() === 1
        );

        // Proteger la colección interna.

        const externos = await catalogo.obtenerLibros();

        externos.length = 0;

        console.assert(
            await catalogo.consultarCantidadLibros() === 1
        );

        console.assert(
            (await catalogo.obtenerLibrosDisponibles())[0] === libro3
        );

        console.log(
            "Libros restantes:",
            (await catalogo.obtenerLibros()).map(l => l.titulo)
        );

        console.log(
            "Cantidad de libros:",
            await catalogo.consultarCantidadLibros()
        );
    }

    {
        console.log("===== SET Y VALORES ÚNICOS =====");

        const registro = new RegistroPrestamos();

        const libro1 = new Libro(1, "1984", "George Orwell");
        const libro2 = new Libro(2, "Física", "Serway");

        const usuario1 = crearUsuario(1, "Ana");
        const usuario2 = crearUsuario(2, "Carlos");

        const bibliotecario1 = new Bibliotecario(1, "Roberto");
        const bibliotecario2 = new Bibliotecario(2, "Laura");

        // Primer préstamo.

        const prestamo1 = crearPrestamo(
            1, libro1, usuario1, bibliotecario1, registro
        );

        console.assert(prestamo1 !== null);

        if (prestamo1 !== null) {

            console.assert(
                finalizarPrestamo(prestamo1, "Bueno")
            );
        }

        // Prestar nuevamente el mismo libro.

        const prestamo2 = crearPrestamo(
            2, libro1, usuario2, bibliotecario1, registro
        );

        // Otro préstamo.

        const prestamo3 = crearPrestamo(
            3, libro2, usuario1, bibliotecario2, registro
        );

        console.assert(prestamo2 !== null);
        console.assert(prestamo3 !== null);

        console.assert(
            registro.consultarCantidadPrestamos() === 3
        );

        // Libros únicos.

        const idsLibros = registro.obtenerIdsLibrosUnicos();

        console.assert(idsLibros.length === 2);
        console.assert(idsLibros.includes(1));
        console.assert(idsLibros.includes(2));

        // Bibliotecarios únicos.

        const idsBibliotecarios =
            registro.obtenerIdsBibliotecariosUnicos();

        console.assert(idsBibliotecarios.length === 2);
        console.assert(idsBibliotecarios.includes(1));
        console.assert(idsBibliotecarios.includes(2));

        // Usuarios únicos.

        const usuarios = registro.obtenerUsuariosUnicos();

        console.assert(usuarios.length === 2);
        console.assert(usuarios.includes(usuario1));
        console.assert(usuarios.includes(usuario2));

        console.assert(
            registro.consultarCantidadUsuariosConPrestamos() === 2
        );

        // Proteger el registro original.

        usuarios.length = 0;
        idsLibros.length = 0;

        console.assert(
            registro.consultarCantidadPrestamos() === 3
        );

        console.assert(
            registro.obtenerUsuariosUnicos().length === 2
        );

        // Retirar un libro disponible conserva su historial.

        const catalogo = new Catalogo("Catálogo de prueba", new RepositorioLibrosMemoria());

        const libroHistorico = new Libro(
            3, "Hamlet", "Shakespeare"
        );

        console.assert(await catalogo.agregarLibro(libroHistorico));

        const prestamoHistorico = crearPrestamo(
            4,
            libroHistorico,
            usuario2,
            bibliotecario2,
            registro
        );

        console.assert(prestamoHistorico !== null);

        console.assert(
            await catalogo.eliminarLibro(3) === false
        );

        if (prestamoHistorico !== null) {

            console.assert(
                finalizarPrestamo(prestamoHistorico, "Bueno")
            );
        }

        console.assert(await catalogo.eliminarLibro(3) === true);

        console.assert(await catalogo.existeLibro(3) === false);

        console.assert(
            registro.buscarPrestamoPorId(4) === prestamoHistorico
        );

        console.assert(
            registro.obtenerHistorialLibro(3).length === 1
        );

        // Colecciones vacías.

        const registroVacio = new RegistroPrestamos();

        console.assert(
            registroVacio.obtenerIdsLibrosUnicos().length === 0
        );

        console.assert(
            registroVacio.obtenerIdsBibliotecariosUnicos().length === 0
        );

        console.assert(
            registroVacio.consultarCantidadUsuariosConPrestamos() === 0
        );

        // Mostrar resultados.

        console.log(
            "IDs de libros únicos:",
            registro.obtenerIdsLibrosUnicos()
        );

        console.log(
            "IDs de bibliotecarios únicos:",
            registro.obtenerIdsBibliotecariosUnicos()
        );

        console.log(
            "Usuarios únicos:",
            registro.obtenerUsuariosUnicos().map(u => u.nombre)
        );

        console.log(
            "Total de préstamos históricos:",
            registro.consultarCantidadPrestamos()
        );
    }


    {
        console.log("===== BIBLIOTECA =====");

        const biblioteca = crearBibliotecaEnMemoria(
            1,
            "Biblioteca Central"
        );

        // Prueba 1: Estado inicial.

        console.assert(biblioteca.id === 1);

        console.assert(
            biblioteca.nombre === "Biblioteca Central"
        );

        console.assert(
            await biblioteca.consultarCantidadLibros() === 0
        );

        console.assert(
            biblioteca.consultarCantidadPrestamos() === 0
        );

        console.assert(
            (await biblioteca.obtenerLibros()).length === 0
        );


        // Prueba 2: Registrar libros.

        const libro1 = new Libro(
            1, "1984", "George Orwell"
        );

        const libro2 = new Libro(
            2, "Ficciones", "Jorge Luis Borges"
        );

        const libro3 = new Libro(
            3, "Rebelión en la granja", "George Orwell"
        );

        console.assert(
            await biblioteca.registrarLibro(libro1) === true
        );

        console.assert(
            await biblioteca.registrarLibro(libro2) === true
        );

        console.assert(
            await biblioteca.registrarLibro(libro3) === true
        );

        console.assert(
            await biblioteca.consultarCantidadLibros() === 3
        );


        // Prueba 3: Rechazar identificadores duplicados.

        const libroDuplicado = new Libro(
            1, "Hamlet", "Shakespeare"
        );

        console.assert(
            await biblioteca.registrarLibro(libroDuplicado) === false
        );

        console.assert(
            await biblioteca.consultarCantidadLibros() === 3
        );

        console.assert(
            await biblioteca.buscarLibroPorId(1) === libro1
        );


        // Prueba 4: Buscar libros.

        console.assert(
            await biblioteca.buscarLibroPorId(2) === libro2
        );

        console.assert(
            await biblioteca.buscarLibroPorId(99) === undefined
        );

        console.assert(
            await biblioteca.existeLibro(1) === true
        );

        console.assert(
            await biblioteca.existeLibro(99) === false
        );


        // Prueba 5: Libros disponibles.

        console.assert(
            (await biblioteca.obtenerLibrosDisponibles()).length === 3
        );

        // Modificación directa para probar el catálogo.

        console.assert(libro1.prestar() === true);

        console.assert(
            (await biblioteca.obtenerLibrosDisponibles()).length === 2
        );

        console.assert(
            (await biblioteca.obtenerLibrosDisponibles())[0] === libro2
        );


        // Prueba 6: Retirar libros.

        console.assert(
            await biblioteca.retirarLibro(1) === false
        );

        console.assert(
            await biblioteca.retirarLibro(2) === true
        );

        console.assert(
            await biblioteca.retirarLibro(99) === false
        );

        console.assert(
            await biblioteca.consultarCantidadLibros() === 2
        );

        console.assert(
            await biblioteca.existeLibro(2) === false
        );


        // Prueba 7: Autores únicos.

        const autores = await biblioteca.obtenerAutoresUnicos();

        console.assert(autores.length === 1);

        console.assert(autores[0] === "George Orwell");


        // Prueba 8: Protección de la colección.

        const librosExternos = await biblioteca.obtenerLibros();

        librosExternos.length = 0;

        console.assert(
            await biblioteca.consultarCantidadLibros() === 2
        );


        // Prueba 9: Consultas de préstamos.

        console.assert(
            biblioteca.obtenerResumenesPrestamos().length === 0
        );

        console.assert(
            biblioteca.obtenerResumenesPrestamosActivos()
                .length === 0
        );

        const estadisticas =
            biblioteca.obtenerEstadisticasPrestamos();

        console.assert(estadisticas.totalPrestamos === 0);

        console.assert(estadisticas.prestamosActivos === 0);

        console.assert(estadisticas.prestamosFinalizados === 0);

        console.assert(estadisticas.devolucionesConDanos === 0);

        console.assert(estadisticas.totalDiasPrestados === 0);

        console.assert(estadisticas.promedioDuracionDias === 0);


        // Prueba 10: Bibliotecas independientes.

        const biblioteca2 = crearBibliotecaEnMemoria(
            2,
            "Biblioteca Norte"
        );

        console.assert(
            await biblioteca2.consultarCantidadLibros() === 0
        );

        console.assert(
            await biblioteca2.existeLibro(1) === false
        );

        const otroLibro = new Libro(
            1, "Don Quijote", "Miguel de Cervantes"
        );

        console.assert(
            await biblioteca2.registrarLibro(otroLibro) === true
        );

        console.assert(
            await biblioteca2.buscarLibroPorId(1) === otroLibro
        );

        console.assert(
            await biblioteca.buscarLibroPorId(1) === libro1
        );

        console.assert(
            await biblioteca.consultarCantidadLibros() === 2
        );


        // Prueba 11: Constructor inválido.

        let errorDetectado = false;

        try {
            crearBibliotecaEnMemoria(-1, "Biblioteca inválida");
        } catch {
            errorDetectado = true;
        }

        console.assert(errorDetectado);

        errorDetectado = false;

        try {
            crearBibliotecaEnMemoria(1.5, "Biblioteca inválida");
        } catch {
            errorDetectado = true;
        }

        console.assert(errorDetectado);

        errorDetectado = false;

        try {
            crearBibliotecaEnMemoria(3, "   ");
        } catch {
            errorDetectado = true;
        }

        console.assert(errorDetectado);


        // Mostrar resultados.

        console.log("Biblioteca:", biblioteca.nombre);

        console.log(
            "Total de libros:",
            await biblioteca.consultarCantidadLibros()
        );

        console.log(
            "Libros disponibles:",
            (await biblioteca.obtenerLibrosDisponibles()).length
        );

        console.log(
            "Autores únicos:",
            await biblioteca.obtenerAutoresUnicos()
        );

        console.log(
            "Total de préstamos:",
            biblioteca.consultarCantidadPrestamos()
        );

        console.log(
            "Libros de Biblioteca Norte:",
            await biblioteca2.consultarCantidadLibros()
        );

        console.table(
            biblioteca.obtenerEstadisticasPrestamos()
        );

        console.log("===== FIN DEL EJERCICIO 37 =====");
    }


    // ==========================================
    // PRUEBA DE INTEGRACIÓN - EJERCICIOS 38 A 40
    // ==========================================

    {
        console.log("===== SISTEMA BIBLIOTECARIO =====");

        const biblioteca = crearBibliotecaEnMemoria(
            1, "Biblioteca Central"
        );

        const libro1 = new Libro(1, "1984", "George Orwell");
        const libro2 = new Libro(2, "Física", "Serway");
        const libro3 = new Libro(3, "Ficciones", "Borges");
        const libro4 = new Libro(4, "Hamlet", "Shakespeare");
        const libro5 = new Libro(5, "Don Quijote", "Cervantes");

        const usuario1 = crearUsuario(1, "Ana");
        const usuario2 = crearUsuario(2, "Carlos");

        const bibliotecario1 = new Bibliotecario(1, "Roberto");
        const bibliotecario2 = new Bibliotecario(2, "Laura");


        // Registrar libros.

        console.assert(await biblioteca.registrarLibro(libro1));
        console.assert(await biblioteca.registrarLibro(libro2));
        console.assert(await biblioteca.registrarLibro(libro3));
        console.assert(await biblioteca.registrarLibro(libro4));
        console.assert(await biblioteca.registrarLibro(libro5));


        // Registrar usuarios.

        console.assert(await biblioteca.registrarUsuario(usuario1));
        console.assert(await biblioteca.registrarUsuario(usuario2));


        // Registrar bibliotecarios.

        console.assert(
            await biblioteca.registrarBibliotecario(bibliotecario1)
        );

        console.assert(
            await biblioteca.registrarBibliotecario(bibliotecario2)
        );


        // Rechazar entidades duplicadas.

        console.assert(
            await biblioteca.registrarUsuario(
                crearUsuario(1, "Otro usuario")
            ) === false
        );

        console.assert(
            await biblioteca.registrarBibliotecario(
                new Bibliotecario(1, "Otro empleado")
            ) === false
        );


        // Realizar el primer préstamo.

        const prestamo1 = await biblioteca.realizarPrestamo(
            1, 1, 1, 1
        );

        console.assert(prestamo1 !== null);

        console.assert(libro1.estaDisponible() === false);

        console.assert(
            usuario1.consultarPrestamosActivos() === 1
        );

        console.assert(
            biblioteca.consultarCantidadPrestamos() === 1
        );


        // Rechazar préstamos inválidos.

        console.assert(
            await biblioteca.realizarPrestamo(1, 2, 1, 1) === null
        );

        console.assert(
            await biblioteca.realizarPrestamo(2, 99, 1, 1) === null
        );

        console.assert(
            await biblioteca.realizarPrestamo(2, 2, 99, 1) === null
        );

        console.assert(
            await biblioteca.realizarPrestamo(2, 2, 1, 99) === null
        );

        console.assert(
            await biblioteca.realizarPrestamo(2, 1, 2, 1) === null
        );


        // Usuario suspendido.

        console.assert(await biblioteca.suspenderUsuario(2));

        console.assert(
            await biblioteca.realizarPrestamo(2, 2, 2, 1) === null
        );

        console.assert(await biblioteca.reactivarUsuario(2));


        // Bibliotecario inactivo.

        console.assert(await biblioteca.desactivarBibliotecario(2));

        console.assert(
            await biblioteca.realizarPrestamo(2, 2, 2, 2) === null
        );

        console.assert(await biblioteca.activarBibliotecario(2));


        // Verificar que los rechazos no alteraron el estado.

        console.assert(libro2.estaDisponible());

        console.assert(
            biblioteca.consultarCantidadPrestamos() === 1
        );

        console.assert(
            usuario2.consultarPrestamosActivos() === 0
        );


        // Alcanzar el límite de préstamos de Ana.

        console.assert(
            await biblioteca.realizarPrestamo(2, 2, 1, 1) !== null
        );

        console.assert(
            await biblioteca.realizarPrestamo(3, 3, 1, 1) !== null
        );

        console.assert(
            await biblioteca.realizarPrestamo(4, 4, 1, 1) === null
        );

        console.assert(
            usuario1.consultarPrestamosActivos() === 3
        );


        // Carlos todavía puede solicitar préstamos.

        console.assert(
            await biblioteca.realizarPrestamo(4, 4, 2, 2) !== null
        );

        console.assert(
            usuario2.consultarPrestamosActivos() === 1
        );


        // Verificar las consultas.

        console.assert(
            biblioteca.consultarCantidadPrestamos() === 4
        );

        console.assert(
            biblioteca.consultarCantidadPrestamosActivos() === 4
        );

        console.assert(
            (await biblioteca.obtenerLibrosDisponibles()).length === 1
        );

        console.assert(
            (await biblioteca.obtenerHistorialUsuario(1)).length === 3
        );

        console.assert(
            (await biblioteca.obtenerHistorialUsuario(2)).length === 1
        );

        console.assert(
            (await biblioteca.obtenerHistorialUsuario(99)).length === 0
        );

        console.assert(
            await biblioteca.retirarLibro(1) === false
        );


        // Mostrar resultados.

        console.log("Biblioteca:", biblioteca.nombre);

        console.log(
            "Libros:",
            await biblioteca.consultarCantidadLibros()
        );

        console.log(
            "Usuarios:",
            await biblioteca.consultarCantidadUsuarios()
        );

        console.log(
            "Bibliotecarios:",
            await biblioteca.consultarCantidadBibliotecarios()
        );

        console.log(
            "Préstamos:",
            biblioteca.consultarCantidadPrestamos()
        );

        console.log(
            "Libros disponibles:",
            (await biblioteca.obtenerLibrosDisponibles()).length
        );

        console.log("===== PRÉSTAMOS ACTIVOS =====");

        console.table(
            biblioteca.obtenerResumenesPrestamosActivos()
        );

        console.log("===== ESTADÍSTICAS =====");

        console.table(
            biblioteca.obtenerEstadisticasPrestamos()
        );

    }


    {
        console.log("===== EJERCICIO 41: DEVOLUCIONES =====");

        const biblioteca = crearBibliotecaEnMemoria(
            1, "Biblioteca Central"
        );

        const libro1 = new Libro(1, "1984", "George Orwell");
        const libro2 = new Libro(2, "Física", "Serway");
        const libro3 = new Libro(3, "Ficciones", "Borges");

        const usuario1 = crearUsuario(1, "Ana");
        const usuario2 = crearUsuario(2, "Carlos");

        const bibliotecario = new Bibliotecario(1, "Roberto");

        console.assert(await biblioteca.registrarLibro(libro1));
        console.assert(await biblioteca.registrarLibro(libro2));
        console.assert(await biblioteca.registrarLibro(libro3));

        console.assert(await biblioteca.registrarUsuario(usuario1));
        console.assert(await biblioteca.registrarUsuario(usuario2));

        console.assert(
            await biblioteca.registrarBibliotecario(bibliotecario)
        );

        const prestamo1 = await biblioteca.realizarPrestamo(
            1, 1, 1, 1
        );

        const prestamo2 = await biblioteca.realizarPrestamo(
            2, 2, 1, 1
        );

        const prestamo3 = await biblioteca.realizarPrestamo(
            3, 3, 2, 1
        );

        console.assert(prestamo1 !== null);
        console.assert(prestamo2 !== null);
        console.assert(prestamo3 !== null);

        console.assert(
            biblioteca.consultarCantidadPrestamosActivos() === 3
        );

        console.assert(
            biblioteca.consultarCantidadPrestamosFinalizados() === 0
        );

        console.assert(
            usuario1.consultarPrestamosActivos() === 2
        );

        console.assert(
            usuario2.consultarPrestamosActivos() === 1
        );

        console.assert(
            biblioteca.finalizarPrestamo(99, "Bueno") === false
        );

        console.assert(
            biblioteca.finalizarPrestamo(1, "Bueno") === true
        );

        console.assert(prestamo1?.estaActivo() === false);

        console.assert(libro1.estaDisponible() === true);

        console.assert(
            usuario1.consultarPrestamosActivos() === 1
        );

        console.assert(
            biblioteca.consultarCantidadPrestamos() === 3
        );

        console.assert(
            biblioteca.consultarCantidadPrestamosActivos() === 2
        );

        console.assert(
            biblioteca.consultarCantidadPrestamosFinalizados() === 1
        );

        console.assert(
            biblioteca.finalizarPrestamo(1, "Bueno") === false
        );

        console.assert(
            usuario1.consultarPrestamosActivos() === 1
        );

        console.assert(
            biblioteca.finalizarPrestamo(2, "Dañado") === false
        );

        console.assert(prestamo2?.estaActivo() === true);

        console.assert(libro2.estaDisponible() === false);

        console.assert(
            usuario1.consultarPrestamosActivos() === 1
        );

        console.assert(
            biblioteca.finalizarPrestamo(
                2,
                "Dañado",
                "Presenta páginas rotas"
            ) === true
        );

        console.assert(prestamo2?.estaActivo() === false);

        console.assert(libro2.estaDisponible() === true);

        console.assert(
            usuario1.consultarPrestamosActivos() === 0
        );

        console.assert(
            prestamo2?.getDetalleDevolucion()?.estadoLibro
            === "Dañado"
        );

        console.assert(
            biblioteca.existenDevolucionesConDanos() === true
        );

        console.assert(
            biblioteca.obtenerReportesDevolucionesConDanos()
                .length === 1
        );

        console.assert(await biblioteca.suspenderUsuario(2));

        console.assert(
            await biblioteca.desactivarBibliotecario(1)
        );

        console.assert(
            biblioteca.finalizarPrestamo(
                3,
                "Deteriorado",
                "Cubierta desgastada"
            ) === true
        );

        console.assert(prestamo3?.estaActivo() === false);

        console.assert(libro3.estaDisponible() === true);

        console.assert(
            usuario2.consultarPrestamosActivos() === 0
        );

        console.assert(usuario2.estaSuspendido());

        console.assert(bibliotecario.estaActivo() === false);

        console.assert(
            biblioteca.todosLosPrestamosEstanFinalizados()
        );

        console.assert(
            biblioteca.consultarCantidadPrestamosActivos() === 0
        );

        console.assert(
            biblioteca.consultarCantidadPrestamosFinalizados() === 3
        );

        console.assert(
            biblioteca.consultarCantidadPrestamos() === 3
        );

        console.assert(
            (await biblioteca.obtenerLibrosDisponibles()).length === 3
        );

        console.assert(
            (await biblioteca.obtenerHistorialUsuario(1)).length === 2
        );

        console.assert(
            (await biblioteca.obtenerHistorialUsuario(2)).length === 1
        );

        const reportes =
            biblioteca.obtenerReportesDevoluciones();

        console.assert(reportes.length === 3);

        console.assert(reportes[0]?.estadoLibro === "Bueno");

        console.assert(reportes[1]?.estadoLibro === "Dañado");

        console.assert(reportes[2]?.estadoLibro === "Deteriorado");

        const reportesConDanos =
            biblioteca.obtenerReportesDevolucionesConDanos();

        console.assert(reportesConDanos.length === 2);

        console.assert(reportesConDanos[0]?.idPrestamo === 2);

        console.assert(reportesConDanos[1]?.idPrestamo === 3);

        const estadisticas =
            biblioteca.obtenerEstadisticasPrestamos();

        console.assert(estadisticas.totalPrestamos === 3);

        console.assert(estadisticas.prestamosActivos === 0);

        console.assert(estadisticas.prestamosFinalizados === 3);

        console.assert(estadisticas.devolucionesConDanos === 2);

        console.log("Reportes de devoluciones:");

        console.table(reportes);

        console.log("Devoluciones con daños:");

        console.table(reportesConDanos);

        console.log("Estadísticas:");

        console.table(estadisticas);

        console.assert(await biblioteca.activarBibliotecario(1));

        console.assert(
            await biblioteca.realizarPrestamo(4, 1, 1, 1) !== null
        );

        console.assert(
            await biblioteca.realizarPrestamo(1, 2, 1, 1) === null
        );

        console.assert(
            biblioteca.consultarCantidadPrestamos() === 4
        );

        console.assert(
            biblioteca.consultarCantidadPrestamosActivos() === 1
        );

        console.assert(
            biblioteca.consultarCantidadPrestamosFinalizados() === 3
        );

        console.assert(
            (await biblioteca.obtenerHistorialUsuario(1)).length === 3
        );

        console.assert(
            biblioteca.todosLosPrestamosEstanFinalizados() === false
        );

        const biblioteca2 = crearBibliotecaEnMemoria(
            2, "Biblioteca Norte"
        );

        console.assert(
            biblioteca2.finalizarPrestamo(4, "Bueno") === false
        );

        console.assert(
            biblioteca.buscarPrestamoPorId(4)?.estaActivo() === true
        );

        console.log(
            "Préstamos registrados:",
            biblioteca.consultarCantidadPrestamos()
        );

        console.log(
            "Préstamos activos:",
            biblioteca.consultarCantidadPrestamosActivos()
        );

        console.log(
            "Préstamos finalizados:",
            biblioteca.consultarCantidadPrestamosFinalizados()
        );

        console.log("===== FIN DEL EJERCICIO 41 =====");
    }

    {
        console.log("===== EJERCICIO 42 =====");

        const biblioteca = crearBibliotecaEnMemoria(
            1, "Biblioteca Central"
        );

        const libro1 = new Libro(1, "1984", "George Orwell");
        const libro2 = new Libro(2, "Física", "Serway");
        const libro3 = new Libro(3, "Ficciones", "Borges");
        const libro4 = new Libro(4, "Hamlet", "Shakespeare");
        const libro5 = new Libro(5, "Don Quijote", "Cervantes");

        const ana = crearUsuario(1, "Ana");
        const carlos = crearUsuario(2, "Carlos");

        const bibliotecario = new Bibliotecario(1, "Roberto");

        const membresia = new Membresia(1, "Ana", 6);

        console.assert(await biblioteca.registrarLibro(libro1));
        console.assert(await biblioteca.registrarLibro(libro2));
        console.assert(await biblioteca.registrarLibro(libro3));
        console.assert(await biblioteca.registrarLibro(libro4));
        console.assert(await biblioteca.registrarLibro(libro5));

        console.assert(await biblioteca.registrarUsuario(ana));
        console.assert(await biblioteca.registrarUsuario(carlos));

        console.assert(
            await biblioteca.registrarBibliotecario(bibliotecario)
        );

        console.assert(
            await biblioteca.asignarMembresiaUsuario(1, membresia)
        );

        console.assert(
            await biblioteca.asignarMembresiaUsuario(1, membresia)
            === false
        );

        console.assert(
            await biblioteca.asignarMembresiaUsuario(99, membresia)
            === false
        );

        console.assert(
            await biblioteca.asignarMembresiaUsuario(
                2,
                new Membresia(1, "Carlos", 6)
            ) === false
        );

        console.assert(
            await biblioteca.asignarMembresiaUsuario(
                2,
                new Membresia(2, "Otra persona", 6)
            ) === false
        );

        console.assert(ana.tieneMembresiaActiva());
        console.assert(!carlos.tieneMembresiaActiva());

        console.assert(ana.obtenerPlazoPrestamo() === 15);
        console.assert(carlos.obtenerPlazoPrestamo() === 7);

        console.assert(ana.obtenerTarifaMultaDiaria() === 1000);
        console.assert(carlos.obtenerTarifaMultaDiaria() === 2000);

        console.assert(
            await biblioteca.renovarMembresiaUsuario(1, 3)
        );

        console.assert(membresia.getMesesVigencia() === 9);

        const fechaInicio =
            new Date("2026-12-01T10:00:00Z");

        const prestamo1 = await biblioteca.realizarPrestamo(
            1, 1, 1, 1, fechaInicio
        );

        const prestamo2 = await biblioteca.realizarPrestamo(
            2, 2, 2, 1, fechaInicio
        );

        console.assert(prestamo1 !== null);
        console.assert(prestamo2 !== null);

        console.assert(prestamo1?.plazoDias === 15);
        console.assert(prestamo2?.plazoDias === 7);

        console.assert(
            prestamo1?.getFechaLimiteDevolucion().toISOString()
            === "2026-12-16T10:00:00.000Z"
        );

        console.assert(
            prestamo2?.getFechaLimiteDevolucion().toISOString()
            === "2026-12-08T10:00:00.000Z"
        );

        console.assert(
            prestamo2?.calcularDiasRetraso(
                new Date("2026-12-08T10:00:00Z")
            ) === 0
        );

        console.assert(
            prestamo2?.calcularDiasRetraso(
                new Date("2026-12-08T10:00:01Z")
            ) === 1
        );

        const fechaConsulta =
            new Date("2026-12-11T10:00:00Z");

        console.assert(
            biblioteca.existenPrestamosVencidos(fechaConsulta)
        );

        console.assert(
            biblioteca.consultarCantidadPrestamosVencidos(
                fechaConsulta
            ) === 1
        );

        console.assert(
            biblioteca.obtenerResumenesPrestamosVencidos(
                fechaConsulta
            )[0]?.id === 2
        );

        console.assert(
            prestamo2?.calcularDiasRetraso(fechaConsulta) === 3
        );

        console.assert(
            prestamo2?.calcularMultaRetraso(fechaConsulta) === 6000
        );

        console.assert(
            await biblioteca.consultarSaldoMultasUsuario(2) === 0
        );

        console.assert(
            biblioteca.finalizarPrestamo(
                2,
                "Dañado",
                "",
                fechaConsulta
            ) === false
        );

        console.assert(prestamo2?.estaActivo() === true);
        console.assert(!libro2.estaDisponible());

        console.assert(
            carlos.consultarPrestamosActivos() === 1
        );

        console.assert(
            await biblioteca.consultarSaldoMultasUsuario(2) === 0
        );

        console.assert(
            biblioteca.finalizarPrestamo(
                2,
                "Bueno",
                "",
                fechaConsulta
            )
        );

        console.assert(prestamo2?.estaActivo() === false);
        console.assert(libro2.estaDisponible());

        console.assert(
            await biblioteca.consultarSaldoMultasUsuario(2) === 6000
        );

        console.assert(
            (await biblioteca.obtenerMultasUsuario(2)).length === 1
        );

        console.assert(
            (await biblioteca.obtenerMultasPendientesUsuario(2))
                .length === 1
        );

        console.assert(
            biblioteca.finalizarPrestamo(
                2,
                "Bueno",
                "",
                fechaConsulta
            ) === false
        );

        console.assert(
            await biblioteca.consultarSaldoMultasUsuario(2) === 6000
        );

        console.assert(
            await biblioteca.realizarPrestamo(
                3, 3, 2, 1, fechaConsulta
            ) === null
        );

        console.assert(libro3.estaDisponible());

        console.assert(
            await biblioteca.abonarMultaUsuario(2, 2, -1000) === false
        );

        console.assert(
            await biblioteca.abonarMultaUsuario(2, 2, 7000) === false
        );

        console.assert(
            await biblioteca.abonarMultaUsuario(2, 99, 2000) === false
        );

        console.assert(
            await biblioteca.abonarMultaUsuario(99, 2, 2000) === false
        );

        console.assert(
            await biblioteca.abonarMultaUsuario(2, 2, 2000)
        );

        console.assert(
            await biblioteca.consultarSaldoMultasUsuario(2) === 4000
        );

        console.assert(
            carlos.puedeSolicitarPrestamo() === false
        );

        console.assert(
            await biblioteca.abonarMultaUsuario(2, 2, 4000)
        );

        console.assert(
            await biblioteca.consultarSaldoMultasUsuario(2) === 0
        );

        console.assert(
            carlos.puedeSolicitarPrestamo()
        );

        console.assert(
            (await biblioteca.obtenerMultasUsuario(2)).length === 1
        );

        console.assert(
            carlos.obtenerMultasPagadas().length === 1
        );

        const prestamo3 = await biblioteca.realizarPrestamo(
            3, 3, 2, 1, fechaConsulta
        );

        console.assert(prestamo3 !== null);

        console.assert(
            await biblioteca.desactivarMembresiaUsuario(1)
        );

        console.assert(!ana.tieneMembresiaActiva());

        console.assert(
            ana.puedeSolicitarPrestamo() === false
        );

        console.assert(
            await biblioteca.realizarPrestamo(
                4, 4, 1, 1, fechaConsulta
            ) === null
        );

        console.assert(prestamo1?.plazoDias === 15);

        console.assert(
            prestamo1?.tarifaMultaDiaria === 1000
        );

        const fechaDevolucionAna =
            new Date("2026-12-18T10:00:00Z");

        console.assert(
            biblioteca.finalizarPrestamo(
                1,
                "Bueno",
                "",
                fechaDevolucionAna
            )
        );

        console.assert(
            await biblioteca.consultarSaldoMultasUsuario(1) === 2000
        );

        console.assert(
            prestamo1?.calcularDiasRetraso() === 2
        );

        console.assert(
            await biblioteca.activarMembresiaUsuario(1)
        );

        console.assert(
            ana.puedeSolicitarPrestamo() === false
        );

        console.assert(
            await biblioteca.abonarMultaUsuario(1, 1, 2000)
        );

        console.assert(ana.puedeSolicitarPrestamo());

        const prestamo4 = await biblioteca.realizarPrestamo(
            4, 4, 1, 1, fechaDevolucionAna
        );

        console.assert(prestamo4 !== null);

        console.assert(
            biblioteca.finalizarPrestamo(
                3,
                "Bueno",
                "",
                new Date("2026-12-18T10:00:00Z")
            )
        );

        console.assert(
            await biblioteca.consultarSaldoMultasUsuario(2) === 0
        );

        console.assert(
            (await biblioteca.obtenerMultasUsuario(2)).length === 1
        );

        const reportes =
            biblioteca.obtenerReportesDevoluciones();

        console.assert(reportes.length === 3);

        console.assert(
            reportes.find(r => r.idPrestamo === 1)
                ?.montoMulta === 2000
        );

        console.assert(
            reportes.find(r => r.idPrestamo === 2)
                ?.montoMulta === 6000
        );

        console.assert(
            reportes.find(r => r.idPrestamo === 3)
                ?.montoMulta === 0
        );

        console.assert(
            biblioteca.consultarCantidadPrestamos() === 4
        );

        console.assert(
            biblioteca.consultarCantidadPrestamosActivos() === 1
        );

        console.assert(
            biblioteca.consultarCantidadPrestamosFinalizados() === 3
        );

        console.assert(
            await biblioteca.consultarSaldoTotalMultas() === 0
        );

        console.assert(
            (await biblioteca.obtenerUsuariosConMultasPendientes())
                .length === 0
        );

        console.log("Reportes de devoluciones:");

        console.table(reportes);

        console.log("Multas de Ana:", ana.obtenerMultas());

        console.log("Multas de Carlos:", carlos.obtenerMultas());

        console.log(
            "Saldo total pendiente:",
            await biblioteca.consultarSaldoTotalMultas()
        );

        console.table(
            biblioteca.obtenerEstadisticasPrestamos()
        );

        console.log("===== FIN DEL EJERCICIO 42 =====");
    }


    {
        console.log("===== EJERCICIO 44 =====");

        const persona = new PersonaPrueba(1, "Roberto");
        const usuario = crearUsuario(2, "Ana");
        const bibliotecario = new Bibliotecario(3, "Laura");

        console.assert(persona.obtenerRol() === "Persona");

        console.assert(usuario.obtenerRol() === "Usuario");

        console.assert(
            bibliotecario.obtenerRol() === "Bibliotecario"
        );

        console.assert(
            persona.obtenerInformacionPersonal() ===
            "ID: 1 | Nombre: Roberto"
        );

        console.assert(
            usuario.obtenerInformacionPersonal() ===
            "ID: 2 | Nombre: Ana"
        );

        console.assert(
            bibliotecario.obtenerInformacionPersonal() ===
            "ID: 3 | Nombre: Laura"
        );

        console.assert(
            persona.obtenerDescripcion() ===
            "ID: 1 | Nombre: Roberto | Rol: Persona"
        );

        console.assert(
            usuario.obtenerDescripcion() ===
            "ID: 2 | Nombre: Ana | Rol: Usuario | Estado: No suspendido | Préstamos activos: 0"
        );

        console.assert(
            bibliotecario.obtenerDescripcion() ===
            "ID: 3 | Nombre: Laura | Rol: Bibliotecario | Estado: Activo"
        );

        console.assert(usuario.registrarPrestamo());

        console.assert(
            usuario.obtenerDescripcion().includes(
                "Préstamos activos: 1"
            )
        );

        usuario.suspender();

        console.assert(
            usuario.obtenerDescripcion().includes(
                "Estado: Suspendido"
            )
        );

        console.assert(
            usuario.puedeSolicitarPrestamo() === false
        );

        console.assert(usuario.registrarDevolucion());

        console.assert(
            usuario.obtenerDescripcion().includes(
                "Préstamos activos: 0"
            )
        );

        usuario.reactivar();

        console.assert(
            usuario.obtenerDescripcion().includes(
                "Estado: No suspendido"
            )
        );

        console.assert(bibliotecario.desactivar());

        console.assert(
            bibliotecario.obtenerDescripcion().includes(
                "Estado: Inactivo"
            )
        );

        console.assert(bibliotecario.activar());

        console.assert(
            bibliotecario.obtenerDescripcion().includes(
                "Estado: Activo"
            )
        );

        const membresia = new Membresia(1, "Ana", 6);

        console.assert(usuario.asignarMembresia(membresia));

        console.assert(usuario.tieneMembresiaActiva());

        console.assert(
            usuario.obtenerPlazoPrestamo() === 15
        );

        const multa = new Multa(1, 5000);

        console.assert(usuario.registrarMulta(multa));

        console.assert(usuario.tieneMultasPendientes());

        console.assert(!usuario.puedeSolicitarPrestamo());

        console.assert(usuario.abonarMulta(1, 5000));

        console.assert(!usuario.tieneMultasPendientes());

        console.assert(usuario.puedeSolicitarPrestamo());

        const biblioteca = crearBibliotecaEnMemoria(
            1, "Biblioteca Central"
        );

        const libro = new Libro(
            1, "1984", "George Orwell"
        );

        console.assert(await biblioteca.registrarLibro(libro));

        console.assert(await biblioteca.registrarUsuario(usuario));

        console.assert(
            await biblioteca.registrarBibliotecario(bibliotecario)
        );

        const prestamo = await biblioteca.realizarPrestamo(
            1,
            1,
            2,
            3,
            new Date("2026-12-01T10:00:00Z")
        );

        console.assert(prestamo !== null);

        console.assert(
            usuario.obtenerDescripcion().includes(
                "Préstamos activos: 1"
            )
        );

        console.log(persona.obtenerDescripcion());

        console.log(usuario.obtenerDescripcion());

        console.log(bibliotecario.obtenerDescripcion());

        console.assert(
            biblioteca.finalizarPrestamo(
                1,
                "Bueno",
                "",
                new Date("2026-12-05T10:00:00Z")
            )
        );

        console.assert(
            usuario.obtenerDescripcion().includes(
                "Préstamos activos: 0"
            )
        );

        console.assert(libro.estaDisponible());

        console.assert(
            biblioteca.consultarCantidadPrestamosFinalizados() === 1
        );

        console.assert(
            await biblioteca.consultarSaldoTotalMultas() === 0
        );

        console.log("Descripción después de la devolución:");

        console.log(usuario.obtenerDescripcion());

        console.log("===== FIN DEL EJERCICIO 44 =====");
    }

    {
        console.log("===== EJERCICIO 45: CLASES ABSTRACTAS =====");

        class Administrador extends Persona {

            constructor(id: number, nombre: string) {
                super(id, nombre);
            }

            public override obtenerRol(): string {
                return "Administrador";
            }
        }

        const usuario = crearUsuario(1, "Ana");

        const bibliotecario = new Bibliotecario(2, "Roberto");

        const administrador = new Administrador(3, "Carlos");

        console.assert(usuario instanceof Persona);

        console.assert(bibliotecario instanceof Persona);

        console.assert(administrador instanceof Persona);

        console.assert(usuario.obtenerRol() === "Usuario");

        console.assert(
            bibliotecario.obtenerRol() === "Bibliotecario"
        );

        console.assert(
            administrador.obtenerRol() === "Administrador"
        );

        console.assert(
            usuario.obtenerInformacionPersonal() ===
            "ID: 1 | Nombre: Ana"
        );

        console.assert(
            bibliotecario.obtenerInformacionPersonal() ===
            "ID: 2 | Nombre: Roberto"
        );

        console.assert(
            administrador.obtenerInformacionPersonal() ===
            "ID: 3 | Nombre: Carlos"
        );

        console.assert(
            usuario.obtenerDescripcion() ===
            "ID: 1 | Nombre: Ana | Rol: Usuario | Estado: No suspendido | Préstamos activos: 0"
        );

        console.assert(
            bibliotecario.obtenerDescripcion() ===
            "ID: 2 | Nombre: Roberto | Rol: Bibliotecario | Estado: Activo"
        );

        console.assert(
            administrador.obtenerDescripcion() ===
            "ID: 3 | Nombre: Carlos | Rol: Administrador"
        );

        const persona: Persona = usuario;

        console.assert(persona.obtenerRol() === "Usuario");

        console.assert(
            persona.obtenerDescripcion() ===
            usuario.obtenerDescripcion()
        );

        const administradorNormalizado =
            new Administrador(4, "   Laura   ");

        console.assert(
            administradorNormalizado.nombre === "Laura"
        );

        let errorDetectado = false;

        try {
            new Administrador(-1, "Carlos");
        } catch {
            errorDetectado = true;
        }

        console.assert(errorDetectado);

        errorDetectado = false;

        try {
            new Administrador(1, "   ");
        } catch {
            errorDetectado = true;
        }

        console.assert(errorDetectado);

        errorDetectado = false;

        try {
            crearUsuario(0, "Ana");
        } catch {
            errorDetectado = true;
        }

        console.assert(errorDetectado);

        errorDetectado = false;

        try {
            new Bibliotecario(2.5, "Roberto");
        } catch {
            errorDetectado = true;
        }

        console.assert(errorDetectado);

        const membresia = new Membresia(1, "Ana", 6);

        console.assert(usuario.asignarMembresia(membresia));

        console.assert(usuario.tieneMembresiaActiva());

        console.assert(usuario.obtenerPlazoPrestamo() === 15);

        const multa = new Multa(99, 5000);

        console.assert(usuario.registrarMulta(multa));

        console.assert(!usuario.puedeSolicitarPrestamo());

        console.assert(usuario.abonarMulta(99, 5000));

        console.assert(usuario.puedeSolicitarPrestamo());

        const biblioteca = crearBibliotecaEnMemoria(
            1, "Biblioteca Central"
        );

        const libro = new Libro(
            1, "1984", "George Orwell"
        );

        console.assert(await biblioteca.registrarLibro(libro));

        console.assert(await biblioteca.registrarUsuario(usuario));

        console.assert(
            await biblioteca.registrarBibliotecario(bibliotecario)
        );

        const prestamo = await biblioteca.realizarPrestamo(
            1,
            1,
            1,
            2,
            new Date("2026-12-01T10:00:00Z")
        );

        console.assert(prestamo !== null);

        console.assert(prestamo?.plazoDias === 15);

        console.assert(
            usuario.consultarPrestamosActivos() === 1
        );

        console.assert(
            biblioteca.finalizarPrestamo(
                1,
                "Bueno",
                "",
                new Date("2026-12-05T10:00:00Z")
            )
        );

        console.assert(libro.estaDisponible());

        console.assert(
            usuario.consultarPrestamosActivos() === 0
        );

        console.assert(
            biblioteca.consultarCantidadPrestamosFinalizados() === 1
        );

        console.assert(
            await biblioteca.consultarSaldoTotalMultas() === 0
        );

        console.log(usuario.obtenerDescripcion());

        console.log(bibliotecario.obtenerDescripcion());

        console.log(administrador.obtenerDescripcion());

        console.log(
            "Usuario pertenece a Persona:",
            usuario instanceof Persona
        );

        console.log(
            "Bibliotecario pertenece a Persona:",
            bibliotecario instanceof Persona
        );

        console.log(
            "Administrador pertenece a Persona:",
            administrador instanceof Persona
        );

        console.log(
            "Préstamos finalizados:",
            biblioteca.consultarCantidadPrestamosFinalizados()
        );

        console.log("===== FIN DEL EJERCICIO 45 =====");
    }

    {
        console.log("===== EJERCICIO 46: INTERFACES =====");

        const usuario = crearUsuario(1, "Ana");

        const bibliotecario = new Bibliotecario(2, "Roberto");

        const libro = new Libro(3, "1984", "George Orwell");

        const multa = new Multa(4, 6000);

        const membresia = new Membresia(5, "Ana", 6);

        const prestamo = new Prestamo(
            6,
            libro,
            usuario,
            new Date("2026-12-01T10:00:00Z"),
            bibliotecario
        );

        const identificables: Identificable[] = [
            usuario,
            bibliotecario,
            libro,
            multa,
            membresia,
            prestamo
        ];

        console.assert(identificables.length === 6);

        const ids = identificables.map(entidad => entidad.id);

        console.assert(
            JSON.stringify(ids) ===
            JSON.stringify([1, 2, 3, 4, 5, 6])
        );

        function obtenerId(entidad: Identificable): number {
            return entidad.id;
        }

        console.assert(obtenerId(usuario) === 1);
        console.assert(obtenerId(bibliotecario) === 2);
        console.assert(obtenerId(libro) === 3);
        console.assert(obtenerId(multa) === 4);
        console.assert(obtenerId(membresia) === 5);
        console.assert(obtenerId(prestamo) === 6);

        const objeto = {
            id: 100,
            nombre: "Objeto de prueba"
        };

        console.assert(obtenerId(objeto) === 100);

        const descriptibles: Descriptible[] = [
            usuario,
            bibliotecario,
            libro,
            prestamo
        ];

        console.assert(descriptibles.length === 4);

        console.assert(
            descriptibles.every(
                entidad => entidad.obtenerDescripcion().length > 0
            )
        );

        console.assert(
            libro.obtenerDescripcion().includes("Disponible")
        );

        console.assert(
            libro.obtenerDescripcion().includes("1984")
        );

        console.assert(
            prestamo.obtenerDescripcion().includes("ID: 6")
        );

        function desactivarEntidad(entidad: Activable): boolean {
            return entidad.desactivar();
        }

        function activarEntidad(entidad: Activable): boolean {
            return entidad.activar();
        }

        const activables: Activable[] = [
            bibliotecario,
            membresia
        ];

        console.assert(
            activables.every(entidad => entidad.estaActivo())
        );

        console.assert(desactivarEntidad(bibliotecario));

        console.assert(!bibliotecario.estaActivo());

        console.assert(desactivarEntidad(membresia));

        console.assert(!membresia.estaActivo());

        console.assert(!membresia.estaActiva());

        console.assert(
            activables.every(entidad => !entidad.estaActivo())
        );

        console.assert(activarEntidad(bibliotecario));

        console.assert(activarEntidad(membresia));

        console.assert(
            activables.every(entidad => entidad.estaActivo())
        );

        const pagable: Pagable = multa;

        console.assert(pagable.getSaldo() === 6000);

        console.assert(!pagable.estaPagada());

        console.assert(pagable.abonar(2000));

        console.assert(pagable.getSaldo() === 4000);

        console.assert(!pagable.estaPagada());

        console.assert(pagable.abonar(5000) === false);

        console.assert(pagable.abonar(4000));

        console.assert(pagable.getSaldo() === 0);

        console.assert(pagable.estaPagada());

        console.log("Identificadores:");

        console.log(ids);

        console.log("Descripciones:");

        descriptibles.forEach(entidad => {
            console.log(entidad.obtenerDescripcion());
        });

        console.log("Estado de bibliotecario:", bibliotecario.estaActivo());

        console.log("Estado de membresía:", membresia.estaActivo());

        console.log("Saldo de la multa:", pagable.getSaldo());

        console.log("===== PRUEBA DE INTEGRACIÓN =====");

        const biblioteca = crearBibliotecaEnMemoria(
            1, "Biblioteca Central"
        );

        console.assert(await biblioteca.registrarLibro(libro));

        console.assert(await biblioteca.registrarUsuario(usuario));

        console.assert(
            await biblioteca.registrarBibliotecario(bibliotecario)
        );

        console.assert(
            await biblioteca.asignarMembresiaUsuario(1, membresia)
        );

        const prestamoRegistrado = await biblioteca.realizarPrestamo(
            1,
            3,
            1,
            2,
            new Date("2026-12-01T10:00:00Z")
        );

        console.assert(prestamoRegistrado !== null);

        console.assert(prestamoRegistrado?.plazoDias === 15);

        console.assert(
            libro.obtenerDescripcion().includes("Prestado")
        );

        console.assert(
            usuario.consultarPrestamosActivos() === 1
        );

        console.assert(
            biblioteca.finalizarPrestamo(
                1,
                "Bueno",
                "",
                new Date("2026-12-05T10:00:00Z")
            )
        );

        console.assert(
            libro.obtenerDescripcion().includes("Disponible")
        );

        console.assert(
            usuario.consultarPrestamosActivos() === 0
        );

        console.assert(
            await biblioteca.consultarSaldoTotalMultas() === 0
        );

        console.assert(
            biblioteca.consultarCantidadPrestamosFinalizados() === 1
        );

        console.log(
            "Préstamos finalizados:",
            biblioteca.consultarCantidadPrestamosFinalizados()
        );

        console.log("===== FIN DEL EJERCICIO 46 =====");
    }


    {
        console.log("===== EJERCICIO 47: POLIMORFISMO =====");

        const usuario = crearUsuario(1, "Ana");
        const bibliotecario = new Bibliotecario(2, "Roberto");
        const libro = new Libro(3, "1984", "George Orwell");
        const multa1 = new Multa(4, 6000);
        const membresia = new Membresia(5, "Ana", 6);
        const multa2 = new Multa(6, 4000);
        const multa3 = new Multa(7, 2000);

        const biblioteca = crearBibliotecaEnMemoria(
            1, "Biblioteca Central"
        );

        console.assert(await biblioteca.registrarUsuario(usuario));
        console.assert(await biblioteca.registrarLibro(libro));

        console.assert(
            await biblioteca.registrarBibliotecario(bibliotecario)
        );

        const prestamo = await biblioteca.realizarPrestamo(
            8,
            3,
            1,
            2,
            new Date("2026-12-01T10:00:00Z")
        );

        if (prestamo === null) {
            throw new Error("No se pudo crear el préstamo.");
        }

        const descriptibles: Descriptible[] = [
            usuario,
            bibliotecario,
            libro,
            prestamo
        ];

        const descripciones =
            ServicioEntidades.obtenerDescripciones(descriptibles);

        console.assert(descripciones.length === 4);

        console.assert(
            descripciones[0] === usuario.obtenerDescripcion()
        );

        console.assert(
            descripciones[1] === bibliotecario.obtenerDescripcion()
        );

        console.assert(
            descripciones[2] === libro.obtenerDescripcion()
        );

        console.assert(
            descripciones[3] === prestamo.obtenerDescripcion()
        );

        const identificables: Identificable[] = [
            usuario,
            bibliotecario,
            libro,
            multa1,
            membresia,
            multa2,
            multa3,
            prestamo
        ];

        const ids =
            ServicioEntidades.obtenerIds(identificables);

        console.assert(
            JSON.stringify(ids) ===
            JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8])
        );

        const activables: Activable[] = [
            bibliotecario,
            membresia
        ];

        console.assert(
            ServicioEntidades.obtenerActivos(activables).length === 2
        );

        console.assert(bibliotecario.desactivar());

        console.assert(
            ServicioEntidades.obtenerActivos(activables).length === 1
        );

        console.assert(
            ServicioEntidades.desactivarTodos(activables) === 1
        );

        console.assert(!bibliotecario.estaActivo());
        console.assert(!membresia.estaActivo());

        console.assert(
            ServicioEntidades.obtenerActivos(activables).length === 0
        );

        console.assert(
            ServicioEntidades.desactivarTodos(activables) === 0
        );

        console.assert(
            ServicioEntidades.activarTodos(activables) === 2
        );

        console.assert(bibliotecario.estaActivo());
        console.assert(membresia.estaActivo());

        console.assert(
            ServicioEntidades.activarTodos(activables) === 0
        );

        const pagables: Pagable[] = [
            multa1,
            multa2,
            multa3
        ];

        console.assert(
            ServicioEntidades.calcularSaldoTotal(pagables) === 12000
        );

        console.assert(
            ServicioEntidades.obtenerPagosPendientes(pagables)
                .length === 3
        );

        console.assert(
            ServicioEntidades.procesarAbono(multa1, 2000)
        );

        console.assert(multa1.getSaldo() === 4000);

        console.assert(
            ServicioEntidades.calcularSaldoTotal(pagables) === 10000
        );

        console.assert(
            ServicioEntidades.procesarAbono(multa2, 4000)
        );

        console.assert(multa2.estaPagada());

        console.assert(
            ServicioEntidades.obtenerPagosPendientes(pagables)
                .length === 2
        );

        console.assert(
            ServicioEntidades.calcularSaldoTotal(pagables) === 6000
        );

        console.assert(
            ServicioEntidades.procesarAbono(multa3, 3000) === false
        );

        console.assert(
            ServicioEntidades.procesarAbono(multa3, -1000) === false
        );

        console.assert(multa3.getSaldo() === 2000);

        console.assert(
            ServicioEntidades.procesarAbono(multa3, 2000)
        );

        console.assert(
            ServicioEntidades.calcularSaldoTotal(pagables) === 4000
        );

        console.assert(
            ServicioEntidades.obtenerPagosPendientes(pagables)
                .length === 1
        );

        console.assert(
            ServicioEntidades.procesarAbono(multa1, 4000)
        );

        console.assert(
            ServicioEntidades.calcularSaldoTotal(pagables) === 0
        );

        console.assert(
            ServicioEntidades.obtenerPagosPendientes(pagables)
                .length === 0
        );

        const personas: Persona[] = [
            usuario,
            bibliotecario
        ];

        const roles =
            ServicioEntidades.obtenerRoles(personas);

        console.assert(
            JSON.stringify(roles) ===
            JSON.stringify(["Usuario", "Bibliotecario"])
        );

        console.assert(
            ServicioEntidades.obtenerDescripciones([]).length === 0
        );

        console.assert(
            ServicioEntidades.obtenerIds([]).length === 0
        );

        console.assert(
            ServicioEntidades.obtenerActivos([]).length === 0
        );

        console.assert(
            ServicioEntidades.activarTodos([]) === 0
        );

        console.assert(
            ServicioEntidades.desactivarTodos([]) === 0
        );

        console.assert(
            ServicioEntidades.calcularSaldoTotal([]) === 0
        );

        console.assert(
            ServicioEntidades.obtenerPagosPendientes([]).length === 0
        );

        console.assert(
            ServicioEntidades.obtenerRoles([]).length === 0
        );

        const objeto = {
            id: 100,

            obtenerDescripcion(): string {
                return "Entidad externa";
            }
        };

        console.assert(
            ServicioEntidades.obtenerIds([objeto])[0] === 100
        );

        console.assert(
            ServicioEntidades.obtenerDescripciones([objeto])[0]
            === "Entidad externa"
        );

        console.assert(
            biblioteca.finalizarPrestamo(
                8,
                "Bueno",
                "",
                new Date("2026-12-05T10:00:00Z")
            )
        );

        console.assert(libro.estaDisponible());

        console.assert(
            usuario.consultarPrestamosActivos() === 0
        );

        console.log("Identificadores:", ids);
        console.log("Roles:", roles);

        console.log("Descripciones actualizadas:");

        ServicioEntidades.obtenerDescripciones(
            descriptibles
        ).forEach(descripcion => {
            console.log(descripcion);
        });

        console.log(
            "Entidades activas:",
            ServicioEntidades.obtenerActivos(activables).length
        );

        console.log(
            "Saldo pendiente:",
            ServicioEntidades.calcularSaldoTotal(pagables)
        );

        console.log(
            "Pagos pendientes:",
            ServicioEntidades.obtenerPagosPendientes(pagables).length
        );

        console.log("===== FIN DEL EJERCICIO 47 =====");
    }


    {
        console.log("===== EJERCICIO 48: COMPOSICIÓN =====");

        const politicaRegular = new PoliticaRegular();
        const politicaMiembro = new PoliticaMiembro();

        console.assert(
            politicaRegular.obtenerMaxPrestamosActivos() === 3
        );

        console.assert(
            politicaRegular.obtenerPlazoPrestamo() === 7
        );

        console.assert(
            politicaRegular.obtenerTarifaMultaDiaria() === 2000
        );

        console.assert(
            politicaMiembro.obtenerMaxPrestamosActivos() === 3
        );

        console.assert(
            politicaMiembro.obtenerPlazoPrestamo() === 15
        );

        console.assert(
            politicaMiembro.obtenerTarifaMultaDiaria() === 1000
        );

        const politicas: PoliticaPrestamo[] = [
            politicaRegular,
            politicaMiembro
        ];

        console.assert(
            JSON.stringify(
                politicas.map(
                    politica => politica.obtenerPlazoPrestamo()
                )
            ) === JSON.stringify([7, 15])
        );

        const usuario = crearUsuario(1, "Ana");
        const membresia = new Membresia(1, "Ana", 6);

        console.assert(
            usuario.obtenerMaxPrestamosActivos() === 3
        );

        console.assert(usuario.obtenerPlazoPrestamo() === 7);

        console.assert(
            usuario.obtenerTarifaMultaDiaria() === 2000
        );

        console.assert(usuario.puedeSolicitarPrestamo());

        console.log(
            "Plazo sin membresía:",
            usuario.obtenerPlazoPrestamo()
        );

        console.assert(usuario.asignarMembresia(membresia));
        console.assert(usuario.tieneMembresiaActiva());

        console.assert(usuario.obtenerPlazoPrestamo() === 15);

        console.assert(
            usuario.obtenerTarifaMultaDiaria() === 1000
        );

        console.assert(
            usuario.obtenerMaxPrestamosActivos() === 3
        );

        console.log(
            "Plazo con membresía:",
            usuario.obtenerPlazoPrestamo()
        );

        console.assert(membresia.desactivar());

        console.assert(!usuario.tieneMembresiaActiva());
        console.assert(usuario.obtenerPlazoPrestamo() === 7);

        console.assert(
            usuario.obtenerTarifaMultaDiaria() === 2000
        );

        console.assert(!usuario.puedeSolicitarPrestamo());

        console.assert(membresia.activar());
        console.assert(usuario.puedeSolicitarPrestamo());
        console.assert(usuario.obtenerPlazoPrestamo() === 15);

        usuario.suspender();

        console.assert(!usuario.puedeSolicitarPrestamo());

        usuario.reactivar();

        console.assert(usuario.puedeSolicitarPrestamo());

        const multa = new Multa(100, 5000);

        console.assert(usuario.registrarMulta(multa));
        console.assert(!usuario.puedeSolicitarPrestamo());

        console.assert(usuario.abonarMulta(100, 5000));
        console.assert(usuario.puedeSolicitarPrestamo());

        console.assert(usuario.registrarPrestamo());
        console.assert(usuario.registrarPrestamo());
        console.assert(usuario.registrarPrestamo());

        console.assert(
            usuario.consultarPrestamosActivos() === 3
        );

        console.assert(!usuario.puedeSolicitarPrestamo());
        console.assert(!usuario.registrarPrestamo());

        console.assert(usuario.registrarDevolucion());
        console.assert(usuario.registrarDevolucion());
        console.assert(usuario.registrarDevolucion());

        console.assert(
            usuario.consultarPrestamosActivos() === 0
        );

        console.assert(usuario.puedeSolicitarPrestamo());

        console.assert(usuario.retirarMembresia());
        console.assert(usuario.obtenerPlazoPrestamo() === 7);

        console.assert(
            usuario.obtenerTarifaMultaDiaria() === 2000
        );

        console.log(
            "Plazo después de retirar membresía:",
            usuario.obtenerPlazoPrestamo()
        );

        console.log("===== PRUEBAS DE INTEGRACIÓN =====");

        const biblioteca = crearBibliotecaEnMemoria(
            1, "Biblioteca Central"
        );

        const usuarioRegular = crearUsuario(2, "Carlos");
        const usuarioMiembro = crearUsuario(3, "Laura");

        const membresiaLaura = new Membresia(
            2, "Laura", 6
        );

        const bibliotecario = new Bibliotecario(
            1, "Roberto"
        );

        const libro1 = new Libro(
            1, "1984", "George Orwell"
        );

        const libro2 = new Libro(
            2, "El principito", "Antoine de Saint-Exupéry"
        );

        console.assert(
            await biblioteca.registrarUsuario(usuarioRegular)
        );

        console.assert(
            await biblioteca.registrarUsuario(usuarioMiembro)
        );

        console.assert(
            await biblioteca.registrarBibliotecario(bibliotecario)
        );

        console.assert(await biblioteca.registrarLibro(libro1));
        console.assert(await biblioteca.registrarLibro(libro2));

        console.assert(
            await biblioteca.asignarMembresiaUsuario(
                3, membresiaLaura
            )
        );

        const fechaPrestamo =
            new Date("2026-12-01T10:00:00Z");

        const prestamoRegular = await biblioteca.realizarPrestamo(
            1, 1, 2, 1, fechaPrestamo
        );

        const prestamoMiembro = await biblioteca.realizarPrestamo(
            2, 2, 3, 1, fechaPrestamo
        );

        if (prestamoRegular === null || prestamoMiembro === null) {
            throw new Error("No se pudieron crear los préstamos.");
        }

        console.assert(prestamoRegular.plazoDias === 7);
        console.assert(prestamoMiembro.plazoDias === 15);

        console.assert(
            prestamoRegular.tarifaMultaDiaria === 2000
        );

        console.assert(
            prestamoMiembro.tarifaMultaDiaria === 1000
        );

        console.assert(
            prestamoRegular.getFechaLimiteDevolucion()
                .toISOString() === "2026-12-08T10:00:00.000Z"
        );

        console.assert(
            prestamoMiembro.getFechaLimiteDevolucion()
                .toISOString() === "2026-12-16T10:00:00.000Z"
        );

        console.assert(membresiaLaura.desactivar());

        console.assert(
            usuarioMiembro.obtenerPlazoPrestamo() === 7
        );

        console.assert(!usuarioMiembro.puedeSolicitarPrestamo());
        console.assert(prestamoMiembro.plazoDias === 15);

        console.assert(
            prestamoMiembro.tarifaMultaDiaria === 1000
        );

        const fechaDevolucion =
            new Date("2026-12-18T10:00:00Z");

        console.assert(
            biblioteca.finalizarPrestamo(
                1, "Bueno", "", fechaDevolucion
            )
        );

        console.assert(
            biblioteca.finalizarPrestamo(
                2, "Bueno", "", fechaDevolucion
            )
        );

        console.assert(
            prestamoRegular.calcularDiasRetraso() === 10
        );

        console.assert(
            prestamoMiembro.calcularDiasRetraso() === 2
        );

        console.assert(
            usuarioRegular.consultarSaldoMultas() === 20000
        );

        console.assert(
            usuarioMiembro.consultarSaldoMultas() === 2000
        );

        console.assert(
            await biblioteca.consultarSaldoTotalMultas() === 22000
        );

        console.assert(libro1.estaDisponible());
        console.assert(libro2.estaDisponible());

        console.assert(
            usuarioRegular.consultarPrestamosActivos() === 0
        );

        console.assert(
            usuarioMiembro.consultarPrestamosActivos() === 0
        );

        console.assert(
            biblioteca.consultarCantidadPrestamosFinalizados() === 2
        );

        console.log(
            "Plazo préstamo regular:",
            prestamoRegular.plazoDias
        );

        console.log(
            "Plazo préstamo miembro:",
            prestamoMiembro.plazoDias
        );

        console.log(
            "Multa usuario regular:",
            usuarioRegular.consultarSaldoMultas()
        );

        console.log(
            "Multa usuario miembro:",
            usuarioMiembro.consultarSaldoMultas()
        );

        console.log(
            "Saldo total de multas:",
            await biblioteca.consultarSaldoTotalMultas()
        );

        console.log("===== FIN DEL EJERCICIO 48 =====");
    }


    {
        console.log("===== EJERCICIO 49: INYECCIÓN DE DEPENDENCIAS =====");

        class PoliticaEstudiante implements PoliticaPrestamo {

            public obtenerMaxPrestamosActivos(): number {
                return 5;
            }

            public obtenerPlazoPrestamo(): number {
                return 20;
            }

            public obtenerTarifaMultaDiaria(): number {
                return 1500;
            }
        }

        const politicaRegular = new PoliticaRegular();

        const politicaMiembro = new PoliticaMiembro();

        const politicaEstudiante = new PoliticaEstudiante();

        const usuarioRegular = new Usuario(
            1,
            "Ana",
            politicaRegular,
            politicaMiembro
        );

        const usuarioEstudiante = new Usuario(
            2,
            "Carlos",
            politicaEstudiante,
            politicaMiembro
        );

        console.assert(
            usuarioRegular.obtenerMaxPrestamosActivos() === 3
        );

        console.assert(
            usuarioRegular.obtenerPlazoPrestamo() === 7
        );

        console.assert(
            usuarioRegular.obtenerTarifaMultaDiaria() === 2000
        );

        console.assert(
            usuarioEstudiante.obtenerMaxPrestamosActivos() === 5
        );

        console.assert(
            usuarioEstudiante.obtenerPlazoPrestamo() === 20
        );

        console.assert(
            usuarioEstudiante.obtenerTarifaMultaDiaria() === 1500
        );

        console.log(
            "Plazo regular:",
            usuarioRegular.obtenerPlazoPrestamo()
        );

        console.log(
            "Plazo estudiante:",
            usuarioEstudiante.obtenerPlazoPrestamo()
        );

        for (let i = 0; i < 5; i++) {
            console.assert(usuarioEstudiante.registrarPrestamo());
        }

        console.assert(
            usuarioEstudiante.consultarPrestamosActivos() === 5
        );

        console.assert(
            !usuarioEstudiante.puedeSolicitarPrestamo()
        );

        console.assert(
            !usuarioEstudiante.registrarPrestamo()
        );

        for (let i = 0; i < 5; i++) {
            console.assert(usuarioEstudiante.registrarDevolucion());
        }

        console.assert(
            usuarioEstudiante.consultarPrestamosActivos() === 0
        );

        console.assert(
            usuarioRegular.consultarPrestamosActivos() === 0
        );

        const membresia = new Membresia(
            1, "Carlos", 6
        );

        console.assert(
            usuarioEstudiante.asignarMembresia(membresia)
        );

        console.assert(
            usuarioEstudiante.obtenerPlazoPrestamo() === 15
        );

        console.assert(
            usuarioEstudiante.obtenerMaxPrestamosActivos() === 3
        );

        console.assert(
            usuarioEstudiante.obtenerTarifaMultaDiaria() === 1000
        );

        console.log(
            "Plazo estudiante con membresía:",
            usuarioEstudiante.obtenerPlazoPrestamo()
        );

        console.assert(membresia.desactivar());

        console.assert(
            usuarioEstudiante.obtenerPlazoPrestamo() === 20
        );

        console.assert(
            !usuarioEstudiante.puedeSolicitarPrestamo()
        );

        console.assert(membresia.activar());

        console.assert(
            usuarioEstudiante.puedeSolicitarPrestamo()
        );

        console.assert(
            usuarioEstudiante.retirarMembresia()
        );

        console.assert(
            usuarioEstudiante.obtenerPlazoPrestamo() === 20
        );

        const usuarioCompartido = new Usuario(
            3,
            "Laura",
            politicaRegular,
            politicaMiembro
        );

        console.assert(
            usuarioCompartido.obtenerPlazoPrestamo() === 7
        );

        console.assert(usuarioCompartido.registrarPrestamo());

        console.assert(
            usuarioCompartido.consultarPrestamosActivos() === 1
        );

        console.assert(
            usuarioRegular.consultarPrestamosActivos() === 0
        );

        console.assert(
            usuarioCompartido.registrarDevolucion()
        );

        const politicaPersonalizada: PoliticaPrestamo = {

            obtenerMaxPrestamosActivos(): number {
                return 1;
            },

            obtenerPlazoPrestamo(): number {
                return 2;
            },

            obtenerTarifaMultaDiaria(): number {
                return 500;
            }
        };

        const usuarioPrueba = new Usuario(
            4,
            "Roberto",
            politicaPersonalizada,
            politicaMiembro
        );

        console.assert(
            usuarioPrueba.obtenerMaxPrestamosActivos() === 1
        );

        console.assert(
            usuarioPrueba.obtenerPlazoPrestamo() === 2
        );

        console.assert(
            usuarioPrueba.obtenerTarifaMultaDiaria() === 500
        );

        console.assert(usuarioPrueba.registrarPrestamo());

        console.assert(
            !usuarioPrueba.registrarPrestamo()
        );

        console.assert(
            usuarioPrueba.registrarDevolucion()
        );

        console.log(
            "Plazo política personalizada:",
            usuarioPrueba.obtenerPlazoPrestamo()
        );

        console.log("===== PRUEBAS DE INTEGRACIÓN =====");

        const biblioteca = crearBibliotecaEnMemoria(
            1, "Biblioteca Central"
        );

        const bibliotecario = new Bibliotecario(
            1, "Pedro"
        );

        const libro1 = new Libro(
            1, "1984", "George Orwell"
        );

        const libro2 = new Libro(
            2, "El principito", "Antoine de Saint-Exupéry"
        );

        console.assert(
            await biblioteca.registrarUsuario(usuarioRegular)
        );

        console.assert(
            await biblioteca.registrarUsuario(usuarioEstudiante)
        );

        console.assert(
            await biblioteca.registrarBibliotecario(bibliotecario)
        );

        console.assert(await biblioteca.registrarLibro(libro1));

        console.assert(await biblioteca.registrarLibro(libro2));

        const fechaPrestamo =
            new Date("2026-12-01T10:00:00Z");

        const prestamoRegular = await biblioteca.realizarPrestamo(
            1, 1, 1, 1, fechaPrestamo
        );

        const prestamoEstudiante = await biblioteca.realizarPrestamo(
            2, 2, 2, 1, fechaPrestamo
        );

        if (prestamoRegular === null || prestamoEstudiante === null) {
            throw new Error("No se pudieron crear los préstamos.");
        }

        console.assert(
            prestamoRegular.plazoDias === 7
        );

        console.assert(
            prestamoEstudiante.plazoDias === 20
        );

        console.assert(
            prestamoRegular.tarifaMultaDiaria === 2000
        );

        console.assert(
            prestamoEstudiante.tarifaMultaDiaria === 1500
        );

        console.assert(
            prestamoRegular.getFechaLimiteDevolucion()
                .toISOString() === "2026-12-08T10:00:00.000Z"
        );

        console.assert(
            prestamoEstudiante.getFechaLimiteDevolucion()
                .toISOString() === "2026-12-21T10:00:00.000Z"
        );

        const fechaDevolucion =
            new Date("2026-12-23T10:00:00Z");

        console.assert(
            biblioteca.finalizarPrestamo(
                1, "Bueno", "", fechaDevolucion
            )
        );

        console.assert(
            biblioteca.finalizarPrestamo(
                2, "Bueno", "", fechaDevolucion
            )
        );

        console.assert(
            prestamoRegular.calcularDiasRetraso() === 15
        );

        console.assert(
            prestamoEstudiante.calcularDiasRetraso() === 2
        );

        console.assert(
            usuarioRegular.consultarSaldoMultas() === 30000
        );

        console.assert(
            usuarioEstudiante.consultarSaldoMultas() === 3000
        );

        console.assert(
            await biblioteca.consultarSaldoTotalMultas() === 33000
        );

        console.assert(libro1.estaDisponible());

        console.assert(libro2.estaDisponible());

        console.assert(
            usuarioRegular.consultarPrestamosActivos() === 0
        );

        console.assert(
            usuarioEstudiante.consultarPrestamosActivos() === 0
        );

        console.assert(
            biblioteca.consultarCantidadPrestamosFinalizados() === 2
        );

        console.log(
            "Multa usuario regular:",
            usuarioRegular.consultarSaldoMultas()
        );

        console.log(
            "Multa usuario estudiante:",
            usuarioEstudiante.consultarSaldoMultas()
        );

        console.log(
            "Saldo total de multas:",
            await biblioteca.consultarSaldoTotalMultas()
        );

        console.log(
            "Préstamos finalizados:",
            biblioteca.consultarCantidadPrestamosFinalizados()
        );

        console.log("===== FIN DEL EJERCICIO 49 =====");
    }


    {
        console.log("===== EJERCICIO 50: FUNCIONES GENÉRICAS =====");

        const numeros = [10, 20, 30, 40, 50];

        const nombres = ["Ana", "Carlos", "Roberto"];

        const libro1 = new Libro(
            1, "1984", "George Orwell"
        );

        const libro2 = new Libro(
            2, "El principito", "Antoine de Saint-Exupéry"
        );

        const libro3 = new Libro(
            3, "Don Quijote", "Miguel de Cervantes"
        );

        const libros = [libro1, libro2, libro3];

        const usuario1 = crearUsuario(1, "Ana");
        const usuario2 = crearUsuario(2, "Carlos");

        const usuarios = [usuario1, usuario2];

        const bibliotecario1 = new Bibliotecario(1, "Roberto");
        const bibliotecario2 = new Bibliotecario(2, "Laura");

        const bibliotecarios = [
            bibliotecario1,
            bibliotecario2
        ];

        const multa1 = new Multa(1, 5000);
        const multa2 = new Multa(2, 3000);

        const multas = [multa1, multa2];

        console.assert(identidad(100) === 100);

        console.assert(identidad("Hola") === "Hola");

        console.assert(identidad(true) === true);

        console.assert(identidad(libro1) === libro1);

        console.assert(identidad(libro1).titulo === "1984");

        console.assert(obtenerPrimero(numeros) === 10);

        console.assert(obtenerPrimero(nombres) === "Ana");

        console.assert(obtenerPrimero(libros) === libro1);

        console.assert(
            obtenerPrimero(libros)?.titulo === "1984"
        );

        console.assert(
            obtenerPrimero<number>([]) === undefined
        );

        console.assert(obtenerUltimo(numeros) === 50);

        console.assert(obtenerUltimo(nombres) === "Roberto");

        console.assert(obtenerUltimo(libros) === libro3);

        console.assert(
            obtenerUltimo<Libro>([]) === undefined
        );

        console.assert(
            obtenerElementoPorIndice(numeros, 2) === 30
        );

        console.assert(
            obtenerElementoPorIndice(libros, 1) === libro2
        );

        console.assert(
            obtenerElementoPorIndice(numeros, -1) === undefined
        );

        console.assert(
            obtenerElementoPorIndice(numeros, 5) === undefined
        );

        console.assert(
            obtenerElementoPorIndice(numeros, 1.5) === undefined
        );

        console.assert(
            obtenerElementoPorIndice(numeros, NaN) === undefined
        );

        console.assert(
            obtenerElementoPorIndice(numeros, Infinity) === undefined
        );

        const copiaNumeros = copiarElementos(numeros);

        console.assert(copiaNumeros !== numeros);

        console.assert(
            JSON.stringify(copiaNumeros) ===
            JSON.stringify(numeros)
        );

        copiaNumeros.push(60);

        console.assert(numeros.length === 5);

        console.assert(copiaNumeros.length === 6);

        const copiaLibros = copiarElementos(libros);

        console.assert(copiaLibros !== libros);

        console.assert(copiaLibros[0] === libros[0]);

        const numerosCombinados = combinarElementos(
            [1, 2, 3],
            [4, 5, 6]
        );

        console.assert(
            JSON.stringify(numerosCombinados) ===
            JSON.stringify([1, 2, 3, 4, 5, 6])
        );

        const librosCombinados = combinarElementos(
            [libro1],
            [libro2, libro3]
        );

        console.assert(librosCombinados.length === 3);

        console.assert(librosCombinados[2] === libro3);

        const numerosFiltrados = filtrarElementos(
            numeros,
            numero => numero >= 30
        );

        console.assert(
            JSON.stringify(numerosFiltrados) ===
            JSON.stringify([30, 40, 50])
        );

        console.assert(libro2.prestar());

        const librosDisponibles = filtrarElementos(
            libros,
            libro => libro.estaDisponible()
        );

        console.assert(librosDisponibles.length === 2);

        console.assert(librosDisponibles[0] === libro1);

        console.assert(librosDisponibles[1] === libro3);

        console.assert(
            librosDisponibles[0]?.titulo === "1984"
        );

        console.assert(bibliotecario2.desactivar());

        const bibliotecariosActivos = filtrarElementos(
            bibliotecarios,
            bibliotecario => bibliotecario.estaActivo()
        );

        console.assert(bibliotecariosActivos.length === 1);

        console.assert(
            bibliotecariosActivos[0]?.nombre === "Roberto"
        );

        const titulos = transformarElementos(
            libros,
            libro => libro.titulo
        );

        console.assert(
            JSON.stringify(titulos) ===
            JSON.stringify([
                "1984",
                "El principito",
                "Don Quijote"
            ])
        );

        const identificadores = transformarElementos(
            libros,
            libro => libro.id
        );

        console.assert(
            JSON.stringify(identificadores) ===
            JSON.stringify([1, 2, 3])
        );

        const numerosTransformados = transformarElementos(
            numeros,
            numero => numero * 2
        );

        console.assert(
            JSON.stringify(numerosTransformados) ===
            JSON.stringify([20, 40, 60, 80, 100])
        );

        const numerosComoTexto = transformarElementos(
            numeros,
            numero => numero.toString()
        );

        console.assert(numerosComoTexto[0] === "10");

        const resumenesUsuarios = transformarElementos(
            usuarios,
            usuario => ({
                id: usuario.id,
                nombre: usuario.nombre,
                rol: usuario.obtenerRol()
            })
        );

        console.assert(resumenesUsuarios.length === 2);

        console.assert(
            resumenesUsuarios[0]?.nombre === "Ana"
        );

        console.assert(
            resumenesUsuarios[0]?.rol === "Usuario"
        );

        const libroEncontrado = buscarElemento(
            libros,
            libro => libro.id === 2
        );

        console.assert(libroEncontrado === libro2);

        console.assert(
            libroEncontrado?.titulo === "El principito"
        );

        const usuarioEncontrado = buscarElemento(
            usuarios,
            usuario => usuario.nombre === "Carlos"
        );

        console.assert(usuarioEncontrado === usuario2);

        console.assert(
            buscarElemento(
                usuarios,
                usuario => usuario.id === 999
            ) === undefined
        );

        console.assert(multa1.abonar(5000));

        const multaPendiente = buscarElemento(
            multas,
            multa => !multa.estaPagada()
        );

        console.assert(multaPendiente === multa2);

        console.assert(multaPendiente?.getSaldo() === 3000);

        const parNumeroTexto = crearPar(10, "Ana");

        console.assert(parNumeroTexto[0] === 10);

        console.assert(parNumeroTexto[1] === "Ana");

        const parLibro = crearPar(libro1.id, libro1);

        console.assert(parLibro[0] === 1);

        console.assert(parLibro[1] === libro1);

        console.assert(parLibro[1].titulo === "1984");

        console.assert(
            copiarElementos<number>([]).length === 0
        );

        console.assert(
            combinarElementos<number>([], []).length === 0
        );

        console.assert(
            filtrarElementos<number>([], numero => numero > 0)
                .length === 0
        );

        console.assert(
            transformarElementos<number, string>(
                [],
                numero => numero.toString()
            ).length === 0
        );

        console.assert(
            buscarElemento<number>(
                [],
                numero => numero > 0
            ) === undefined
        );

        console.assert(libro2.devolver());

        console.log("Primer número:", obtenerPrimero(numeros));

        console.log("Último número:", obtenerUltimo(numeros));

        console.log("Números combinados:", numerosCombinados);

        console.log("Números filtrados:", numerosFiltrados);

        console.log("Títulos:", titulos);

        console.log("Identificadores:", identificadores);

        console.log("Números transformados:", numerosTransformados);

        console.log(
            "Bibliotecario activo:",
            bibliotecariosActivos[0]?.nombre
        );

        console.log("Libro encontrado:", libroEncontrado?.titulo);

        console.log(
            "Usuario encontrado:",
            usuarioEncontrado?.nombre
        );

        console.log(
            "Multa pendiente:",
            multaPendiente?.getSaldo()
        );

        console.log("Par:", parNumeroTexto);

        console.log("===== FIN DEL EJERCICIO 50 =====");
    }


    {
        console.log("===== EJERCICIO 51: CLASES GENÉRICAS =====");

        const numeros = new Coleccion<number>();

        console.assert(numeros.estaVacia());
        console.assert(numeros.consultarCantidad() === 0);
        console.assert(numeros.obtenerPrimero() === undefined);
        console.assert(numeros.obtenerUltimo() === undefined);

        numeros.agregar(10);
        numeros.agregar(20);
        numeros.agregar(30);

        console.assert(!numeros.estaVacia());
        console.assert(numeros.consultarCantidad() === 3);

        console.assert(numeros.obtenerPrimero() === 10);
        console.assert(numeros.obtenerUltimo() === 30);

        numeros.agregarVarios([40, 50]);

        console.assert(numeros.consultarCantidad() === 5);

        console.assert(
            JSON.stringify(numeros.obtenerTodos()) ===
            JSON.stringify([10, 20, 30, 40, 50])
        );

        console.assert(numeros.obtenerPorIndice(0) === 10);
        console.assert(numeros.obtenerPorIndice(2) === 30);
        console.assert(numeros.obtenerPorIndice(4) === 50);

        console.assert(
            numeros.obtenerPorIndice(-1) === undefined
        );

        console.assert(
            numeros.obtenerPorIndice(5) === undefined
        );

        console.assert(
            numeros.obtenerPorIndice(1.5) === undefined
        );

        console.assert(
            numeros.obtenerPorIndice(NaN) === undefined
        );

        console.assert(
            numeros.obtenerPorIndice(Infinity) === undefined
        );

        console.assert(numeros.contiene(20));
        console.assert(!numeros.contiene(100));

        console.assert(
            numeros.buscar(numero => numero > 25) === 30
        );

        console.assert(
            numeros.buscar(numero => numero > 100) === undefined
        );

        const numerosFiltrados = numeros.filtrar(
            numero => numero >= 30
        );

        console.assert(
            JSON.stringify(numerosFiltrados) ===
            JSON.stringify([30, 40, 50])
        );

        const numerosTransformados = numeros.transformar(
            numero => numero * 2
        );

        console.assert(
            JSON.stringify(numerosTransformados) ===
            JSON.stringify([20, 40, 60, 80, 100])
        );

        const numerosComoTexto = numeros.transformar(
            numero => numero.toString()
        );

        console.assert(numerosComoTexto[0] === "10");

        console.assert(numeros.eliminar(20));
        console.assert(!numeros.contiene(20));
        console.assert(!numeros.eliminar(100));

        console.assert(numeros.eliminarPorIndice(0));

        console.assert(!numeros.eliminarPorIndice(-1));
        console.assert(!numeros.eliminarPorIndice(10));
        console.assert(!numeros.eliminarPorIndice(1.5));

        console.assert(
            JSON.stringify(numeros.obtenerTodos()) ===
            JSON.stringify([30, 40, 50])
        );

        const copiaNumeros = numeros.obtenerTodos();

        copiaNumeros.push(100);

        console.assert(numeros.consultarCantidad() === 3);
        console.assert(copiaNumeros.length === 4);

        console.log(
            "Colección de números:",
            numeros.obtenerTodos()
        );

        console.log(
            "Números transformados:",
            numerosTransformados
        );

        const arregloOriginal = [1, 2, 3];

        const coleccionOriginal = new Coleccion(arregloOriginal);

        arregloOriginal.push(4);

        console.assert(
            coleccionOriginal.consultarCantidad() === 3
        );

        const duplicados = new Coleccion([10, 10, 20]);

        console.assert(duplicados.eliminar(10));
        console.assert(duplicados.contiene(10));
        console.assert(duplicados.consultarCantidad() === 2);

        console.assert(
            JSON.stringify(duplicados.obtenerTodos()) ===
            JSON.stringify([10, 20])
        );

        console.log("===== COLECCIÓN DE LIBROS =====");

        const libro1 = new Libro(
            1, "1984", "George Orwell"
        );

        const libro2 = new Libro(
            2, "El principito", "Antoine de Saint-Exupéry"
        );

        const libro3 = new Libro(
            3, "Don Quijote", "Miguel de Cervantes"
        );

        const libros = new Coleccion<Libro>([
            libro1,
            libro2,
            libro3
        ]);

        console.assert(libros.consultarCantidad() === 3);

        console.assert(libros.obtenerPrimero() === libro1);
        console.assert(libros.obtenerUltimo() === libro3);

        console.assert(
            libros.obtenerPorIndice(1)?.titulo === "El principito"
        );

        console.assert(libros.contiene(libro1));

        const otroLibro = new Libro(
            1, "1984", "George Orwell"
        );

        console.assert(!libros.contiene(otroLibro));
        console.assert(!libros.eliminar(otroLibro));

        const libroEncontrado = libros.buscar(
            libro => libro.id === 2
        );

        console.assert(libroEncontrado === libro2);

        console.assert(
            libroEncontrado?.titulo === "El principito"
        );

        console.assert(libro2.prestar());

        const librosDisponibles = libros.filtrar(
            libro => libro.estaDisponible()
        );

        console.assert(librosDisponibles.length === 2);

        console.assert(
            librosDisponibles[0]?.titulo === "1984"
        );

        console.assert(
            librosDisponibles[1]?.titulo === "Don Quijote"
        );

        const titulos = libros.transformar(
            libro => libro.titulo
        );

        const ids = libros.transformar(
            libro => libro.id
        );

        console.assert(
            JSON.stringify(titulos) ===
            JSON.stringify([
                "1984",
                "El principito",
                "Don Quijote"
            ])
        );

        console.assert(
            JSON.stringify(ids) ===
            JSON.stringify([1, 2, 3])
        );

        console.log("Títulos:", titulos);
        console.log("Identificadores:", ids);

        console.log(
            "Libros disponibles:",
            librosDisponibles.map(libro => libro.titulo)
        );

        console.assert(libro2.devolver());

        console.assert(libros.eliminar(libro3));

        console.assert(libros.consultarCantidad() === 2);
        console.assert(!libros.contiene(libro3));

        console.log("===== COLECCIÓN DE USUARIOS =====");

        const usuario1 = crearUsuario(1, "Ana");
        const usuario2 = crearUsuario(2, "Carlos");
        const usuario3 = crearUsuario(3, "Roberto");

        const usuarios = new Coleccion<Usuario>([
            usuario1,
            usuario2,
            usuario3
        ]);

        usuario2.suspender();

        const usuariosSuspendidos = usuarios.filtrar(
            usuario => usuario.estaSuspendido()
        );

        console.assert(usuariosSuspendidos.length === 1);

        console.assert(
            usuariosSuspendidos[0]?.nombre === "Carlos"
        );

        const nombres = usuarios.transformar(
            usuario => usuario.nombre
        );

        console.assert(
            JSON.stringify(nombres) ===
            JSON.stringify(["Ana", "Carlos", "Roberto"])
        );

        const usuarioEncontrado = usuarios.buscar(
            usuario => usuario.id === 3
        );

        console.assert(usuarioEncontrado === usuario3);

        console.log("Usuarios:", nombres);

        console.log(
            "Usuario suspendido:",
            usuariosSuspendidos[0]?.nombre
        );

        console.log("===== COLECCIÓN DE MULTAS =====");

        const multa1 = new Multa(1, 5000);
        const multa2 = new Multa(2, 3000);
        const multa3 = new Multa(3, 2000);

        const multas = new Coleccion<Multa>([
            multa1,
            multa2,
            multa3
        ]);

        console.assert(multa2.abonar(3000));

        const multasPendientes = multas.filtrar(
            multa => !multa.estaPagada()
        );

        console.assert(multasPendientes.length === 2);

        const saldos = multas.transformar(
            multa => multa.getSaldo()
        );

        console.assert(
            JSON.stringify(saldos) ===
            JSON.stringify([5000, 0, 2000])
        );

        const saldoTotal = saldos.reduce(
            (total, saldo) => total + saldo,
            0
        );

        console.assert(saldoTotal === 7000);

        console.log("Saldos:", saldos);
        console.log("Saldo total:", saldoTotal);

        console.log("===== INDEPENDENCIA DE COLECCIONES =====");

        const coleccion1 = new Coleccion<number>();
        const coleccion2 = new Coleccion<number>();

        coleccion1.agregar(100);

        console.assert(coleccion1.consultarCantidad() === 1);
        console.assert(coleccion2.consultarCantidad() === 0);

        numeros.vaciar();

        console.assert(numeros.estaVacia());
        console.assert(numeros.consultarCantidad() === 0);
        console.assert(numeros.obtenerPrimero() === undefined);
        console.assert(numeros.obtenerUltimo() === undefined);

        console.assert(
            numeros.buscar(numero => numero > 0) === undefined
        );

        console.assert(
            numeros.filtrar(numero => numero > 0).length === 0
        );

        console.assert(
            numeros.transformar(numero => numero * 2).length === 0
        );

        console.assert(!numeros.eliminarPorIndice(0));

        console.assert(libros.consultarCantidad() === 2);
        console.assert(usuarios.consultarCantidad() === 3);
        console.assert(multas.consultarCantidad() === 3);

        console.log(
            "Colección de números vacía:",
            numeros.estaVacia()
        );

        console.log(
            "Cantidad de libros:",
            libros.consultarCantidad()
        );

        console.log(
            "Cantidad de usuarios:",
            usuarios.consultarCantidad()
        );

        console.log(
            "Cantidad de multas:",
            multas.consultarCantidad()
        );

        console.log("===== FIN DEL EJERCICIO 51 =====");
    }


    {
        console.log("===== EJERCICIO 52: RESTRICCIONES GENÉRICAS =====");

        const libro1 = new Libro(
            1, "1984", "George Orwell"
        );

        const libro2 = new Libro(
            2, "El principito", "Antoine de Saint-Exupéry"
        );

        const libro3 = new Libro(
            3, "Don Quijote", "Miguel de Cervantes"
        );

        const registroLibros = new RegistroGenerico<Libro>();

        console.assert(registroLibros.estaVacio());

        console.assert(
            registroLibros.consultarCantidad() === 0
        );

        console.assert(registroLibros.registrar(libro1));
        console.assert(registroLibros.registrar(libro2));
        console.assert(registroLibros.registrar(libro3));

        console.assert(!registroLibros.estaVacio());

        console.assert(
            registroLibros.consultarCantidad() === 3
        );

        console.assert(!registroLibros.registrar(libro1));

        const libroDuplicado = new Libro(
            1, "Otro libro", "Otro autor"
        );

        console.assert(
            !registroLibros.registrar(libroDuplicado)
        );

        console.assert(
            registroLibros.buscarPorId(1) === libro1
        );

        console.assert(
            registroLibros.buscarPorId(2)?.titulo
            === "El principito"
        );

        console.assert(
            registroLibros.buscarPorId(999) === undefined
        );

        console.assert(registroLibros.existe(1));
        console.assert(!registroLibros.existe(999));

        console.assert(
            JSON.stringify(registroLibros.obtenerIds()) ===
            JSON.stringify([1, 2, 3])
        );

        const libroEncontrado = registroLibros.buscar(
            libro => libro.titulo === "1984"
        );

        console.assert(libroEncontrado === libro1);

        console.assert(
            registroLibros.buscar(
                libro => libro.titulo === "Inexistente"
            ) === undefined
        );

        console.assert(libro2.prestar());

        const disponibles = registroLibros.filtrar(
            libro => libro.estaDisponible()
        );

        console.assert(disponibles.length === 2);
        console.assert(disponibles[0] === libro1);
        console.assert(disponibles[1] === libro3);

        const titulos = registroLibros.transformar(
            libro => libro.titulo
        );

        console.assert(
            JSON.stringify(titulos) ===
            JSON.stringify([
                "1984",
                "El principito",
                "Don Quijote"
            ])
        );

        const copiaLibros = registroLibros.obtenerTodos();

        copiaLibros.pop();

        console.assert(copiaLibros.length === 2);

        console.assert(
            registroLibros.consultarCantidad() === 3
        );

        console.assert(registroLibros.eliminar(3));
        console.assert(!registroLibros.existe(3));
        console.assert(!registroLibros.eliminar(3));

        console.assert(
            registroLibros.consultarCantidad() === 2
        );

        console.assert(libro2.devolver());

        console.log("Títulos registrados:", titulos);

        console.log(
            "Libro encontrado:",
            libroEncontrado?.titulo
        );

        console.log(
            "IDs después de eliminar:",
            registroLibros.obtenerIds()
        );

        console.log("===== TIPADO ESTRUCTURAL =====");

        interface ProductoPrueba extends Identificable {
            nombre: string;
        }

        const productos =
            new RegistroGenerico<ProductoPrueba>();

        console.assert(
            productos.registrar({
                id: 1,
                nombre: "Cuaderno"
            })
        );

        console.assert(
            !productos.registrar({
                id: 1,
                nombre: "Duplicado"
            })
        );

        console.assert(
            !productos.registrar({
                id: -1,
                nombre: "Inválido"
            })
        );

        console.assert(
            !productos.registrar({
                id: 0,
                nombre: "Inválido"
            })
        );

        console.assert(
            !productos.registrar({
                id: 1.5,
                nombre: "Inválido"
            })
        );

        console.assert(
            !productos.registrar({
                id: NaN,
                nombre: "Inválido"
            })
        );

        console.assert(
            !productos.registrar({
                id: Infinity,
                nombre: "Inválido"
            })
        );

        console.assert(
            productos.buscarPorId(1)?.nombre === "Cuaderno"
        );

        console.assert(
            productos.consultarCantidad() === 1
        );

        console.log(
            "Producto encontrado:",
            productos.buscarPorId(1)?.nombre
        );

        console.log("===== REGISTRO DE USUARIOS =====");

        const bibliotecaUsuarios = crearBibliotecaEnMemoria(
            1,
            "Biblioteca de usuarios"
        );

        const usuario1 = crearUsuario(1, "Ana");
        const usuario2 = crearUsuario(2, "Carlos");
        const usuario3 = crearUsuario(3, "Laura");

        console.assert(
            await bibliotecaUsuarios.registrarUsuario(usuario1)
        );

        console.assert(
            await bibliotecaUsuarios.registrarUsuario(usuario2)
        );

        console.assert(
            await bibliotecaUsuarios.registrarUsuario(usuario3)
        );

        console.assert(
            !await bibliotecaUsuarios.registrarUsuario(usuario1)
        );

        console.assert(await bibliotecaUsuarios.existeUsuario(2));

        console.assert(
            await bibliotecaUsuarios.buscarUsuarioPorId(2) === usuario2
        );

        console.assert(
            await bibliotecaUsuarios.buscarUsuarioPorId(999)
            === undefined
        );

        console.assert(
            await bibliotecaUsuarios.consultarCantidadUsuarios() === 3
        );

        usuario2.suspender();

        console.assert(
            (await bibliotecaUsuarios.obtenerUsuariosSuspendidos())
                .length === 1
        );

        console.assert(
            (await bibliotecaUsuarios.obtenerUsuariosSuspendidos())[0]
                ?.nombre === "Carlos"
        );

        console.assert(
            (await bibliotecaUsuarios.obtenerUsuariosNoSuspendidos())
                .length === 2
        );

        console.assert(usuario1.registrarPrestamo());

        console.assert(
            (await bibliotecaUsuarios.obtenerUsuariosConPrestamosActivos())
                .length === 1
        );

        console.assert(
            (await bibliotecaUsuarios.obtenerUsuariosConPrestamosActivos())[0]
            === usuario1
        );

        console.assert(
            JSON.stringify(
                (await bibliotecaUsuarios.obtenerUsuarios())
                    .map(usuario => usuario.id)
            ) === JSON.stringify([1, 2, 3])
        );

        console.log(
            "Usuarios suspendidos:",
            (await bibliotecaUsuarios.obtenerUsuariosSuspendidos())
                .map(usuario => usuario.nombre)
        );

        console.assert(usuario1.registrarDevolucion());

        console.log("===== REGISTRO DE BIBLIOTECARIOS =====");

        const bibliotecaBibliotecarios = crearBibliotecaEnMemoria(
            1,
            "Biblioteca de bibliotecarios"
        );

        const bibliotecario1 =
            new Bibliotecario(1, "Roberto");

        const bibliotecario2 =
            new Bibliotecario(2, "Sofia");

        console.assert(
            await bibliotecaBibliotecarios.registrarBibliotecario(
                bibliotecario1
            )
        );

        console.assert(
            await bibliotecaBibliotecarios.registrarBibliotecario(
                bibliotecario2
            )
        );

        console.assert(
            !await bibliotecaBibliotecarios.registrarBibliotecario(
                bibliotecario1
            )
        );

        console.assert(
            await bibliotecaBibliotecarios.existeBibliotecario(1)
        );

        console.assert(
            await bibliotecaBibliotecarios.buscarBibliotecarioPorId(1)
            === bibliotecario1
        );

        console.assert(
            await bibliotecaBibliotecarios.consultarCantidadBibliotecarios()
            === 2
        );

        console.assert(bibliotecario2.desactivar());

        console.assert(
            (await bibliotecaBibliotecarios.obtenerBibliotecariosActivos())
                .length === 1
        );

        console.assert(
            (await bibliotecaBibliotecarios.obtenerBibliotecariosInactivos())
                .length === 1
        );

        console.assert(
            JSON.stringify(
                (await bibliotecaBibliotecarios.obtenerBibliotecarios())
                    .map(bibliotecario => bibliotecario.id)
            ) === JSON.stringify([1, 2])
        );

        console.log(
            "Bibliotecarios activos:",
            (await bibliotecaBibliotecarios.obtenerBibliotecariosActivos())
                .map(bibliotecario => bibliotecario.nombre)
        );

        console.log("===== SERVICIO DE ENTIDADES =====");

        console.log("===== SERVICIO DE ENTIDADES =====");

        const bibliotecarios = [
            bibliotecario1,
            bibliotecario2
        ];

        const activos: Bibliotecario[] =
            ServicioEntidades.obtenerActivos(bibliotecarios);

        console.assert(activos.length === 1);

        console.assert(activos[0]?.nombre === "Roberto");

        console.assert(
            activos[0]?.obtenerRol() === "Bibliotecario"
        );

        const multa1 = new Multa(1, 5000);
        const multa2 = new Multa(2, 3000);

        console.assert(multa2.abonar(3000));

        const pendientes: Multa[] =
            ServicioEntidades.obtenerPagosPendientes([
                multa1,
                multa2
            ]);

        console.assert(pendientes.length === 1);

        console.assert(pendientes[0]?.id === 1);

        console.assert(
            pendientes[0]?.valorInicial === 5000
        );

        console.assert(
            pendientes[0]?.getSaldo() === 5000
        );

        console.log(
            "Bibliotecario activo:",
            activos[0]?.nombre
        );

        console.log(
            "Multa pendiente:",
            pendientes[0]?.getSaldo()
        );

        console.log("===== PRUEBAS DE INTEGRACIÓN =====");

        const biblioteca = crearBibliotecaEnMemoria(
            1, "Biblioteca Central"
        );

        console.assert(
            await biblioteca.registrarUsuario(usuario1)
        );

        console.assert(
            await biblioteca.registrarBibliotecario(bibliotecario1)
        );

        console.assert(
            await biblioteca.registrarLibro(libro1)
        );

        console.assert(
            !await biblioteca.registrarUsuario(usuario1)
        );

        const prestamo = await biblioteca.realizarPrestamo(
            1,
            1,
            1,
            1,
            new Date("2026-12-01T10:00:00Z")
        );

        if (prestamo === null) {
            throw new Error("No se pudo crear el préstamo.");
        }

        console.assert(prestamo.estaActivo());

        console.assert(!libro1.estaDisponible());

        console.assert(
            usuario1.consultarPrestamosActivos() === 1
        );

        console.assert(
            biblioteca.finalizarPrestamo(
                1,
                "Bueno",
                "",
                new Date("2026-12-05T10:00:00Z")
            )
        );

        console.assert(!prestamo.estaActivo());

        console.assert(libro1.estaDisponible());

        console.assert(
            usuario1.consultarPrestamosActivos() === 0
        );

        console.assert(
            usuario1.consultarSaldoMultas() === 0
        );

        console.assert(
            biblioteca.consultarCantidadPrestamosFinalizados()
            === 1
        );

        console.log(
            "Préstamos finalizados:",
            biblioteca.consultarCantidadPrestamosFinalizados()
        );

        console.log(
            "Libro disponible:",
            libro1.estaDisponible()
        );

        console.log("===== FIN DEL EJERCICIO 52 =====");
    }


    {
        console.log("===== EJERCICIO 53: KEYOF, TYPEOF E INDEXED ACCESS =====");

        const libro1 = new Libro(
            1, "1984", "George Orwell"
        );

        const libro2 = new Libro(
            2, "El principito", "Antoine de Saint-Exupéry"
        );

        const libro3 = new Libro(
            3, "Rebelión en la granja", "George Orwell"
        );

        const libro4 = new Libro(
            4, "Don Quijote", "Miguel de Cervantes"
        );

        const libros = [
            libro1,
            libro2,
            libro3,
            libro4
        ];

        const titulo: string =
            obtenerPropiedad(libro1, "titulo");

        const id: number =
            obtenerPropiedad(libro1, "id");

        const autor: string =
            obtenerPropiedad(libro1, "autor");

        console.assert(titulo === "1984");
        console.assert(id === 1);
        console.assert(autor === "George Orwell");

        console.log("Título:", titulo);
        console.log("ID:", id);
        console.log("Autor:", autor);

        const titulos: string[] =
            obtenerValoresPropiedad(libros, "titulo");

        const ids: number[] =
            obtenerValoresPropiedad(libros, "id");

        console.assert(
            JSON.stringify(titulos) ===
            JSON.stringify([
                "1984",
                "El principito",
                "Rebelión en la granja",
                "Don Quijote"
            ])
        );

        console.assert(
            JSON.stringify(ids) ===
            JSON.stringify([1, 2, 3, 4])
        );

        console.assert(
            buscarPorPropiedad(libros, "id", 2)
            === libro2
        );

        console.assert(
            buscarPorPropiedad(libros, "titulo", "1984")
            === libro1
        );

        console.assert(
            buscarPorPropiedad(libros, "id", 999)
            === undefined
        );

        const librosOrwell = filtrarPorPropiedad(
            libros,
            "autor",
            "George Orwell"
        );

        console.assert(librosOrwell.length === 2);
        console.assert(librosOrwell[0] === libro1);
        console.assert(librosOrwell[1] === libro3);

        console.assert(
            existePorPropiedad(libros, "titulo", "1984")
        );

        console.assert(
            !existePorPropiedad(libros, "titulo", "Inexistente")
        );

        console.assert(
            compararPorPropiedad(libro1, libro3, "autor")
        );

        console.assert(
            !compararPorPropiedad(libro1, libro3, "id")
        );

        const autoresUnicos = obtenerValoresUnicos(
            libros,
            "autor"
        );

        console.assert(
            JSON.stringify(autoresUnicos) ===
            JSON.stringify([
                "George Orwell",
                "Antoine de Saint-Exupéry",
                "Miguel de Cervantes"
            ])
        );

        console.log("Títulos:", titulos);
        console.log("Identificadores:", ids);
        console.log("Autores únicos:", autoresUnicos);

        console.log("===== TYPEOF Y KEYOF =====");

        const configuracion = {
            maxPrestamos: 3,
            plazoDias: 7,
            tarifaDiaria: 2000
        };

        type Configuracion = typeof configuracion;

        type ClaveConfiguracion = keyof Configuracion;

        type TipoTarifa = Configuracion["tarifaDiaria"];

        const nuevaConfiguracion: Configuracion = {
            maxPrestamos: 5,
            plazoDias: 20,
            tarifaDiaria: 1500
        };

        const clave: ClaveConfiguracion = "plazoDias";

        const tarifa: TipoTarifa = obtenerPropiedad(
            nuevaConfiguracion,
            "tarifaDiaria"
        );

        console.assert(
            obtenerPropiedad(nuevaConfiguracion, clave) === 20
        );

        console.assert(tarifa === 1500);

        console.log(
            "Plazo configurado:",
            obtenerPropiedad(nuevaConfiguracion, clave)
        );

        console.log("Tarifa configurada:", tarifa);

        const tarifas = {
            regular: 2000,
            miembro: 1000,
            estudiante: 1500
        };

        type ClaveTarifa = keyof typeof tarifas;

        const tipoTarifa: ClaveTarifa = "miembro";

        console.assert(tarifas[tipoTarifa] === 1000);

        console.log(
            "Tarifa de miembro:",
            tarifas[tipoTarifa]
        );

        console.log("===== TIPOS INDEXADOS EN ARREGLOS =====");

        const productos = [
            {
                id: 1,
                nombre: "Cuaderno",
                precio: 5000
            },
            {
                id: 2,
                nombre: "Lapicero",
                precio: 2000
            },
            {
                id: 3,
                nombre: "Borrador",
                precio: 2000
            }
        ];

        type Producto = (typeof productos)[number];

        type TipoPrecio = Producto["precio"];

        const precioBuscado: TipoPrecio = 2000;

        const productosEncontrados = filtrarPorPropiedad(
            productos,
            "precio",
            precioBuscado
        );

        console.assert(
            productosEncontrados.length === 2
        );

        console.assert(
            productosEncontrados[0]?.nombre === "Lapicero"
        );

        console.assert(
            productosEncontrados[1]?.nombre === "Borrador"
        );

        const preciosUnicos = obtenerValoresUnicos(
            productos,
            "precio"
        );

        console.assert(
            JSON.stringify(preciosUnicos) ===
            JSON.stringify([5000, 2000])
        );

        console.log("Precios únicos:", preciosUnicos);

        console.log("===== REGISTRO GENÉRICO =====");

        const registroLibros =
            new RegistroGenerico<Libro>();

        for (const libro of libros) {
            console.assert(registroLibros.registrar(libro));
        }

        console.assert(
            registroLibros.consultarCantidad() === 4
        );

        const titulosRegistro: string[] =
            registroLibros.obtenerValores("titulo");

        const idsRegistro: number[] =
            registroLibros.obtenerValores("id");

        console.assert(
            JSON.stringify(titulosRegistro) ===
            JSON.stringify(titulos)
        );

        console.assert(
            JSON.stringify(idsRegistro) ===
            JSON.stringify(ids)
        );

        const libroEncontrado =
            registroLibros.buscarPorPropiedad(
                "titulo",
                "1984"
            );

        console.assert(libroEncontrado === libro1);

        console.assert(
            libroEncontrado?.autor === "George Orwell"
        );

        console.assert(
            registroLibros.buscarPorPropiedad(
                "id",
                999
            ) === undefined
        );

        const filtrados =
            registroLibros.filtrarPorPropiedad(
                "autor",
                "George Orwell"
            );

        console.assert(filtrados.length === 2);

        console.assert(
            registroLibros.existePorPropiedad(
                "titulo",
                "1984"
            )
        );

        console.assert(
            !registroLibros.existePorPropiedad(
                "titulo",
                "Inexistente"
            )
        );

        console.assert(
            JSON.stringify(
                registroLibros.obtenerValoresUnicos("autor")
            ) === JSON.stringify(autoresUnicos)
        );

        console.log(
            "Libro encontrado:",
            libroEncontrado?.titulo
        );

        console.log(
            "Libros de George Orwell:",
            filtrados.map(libro => libro.titulo)
        );

        console.log("===== REGISTRO DE USUARIOS =====");

        const usuario1 = crearUsuario(1, "Ana");
        const usuario2 = crearUsuario(2, "Carlos");
        const usuario3 = crearUsuario(3, "Ana");

        const registroUsuarios =
            new RegistroGenerico<Usuario>();

        console.assert(registroUsuarios.registrar(usuario1));
        console.assert(registroUsuarios.registrar(usuario2));
        console.assert(registroUsuarios.registrar(usuario3));

        const usuariosAna =
            registroUsuarios.filtrarPorPropiedad(
                "nombre",
                "Ana"
            );

        console.assert(usuariosAna.length === 2);

        console.assert(
            usuariosAna[0]?.obtenerRol() === "Usuario"
        );

        console.assert(
            registroUsuarios.buscarPorPropiedad(
                "nombre",
                "Carlos"
            ) === usuario2
        );

        console.assert(
            JSON.stringify(
                registroUsuarios.obtenerValoresUnicos("nombre")
            ) === JSON.stringify(["Ana", "Carlos"])
        );

        console.log(
            "Nombres únicos:",
            registroUsuarios.obtenerValoresUnicos("nombre")
        );

        console.log(
            "Usuarios llamados Ana:",
            usuariosAna.length
        );

        console.log("===== COLECCIONES VACÍAS =====");

        const registroVacio =
            new RegistroGenerico<Libro>();

        console.assert(
            registroVacio.obtenerValores("titulo").length === 0
        );

        console.assert(
            registroVacio.buscarPorPropiedad(
                "id",
                1
            ) === undefined
        );

        console.assert(
            registroVacio.filtrarPorPropiedad(
                "autor",
                "George Orwell"
            ).length === 0
        );

        console.assert(
            !registroVacio.existePorPropiedad("id", 1)
        );

        console.assert(
            registroVacio.obtenerValoresUnicos("autor")
                .length === 0
        );

        console.log("===== FIN DEL EJERCICIO 53 =====");
    }


    {
        console.log("===== EJERCICIO 54: UTILITY TYPES =====");

        const politicaPredeterminada =
            new PoliticaConfigurable();

        console.assert(
            politicaPredeterminada.obtenerMaxPrestamosActivos() === 3
        );

        console.assert(
            politicaPredeterminada.obtenerPlazoPrestamo() === 7
        );

        console.assert(
            politicaPredeterminada.obtenerTarifaMultaDiaria() === 2000
        );

        console.log(
            "Configuración predeterminada:",
            politicaPredeterminada.obtenerConfiguracion()
        );

        const configuracionParcial: ConfiguracionPolitica = {
            plazoPrestamo: 20
        };

        const politicaParcial = new PoliticaConfigurable(
            configuracionParcial
        );

        console.assert(
            politicaParcial.obtenerMaxPrestamosActivos() === 3
        );

        console.assert(
            politicaParcial.obtenerPlazoPrestamo() === 20
        );

        console.assert(
            politicaParcial.obtenerTarifaMultaDiaria() === 2000
        );

        console.log(
            "Configuración parcial completada:",
            politicaParcial.obtenerConfiguracion()
        );

        const configuracionEstudiante: ConfiguracionPoliticaCompleta = {
            maxPrestamosActivos: 5,
            plazoPrestamo: 20,
            tarifaMultaDiaria: 1500
        };

        const politicaEstudiante = new PoliticaConfigurable(
            configuracionEstudiante
        );

        console.assert(
            politicaEstudiante.obtenerMaxPrestamosActivos() === 5
        );

        console.assert(
            politicaEstudiante.obtenerPlazoPrestamo() === 20
        );

        console.assert(
            politicaEstudiante.obtenerTarifaMultaDiaria() === 1500
        );

        configuracionEstudiante.plazoPrestamo = 100;

        console.assert(
            politicaEstudiante.obtenerPlazoPrestamo() === 20
        );

        console.log("===== ACTUALIZACIONES PARCIALES =====");

        const cambios: CambiosConfiguracionPolitica = {
            plazoPrestamo: 30
        };

        console.assert(
            politicaEstudiante.actualizarConfiguracion(cambios)
        );

        console.assert(
            politicaEstudiante.obtenerPlazoPrestamo() === 30
        );

        console.assert(
            politicaEstudiante.obtenerMaxPrestamosActivos() === 5
        );

        console.assert(
            politicaEstudiante.obtenerTarifaMultaDiaria() === 1500
        );

        console.log(
            "Configuración actualizada:",
            politicaEstudiante.obtenerConfiguracion()
        );

        console.assert(
            politicaEstudiante.actualizarConfiguracion({
                tarifaMultaDiaria: 0
            })
        );

        console.assert(
            politicaEstudiante.obtenerTarifaMultaDiaria() === 0
        );

        const politicaSinMulta = new PoliticaConfigurable({
            tarifaMultaDiaria: 0
        });

        console.assert(
            politicaSinMulta.obtenerTarifaMultaDiaria() === 0
        );

        console.assert(
            politicaEstudiante.actualizarConfiguracion({})
        );

        console.log("===== CONFIGURACIONES INVÁLIDAS =====");

        const configuracionAnterior =
            politicaEstudiante.obtenerConfiguracion();

        console.assert(
            !politicaEstudiante.actualizarConfiguracion({
                plazoPrestamo: -5
            })
        );

        console.assert(
            !politicaEstudiante.actualizarConfiguracion({
                maxPrestamosActivos: 0
            })
        );

        console.assert(
            !politicaEstudiante.actualizarConfiguracion({
                tarifaMultaDiaria: -100
            })
        );

        console.assert(
            !politicaEstudiante.actualizarConfiguracion({
                plazoPrestamo: 1.5
            })
        );

        console.assert(
            !politicaEstudiante.actualizarConfiguracion({
                plazoPrestamo: NaN
            })
        );

        console.assert(
            !politicaEstudiante.actualizarConfiguracion({
                tarifaMultaDiaria: Infinity
            })
        );

        console.assert(
            !politicaEstudiante.actualizarConfiguracion({
                maxPrestamosActivos: 10,
                plazoPrestamo: -5
            })
        );

        console.assert(
            JSON.stringify(
                politicaEstudiante.obtenerConfiguracion()
            ) === JSON.stringify(configuracionAnterior)
        );

        console.log(
            "Configuración conservada:",
            politicaEstudiante.obtenerConfiguracion()
        );

        let errorDetectado = false;

        try {
            new PoliticaConfigurable({
                plazoPrestamo: -1
            });
        } catch {
            errorDetectado = true;
        }

        console.assert(errorDetectado);

        console.log(
            "Constructor inválido rechazado:",
            errorDetectado
        );

        console.log("===== CONFIGURACIÓN PROTEGIDA =====");

        const configuracionProtegida: ConfiguracionPoliticaProtegida =
            politicaEstudiante.obtenerConfiguracion();

        console.assert(
            Object.isFrozen(configuracionProtegida)
        );

        console.assert(
            configuracionProtegida !==
            politicaEstudiante.obtenerConfiguracion()
        );

        console.assert(
            politicaEstudiante.actualizarConfiguracion({
                plazoPrestamo: 40
            })
        );

        console.assert(
            configuracionProtegida.plazoPrestamo === 30
        );

        console.assert(
            politicaEstudiante.obtenerPlazoPrestamo() === 40
        );

        console.log(
            "Instantánea anterior:",
            configuracionProtegida.plazoPrestamo
        );

        console.log(
            "Plazo actual:",
            politicaEstudiante.obtenerPlazoPrestamo()
        );

        console.assert(
            politicaPredeterminada.obtenerPlazoPrestamo() === 7
        );

        politicaEstudiante.restablecerConfiguracion();

        console.assert(
            politicaEstudiante.obtenerMaxPrestamosActivos() === 3
        );

        console.assert(
            politicaEstudiante.obtenerPlazoPrestamo() === 7
        );

        console.assert(
            politicaEstudiante.obtenerTarifaMultaDiaria() === 2000
        );

        console.log(
            "Configuración restablecida:",
            politicaEstudiante.obtenerConfiguracion()
        );

        console.log("===== INYECCIÓN DE POLÍTICAS =====");

        const politicaBase = new PoliticaConfigurable({
            maxPrestamosActivos: 5,
            plazoPrestamo: 20,
            tarifaMultaDiaria: 1500
        });

        const politicaMiembro = new PoliticaMiembro();

        const usuario = new Usuario(
            1,
            "Ana",
            politicaBase,
            politicaMiembro
        );

        console.assert(
            usuario.obtenerMaxPrestamosActivos() === 5
        );

        console.assert(
            usuario.obtenerPlazoPrestamo() === 20
        );

        console.assert(
            usuario.obtenerTarifaMultaDiaria() === 1500
        );

        console.assert(
            politicaBase.actualizarConfiguracion({
                plazoPrestamo: 30
            })
        );

        console.assert(
            usuario.obtenerPlazoPrestamo() === 30
        );

        const membresia = new Membresia(1, "Ana", 6);

        console.assert(
            usuario.asignarMembresia(membresia)
        );

        console.assert(
            usuario.obtenerPlazoPrestamo() === 15
        );

        console.assert(
            usuario.obtenerTarifaMultaDiaria() === 1000
        );

        console.assert(
            usuario.retirarMembresia()
        );

        console.assert(
            usuario.obtenerPlazoPrestamo() === 30
        );

        console.log(
            "Plazo del usuario:",
            usuario.obtenerPlazoPrestamo()
        );

        console.log("===== PRUEBAS DE INTEGRACIÓN =====");

        const biblioteca = crearBibliotecaEnMemoria(
            1,
            "Biblioteca Central"
        );

        const bibliotecario = new Bibliotecario(
            1,
            "Carlos"
        );

        const libro1 = new Libro(
            1,
            "1984",
            "George Orwell"
        );

        const libro2 = new Libro(
            2,
            "El principito",
            "Antoine de Saint-Exupéry"
        );

        console.assert(
            await biblioteca.registrarUsuario(usuario)
        );

        console.assert(
            await biblioteca.registrarBibliotecario(bibliotecario)
        );

        console.assert(
            await biblioteca.registrarLibro(libro1)
        );

        console.assert(
            await biblioteca.registrarLibro(libro2)
        );

        const fechaPrestamo =
            new Date("2026-12-01T10:00:00Z");

        const prestamo1 = await biblioteca.realizarPrestamo(
            1,
            1,
            1,
            1,
            fechaPrestamo
        );

        if (prestamo1 === null) {
            throw new Error(
                "No se pudo crear el primer préstamo."
            );
        }

        console.assert(prestamo1.plazoDias === 30);

        console.assert(
            prestamo1.tarifaMultaDiaria === 1500
        );

        console.assert(
            politicaBase.actualizarConfiguracion({
                plazoPrestamo: 10,
                tarifaMultaDiaria: 2000
            })
        );

        console.assert(
            usuario.obtenerPlazoPrestamo() === 10
        );

        console.assert(prestamo1.plazoDias === 30);

        console.assert(
            prestamo1.tarifaMultaDiaria === 1500
        );

        const prestamo2 = await biblioteca.realizarPrestamo(
            2,
            2,
            1,
            1,
            fechaPrestamo
        );

        if (prestamo2 === null) {
            throw new Error(
                "No se pudo crear el segundo préstamo."
            );
        }

        console.assert(prestamo2.plazoDias === 10);

        console.assert(
            prestamo2.tarifaMultaDiaria === 2000
        );

        console.assert(
            prestamo1.getFechaLimiteDevolucion()
                .toISOString() === "2026-12-31T10:00:00.000Z"
        );

        console.assert(
            prestamo2.getFechaLimiteDevolucion()
                .toISOString() === "2026-12-11T10:00:00.000Z"
        );

        const fechaDevolucion =
            new Date("2026-12-15T10:00:00Z");

        console.assert(
            biblioteca.finalizarPrestamo(
                1,
                "Bueno",
                "",
                fechaDevolucion
            )
        );

        console.assert(
            biblioteca.finalizarPrestamo(
                2,
                "Bueno",
                "",
                fechaDevolucion
            )
        );

        console.assert(
            prestamo1.calcularDiasRetraso() === 0
        );

        console.assert(
            prestamo2.calcularDiasRetraso() === 4
        );

        console.assert(
            usuario.consultarSaldoMultas() === 8000
        );

        console.assert(
            usuario.consultarPrestamosActivos() === 0
        );

        console.assert(libro1.estaDisponible());

        console.assert(libro2.estaDisponible());

        console.assert(
            biblioteca.consultarCantidadPrestamosFinalizados() === 2
        );

        console.log(
            "Plazo del primer préstamo:",
            prestamo1.plazoDias
        );

        console.log(
            "Plazo del segundo préstamo:",
            prestamo2.plazoDias
        );

        console.log(
            "Multa total:",
            usuario.consultarSaldoMultas()
        );

        console.log(
            "Préstamos finalizados:",
            biblioteca.consultarCantidadPrestamosFinalizados()
        );

        console.log("===== FIN DEL EJERCICIO 54 =====");
    }


    {
        console.log("===== EJERCICIO 55: PICK, OMIT Y RECORD =====");

        const biblioteca = crearBibliotecaEnMemoria(
            1, "Biblioteca Central"
        );

        const usuario1 = crearUsuario(1, "Ana");
        const usuario2 = crearUsuario(2, "Carlos");

        const bibliotecario = new Bibliotecario(
            1, "Roberto"
        );

        const libro1 = new Libro(
            1, "1984", "George Orwell"
        );

        const libro2 = new Libro(
            2, "El principito", "Antoine de Saint-Exupéry"
        );

        const libro3 = new Libro(
            3, "Don Quijote", "Miguel de Cervantes"
        );

        const libro4 = new Libro(
            4, "La metamorfosis", "Franz Kafka"
        );

        console.assert(
            await biblioteca.registrarUsuario(usuario1)
        );

        console.assert(
            await biblioteca.registrarUsuario(usuario2)
        );

        console.assert(
            await biblioteca.registrarBibliotecario(bibliotecario)
        );

        console.assert(await biblioteca.registrarLibro(libro1));
        console.assert(await biblioteca.registrarLibro(libro2));
        console.assert(await biblioteca.registrarLibro(libro3));
        console.assert(await biblioteca.registrarLibro(libro4));

        const fechaPrestamo =
            new Date("2026-12-01T10:00:00Z");

        const prestamo1 = await biblioteca.realizarPrestamo(
            1, 1, 1, 1, fechaPrestamo
        );

        const prestamo2 = await biblioteca.realizarPrestamo(
            2, 2, 2, 1, fechaPrestamo
        );

        const prestamo3 = await biblioteca.realizarPrestamo(
            3, 3, 1, 1, fechaPrestamo
        );

        const prestamo4 = await biblioteca.realizarPrestamo(
            4, 4, 2, 1, fechaPrestamo
        );

        if (
            prestamo1 === null ||
            prestamo2 === null ||
            prestamo3 === null ||
            prestamo4 === null
        ) {
            throw new Error(
                "No se pudieron crear los préstamos."
            );
        }

        console.assert(
            biblioteca.finalizarPrestamo(
                1,
                "Bueno",
                "",
                new Date("2026-12-10T10:00:00Z")
            )
        );

        console.assert(
            biblioteca.finalizarPrestamo(
                2,
                "Deteriorado",
                "Cubierta deteriorada",
                new Date("2026-12-09T10:00:00Z")
            )
        );

        console.assert(
            biblioteca.finalizarPrestamo(
                3,
                "Dañado",
                "Varias páginas dañadas",
                new Date("2026-12-11T10:00:00Z")
            )
        );

        const resumenes =
            biblioteca.obtenerResumenesPrestamos();

        const devoluciones =
            biblioteca.obtenerReportesDevoluciones();

        console.assert(resumenes.length === 4);
        console.assert(devoluciones.length === 3);

        console.log("===== PICK =====");

        const resumenesCompactos: ResumenPrestamoCompactoDTO[] =
            ServicioReportes.obtenerResumenesCompactos(
                resumenes
            );

        console.assert(
            resumenesCompactos.length === 4
        );

        const primerResumen =
            resumenesCompactos.find(
                resumen => resumen.id === 1
            );

        if (primerResumen === undefined) {
            throw new Error(
                "No se encontró el primer resumen."
            );
        }

        console.assert(primerResumen.id === 1);

        console.assert(
            primerResumen.libro === "1984"
        );

        console.assert(
            primerResumen.usuario === "Ana"
        );

        console.assert(
            primerResumen.estado === "Finalizado"
        );

        console.assert(
            Object.keys(primerResumen).length === 5
        );

        console.assert(
            !("bibliotecario" in primerResumen)
        );

        console.assert(
            !("tarifaMultaDiaria" in primerResumen)
        );

        console.assert(
            !("plazoDias" in primerResumen)
        );

        console.log(
            "Resumen compacto:",
            primerResumen
        );

        console.log("===== OMIT =====");

        const reportesCompactos: ReporteDevolucionCompactoDTO[] =
            ServicioReportes.obtenerReportesCompactos(
                devoluciones
            );

        console.assert(
            reportesCompactos.length === 3
        );

        const reporteDeteriorado =
            reportesCompactos.find(
                reporte => reporte.idPrestamo === 2
            );

        if (reporteDeteriorado === undefined) {
            throw new Error(
                "No se encontró el reporte."
            );
        }

        console.assert(
            reporteDeteriorado.estadoLibro === "Deteriorado"
        );

        console.assert(
            !("observaciones" in reporteDeteriorado)
        );

        const reporteOriginal = devoluciones.find(
            reporte => reporte.idPrestamo === 2
        );

        console.assert(
            reporteOriginal?.observaciones ===
            "Cubierta deteriorada"
        );

        console.assert(
            Object.keys(reporteDeteriorado).length === 10
        );

        console.log(
            "Reporte sin observaciones:",
            reporteDeteriorado
        );

        console.log("===== RECORD: PRESTAMOS =====");

        const prestamosPorEstado: CantidadPrestamosPorEstado =
            ServicioReportes.contabilizarPrestamosPorEstado(
                resumenes
            );

        console.assert(
            prestamosPorEstado.Activo === 1
        );

        console.assert(
            prestamosPorEstado.Finalizado === 3
        );

        console.log(
            "Préstamos por estado:",
            prestamosPorEstado
        );

        console.log("===== RECORD: DEVOLUCIONES =====");

        const devolucionesPorEstado: CantidadDevolucionesPorEstado =
            ServicioReportes.contabilizarDevolucionesPorEstado(
                devoluciones
            );

        console.assert(
            devolucionesPorEstado.Bueno === 1
        );

        console.assert(
            devolucionesPorEstado.Deteriorado === 1
        );

        console.assert(
            devolucionesPorEstado.Dañado === 1
        );

        console.log(
            "Devoluciones por estado:",
            devolucionesPorEstado
        );

        console.log("===== AGRUPACION DE PRESTAMOS =====");

        const agrupados: PrestamosAgrupadosPorEstado =
            ServicioReportes.agruparPrestamosPorEstado(
                resumenes
            );

        console.assert(
            agrupados.Activo.length === 1
        );

        console.assert(
            agrupados.Finalizado.length === 3
        );

        console.assert(
            agrupados.Activo[0]?.id === 4
        );

        console.assert(
            agrupados.Activo[0]?.libro === "La metamorfosis"
        );

        console.assert(
            agrupados.Finalizado.every(
                prestamo => prestamo.estado === "Finalizado"
            )
        );

        console.log(
            "Libros con préstamo activo:",
            agrupados.Activo.map(
                prestamo => prestamo.libro
            )
        );

        console.log(
            "Préstamos finalizados:",
            agrupados.Finalizado.map(
                prestamo => prestamo.libro
            )
        );

        console.log("===== MULTAS POR USUARIO =====");

        const multasPorUsuario: MultasPorUsuario =
            ServicioReportes.contabilizarMultasPorUsuario(
                devoluciones
            );

        console.assert(
            multasPorUsuario["Ana"] === 10000
        );

        console.assert(
            multasPorUsuario["Carlos"] === 2000
        );

        console.assert(
            multasPorUsuario["Inexistente"] === undefined
        );

        console.assert(
            ServicioReportes.calcularTotalMultasGeneradas(
                devoluciones
            ) === 12000
        );

        console.assert(
            usuario1.consultarSaldoMultas() === 10000
        );

        console.assert(
            usuario2.consultarSaldoMultas() === 2000
        );

        console.log(
            "Multas de Ana:",
            multasPorUsuario["Ana"]
        );

        console.log(
            "Multas de Carlos:",
            multasPorUsuario["Carlos"]
        );

        console.log("===== REPORTE CONSOLIDADO =====");

        const reporte: ReporteBibliotecaDTO =
            ServicioReportes.generarReporte(
                resumenes,
                devoluciones
            );

        console.assert(
            reporte.totalPrestamos === 4
        );

        console.assert(
            reporte.prestamosPorEstado.Activo === 1
        );

        console.assert(
            reporte.prestamosPorEstado.Finalizado === 3
        );

        console.assert(
            reporte.devolucionesPorEstado.Bueno === 1
        );

        console.assert(
            reporte.devolucionesPorEstado.Deteriorado === 1
        );

        console.assert(
            reporte.devolucionesPorEstado.Dañado === 1
        );

        console.assert(
            reporte.totalMultasGeneradas === 12000
        );

        console.assert(
            reporte.resumenes.length === 4
        );

        console.log(
            "Total de préstamos:",
            reporte.totalPrestamos
        );

        console.log(
            "Total de multas generadas:",
            reporte.totalMultasGeneradas
        );

        console.log("===== MULTAS HISTORICAS =====");

        console.assert(
            await biblioteca.abonarMultaUsuario(
                1,
                1,
                4000
            )
        );

        console.assert(
            usuario1.consultarSaldoMultas() === 6000
        );

        console.assert(
            await biblioteca.consultarSaldoTotalMultas() === 8000
        );

        const reportePosterior =
            ServicioReportes.generarReporte(
                biblioteca.obtenerResumenesPrestamos(),
                biblioteca.obtenerReportesDevoluciones()
            );

        console.assert(
            reportePosterior.totalMultasGeneradas === 12000
        );

        console.log(
            "Multas históricas generadas:",
            reportePosterior.totalMultasGeneradas
        );

        console.log(
            "Saldo actual pendiente:",
            await biblioteca.consultarSaldoTotalMultas()
        );

        console.log("===== COLECCIONES VACIAS =====");

        const reporteVacio =
            ServicioReportes.generarReporte([], []);

        console.assert(
            reporteVacio.totalPrestamos === 0
        );

        console.assert(
            reporteVacio.totalMultasGeneradas === 0
        );

        console.assert(
            reporteVacio.prestamosPorEstado.Activo === 0
        );

        console.assert(
            reporteVacio.prestamosPorEstado.Finalizado === 0
        );

        console.assert(
            reporteVacio.devolucionesPorEstado.Bueno === 0
        );

        console.assert(
            reporteVacio.devolucionesPorEstado.Deteriorado === 0
        );

        console.assert(
            reporteVacio.devolucionesPorEstado.Dañado === 0
        );

        console.assert(
            reporteVacio.resumenes.length === 0
        );

        console.assert(
            ServicioReportes.obtenerReportesCompactos([])
                .length === 0
        );

        const agrupadosVacios =
            ServicioReportes.agruparPrestamosPorEstado([]);

        console.assert(
            agrupadosVacios.Activo.length === 0
        );

        console.assert(
            agrupadosVacios.Finalizado.length === 0
        );

        console.assert(
            Object.keys(
                ServicioReportes.contabilizarMultasPorUsuario([])
            ).length === 0
        );

        console.log("Reporte vacío:", reporteVacio);

        console.log("===== FIN DEL EJERCICIO 55 =====");
    }



    {
        console.log("===== EJERCICIO 56: TYPE GUARDS Y NARROWING =====");

        console.log("===== TIPOS PRIMITIVOS =====");

        console.assert(esTexto("Hola"));
        console.assert(esTexto(""));
        console.assert(!esTexto(100));
        console.assert(!esTexto(null));
        console.assert(!esTexto(undefined));

        console.assert(esTextoNoVacio("Ana"));
        console.assert(!esTextoNoVacio(""));
        console.assert(!esTextoNoVacio("   "));
        console.assert(!esTextoNoVacio(100));

        console.assert(esEnteroPositivo(10));
        console.assert(!esEnteroPositivo(0));
        console.assert(!esEnteroPositivo(-5));
        console.assert(!esEnteroPositivo(1.5));
        console.assert(!esEnteroPositivo(NaN));
        console.assert(!esEnteroPositivo(Infinity));
        console.assert(!esEnteroPositivo("10"));

        console.assert(
            !esEnteroPositivo(Number.MAX_SAFE_INTEGER + 1)
        );

        console.assert(esEnteroNoNegativo(0));
        console.assert(esEnteroNoNegativo(100));
        console.assert(!esEnteroNoNegativo(-1));
        console.assert(!esEnteroNoNegativo(1.5));

        console.assert(esObjeto({ id: 1 }));
        console.assert(!esObjeto(null));
        console.assert(!esObjeto(undefined));
        console.assert(!esObjeto([]));
        console.assert(!esObjeto("Hola"));

        const textoDesconocido: unknown = "biblioteca";

        if (esTexto(textoDesconocido)) {
            const texto: string =
                textoDesconocido.toUpperCase();

            console.assert(texto === "BIBLIOTECA");

            console.log("Texto validado:", texto);
        }

        console.log("===== VALIDACION DE IDENTIFICABLE =====");

        console.assert(esIdentificable({ id: 1 }));
        console.assert(esIdentificable({ id: -1 }));
        console.assert(!esIdentificable({ id: "1" }));
        console.assert(!esIdentificable({ nombre: "Ana" }));
        console.assert(!esIdentificable(null));
        console.assert(!esIdentificable(100));

        const entidadDesconocida: unknown = {
            id: 25,
            nombre: "Entidad de prueba"
        };

        if (esIdentificable(entidadDesconocida)) {
            const identificador: number =
                entidadDesconocida.id;

            console.assert(identificador === 25);

            console.log(
                "Identificador validado:",
                identificador
            );
        }

        const registroPrueba =
            new RegistroGenerico<Identificable>();

        const entidadInvalida: unknown = {
            id: -10
        };

        if (esIdentificable(entidadInvalida)) {
            console.assert(
                !registroPrueba.registrar(entidadInvalida)
            );
        }

        console.assert(registroPrueba.estaVacio());

        const entidadValida: unknown = {
            id: 10
        };

        if (esIdentificable(entidadValida)) {
            console.assert(
                registroPrueba.registrar(entidadValida)
            );
        }

        console.assert(
            registroPrueba.consultarCantidad() === 1
        );

        console.assert(registroPrueba.existe(10));

        console.log("===== ENTIDADES Y CONTRATOS =====");

        const libro = new Libro(
            1, "1984", "George Orwell"
        );

        const usuario = crearUsuario(
            1, "Ana"
        );

        const bibliotecario1 = new Bibliotecario(
            1, "Roberto"
        );

        const bibliotecario2 = new Bibliotecario(
            2, "Carlos"
        );

        const membresia = new Membresia(
            1, "Ana", 6
        );

        const multa1 = new Multa(
            1, 5000
        );

        const multa2 = new Multa(
            2, 3000
        );

        console.assert(esIdentificable(libro));
        console.assert(esIdentificable(usuario));
        console.assert(esIdentificable(multa1));
        console.assert(esIdentificable(bibliotecario1));

        console.assert(tieneMetodosDescriptible(libro));
        console.assert(tieneMetodosDescriptible(usuario));
        console.assert(tieneMetodosDescriptible(bibliotecario1));
        console.assert(!tieneMetodosDescriptible(multa1));

        console.assert(tieneMetodosActivable(bibliotecario1));
        console.assert(tieneMetodosActivable(membresia));
        console.assert(!tieneMetodosActivable(libro));
        console.assert(!tieneMetodosActivable(usuario));

        console.assert(tieneMetodosPagable(multa1));
        console.assert(!tieneMetodosPagable(libro));
        console.assert(!tieneMetodosPagable(null));

        console.assert(
            !tieneMetodosPagable({
                getSaldo: 5000,
                estaPagada: false,
                abonar: true
            })
        );

        const falsoPagable = {
            getSaldo: () => "Incorrecto",
            estaPagada: () => "Incorrecto",
            abonar: () => null
        };

        console.assert(tieneMetodosPagable(falsoPagable));

        console.log(
            "Presencia de métodos en falso Pagable:",
            tieneMetodosPagable(falsoPagable)
        );

        console.log("===== INSTANCEOF Y HERENCIA =====");

        console.assert(libro instanceof Libro);
        console.assert(usuario instanceof Usuario);
        console.assert(usuario instanceof Persona);
        console.assert(bibliotecario1 instanceof Persona);
        console.assert(!(libro instanceof Persona));

        const datosLibro = {
            id: 1,
            titulo: "1984",
            autor: "George Orwell"
        };

        console.assert(!(datosLibro instanceof Libro));

        console.log(
            "Usuario es Persona:",
            usuario instanceof Persona
        );

        console.log(
            "Objeto literal es Libro:",
            datosLibro instanceof Libro
        );

        console.log("===== FILTRADO DE TIPOS =====");

        console.assert(bibliotecario2.desactivar());

        console.assert(multa2.abonar(3000));

        const elementos: unknown[] = [
            libro,
            usuario,
            bibliotecario1,
            bibliotecario2,
            membresia,
            multa1,
            multa2,
            null,
            undefined,
            100,
            "Hola",
            falsoPagable
        ];

        const identificables: Identificable[] =
            filtrarPorTipo(
                elementos,
                esIdentificable
            );

        console.assert(identificables.length === 7);

        console.log(
            "Entidades identificables:",
            identificables.length
        );

        const guardiaLibro: TypeGuard<Libro> =
            (valor): valor is Libro =>
                valor instanceof Libro;

        const libros: Libro[] = filtrarPorTipo(
            elementos,
            guardiaLibro
        );

        console.assert(libros.length === 1);
        console.assert(libros[0]?.titulo === "1984");

        const personas: Persona[] = filtrarPorTipo(
            elementos,
            (valor): valor is Persona =>
                valor instanceof Persona
        );

        console.assert(personas.length === 3);

        const activables = filtrarPorTipo(
            elementos,
            (valor): valor is Bibliotecario | Membresia =>
                valor instanceof Bibliotecario ||
                valor instanceof Membresia
        );

        console.assert(activables.length === 3);

        const activos =
            ServicioEntidades.obtenerActivos(activables);

        console.assert(activos.length === 2);

        const multas: Multa[] = filtrarPorTipo(
            elementos,
            (valor): valor is Multa =>
                valor instanceof Multa
        );

        console.assert(multas.length === 2);

        const saldoTotal =
            ServicioEntidades.calcularSaldoTotal(multas);

        console.assert(saldoTotal === 5000);

        const multasPendientes =
            ServicioEntidades.obtenerPagosPendientes(multas);

        console.assert(multasPendientes.length === 1);
        console.assert(multasPendientes[0] === multa1);

        console.log(
            "Libros encontrados:",
            libros.map(libro => libro.titulo)
        );

        console.log(
            "Personas encontradas:",
            personas.map(persona => persona.nombre)
        );

        console.log(
            "Entidades activas:",
            activos.length
        );

        console.log(
            "Saldo total:",
            saldoTotal
        );

        console.log("===== VALIDACION DE ESTADOS =====");

        console.assert(esEstadoLibro("Bueno"));
        console.assert(esEstadoLibro("Deteriorado"));
        console.assert(esEstadoLibro("Dañado"));
        console.assert(!esEstadoLibro("Activo"));
        console.assert(!esEstadoLibro("bueno"));
        console.assert(!esEstadoLibro(null));

        console.assert(esEstadoPrestamo("Activo"));
        console.assert(esEstadoPrestamo("Finalizado"));
        console.assert(!esEstadoPrestamo("Cancelado"));
        console.assert(!esEstadoPrestamo(100));

        const estadoDesconocido: unknown = "Activo";

        if (esEstadoPrestamo(estadoDesconocido)) {
            console.log(
                "Estado validado:",
                estadoDesconocido
            );
        }

        console.log("===== VALIDACION DE FECHAS =====");

        console.assert(
            esTextoFechaValida("2026-12-01T10:00:00.000Z")
        );

        console.assert(!esTextoFechaValida("Fecha incorrecta"));
        console.assert(!esTextoFechaValida(""));
        console.assert(!esTextoFechaValida(null));
        console.assert(!esTextoFechaValida(100));

        console.assert(
            esFechaValida(new Date("2026-12-01T10:00:00.000Z"))
        );

        console.assert(!esFechaValida(new Date("invalida")));
        console.assert(!esFechaValida("2026-12-01T10:00:00.000Z"));
        console.assert(!esFechaValida(null));
        console.assert(!esFechaValida(100));

        console.log("===== VALIDACION DE DTO =====");

        const resumenValido: ResumenPrestamoDTO = {
            id: 1,
            libro: "1984",
            usuario: "Ana",
            bibliotecario: "Roberto",
            estado: "Activo",
            fechaPrestamo: "2026-12-01T10:00:00.000Z",
            fechaLimiteDevolucion: "2026-12-08T10:00:00.000Z",
            plazoDias: 7,
            tarifaMultaDiaria: 2000
        };
        console.table({
            objeto: esObjeto(resumenValido),
            id: esEnteroPositivo(resumenValido.id),
            libro: esTextoNoVacio(resumenValido.libro),
            usuario: esTextoNoVacio(resumenValido.usuario),
            bibliotecario: esTextoNoVacio(resumenValido.bibliotecario),
            estado: esEstadoPrestamo(resumenValido.estado),
            fechaPrestamo: esFechaValida(resumenValido.fechaPrestamo),
            fechaLimiteDevolucion: esFechaValida(
                resumenValido.fechaLimiteDevolucion
            ),
            plazoDias: esEnteroPositivo(resumenValido.plazoDias),
            tarifaMultaDiaria: esEnteroNoNegativo(
                resumenValido.tarifaMultaDiaria
            ),
            resultadoCompleto: esResumenPrestamoDTO(resumenValido)
        });

        const datosExternos: unknown =
            JSON.parse(JSON.stringify(resumenValido));

        console.assert(
            esResumenPrestamoDTO(datosExternos)
        );

        if (esResumenPrestamoDTO(datosExternos)) {
            console.assert(datosExternos.id === 1);
            console.assert(datosExternos.libro === "1984");
            console.assert(datosExternos.plazoDias === 7);

            console.log(
                "DTO validado:",
                datosExternos.libro
            );
        }

        console.assert(
            !esResumenPrestamoDTO({
                ...resumenValido,
                id: "1"
            })
        );

        console.assert(
            !esResumenPrestamoDTO({
                ...resumenValido,
                libro: ""
            })
        );

        console.assert(
            !esResumenPrestamoDTO({
                ...resumenValido,
                estado: "Cancelado"
            })
        );

        console.assert(
            !esResumenPrestamoDTO({
                ...resumenValido,
                fechaPrestamo: "Fecha incorrecta"
            })
        );

        console.assert(
            !esResumenPrestamoDTO({
                ...resumenValido,
                plazoDias: -5
            })
        );

        console.assert(
            !esResumenPrestamoDTO({
                ...resumenValido,
                tarifaMultaDiaria: -100
            })
        );

        console.assert(
            esResumenPrestamoDTO({
                ...resumenValido,
                tarifaMultaDiaria: 0
            })
        );

        console.assert(
            !esResumenPrestamoDTO({
                id: 1,
                libro: "1984"
            })
        );

        console.assert(!esResumenPrestamoDTO(null));
        console.assert(!esResumenPrestamoDTO([]));
        console.assert(!esResumenPrestamoDTO("Hola"));

        console.log("===== ARREGLOS DESCONOCIDOS =====");

        const nombresDesconocidos: unknown = [
            "Ana",
            "Carlos",
            "Laura"
        ];

        console.assert(
            esArregloDe(nombresDesconocidos, esTexto)
        );

        if (esArregloDe(nombresDesconocidos, esTexto)) {
            const nombresMayuscula: string[] =
                nombresDesconocidos.map(
                    nombre => nombre.toUpperCase()
                );

            console.log(
                "Nombres validados:",
                nombresMayuscula
            );
        }

        console.assert(
            !esArregloDe(["Ana", 100], esTexto)
        );

        console.assert(!esArregloDe(null, esTexto));
        console.assert(!esArregloDe("Ana", esTexto));
        console.assert(esArregloDe([], esTexto));

        const textosFiltrados: string[] =
            filtrarPorTipo(
                ["Ana", 100, "Carlos", null],
                esTexto
            );

        console.assert(
            JSON.stringify(textosFiltrados) ===
            JSON.stringify(["Ana", "Carlos"])
        );

        console.log(
            "Textos filtrados:",
            textosFiltrados
        );

        const resumenFinalizado: ResumenPrestamoCompactoDTO = {
            ...resumenValido,
            id: 2,
            libro: "El principito",
            estado: "Finalizado"
        };

        const resumenesDesconocidos: unknown = [
            resumenValido,
            resumenFinalizado
        ];

        console.assert(
            esArregloDe(
                resumenesDesconocidos,
                esResumenPrestamoDTO
            )
        );

        console.assert(
            !esArregloDe(
                [
                    resumenValido,
                    { id: 3 }
                ],
                esResumenPrestamoDTO
            )
        );

        const resumenesFiltrados =
            filtrarPorTipo(
                [
                    resumenValido,
                    null,
                    resumenFinalizado,
                    { id: 3 }
                ],
                esResumenPrestamoDTO
            );

        console.assert(resumenesFiltrados.length === 2);

        console.log(
            "Resúmenes válidos:",
            resumenesFiltrados.length
        );

        console.log("===== INTEGRACION CON SERVICIO REPORTES =====");

        if (
            esArregloDe(
                resumenesDesconocidos,
                esResumenPrestamoDTO
            )
        ) {
            const cantidades =
                ServicioReportes.contabilizarPrestamosPorEstado(
                    resumenesDesconocidos
                );

            console.assert(cantidades.Activo === 1);
            console.assert(cantidades.Finalizado === 1);

            console.log(
                "Préstamos validados por estado:",
                cantidades
            );

            const compactos =
                ServicioReportes.obtenerResumenesCompactos(
                    resumenesDesconocidos
                );

            console.assert(compactos.length === 2);

            console.log(
                "Resúmenes compactos:",
                compactos.map(
                    resumen => resumen.libro
                )
            );
        } else {
            throw new Error(
                "Los datos externos no son válidos."
            );
        }

        console.log("===== FIN DEL EJERCICIO 56 =====");
    }

    {
        console.log("\n===== EJERCICIO 58 =====");

        const biblioteca = crearBibliotecaEnMemoria(
            58,
            "Biblioteca de importación"
        );

        const datosValidos: unknown = {
            id: 1,
            titulo: "  Clean Code  ",
            autor: "Robert C. Martin",
            disponible: false
        };

        const resultado =
            await ServicioImportacion.importarLibro(
                biblioteca,
                datosValidos
            );

        if (resultado.exito) {
            console.log("Libro importado:", resultado.datos.titulo);

            console.assert(resultado.datos instanceof Libro);
            console.assert(resultado.datos.estaDisponible());
            console.assert(resultado.datos.titulo === "Clean Code");

            console.assert(
                await biblioteca.buscarLibroPorId(1) === resultado.datos
            );
        } else {
            throw new Error(resultado.error);
        }

        const casosInvalidos = [
            {
                datos: null,
                error: "ESTRUCTURA_INVALIDA"
            },
            {
                datos: [],
                error: "ESTRUCTURA_INVALIDA"
            },
            {
                datos: "Libro",
                error: "ESTRUCTURA_INVALIDA"
            },
            {
                datos: {},
                error: "ID_INVALIDO"
            },
            {
                datos: { id: "2", titulo: "Libro", autor: "Autor" },
                error: "ID_INVALIDO"
            },
            {
                datos: { id: -1, titulo: "Libro", autor: "Autor" },
                error: "ID_INVALIDO"
            },
            {
                datos: { id: 1.5, titulo: "Libro", autor: "Autor" },
                error: "ID_INVALIDO"
            },
            {
                datos: { id: 0, titulo: "Libro", autor: "Autor" },
                error: "ID_INVALIDO"
            },
            {
                datos: { id: NaN, titulo: "Libro", autor: "Autor" },
                error: "ID_INVALIDO"
            },
            {
                datos: { id: 2, titulo: "   ", autor: "Autor" },
                error: "TITULO_INVALIDO"
            },
            {
                datos: { id: 2, titulo: null, autor: "Autor" },
                error: "TITULO_INVALIDO"
            },
            {
                datos: { id: 2, titulo: "Libro", autor: false },
                error: "AUTOR_INVALIDO"
            }
        ];

        for (const caso of casosInvalidos) {
            const cantidadAnterior =
                (await biblioteca.obtenerLibros()).length;

            const resultado =
                await ServicioImportacion.importarLibro(
                    biblioteca,
                    caso.datos
                );

            console.assert(
                !resultado.exito &&
                resultado.error === caso.error
            );

            console.assert(
                (await biblioteca.obtenerLibros()).length === cantidadAnterior
            );

            if (!resultado.exito) {
                console.log("Error detectado:", resultado.error);
            }
        }

        const duplicado =
            await ServicioImportacion.importarLibro(
                biblioteca,
                datosValidos
            );

        console.assert(
            !duplicado.exito &&
            duplicado.error === "LIBRO_DUPLICADO"
        );

        console.log("Registro duplicado:", duplicado.exito);

        const jsonValido = JSON.stringify({
            id: 2,
            titulo: "Refactoring",
            autor: "Martin Fowler"
        });

        const importacionJson =
            await ServicioImportacion.importarLibroDesdeJson(
                biblioteca,
                jsonValido
            );

        console.assert(importacionJson.exito);

        if (importacionJson.exito) {
            console.log(
                "Importado desde JSON:",
                importacionJson.datos.titulo
            );
        }

        const jsonInvalido = '{"id": 3,';

        const resultadoJsonInvalido =
            await ServicioImportacion.importarLibroDesdeJson(
                biblioteca,
                jsonInvalido
            );

        console.assert(
            !resultadoJsonInvalido.exito &&
            resultadoJsonInvalido.error === "JSON_INVALIDO"
        );

        console.log("JSON inválido:", resultadoJsonInvalido.exito);

        const jsonNull = procesarJson("null");

        console.assert(
            jsonNull.exito &&
            jsonNull.datos === null
        );

        const importacionNull =
            await ServicioImportacion.importarLibroDesdeJson(
                biblioteca,
                "null"
            );

        console.assert(
            !importacionNull.exito &&
            importacionNull.error === "ESTRUCTURA_INVALIDA"
        );

        const libroAnterior =
            await biblioteca.buscarLibroPorId(1);

        console.assert(libroAnterior?.estaDisponible());

        console.assert(
            (await biblioteca.obtenerLibros()).length === 2
        );

        console.log(
            "Total de libros registrados:",
            (await biblioteca.obtenerLibros()).length
        );

        console.log("===== FIN EJERCICIO 58 =====");
    }

    {
        console.log("\n===== EJERCICIO 59 =====");

        const datos: unknown = {
            id: 1,
            titulo: "  Clean Architecture  ",
            autor: "  Robert C. Martin  "
        };

        const validacion = validarDatosLibro(datos);

        if (validacion.exito) {
            console.log("Validación independiente:", validacion.datos);

            console.assert(
                validacion.datos.titulo === "Clean Architecture"
            );

            console.assert(
                validacion.datos.autor === "Robert C. Martin"
            );
        } else {
            throw new Error(validacion.error);
        }

        const casosInvalidos = [
            { datos: null, error: "ESTRUCTURA_INVALIDA" },
            { datos: [], error: "ESTRUCTURA_INVALIDA" },
            { datos: {}, error: "ID_INVALIDO" },
            {
                datos: { id: 0, titulo: "Libro", autor: "Autor" },
                error: "ID_INVALIDO"
            },
            {
                datos: {
                    id: Number.MAX_SAFE_INTEGER + 1,
                    titulo: "Libro",
                    autor: "Autor"
                },
                error: "ID_INVALIDO"
            },
            {
                datos: { id: 2, titulo: " ", autor: "Autor" },
                error: "TITULO_INVALIDO"
            },
            {
                datos: { id: 2, titulo: "Libro", autor: null },
                error: "AUTOR_INVALIDO"
            }
        ];

        for (const caso of casosInvalidos) {
            const resultado = validarDatosLibro(caso.datos);

            console.assert(
                !resultado.exito &&
                resultado.error === caso.error
            );

            if (!resultado.exito) {
                console.log("Error detectado:", resultado.error);
            }
        }

        const validacionAnterior =
            ServicioImportacion.validarDatosLibro(datos);

        console.assert(
            JSON.stringify(validacion) ===
            JSON.stringify(validacionAnterior)
        );

        console.log("Compatibilidad conservada");

        const biblioteca = crearBibliotecaEnMemoria(
            59,
            "Biblioteca SRP"
        );

        const importacion =
            await ServicioImportacion.importarLibro(
                biblioteca,
                datos
            );

        if (importacion.exito) {
            console.assert(importacion.datos instanceof Libro);
            console.assert(importacion.datos.estaDisponible());

            console.assert(
                await biblioteca.buscarLibroPorId(1) === importacion.datos
            );

            console.log("Libro importado:", importacion.datos.titulo);
        } else {
            throw new Error(importacion.error);
        }

        const duplicado =
            await ServicioImportacion.importarLibro(
                biblioteca,
                datos
            );

        console.assert(
            !duplicado.exito &&
            duplicado.error === "LIBRO_DUPLICADO"
        );

        const importacionInvalida =
            await ServicioImportacion.importarLibro(
                biblioteca,
                null
            );

        console.assert(!importacionInvalida.exito);
        console.assert(await biblioteca.consultarCantidadLibros() === 1);

        const importacionJson =
            await ServicioImportacion.importarLibroDesdeJson(
                biblioteca,
                '{"id":2,"titulo":"Refactoring","autor":"Martin Fowler"}'
            );

        console.assert(importacionJson.exito);

        const jsonInvalido =
            await ServicioImportacion.importarLibroDesdeJson(
                biblioteca,
                '{"id":'
            );

        console.assert(
            !jsonInvalido.exito &&
            jsonInvalido.error === "JSON_INVALIDO"
        );

        console.assert(await biblioteca.consultarCantidadLibros() === 2);

        console.log(
            "Total de libros:",
            await biblioteca.consultarCantidadLibros()
        );

        console.log("===== FIN EJERCICIO 59 =====");
    }

    {
        console.log("\n===== EJERCICIO 60 =====");

        const estudiante = new PoliticaEstudiante();
        const investigador = new PoliticaInvestigador();
        const regular = new PoliticaRegular();
        const miembro = new PoliticaMiembro();

        const politicas: PoliticaPrestamo[] = [
            regular,
            miembro,
            estudiante,
            investigador
        ];

        for (const politica of politicas) {
            console.log(
                politica.obtenerMaxPrestamosActivos(),
                politica.obtenerPlazoPrestamo(),
                politica.obtenerTarifaMultaDiaria()
            );
        }

        const extendida = new PoliticaPlazoExtendido(
            estudiante,
            10
        );

        console.assert(
            extendida.obtenerMaxPrestamosActivos() === 5
        );

        console.assert(
            extendida.obtenerPlazoPrestamo() === 31
        );

        console.assert(
            extendida.obtenerTarifaMultaDiaria() === 1000
        );

        console.assert(
            estudiante.obtenerPlazoPrestamo() === 21
        );

        console.log(
            "Plazo extendido:",
            extendida.obtenerPlazoPrestamo()
        );

        const dobleExtension = new PoliticaPlazoExtendido(
            extendida,
            5
        );

        console.assert(
            dobleExtension.obtenerPlazoPrestamo() === 36
        );

        console.log(
            "Doble extensión:",
            dobleExtension.obtenerPlazoPrestamo()
        );

        const usuario = new Usuario(
            60,
            "Ana",
            extendida,
            investigador
        );

        console.assert(
            usuario.obtenerMaxPrestamosActivos() === 5
        );

        console.assert(usuario.obtenerPlazoPrestamo() === 31);

        for (let i = 0; i < 5; i++) {
            console.assert(usuario.registrarPrestamo());
        }

        console.assert(!usuario.registrarPrestamo());

        const evaluacion = usuario.evaluarSolicitudPrestamo();

        console.assert(
            !evaluacion.exito &&
            evaluacion.error === "LIMITE_PRESTAMOS_ALCANZADO"
        );

        console.log(
            "Préstamos activos:",
            usuario.consultarPrestamosActivos()
        );

        console.log(
            "Puede solicitar préstamo:",
            usuario.puedeSolicitarPrestamo()
        );

        const membresia = new Membresia(60, "Ana", 12);

        console.assert(usuario.asignarMembresia(membresia));

        console.assert(
            usuario.obtenerMaxPrestamosActivos() === 8
        );

        console.assert(usuario.obtenerPlazoPrestamo() === 30);
        console.assert(usuario.obtenerTarifaMultaDiaria() === 500);
        console.assert(usuario.puedeSolicitarPrestamo());

        console.log(
            "Nuevo límite:",
            usuario.obtenerMaxPrestamosActivos()
        );

        console.assert(membresia.desactivar());
        console.assert(!usuario.puedeSolicitarPrestamo());

        for (const dias of [0, -5, 2.5, NaN, Infinity]) {
            let errorDetectado = false;

            try {
                new PoliticaPlazoExtendido(regular, dias);
            } catch {
                errorDetectado = true;
            }

            console.assert(errorDetectado);

            console.log("Extensión inválida:", dias);
        }

        const usuarioRegular = crearUsuario(61, "Carlos");

        console.assert(
            usuarioRegular.obtenerMaxPrestamosActivos() === 3
        );

        console.assert(
            usuarioRegular.obtenerPlazoPrestamo() === 7
        );

        console.assert(
            usuarioRegular.obtenerTarifaMultaDiaria() === 2000
        );

        console.log("Compatibilidad conservada");

        console.log("===== FIN EJERCICIO 60 =====");
    }
    {
        console.log("\n===== EJERCICIO 61 =====");

        const regular = new PoliticaRegular();
        const miembro = new PoliticaMiembro();

        const politicas: PoliticaPrestamo[] = [
            regular,
            miembro,
            new PoliticaEstudiante(),
            new PoliticaInvestigador(),
            new PoliticaConfigurable(),
            new PoliticaPlazoExtendido(regular, 10)
        ];

        for (const politica of politicas) {
            const resultado = validarContratoPolitica(politica);

            console.assert(resultado.exito);

            console.log(
                politica.constructor.name,
                resultado.exito
            );
        }

        const politicaInvalida: PoliticaPrestamo = {
            obtenerMaxPrestamosActivos: () => -5,
            obtenerPlazoPrestamo: () => 7,
            obtenerTarifaMultaDiaria: () => 2000
        };

        const politicaPlazoInvalido: PoliticaPrestamo = {
            obtenerMaxPrestamosActivos: () => 3,
            obtenerPlazoPrestamo: () => 0,
            obtenerTarifaMultaDiaria: () => 2000
        };

        const politicaTarifaInvalida: PoliticaPrestamo = {
            obtenerMaxPrestamosActivos: () => 3,
            obtenerPlazoPrestamo: () => 7,
            obtenerTarifaMultaDiaria: () => -1000
        };

        const politicaConExcepcion: PoliticaPrestamo = {
            obtenerMaxPrestamosActivos: () => 3,
            obtenerPlazoPrestamo: () => {
                throw new Error("Operación no soportada");
            },
            obtenerTarifaMultaDiaria: () => 2000
        };

        const casosInvalidos = [
            {
                politica: politicaInvalida,
                error: "LIMITE_INVALIDO"
            },
            {
                politica: politicaPlazoInvalido,
                error: "PLAZO_INVALIDO"
            },
            {
                politica: politicaTarifaInvalida,
                error: "TARIFA_INVALIDA"
            },
            {
                politica: politicaConExcepcion,
                error: "ERROR_EJECUCION_POLITICA"
            }
        ];

        for (const caso of casosInvalidos) {
            const resultado =
                validarContratoPolitica(caso.politica);

            console.assert(
                !resultado.exito &&
                resultado.error === caso.error
            );

            if (!resultado.exito) {
                console.log("Error detectado:", resultado.error);
            }
        }

        const politicaSinMulta = new PoliticaConfigurable({
            tarifaMultaDiaria: 0
        });

        console.assert(
            validarContratoPolitica(politicaSinMulta).exito
        );

        console.log("Tarifa cero permitida");

        for (const limite of [NaN, Infinity, 1.5, 0]) {
            const politica: PoliticaPrestamo = {
                obtenerMaxPrestamosActivos: () => limite,
                obtenerPlazoPrestamo: () => 7,
                obtenerTarifaMultaDiaria: () => 2000
            };

            console.assert(
                !validarContratoPolitica(politica).exito
            );
        }

        let usuarioInvalidoRechazado = false;

        try {
            new Usuario(61, "Ana", politicaInvalida, miembro);
        } catch (error: unknown) {
            usuarioInvalidoRechazado = true;

            if (error instanceof Error) {
                console.log(error.message);
            }
        }

        console.assert(usuarioInvalidoRechazado);

        let miembroInvalidoRechazado = false;

        try {
            new Usuario(62, "Carlos", regular, politicaConExcepcion);
        } catch {
            miembroInvalidoRechazado = true;
        }

        console.assert(miembroInvalidoRechazado);

        const usuario = new Usuario(
            63,
            "Laura",
            new PoliticaEstudiante(),
            miembro
        );

        console.assert(usuario.puedeSolicitarPrestamo());

        console.assert(usuario.registrarPrestamo());

        console.assert(
            usuario.consultarPrestamosActivos() === 1
        );

        console.assert(
            usuario.obtenerMaxPrestamosActivos() === 5
        );

        console.assert(usuario.obtenerPlazoPrestamo() === 21);

        console.log("Usuario válido:", usuario.nombre);

        console.log("Préstamos activos:",
            usuario.consultarPrestamosActivos()
        );

        console.log("===== FIN EJERCICIO 61 =====");
    }
    {
        console.log("\n===== EJERCICIO 62 =====");

        const multa1 = new Multa(6201, 10000);
        const multa2 = new Multa(6202, 5000);

        console.assert(
            ServicioEntidades.calcularSaldoTotal([
                multa1,
                multa2
            ]) === 15000
        );

        const saldoExterno: ConsultableSaldo = {
            getSaldo: () => 2000
        };

        const total = ServicioEntidades.calcularSaldoTotal([
            multa1,
            multa2,
            saldoExterno
        ]);

        console.assert(total === 17000);

        console.log("Saldo total:", total);

        console.assert(
            ServicioEntidades.calcularSaldoTotal([]) === 0
        );

        const pagoPendiente: ConsultablePago = {
            estaPagada: () => false
        };

        const pagoCompletado: ConsultablePago = {
            estaPagada: () => true
        };

        const pendientes =
            ServicioEntidades.obtenerPagosPendientes([
                pagoPendiente,
                pagoCompletado
            ]);

        console.assert(pendientes.length === 1);
        console.assert(pendientes[0] === pagoPendiente);

        console.log("Pagos pendientes:", pendientes.length);

        const receptorAbono: Abonable = {
            abonar: monto => monto > 0
        };

        console.assert(
            ServicioEntidades.procesarAbono(
                receptorAbono,
                1000
            )
        );

        console.assert(
            !ServicioEntidades.procesarAbono(
                receptorAbono,
                -1000
            )
        );

        console.assert(
            ServicioEntidades.procesarAbono(multa1, 3000)
        );

        console.assert(multa1.getSaldo() === 7000);

        console.assert(
            !ServicioEntidades.procesarAbono(multa1, 8000)
        );

        console.assert(multa1.getSaldo() === 7000);

        console.log("Saldo después del abono:", multa1.getSaldo());

        const estadoActivo: ConsultableEstado = {
            estaActivo: () => true
        };

        const estadoInactivo: ConsultableEstado = {
            estaActivo: () => false
        };

        const activos = ServicioEntidades.obtenerActivos([
            estadoActivo,
            estadoInactivo
        ]);

        console.assert(activos.length === 1);

        console.log("Estados activos:", activos.length);

        const membresia = new Membresia(6201, "Ana", 12);

        console.assert(
            ServicioEntidades.obtenerActivos([membresia]).length === 1
        );

        console.assert(
            ServicioEntidades.desactivarTodos([membresia]) === 1
        );

        console.assert(!membresia.estaActiva());

        console.assert(
            ServicioEntidades.activarTodos([membresia]) === 1
        );

        console.assert(membresia.estaActiva());

        const libro = new Libro(6201, "Clean Code", "Robert Martin");
        const usuario = crearUsuario(6201, "Carlos");
        const bibliotecario = new Bibliotecario(6201, "Laura");

        const prestamo = new Prestamo(
            6201,
            libro,
            usuario,
            new Date(),
            bibliotecario
        );

        const prestamosActivos =
            ServicioEntidades.obtenerActivos([prestamo]);

        console.assert(prestamosActivos.length === 1);
        console.assert(prestamosActivos[0] === prestamo);

        console.log("Préstamos activos:", prestamosActivos.length);

        console.log("Compatibilidad conservada");
        console.log("===== FIN EJERCICIO 62 =====");

        {
            console.log("\n===== EJERCICIO 63 =====");

            const biblioteca = crearBibliotecaEnMemoria(63, "Biblioteca DIP");

            const repositorio = new RepositorioLibrosMemoria();

            const datos = {
                id: 1,
                titulo: "Clean Architecture",
                autor: "Robert Martin"
            };

            const registros: RegistrableLibro[] = [
                biblioteca,
                repositorio
            ];

            for (const registro of registros) {
                const resultado =
                    await ServicioImportacion.importarLibro(registro, datos);

                console.assert(resultado.exito);
                console.assert(await registro.existeLibro(1));

                if (resultado.exito) {
                    console.assert(resultado.datos instanceof Libro);
                    console.assert(resultado.datos.estaDisponible());

                    console.log(
                        "Libro importado:",
                        resultado.datos.titulo
                    );
                }

                const duplicado =
                    await ServicioImportacion.importarLibro(registro, datos);

                console.assert(
                    !duplicado.exito &&
                    duplicado.error === "LIBRO_DUPLICADO"
                );

                const invalido =
                    await ServicioImportacion.importarLibro(registro, null);

                console.assert(
                    !invalido.exito &&
                    invalido.error === "ESTRUCTURA_INVALIDA"
                );
            }

            console.assert(await biblioteca.consultarCantidadLibros() === 1);
            console.assert(await repositorio.consultarCantidadLibros() === 1);

            const json = JSON.stringify({
                id: 2,
                titulo: "Refactoring",
                autor: "Martin Fowler"
            });

            const importacionJson =
                await ServicioImportacion.importarLibroDesdeJson(
                    repositorio,
                    json
                );

            console.assert(importacionJson.exito);

            console.assert(
                await repositorio.consultarCantidadLibros() === 2
            );

            console.assert(
                (await repositorio.buscarLibroPorId(2))?.titulo === "Refactoring"
            );

            console.assert(!await biblioteca.existeLibro(2));

            console.assert(
                await repositorio.buscarLibroPorId(999) === undefined
            );

            console.assert(
                !await repositorio.registrarLibro(
                    new Libro(1, "Otro libro", "Otro autor")
                )
            );

            console.assert(
                (await repositorio.buscarLibroPorId(1))?.titulo ===
                "Clean Architecture"
            );

            const registroConFallo: RegistrableLibro = {
                existeLibro: async () => false,
                registrarLibro: async () => false
            };

            const resultadoFallido =
                await ServicioImportacion.importarLibro(
                    registroConFallo,
                    datos
                );

            console.assert(
                !resultadoFallido.exito &&
                resultadoFallido.error === "ERROR_REGISTRO"
            );

            if (!resultadoFallido.exito) {
                console.log("Error simulado:", resultadoFallido.error);
            }

            console.log(
                "Libros en biblioteca:",
                await biblioteca.consultarCantidadLibros()
            );

            console.log(
                "Libros en repositorio:",
                await repositorio.consultarCantidadLibros()
            );

            console.log("Compatibilidad conservada");
            console.log("===== FIN EJERCICIO 63 =====");
        }
    }

    {
        console.log("Pruebas 64.4.1 - Validaciones genéricas");

        console.assert(esEnteroPositivo(1));
        console.assert(!esEnteroPositivo(0));
        console.assert(!esEnteroPositivo(-1));
        console.assert(!esEnteroPositivo(1.5));
        console.assert(!esEnteroPositivo(NaN));
        console.assert(!esEnteroPositivo(Infinity));
        console.assert(!esEnteroPositivo(Number.MAX_SAFE_INTEGER + 1));

        console.assert(esEnteroNoNegativo(0));
        console.assert(esEnteroNoNegativo(1));
        console.assert(!esEnteroNoNegativo(-1));
        console.assert(!esEnteroNoNegativo(1.5));

        console.assert(esTextoNoVacio("Pedro"));
        console.assert(!esTextoNoVacio(""));
        console.assert(!esTextoNoVacio("   "));

        console.assert(esFechaValida(new Date()));
        console.assert(!esFechaValida(new Date("invalida")));
        console.assert(!esFechaValida("2026-12-07"));
        console.assert(!esFechaValida(null));
    }
    {
        console.log("Pruebas 64.4.1 - Multas");

        const multa = new Multa(1, 10000);

        console.assert(!multa.abonar(0));
        console.assert(!multa.abonar(-1000));
        console.assert(!multa.abonar(1000.5));
        console.assert(!multa.abonar(Infinity));
        console.assert(!multa.abonar(15000));

        console.assert(multa.getSaldo() === 10000);

        console.assert(multa.abonar(4000));
        console.assert(multa.getSaldo() === 6000);

        console.assert(multa.abonar(6000));
        console.assert(multa.estaPagada());
        console.assert(multa.getSaldo() === 0);

        console.assert(!multa.abonar(1000));
    }
    {
        console.log("Pruebas 64.4.1 - Políticas");

        const politica = new PoliticaConfigurable();

        console.assert(!politica.actualizarConfiguracion({
            maxPrestamosActivos: 0
        }));

        console.assert(!politica.actualizarConfiguracion({
            plazoPrestamo: 0
        }));

        console.assert(!politica.actualizarConfiguracion({
            tarifaMultaDiaria: -1000
        }));

        console.assert(politica.obtenerMaxPrestamosActivos() === 3);
        console.assert(politica.obtenerPlazoPrestamo() === 7);
        console.assert(politica.obtenerTarifaMultaDiaria() === 2000);

        console.assert(politica.actualizarConfiguracion({
            tarifaMultaDiaria: 0
        }));

        console.assert(politica.obtenerTarifaMultaDiaria() === 0);

        politica.restablecerConfiguracion();

        console.assert(politica.obtenerTarifaMultaDiaria() === 2000);
    }

    {
        console.log("Pruebas 64.4.1 - Vencimiento");

        const libro = new Libro(1, "1984", "George Orwell");
        const usuario = crearUsuario(1, "Ana");
        const bibliotecario = new Bibliotecario(1, "Roberto");

        const fechaPrestamo = new Date("2026-11-20T10:00:00Z");

        const prestamo = new Prestamo(
            1,
            libro,
            usuario,
            fechaPrestamo,
            bibliotecario
        );

        const fechaLimite = prestamo.getFechaLimiteDevolucion();

        const fechaPosterior = new Date(
            fechaLimite.getTime() + 1
        );

        const fechaAnterior = new Date(
            fechaPrestamo.getTime() - 1
        );

        console.assert(!prestamo.estaVencido(fechaPrestamo));
        console.assert(!prestamo.estaVencido(fechaLimite));
        console.assert(prestamo.estaVencido(fechaPosterior));

        console.assert(
            prestamo.calcularDiasRetraso(fechaLimite) === 0
        );

        console.assert(
            prestamo.calcularDiasRetraso(fechaPosterior) === 1
        );

        let errorDetectado = false;

        try {
            prestamo.estaVencido(fechaAnterior);
        } catch {
            errorDetectado = true;
        }

        console.assert(errorDetectado);

        console.assert(
            prestamo.finalizar(fechaPosterior, "Bueno")
        );

        console.assert(!prestamo.estaVencido(fechaPosterior));
    }
    {
        console.log("Pruebas 64.4.1 - Consultas colectivas");

        const registro = new RegistroPrestamos();
        const usuario = crearUsuario(1, "Ana");
        const bibliotecario = new Bibliotecario(1, "Roberto");

        const prestamo1 = new Prestamo(
            1,
            new Libro(1, "1984", "George Orwell"),
            usuario,
            new Date("2026-11-01T10:00:00Z"),
            bibliotecario
        );

        const prestamo2 = new Prestamo(
            2,
            new Libro(2, "El principito", "Antoine de Saint-Exupéry"),
            usuario,
            new Date("2026-11-15T10:00:00Z"),
            bibliotecario
        );

        registro.registrarPrestamo(prestamo1);
        registro.registrarPrestamo(prestamo2);

        const fechaReferencia =
            new Date("2026-11-10T10:00:00Z");

        const vencidos =
            registro.obtenerPrestamosVencidos(fechaReferencia);

        console.assert(vencidos.length === 1);
        console.assert(vencidos[0]?.id === 1);

        console.assert(
            registro.existenPrestamosVencidos(fechaReferencia)
        );

        console.assert(
            !registro.existenPrestamosVencidos(
                new Date("2026-10-01T10:00:00Z")
            )
        );

        console.assert(
            registro.obtenerPrestamosVencidos(
                new Date("2026-10-01T10:00:00Z")
            ).length === 0
        );

        const registroVacio = new RegistroPrestamos();

        let errorDetectado = false;

        try {
            registroVacio.obtenerPrestamosVencidos(
                new Date("invalida")
            );
        } catch {
            errorDetectado = true;
        }

        console.assert(errorDetectado);

        errorDetectado = false;

        try {
            registroVacio.existenPrestamosVencidos(
                new Date("invalida")
            );
        } catch {
            errorDetectado = true;
        }

        console.assert(errorDetectado);
    }
    {
        console.log("Pruebas 64.4.1 - Invariantes economicas");

        const libro = new Libro(1, "1984", "George Orwell");
        const bibliotecario = new Bibliotecario(1, "Roberto");
        const fecha = new Date("2026-11-20T10:00:00Z");

        function crearPolitica(
            plazo: number,
            tarifa: number
        ): PoliticaPrestamo {
            return {
                obtenerMaxPrestamosActivos: () => 3,
                obtenerPlazoPrestamo: () => plazo,
                obtenerTarifaMultaDiaria: () => tarifa
            };
        }

        function rechazaCondiciones(
            plazo: number,
            tarifa: number
        ): boolean {
            let plazoActual = 7;
            let tarifaActual = 2000;

            const politica: PoliticaPrestamo = {
                obtenerMaxPrestamosActivos: () => 3,
                obtenerPlazoPrestamo: () => plazoActual,
                obtenerTarifaMultaDiaria: () => tarifaActual
            };

            const usuario = new Usuario(
                1,
                "Ana",
                politica,
                politica
            );

            plazoActual = plazo;
            tarifaActual = tarifa;

            try {
                new Prestamo(
                    1,
                    libro,
                    usuario,
                    fecha,
                    bibliotecario
                );

                return false;
            } catch {
                return true;
            }
        }
        console.assert(rechazaCondiciones(-7, 2000));
        console.assert(rechazaCondiciones(0, 2000));
        console.assert(rechazaCondiciones(1.5, 2000));
        console.assert(rechazaCondiciones(7, -2000));
        console.assert(rechazaCondiciones(7, 2000.5));
        console.assert(rechazaCondiciones(7, Infinity));

        const politicaSinMulta = crearPolitica(7, 0);

        const usuario = new Usuario(
            2,
            "Carlos",
            politicaSinMulta,
            politicaSinMulta
        );

        const prestamo = new Prestamo(
            2,
            libro,
            usuario,
            fecha,
            bibliotecario
        );

        const fechaReferencia =
            new Date("2026-12-01T10:00:00Z");

        console.assert(prestamo.tarifaMultaDiaria === 0);
        console.assert(prestamo.plazoDias === 7);
        console.assert(prestamo.estaVencido(fechaReferencia));
        console.assert(prestamo.calcularDiasRetraso(fechaReferencia) === 4);
        console.assert(prestamo.calcularMultaRetraso(fechaReferencia) === 0);
    }
    {
        console.log("Pruebas 64.4.2 - Libro");

        const libro = new Libro(40, "  Dune  ", "  Frank Herbert  ");

        console.assert(libro.id === 40);
        console.assert(libro.titulo === "Dune");
        console.assert(libro.autor === "Frank Herbert");
        console.assert(
            libro.obtenerDescripcion() ===
            "ID: 40 | Título: Dune | Autor: Frank Herbert | Estado: Disponible"
        );

        let errorDetectado = false;

        try {
            new Libro(NaN, "Dune", "Frank Herbert");
        } catch {
            errorDetectado = true;
        }

        console.assert(errorDetectado);
    }
    {
        console.log("Pruebas 64.4.3 - Membresía y plazo extendido");

        const membresia = new Membresia(50, "Laura", 6);

        console.assert(membresia.renovar(Number.MAX_SAFE_INTEGER) === false);
        console.assert(membresia.getMesesVigencia() === 6);
        console.assert(membresia.renovar(2) === true);
        console.assert(membresia.getMesesVigencia() === 8);

        const politicaDefectuosa: PoliticaPrestamo = {
            obtenerMaxPrestamosActivos: () => 3,
            obtenerPlazoPrestamo: () => -10,
            obtenerTarifaMultaDiaria: () => 500
        };

        const extendida = new PoliticaPlazoExtendido(politicaDefectuosa, 3);

        let errorDetectado = false;

        try {
            extendida.obtenerPlazoPrestamo();
        } catch {
            errorDetectado = true;
        }

        console.assert(errorDetectado);

        errorDetectado = false;

        try {
            new PoliticaPlazoExtendido(politicaDefectuosa, 0);
        } catch {
            errorDetectado = true;
        }

        console.assert(errorDetectado);
    }
    {
        console.log("Pruebas 64.4.4 - Catálogo");

        const catalogo = new Catalogo("  General  ", new RepositorioLibrosMemoria());

        console.assert(catalogo.nombre === "General");

        let mensajeError = "";

        try {
            new Catalogo(undefined as unknown as string, new RepositorioLibrosMemoria());
        } catch (error) {
            if (error instanceof Error) {
                mensajeError = error.message;
            }
        }

        console.assert(
            mensajeError === "El nombre del catálogo es obligatorio."
        );
    }
    {
        console.log("Pruebas 64.5 - Conversores de préstamos");

        const politica = new PoliticaConfigurable();
        const usuario = new Usuario(70, "Elena", politica, politica);
        const bibliotecario = new Bibliotecario(71, "Mario");
        const libro = new Libro(72, "Rayuela", "Julio Cortázar");
        const fecha = new Date("2026-12-01T10:00:00.000Z");

        const prestamo = new Prestamo(73, libro, usuario, fecha, bibliotecario);

        const resumen = convertirPrestamoAResumen(prestamo);

        console.assert(resumen.id === 73);
        console.assert(resumen.libro === "Rayuela");
        console.assert(resumen.usuario === "Elena");
        console.assert(resumen.bibliotecario === "Mario");
        console.assert(resumen.estado === "Activo");
        console.assert(resumen.fechaPrestamo === "2026-12-01T10:00:00.000Z");

        let mensajeError = "";

        try {
            convertirPrestamoAReporteDevolucion(prestamo);
        } catch (error) {
            if (error instanceof Error) {
                mensajeError = error.message;
            }
        }

        console.assert(mensajeError === "El préstamo debe estar finalizado.");
    }
    {
        console.log("Pruebas 64.6 - Biblioteca");

        const biblioteca = crearBibliotecaEnMemoria(80, "  Central  ");

        console.assert(biblioteca.nombre === "Central");

        let mensajeError = "";

        try {
            crearBibliotecaEnMemoria(0, "Sin ID");
        } catch (error) {
            if (error instanceof Error) {
                mensajeError = error.message;
            }
        }

        console.assert(mensajeError === "El ID debe ser un entero positivo.");

        mensajeError = "";

        try {
            crearBibliotecaEnMemoria(81, 42 as unknown as string);
        } catch (error) {
            if (error instanceof Error) {
                mensajeError = error.message;
            }
        }

        console.assert(
            mensajeError === "El nombre de la biblioteca es obligatorio."
        );

        const resultadoFechaInvalida = await biblioteca.realizarPrestamoDetallado(
            82, 83, 84, 85, new Date("fecha inválida")
        );

        console.assert(
            !resultadoFechaInvalida.exito &&
            resultadoFechaInvalida.error === "FECHA_INVALIDA"
        );

        const resultadoNoFecha = await biblioteca.realizarPrestamoDetallado(
            82, 83, 84, 85, "2026-12-01" as unknown as Date
        );

        console.assert(
            !resultadoNoFecha.exito &&
            resultadoNoFecha.error === "FECHA_INVALIDA"
        );
    }
    {
        console.log("Pruebas 64.7 - Membresía de usuario");

        const politica = new PoliticaConfigurable();
        const usuario = new Usuario(90, "Ana", politica, politica);
        const membresia = new Membresia(90, "  Ana  ", 6);

        console.assert(membresia.titular === "Ana");
        console.assert(usuario.asignarMembresia(membresia) === true);

        const otroUsuario = new Usuario(91, "Luis", politica, politica);


        console.assert(otroUsuario.asignarMembresia(new Membresia(91, "Ana", 6)) === false);
    }
    {
        console.log("Pruebas 65.1 - Tipos de política");

        console.assert(esTipoPolitica("Regular"));
        console.assert(esTipoPolitica("Miembro"));
        console.assert(esTipoPolitica("Estudiante"));
        console.assert(esTipoPolitica("Investigador"));

        console.assert(!esTipoPolitica("estudiante"));
        console.assert(!esTipoPolitica(" Estudiante "));
        console.assert(!esTipoPolitica("Configurable"));
        console.assert(!esTipoPolitica(""));
        console.assert(!esTipoPolitica(1));
        console.assert(!esTipoPolitica(null));
        console.assert(!esTipoPolitica(undefined));
    }
    {
        console.log("Pruebas 65.2 - Fábrica de políticas");

        console.assert(crearPolitica("Regular") instanceof PoliticaRegular);
        console.assert(crearPolitica("Miembro") instanceof PoliticaMiembro);
        console.assert(crearPolitica("Estudiante") instanceof PoliticaEstudiante);
        console.assert(crearPolitica("Investigador") instanceof PoliticaInvestigador);

        for (const tipo of TIPOS_POLITICA) {
            console.assert(validarContratoPolitica(crearPolitica(tipo)).exito);
        }

        const tipoRecibido: unknown = JSON.parse('"Investigador"');

        console.assert(esTipoPolitica(tipoRecibido));

        if (esTipoPolitica(tipoRecibido)) {
            const politica = crearPolitica(tipoRecibido);

            console.assert(politica.obtenerMaxPrestamosActivos() === 8);
            console.assert(politica.obtenerPlazoPrestamo() === 30);
            console.assert(politica.obtenerTarifaMultaDiaria() === 500);
        }

        let mensajeError = "";

        try {
            crearPolitica("Docente" as unknown as TipoPolitica);
        } catch (error: unknown) {
            if (error instanceof Error) {
                mensajeError = error.message;
            }
        }

        console.assert(mensajeError === "Tipo de política desconocido: Docente");
    }
    {
        console.log("Pruebas 65.3 - Perfiles de usuario");

        console.assert(esPerfilUsuario("Regular"));
        console.assert(esPerfilUsuario("Estudiante"));
        console.assert(esPerfilUsuario("Investigador"));

        console.assert(!esPerfilUsuario("Miembro"));
        console.assert(!esPerfilUsuario("investigador"));
        console.assert(!esPerfilUsuario(" Regular "));
        console.assert(!esPerfilUsuario(""));
        console.assert(!esPerfilUsuario(3));
        console.assert(!esPerfilUsuario(null));
        console.assert(!esPerfilUsuario(undefined));
    }
    {
        console.log("Pruebas 65.4 - Fábrica de usuarios");

        const regular = crearUsuarioPorPerfil(100, "Ana", "Regular");
        const estudiante = crearUsuarioPorPerfil(101, "Carlos", "Estudiante");
        const investigador = crearUsuarioPorPerfil(102, "Laura", "Investigador");

        console.assert(regular.obtenerMaxPrestamosActivos() === 3);
        console.assert(regular.obtenerPlazoPrestamo() === 7);
        console.assert(regular.obtenerTarifaMultaDiaria() === 2000);

        console.assert(estudiante.obtenerMaxPrestamosActivos() === 5);
        console.assert(estudiante.obtenerPlazoPrestamo() === 21);
        console.assert(estudiante.obtenerTarifaMultaDiaria() === 1000);

        console.assert(investigador.obtenerMaxPrestamosActivos() === 8);
        console.assert(investigador.obtenerPlazoPrestamo() === 30);
        console.assert(investigador.obtenerTarifaMultaDiaria() === 500);

        console.assert(regular.asignarMembresia(new Membresia(100, "Ana", 6)));
        console.assert(estudiante.asignarMembresia(new Membresia(101, "Carlos", 6)));
        console.assert(investigador.asignarMembresia(new Membresia(102, "Laura", 6)));

        console.assert(regular.obtenerMaxPrestamosActivos() === 3);
        console.assert(regular.obtenerPlazoPrestamo() === 15);
        console.assert(regular.obtenerTarifaMultaDiaria() === 1000);

        console.assert(estudiante.obtenerMaxPrestamosActivos() === 5);
        console.assert(estudiante.obtenerPlazoPrestamo() === 21);
        console.assert(estudiante.obtenerTarifaMultaDiaria() === 1000);

        console.assert(investigador.obtenerMaxPrestamosActivos() === 8);
        console.assert(investigador.obtenerPlazoPrestamo() === 30);
        console.assert(investigador.obtenerTarifaMultaDiaria() === 500);

        let mensajePerfil = "";

        try {
            crearUsuarioPorPerfil(103, "Elena", "Miembro" as unknown as PerfilUsuario);
        } catch (error: unknown) {
            if (error instanceof Error) {
                mensajePerfil = error.message;
            }
        }

        console.assert(mensajePerfil === "Perfil de usuario desconocido: Miembro");

        let mensajeId = "";

        try {
            crearUsuarioPorPerfil(0, "Elena", "Regular");
        } catch (error: unknown) {
            if (error instanceof Error) {
                mensajeId = error.message;
            }
        }

        console.assert(mensajeId === "El ID debe ser un entero positivo.");
    }
    {
        console.log("Pruebas 66.1 - Configuración predeterminada regular");

        const regular = new PoliticaRegular();
        const configurable = new PoliticaConfigurable();

        console.assert(configurable.obtenerMaxPrestamosActivos() === regular.obtenerMaxPrestamosActivos());
        console.assert(configurable.obtenerPlazoPrestamo() === regular.obtenerPlazoPrestamo());
        console.assert(configurable.obtenerTarifaMultaDiaria() === regular.obtenerTarifaMultaDiaria());

        const parcial = new PoliticaConfigurable({ plazoPrestamo: 20 });

        console.assert(parcial.obtenerPlazoPrestamo() === 20);
        console.assert(parcial.obtenerMaxPrestamosActivos() === regular.obtenerMaxPrestamosActivos());
        console.assert(parcial.obtenerTarifaMultaDiaria() === regular.obtenerTarifaMultaDiaria());

        console.assert(configurable.actualizarConfiguracion({ plazoPrestamo: 20, tarifaMultaDiaria: 500 }));
        console.assert(configurable.obtenerPlazoPrestamo() === 20);
        console.assert(configurable.obtenerTarifaMultaDiaria() === 500);

        configurable.restablecerConfiguracion();

        console.assert(configurable.obtenerMaxPrestamosActivos() === regular.obtenerMaxPrestamosActivos());
        console.assert(configurable.obtenerPlazoPrestamo() === regular.obtenerPlazoPrestamo());
        console.assert(configurable.obtenerTarifaMultaDiaria() === regular.obtenerTarifaMultaDiaria());
    }
    {
        console.log("Pruebas 67.1 - Repositorio de libros en memoria");

        const repositorio: RepositorioLibros = new RepositorioLibrosMemoria();
        const libro = new Libro(1, "Refactoring", "Martin Fowler");

        console.assert(await repositorio.consultarCantidadLibros() === 0);
        console.assert(await repositorio.registrarLibro(libro));
        console.assert(!await repositorio.registrarLibro(libro));
        console.assert(await repositorio.existeLibro(1));
        console.assert(await repositorio.buscarLibroPorId(1) === libro);
        console.assert(await repositorio.consultarCantidadLibros() === 1);

        const libros = await repositorio.obtenerLibros();

        console.assert(libros.length === 1);
        console.assert(libros[0] === libro);

        libros.pop();

        console.assert(await repositorio.consultarCantidadLibros() === 1);

        console.assert(!await repositorio.registrarLibro({ id: 0 } as unknown as Libro));
        console.assert(await repositorio.consultarCantidadLibros() === 1);

        console.assert(await repositorio.eliminarLibro(1));
        console.assert(!await repositorio.eliminarLibro(1));
        console.assert(!await repositorio.existeLibro(1));
        console.assert(await repositorio.buscarLibroPorId(1) === undefined);
        console.assert(await repositorio.consultarCantidadLibros() === 0);
    }
    {
        console.log("Pruebas 67.2 - Biblioteca con repositorio inyectado");

        const repositorio = new RepositorioLibrosMemoria();
        const biblioteca = new Biblioteca(67, "Biblioteca Repositorio", repositorio, new RepositorioUsuariosMemoria(), new RepositorioBibliotecariosMemoria());
        const libro = new Libro(1, "Domain-Driven Design", "Eric Evans");

        console.assert(await biblioteca.registrarLibro(libro));
        console.assert(await repositorio.buscarLibroPorId(1) === libro);

        console.assert(await repositorio.registrarLibro(new Libro(2, "Clean Code", "Robert Martin")));
        console.assert(await biblioteca.existeLibro(2));
        console.assert(await biblioteca.consultarCantidadLibros() === 2);

        console.assert(libro.prestar());
        console.assert(!await biblioteca.retirarLibro(1));
        console.assert(await repositorio.existeLibro(1));

        console.assert(await biblioteca.retirarLibro(2));
        console.assert(!await repositorio.existeLibro(2));

        const primera = crearBibliotecaEnMemoria(68, "Biblioteca Uno");
        const segunda = crearBibliotecaEnMemoria(69, "Biblioteca Dos");

        console.assert(await primera.registrarLibro(new Libro(1, "Refactoring", "Martin Fowler")));
        console.assert(await primera.consultarCantidadLibros() === 1);
        console.assert(await segunda.consultarCantidadLibros() === 0);
    }
    {
        console.log("Pruebas 68.1 - Contratos asíncronos del repositorio de libros");

        const repositorio = new RepositorioLibrosMemoria();
        const cantidadPendiente = repositorio.consultarCantidadLibros();

        console.assert(cantidadPendiente instanceof Promise);
        console.assert(await cantidadPendiente === 0);

        const biblioteca = crearBibliotecaEnMemoria(70, "Biblioteca Asíncrona");
        const registroPendiente = biblioteca.registrarLibro(new Libro(1, "Refactoring", "Martin Fowler"));

        console.assert(registroPendiente instanceof Promise);
        console.assert(await registroPendiente);

        const importacionPendiente = ServicioImportacion.importarLibro(repositorio, { id: 2, titulo: "Clean Code", autor: "Robert Martin" });

        console.assert(importacionPendiente instanceof Promise);
        console.assert((await importacionPendiente).exito);

        const fallarConexion = async (): Promise<never> => {
            throw new Error("Sin conexión con la base de datos");
        };

        const repositorioSinConexion: RepositorioLibros = {
            existeLibro: fallarConexion,
            registrarLibro: fallarConexion,
            buscarLibroPorId: fallarConexion,
            obtenerLibros: fallarConexion,
            eliminarLibro: fallarConexion,
            consultarCantidadLibros: fallarConexion
        };

        const bibliotecaSinConexion = new Biblioteca(71, "Biblioteca Sin Conexión", repositorioSinConexion, new RepositorioUsuariosMemoria(), new RepositorioBibliotecariosMemoria());
        let mensajeBusqueda = "";

        try {
            await bibliotecaSinConexion.buscarLibroPorId(1);
        } catch (error) {
            if (error instanceof Error) {
                mensajeBusqueda = error.message;
            }
        }

        console.assert(mensajeBusqueda === "Sin conexión con la base de datos");

        let mensajePrestamo = "";

        try {
            await bibliotecaSinConexion.realizarPrestamoDetallado(1, 1, 1, 1);
        } catch (error) {
            if (error instanceof Error) {
                mensajePrestamo = error.message;
            }
        }

        console.assert(mensajePrestamo === "Sin conexión con la base de datos");

        let mensajeImportacion = "";

        try {
            await ServicioImportacion.importarLibro(repositorioSinConexion, { id: 3, titulo: "Patterns", autor: "Martin Fowler" });
        } catch (error) {
            if (error instanceof Error) {
                mensajeImportacion = error.message;
            }
        }

        console.assert(mensajeImportacion === "Sin conexión con la base de datos");

    }
    {
        console.log("Pruebas 69.1 - Repositorio de usuarios en memoria");

        const repositorio: RepositorioUsuarios = new RepositorioUsuariosMemoria();
        const usuario = crearUsuario(1, "Ana");

        console.assert(await repositorio.consultarCantidadUsuarios() === 0);
        console.assert(await repositorio.registrarUsuario(usuario));
        console.assert(!await repositorio.registrarUsuario(usuario));
        console.assert(await repositorio.existeUsuario(1));
        console.assert(!await repositorio.existeUsuario(2));
        console.assert(await repositorio.buscarUsuarioPorId(1) === usuario);
        console.assert(await repositorio.buscarUsuarioPorId(2) === undefined);
        console.assert(await repositorio.consultarCantidadUsuarios() === 1);

        const usuarios = await repositorio.obtenerUsuarios();

        console.assert(usuarios.length === 1);
        console.assert(usuarios[0] === usuario);

        usuarios.pop();

        console.assert(await repositorio.consultarCantidadUsuarios() === 1);

        console.assert(!await repositorio.registrarUsuario({ id: 0 } as unknown as Usuario));
        console.assert(await repositorio.consultarCantidadUsuarios() === 1);
    }
    {
        console.log("Pruebas 70.1 - Repositorio de bibliotecarios en memoria");

        const repositorio: RepositorioBibliotecarios = new RepositorioBibliotecariosMemoria();
        const bibliotecario = new Bibliotecario(1, "Roberto");

        console.assert(await repositorio.consultarCantidadBibliotecarios() === 0);
        console.assert(await repositorio.registrarBibliotecario(bibliotecario));
        console.assert(!await repositorio.registrarBibliotecario(bibliotecario));
        console.assert(await repositorio.existeBibliotecario(1));
        console.assert(!await repositorio.existeBibliotecario(2));
        console.assert(await repositorio.buscarBibliotecarioPorId(1) === bibliotecario);
        console.assert(await repositorio.buscarBibliotecarioPorId(2) === undefined);
        console.assert(await repositorio.consultarCantidadBibliotecarios() === 1);

        const bibliotecarios = await repositorio.obtenerBibliotecarios();

        console.assert(bibliotecarios.length === 1);
        console.assert(bibliotecarios[0] === bibliotecario);

        bibliotecarios.pop();

        console.assert(await repositorio.consultarCantidadBibliotecarios() === 1);

        console.assert(!await repositorio.registrarBibliotecario({ id: 0 } as unknown as Bibliotecario));
        console.assert(await repositorio.consultarCantidadBibliotecarios() === 1);
    }
    {
        console.log("Pruebas 70.2 - Orden de fallos y rechazos del préstamo detallado");

        const biblioteca = crearBibliotecaEnMemoria(72, "Biblioteca Orden");

        const sinLibro = await biblioteca.realizarPrestamoDetallado(1, 1, 1, 1);

        console.assert(!sinLibro.exito && sinLibro.error === "LIBRO_NO_ENCONTRADO");
        console.assert(await biblioteca.registrarLibro(new Libro(1, "Refactoring", "Martin Fowler")));

        const sinUsuario = await biblioteca.realizarPrestamoDetallado(1, 1, 1, 1);

        console.assert(!sinUsuario.exito && sinUsuario.error === "USUARIO_NO_ENCONTRADO");
        console.assert(await biblioteca.registrarUsuario(crearUsuario(1, "Ana")));

        const sinBibliotecario = await biblioteca.realizarPrestamoDetallado(1, 1, 1, 1);

        console.assert(!sinBibliotecario.exito && sinBibliotecario.error === "BIBLIOTECARIO_NO_ENCONTRADO");
        console.assert(await biblioteca.registrarBibliotecario(new Bibliotecario(1, "Roberto")));
        console.assert((await biblioteca.realizarPrestamoDetallado(1, 1, 1, 1)).exito);

        const fallarConexion = async (): Promise<never> => {
            throw new Error("Sin conexión con la base de datos");
        };

        const usuariosSinConexion: RepositorioUsuarios = {
            registrarUsuario: fallarConexion,
            buscarUsuarioPorId: fallarConexion,
            existeUsuario: fallarConexion,
            obtenerUsuarios: fallarConexion,
            consultarCantidadUsuarios: fallarConexion
        };

        const bibliotecariosSinConexion: RepositorioBibliotecarios = {
            registrarBibliotecario: fallarConexion,
            buscarBibliotecarioPorId: fallarConexion,
            existeBibliotecario: fallarConexion,
            obtenerBibliotecarios: fallarConexion,
            consultarCantidadBibliotecarios: fallarConexion
        };

        const repositorioLibros = new RepositorioLibrosMemoria();
        const repositorioUsuarios = new RepositorioUsuariosMemoria();

        console.assert(await repositorioLibros.registrarLibro(new Libro(1, "Refactoring", "Martin Fowler")));
        console.assert(await repositorioUsuarios.registrarUsuario(crearUsuario(1, "Ana")));

        const bibliotecaSinUsuarios = new Biblioteca(73, "Biblioteca Sin Usuarios", repositorioLibros, usuariosSinConexion, new RepositorioBibliotecariosMemoria());

        let mensajeUsuarios = "";

        try {
            await bibliotecaSinUsuarios.realizarPrestamoDetallado(1, 1, 1, 1);
        } catch (error) {
            if (error instanceof Error) {
                mensajeUsuarios = error.message;
            }
        }

        console.assert(mensajeUsuarios === "Sin conexión con la base de datos");

        const bibliotecaSinBibliotecarios = new Biblioteca(74, "Biblioteca Sin Bibliotecarios", repositorioLibros, repositorioUsuarios, bibliotecariosSinConexion);

        let mensajeBibliotecarios = "";

        try {
            await bibliotecaSinBibliotecarios.realizarPrestamoDetallado(1, 1, 1, 1);
        } catch (error) {
            if (error instanceof Error) {
                mensajeBibliotecarios = error.message;
            }
        }

        console.assert(mensajeBibliotecarios === "Sin conexión con la base de datos");
    }
    {
        console.log("Pruebas 70.3 - Búsquedas a la vez en el préstamo detallado");

        const fallarConexion = async (): Promise<never> => {
            throw new Error("Sin conexión con la base de datos");
        };

        const usuariosSinConexion: RepositorioUsuarios = {
            registrarUsuario: fallarConexion,
            buscarUsuarioPorId: fallarConexion,
            existeUsuario: fallarConexion,
            obtenerUsuarios: fallarConexion,
            consultarCantidadUsuarios: fallarConexion
        };

        const biblioteca = new Biblioteca(75, "Biblioteca A La Vez", new RepositorioLibrosMemoria(), usuariosSinConexion, new RepositorioBibliotecariosMemoria());

        let mensaje = "";

        try {
            await biblioteca.realizarPrestamoDetallado(1, 1, 1, 1);
        } catch (error) {
            if (error instanceof Error) {
                mensaje = error.message;
            }
        }

        console.assert(mensaje === "Sin conexión con la base de datos");
    }
    {
        console.log("Pruebas 71.1 - Lista de espera y avisos de apartado");

        const lista = new ListaEspera();
        const avisosCorreo: Apartado[] = [];
        const avisosMensaje: Apartado[] = [];

        const oyenteCorreo: OyenteApartado = {
            avisarApartado: apartado => {
                avisosCorreo.push(apartado);
            }
        };

        const oyenteMensaje: OyenteApartado = {
            avisarApartado: apartado => {
                avisosMensaje.push(apartado);
            }
        };

        lista.suscribir(oyenteCorreo);
        lista.suscribir(oyenteMensaje);

        console.assert(lista.apuntar(1, 10));
        console.assert(lista.apuntar(1, 20));
        console.assert(!lista.apuntar(1, 10));
        console.assert(lista.apuntar(2, 10));
        console.assert(lista.estaEnLista(1, 20));
        console.assert(!lista.estaEnLista(1, 30));
        console.assert(lista.obtenerEsperando(1).join(",") === "10,20");

        lista.obtenerEsperando(1).pop();

        console.assert(lista.obtenerEsperando(1).length === 2);

        console.assert(lista.apartarParaElSiguiente(1, new Date("2026-12-10T10:00:00Z")));
        console.assert(lista.buscarApartado(1)?.idUsuario === 10);
        console.assert(lista.buscarApartado(1)?.fechaLimite.getTime() === new Date("2026-12-12T10:00:00Z").getTime());
        console.assert(lista.obtenerEsperando(1).join(",") === "20");
        console.assert(avisosCorreo.length === 1);
        console.assert(avisosMensaje.length === 1);
        console.assert(avisosCorreo[0]?.idLibro === 1);
        console.assert(avisosCorreo[0]?.idUsuario === 10);

        lista.buscarApartado(1)?.fechaLimite.setFullYear(2030);

        console.assert(lista.buscarApartado(1)?.fechaLimite.getTime() === new Date("2026-12-12T10:00:00Z").getTime());

        console.assert(lista.apartarParaElSiguiente(2, new Date("2026-12-11T10:00:00Z")));

        lista.revisarApartadosVencidos(new Date("2026-12-12T09:59:59Z"));

        console.assert(lista.buscarApartado(1)?.idUsuario === 10);
        console.assert(avisosCorreo.length === 2);

        lista.revisarApartadosVencidos(new Date("2026-12-12T10:00:00Z"));

        console.assert(lista.buscarApartado(1)?.idUsuario === 20);
        console.assert(lista.buscarApartado(1)?.fechaLimite.getTime() === new Date("2026-12-14T10:00:00Z").getTime());
        console.assert(lista.buscarApartado(2)?.idUsuario === 10);
        console.assert(lista.obtenerEsperando(1).length === 0);
        console.assert(avisosMensaje.length === 3);
        console.assert(avisosMensaje[2]?.idUsuario === 20);

        lista.revisarApartadosVencidos(new Date("2026-12-14T10:00:00Z"));

        console.assert(lista.buscarApartado(1) === undefined);
        console.assert(lista.buscarApartado(2) === undefined);
        console.assert(avisosCorreo.length === 3);

        console.assert(!lista.apartarParaElSiguiente(3, new Date("2026-12-10T10:00:00Z")));
        console.assert(lista.buscarApartado(3) === undefined);
        console.assert(avisosCorreo.length === 3);

        console.assert(lista.apuntar(2, 30));
        console.assert(lista.apartarParaElSiguiente(2, new Date("2026-12-15T10:00:00Z")));
        console.assert(lista.retirarApartado(2));
        console.assert(lista.buscarApartado(2) === undefined);
        console.assert(!lista.retirarApartado(2));
    }
    {
        console.log("Pruebas 71.2 - Apuntarse en la lista de espera");

        const biblioteca = crearBibliotecaEnMemoria(76, "Biblioteca Espera");

        const idInvalido = await biblioteca.apuntarEnListaEspera(0, 1);

        console.assert(!idInvalido.exito && idInvalido.error === "ID_INVALIDO");

        const sinLibro = await biblioteca.apuntarEnListaEspera(1, 1);

        console.assert(!sinLibro.exito && sinLibro.error === "LIBRO_NO_ENCONTRADO");
        console.assert(await biblioteca.registrarLibro(new Libro(1, "Refactoring", "Martin Fowler")));

        const sinUsuario = await biblioteca.apuntarEnListaEspera(1, 1);

        console.assert(!sinUsuario.exito && sinUsuario.error === "USUARIO_NO_ENCONTRADO");
        console.assert(await biblioteca.registrarUsuario(crearUsuario(1, "Ana")));
        console.assert(await biblioteca.registrarUsuario(crearUsuario(2, "Pedro")));
        console.assert(await biblioteca.registrarUsuario(crearUsuario(3, "Luis")));
        console.assert(await biblioteca.registrarBibliotecario(new Bibliotecario(1, "Roberto")));

        const disponible = await biblioteca.apuntarEnListaEspera(1, 2);

        console.assert(!disponible.exito && disponible.error === "LIBRO_DISPONIBLE");
        console.assert((await biblioteca.realizarPrestamoDetallado(1, 1, 1, 1)).exito);

        const prestadoAlUsuario = await biblioteca.apuntarEnListaEspera(1, 1);

        console.assert(!prestadoAlUsuario.exito && prestadoAlUsuario.error === "LIBRO_PRESTADO_AL_USUARIO");
        console.assert((await biblioteca.apuntarEnListaEspera(1, 2)).exito);

        const yaEnLista = await biblioteca.apuntarEnListaEspera(1, 2);

        console.assert(!yaEnLista.exito && yaEnLista.error === "YA_EN_LISTA_ESPERA");
        console.assert(await biblioteca.suspenderUsuario(3));

        const suspendido = await biblioteca.apuntarEnListaEspera(1, 3);

        console.assert(!suspendido.exito && suspendido.error === "USUARIO_SUSPENDIDO");
        console.assert(biblioteca.obtenerListaEspera(1).join(",") === "2");
    }
    {
        console.log("Pruebas 71.3 - Devoluciones y préstamos sin lista de espera");

        const biblioteca = crearBibliotecaEnMemoria(77, "Biblioteca Sin Espera");

        console.assert(await biblioteca.registrarLibro(new Libro(1, "Refactoring", "Martin Fowler")));
        console.assert(await biblioteca.registrarUsuario(crearUsuario(1, "Ana")));
        console.assert(await biblioteca.registrarUsuario(crearUsuario(2, "Pedro")));
        console.assert(await biblioteca.registrarBibliotecario(new Bibliotecario(1, "Roberto")));
        console.assert((await biblioteca.realizarPrestamoDetallado(1, 1, 1, 1)).exito);

        const noDisponible = await biblioteca.realizarPrestamoDetallado(2, 1, 2, 1);

        console.assert(!noDisponible.exito && noDisponible.error === "LIBRO_NO_DISPONIBLE");
        console.assert(biblioteca.finalizarPrestamo(1, "Bueno"));
        console.assert(!biblioteca.finalizarPrestamo(1, "Bueno"));
        console.assert(!biblioteca.finalizarPrestamo(99, "Bueno"));
        console.assert((await biblioteca.realizarPrestamoDetallado(2, 1, 2, 1)).exito);
    }
    {
        console.log("Pruebas 71.4 - Apartar al devolver y avisar");

        const biblioteca = crearBibliotecaEnMemoria(78, "Biblioteca Apartados");
        const avisos: Apartado[] = [];

        biblioteca.suscribirAvisosApartado({
            avisarApartado: apartado => {
                avisos.push(apartado);
            }
        });

        console.assert(await biblioteca.registrarLibro(new Libro(1, "Refactoring", "Martin Fowler")));
        console.assert(await biblioteca.registrarUsuario(crearUsuario(1, "Ana")));
        console.assert(await biblioteca.registrarUsuario(crearUsuario(2, "Pedro")));
        console.assert(await biblioteca.registrarUsuario(crearUsuario(3, "Luis")));
        console.assert(await biblioteca.registrarBibliotecario(new Bibliotecario(1, "Roberto")));
        console.assert((await biblioteca.realizarPrestamoDetallado(1, 1, 1, 1, new Date("2026-12-01T10:00:00Z"))).exito);
        console.assert((await biblioteca.apuntarEnListaEspera(1, 2)).exito);
        console.assert((await biblioteca.apuntarEnListaEspera(1, 3)).exito);
        console.assert(biblioteca.finalizarPrestamo(1, "Bueno", "", new Date("2026-12-05T10:00:00Z")));
        console.assert(avisos.length === 1);
        console.assert(avisos[0]?.idLibro === 1);
        console.assert(avisos[0]?.idUsuario === 2);
        console.assert(avisos[0]?.fechaLimite.getTime() === new Date("2026-12-07T10:00:00Z").getTime());
        console.assert(biblioteca.obtenerListaEspera(1).join(",") === "3");

        const paraOtro = await biblioteca.realizarPrestamoDetallado(2, 1, 3, 1, new Date("2026-12-06T10:00:00Z"));

        console.assert(!paraOtro.exito && paraOtro.error === "LIBRO_APARTADO");

        const pedroApuntado = await biblioteca.apuntarEnListaEspera(1, 2);

        console.assert(!pedroApuntado.exito && pedroApuntado.error === "LIBRO_DISPONIBLE");
        console.assert((await biblioteca.apuntarEnListaEspera(1, 1)).exito);
        console.assert(biblioteca.obtenerListaEspera(1).join(",") === "3,1");

        biblioteca.revisarApartadosVencidos(new Date("2026-12-07T09:59:59Z"));

        console.assert(avisos.length === 1);

        biblioteca.revisarApartadosVencidos(new Date("2026-12-07T10:00:00Z"));

        console.assert(avisos.length === 2);
        console.assert(avisos[1]?.idUsuario === 3);

        const pedroTarde = await biblioteca.realizarPrestamoDetallado(2, 1, 2, 1, new Date("2026-12-08T10:00:00Z"));

        console.assert(!pedroTarde.exito && pedroTarde.error === "LIBRO_APARTADO");
        console.assert((await biblioteca.realizarPrestamoDetallado(3, 1, 3, 1, new Date("2026-12-08T10:00:00Z"))).exito);

        biblioteca.revisarApartadosVencidos(new Date("2026-12-09T10:00:00Z"));

        console.assert(avisos.length === 2);
        console.assert(biblioteca.finalizarPrestamo(3, "Bueno", "", new Date("2026-12-10T10:00:00Z")));
        console.assert(avisos.length === 3);
        console.assert(avisos[2]?.idUsuario === 1);
        console.assert((await biblioteca.realizarPrestamoDetallado(4, 1, 1, 1, new Date("2026-12-11T10:00:00Z"))).exito);
        console.assert(biblioteca.obtenerListaEspera(1).length === 0);
        console.assert(biblioteca.finalizarPrestamo(4, "Bueno", "", new Date("2026-12-12T10:00:00Z")));
        console.assert(avisos.length === 3);
        console.assert((await biblioteca.realizarPrestamoDetallado(5, 1, 2, 1, new Date("2026-12-12T11:00:00Z"))).exito);
    }
    {
        console.log("Pruebas 73.1 - Estado del prestamo");

        const biblioteca = crearBibliotecaEnMemoria(79, "Biblioteca Estados");

        console.assert(await biblioteca.registrarLibro(new Libro(1, "Refactoring", "Martin Fowler")));
        console.assert(await biblioteca.registrarUsuario(crearUsuario(1, "Ana")));
        console.assert(await biblioteca.registrarBibliotecario(new Bibliotecario(1, "Roberto")));
        console.assert((await biblioteca.realizarPrestamoDetallado(1, 1, 1, 1, new Date("2026-12-01T10:00:00Z"))).exito);

        const prestamo = biblioteca.buscarPrestamoPorId(1);

        console.assert(prestamo?.estaFinalizado() === false);
        console.assert(prestamo?.obtenerEstado() === "Activo");
        console.assert(biblioteca.finalizarPrestamo(1, "Bueno", "", new Date("2026-12-05T10:00:00Z")));
        console.assert(prestamo?.estaFinalizado() === true);
        console.assert(prestamo?.obtenerEstado() === "Finalizado");
        console.assert(biblioteca.consultarCantidadPrestamosFinalizados() === 1);
        console.assert(biblioteca.obtenerEstadisticasPrestamos().prestamosFinalizados === 1);
    }
    {
        console.log("Pruebas 73.2 - Anular un prestamo");

        const registro = new RegistroPrestamos();
        const ana = crearUsuario(1, "Ana");
        const roberto = new Bibliotecario(1, "Roberto");
        const fechaPrestamo = new Date("2026-12-01T10:00:00Z");
        const fechaAnulacion = new Date("2026-12-01T10:05:00Z");
        const anulado = crearPrestamo(1, new Libro(1, "Refactoring", "Martin Fowler"), ana, roberto, registro, fechaPrestamo);
        const devuelto = crearPrestamo(2, new Libro(2, "Clean Code", "Robert Martin"), ana, roberto, registro, fechaPrestamo);

        console.assert(anulado?.anular(fechaAnulacion, "   ") === false);
        console.assert(anulado?.anular(new Date("invalida"), "Usuario equivocado") === false);
        console.assert(anulado?.anular(new Date("2026-12-01T09:59:59Z"), "Usuario equivocado") === false);
        console.assert(anulado?.obtenerEstado() === "Activo");
        console.assert(anulado?.getDetalleAnulacion() === null);
        console.assert(anulado?.anular(fechaAnulacion, "  Usuario equivocado  ") === true);
        console.assert(anulado?.obtenerEstado() === "Anulado");
        console.assert(anulado?.estaActivo() === false);
        console.assert(anulado?.estaFinalizado() === false);
        console.assert(anulado?.getDetalleAnulacion()?.motivo === "Usuario equivocado");
        console.assert(anulado?.getDetalleAnulacion()?.getFechaAnulacion().getTime() === fechaAnulacion.getTime());
        console.assert(anulado?.anular(fechaAnulacion, "Otra vez") === false);
        console.assert(anulado?.finalizar(fechaAnulacion, "Bueno") === false);
        console.assert(anulado?.estaVencido(new Date("2027-12-01T10:00:00Z")) === false);
        console.assert(devuelto?.finalizar(fechaAnulacion, "Bueno") === true);
        console.assert(devuelto?.anular(fechaAnulacion, "Tarde") === false);
        console.assert(devuelto?.obtenerEstado() === "Finalizado");
        console.assert(registro.obtenerPrestamosFinalizados().length === 1);
        console.assert(registro.obtenerReportesDevoluciones().length === 1);
        console.assert(registro.obtenerEstadisticasGenerales().totalPrestamos === 1);
        console.assert(registro.contabilizarPrestamosPorLibro()[1] === undefined);
        console.assert(registro.contabilizarPrestamosPorLibro()[2] === 1);
        console.assert(registro.todosLosPrestamosSonConsistentes());

        const resumenes = registro.obtenerResumenHistorialUsuario(ana);
        const reporte = ServicioReportes.generarReporte(resumenes, registro.obtenerReportesDevoluciones());

        console.assert(resumenes.map(resumen => resumen.estado).join(",") === "Anulado,Finalizado");
        console.assert(reporte.totalPrestamos === 1);
        console.assert(reporte.prestamosPorEstado.Anulado === 1);
        console.assert(ServicioReportes.agruparPrestamosPorEstado(resumenes).Anulado.length === 1);
    }
    {
        console.log("Pruebas 73.3 - Anular desde Biblioteca");

        const biblioteca = crearBibliotecaEnMemoria(80, "Biblioteca Anulaciones");
        const avisos: Apartado[] = [];

        biblioteca.suscribirAvisosApartado({
            avisarApartado: apartado => {
                avisos.push(apartado);
            }
        });

        console.assert(await biblioteca.registrarLibro(new Libro(1, "Refactoring", "Martin Fowler")));
        console.assert(await biblioteca.registrarUsuario(crearUsuario(1, "Ana")));
        console.assert(await biblioteca.registrarUsuario(crearUsuario(2, "Pedro")));
        console.assert(await biblioteca.registrarUsuario(crearUsuario(3, "Luis")));
        console.assert(await biblioteca.registrarBibliotecario(new Bibliotecario(1, "Roberto")));
        console.assert((await biblioteca.realizarPrestamoDetallado(1, 1, 2, 1, new Date("2026-12-01T10:00:00Z"))).exito);

        const noExiste = biblioteca.anularPrestamo(99, "Usuario equivocado", new Date("2026-12-01T10:05:00Z"));
        const sinMotivo = biblioteca.anularPrestamo(1, "   ", new Date("2026-12-01T10:05:00Z"));
        const fechaAnterior = biblioteca.anularPrestamo(1, "Usuario equivocado", new Date("2026-12-01T09:59:59Z"));

        console.assert(!noExiste.exito && noExiste.error === "PRESTAMO_NO_ENCONTRADO");
        console.assert(!sinMotivo.exito && sinMotivo.error === "MOTIVO_INVALIDO");
        console.assert(!fechaAnterior.exito && fechaAnterior.error === "FECHA_INVALIDA");
        console.assert(biblioteca.libroTienePrestamoActivo(1));
        console.assert(biblioteca.anularPrestamo(1, "Usuario equivocado", new Date("2026-12-01T10:05:00Z")).exito);

        const otraVez = biblioteca.anularPrestamo(1, "Usuario equivocado", new Date("2026-12-01T10:06:00Z"));

        console.assert(!otraVez.exito && otraVez.error === "PRESTAMO_NO_ACTIVO");
        console.assert(avisos.length === 0);
        console.assert((await biblioteca.obtenerHistorialUsuario(2))[0]?.estado === "Anulado");
        console.assert((await biblioteca.buscarUsuarioPorId(2))?.consultarPrestamosActivos() === 0);
        console.assert(biblioteca.obtenerReportesDevoluciones().length === 0);
        console.assert(biblioteca.obtenerEstadisticasPrestamos().totalPrestamos === 0);

        const idRepetido = await biblioteca.realizarPrestamoDetallado(1, 1, 1, 1, new Date("2026-12-01T10:10:00Z"));

        console.assert(!idRepetido.exito && idRepetido.error === "ID_PRESTAMO_DUPLICADO");
        console.assert((await biblioteca.realizarPrestamoDetallado(2, 1, 1, 1, new Date("2026-12-01T10:10:00Z"))).exito);
        console.assert((await biblioteca.apuntarEnListaEspera(1, 3)).exito);
        console.assert((await biblioteca.apuntarEnListaEspera(1, 2)).exito);
        console.assert(biblioteca.anularPrestamo(2, "Libro equivocado", new Date("2026-12-30T10:00:00Z")).exito);
        console.assert((await biblioteca.consultarSaldoMultasUsuario(1)) === 0);
        console.assert(avisos.length === 1);
        console.assert(avisos[0]?.idUsuario === 3);
        console.assert(avisos[0]?.fechaLimite.getTime() === new Date("2027-01-01T10:00:00Z").getTime());
        console.assert((await biblioteca.realizarPrestamoDetallado(3, 1, 3, 1, new Date("2026-12-31T10:00:00Z"))).exito);
        console.assert(biblioteca.anularPrestamo(3, "Usuario equivocado", new Date("2026-12-31T10:05:00Z")).exito);
        console.assert(avisos.length === 2);
        console.assert(avisos[1]?.idUsuario === 2);

        const luisSinTurno = await biblioteca.realizarPrestamoDetallado(4, 1, 3, 1, new Date("2026-12-31T10:10:00Z"));

        console.assert(!luisSinTurno.exito && luisSinTurno.error === "LIBRO_APARTADO");
        console.assert(biblioteca.obtenerListaEspera(1).length === 0);
    }

    console.log("===== FIN DE LAS PRUEBAS =====");
}
