
import type { Libro } from "../entidades/libro.js";
import type { Usuario } from "../entidades/usuario.js";
import type { Bibliotecario } from "../entidades/bibliotecario.js";
import type { Prestamo } from "../entidades/prestamo.js";
import type { Membresia } from "../entidades/membresia.js";
import type { Multa } from "../entidades/multa.js";
import type { EstadoLibro } from "../entidades/detalleDevolucion.js";
import type { RepositorioLibros } from "../interfaces/repositorioLibros.js";

import type { ResumenPrestamoDTO } from
    "../dto/resumenPrestamo.js";

import type { EstadisticasPrestamosDTO } from
    "../dto/estadisticasPrestamo.js";

import type { ReporteDevolucionDTO } from
    "../dto/reporteDevolucion.js";

import type {
    ResultadoRealizacionPrestamo
} from "../tipos/resultadoPrestamo.js";

import { Catalogo } from "../entidades/catalogo.js";
import { RegistroPrestamos } from "../entidades/registroPrestamos.js";
import { RegistroUsuarios } from "../entidades/registroUsuarios.js";
import { RegistroBibliotecarios } from "../entidades/registroBibliotecarios.js";

import {
    crearPrestamo,
    finalizarPrestamo
} from "./funcionesPrestamos.js";

import {
    crearExito,
    crearFallo
} from "../tipos/resultado.js";

import {
    esEnteroPositivo,
    esFechaValida,
    esTextoNoVacio
} from "../utilidades/typeGuards.js";

export class Biblioteca {

    public readonly id: number;
    public readonly nombre: string;

    private readonly catalogo: Catalogo;
    private readonly registroPrestamos: RegistroPrestamos;
    private readonly registroUsuarios: RegistroUsuarios;
    private readonly registroBibliotecarios: RegistroBibliotecarios;

    constructor(
        id: number,
        nombre: string,
        repositorioLibros: RepositorioLibros
    ) {
        if (!esEnteroPositivo(id)) {
            throw new Error("El ID debe ser un entero positivo.");
        }

        if (!esTextoNoVacio(nombre)) {
            throw new Error("El nombre de la biblioteca es obligatorio.");
        }

        this.id = id;
        this.nombre = nombre.trim();

        this.catalogo = new Catalogo(
            `Catálogo de ${this.nombre}`,
            repositorioLibros
        );

        this.registroPrestamos = new RegistroPrestamos();

        this.registroUsuarios = new RegistroUsuarios();

        this.registroBibliotecarios =
            new RegistroBibliotecarios();
    }

    public async registrarLibro(libro: Libro): Promise<boolean> {
        return this.catalogo.agregarLibro(libro);
    }

    public async buscarLibroPorId(id: number): Promise<Libro | undefined> {
        return this.catalogo.buscarLibroPorId(id);
    }

    public async existeLibro(id: number): Promise<boolean> {
        return this.catalogo.existeLibro(id);
    }

    public async retirarLibro(id: number): Promise<boolean> {
        return this.catalogo.eliminarLibro(id);
    }

    public async obtenerLibros(): Promise<Libro[]> {
        return this.catalogo.obtenerLibros();
    }

    public async obtenerLibrosDisponibles(): Promise<Libro[]> {
        return this.catalogo.obtenerLibrosDisponibles();
    }

    public async consultarCantidadLibros(): Promise<number> {
        return this.catalogo.consultarCantidadLibros();
    }

    public async obtenerAutoresUnicos(): Promise<string[]> {
        return this.catalogo.obtenerAutoresUnicos();
    }

    public consultarCantidadPrestamos(): number {
        return this.registroPrestamos
            .consultarCantidadPrestamos();
    }

    public obtenerResumenesPrestamos(): ResumenPrestamoDTO[] {
        return this.registroPrestamos
            .obtenerResumenesPrestamos();
    }

    public obtenerResumenesPrestamosActivos():
        ResumenPrestamoDTO[] {
        return this.registroPrestamos
            .obtenerResumenesPrestamosActivos();
    }

    public obtenerEstadisticasPrestamos():
        EstadisticasPrestamosDTO {
        return this.registroPrestamos
            .obtenerEstadisticasGenerales();
    }

    public registrarUsuario(usuario: Usuario): boolean {
        return this.registroUsuarios.registrarUsuario(usuario);
    }

    public buscarUsuarioPorId(id: number): Usuario | undefined {
        return this.registroUsuarios.buscarUsuarioPorId(id);
    }

    public existeUsuario(id: number): boolean {
        return this.registroUsuarios.existeUsuario(id);
    }

    public obtenerUsuarios(): Usuario[] {
        return this.registroUsuarios.obtenerUsuarios();
    }

    public consultarCantidadUsuarios(): number {
        return this.registroUsuarios.consultarCantidadUsuarios();
    }

    public obtenerUsuariosSuspendidos(): Usuario[] {
        return this.registroUsuarios.obtenerUsuariosSuspendidos();
    }

    public obtenerUsuariosNoSuspendidos(): Usuario[] {
        return this.registroUsuarios.obtenerUsuariosNoSuspendidos();
    }

    public obtenerUsuariosConPrestamosActivos(): Usuario[] {
        return this.registroUsuarios
            .obtenerUsuariosConPrestamosActivos();
    }

    public suspenderUsuario(id: number): boolean {
        const usuario = this.buscarUsuarioPorId(id);

        if (usuario === undefined || usuario.estaSuspendido()) {
            return false;
        }

        usuario.suspender();

        return true;
    }

    public reactivarUsuario(id: number): boolean {
        const usuario = this.buscarUsuarioPorId(id);

        if (usuario === undefined || !usuario.estaSuspendido()) {
            return false;
        }

        usuario.reactivar();

        return true;
    }

    public registrarBibliotecario(
        bibliotecario: Bibliotecario
    ): boolean {
        return this.registroBibliotecarios
            .registrarBibliotecario(bibliotecario);
    }

    public buscarBibliotecarioPorId(
        id: number
    ): Bibliotecario | undefined {
        return this.registroBibliotecarios
            .buscarBibliotecarioPorId(id);
    }

    public existeBibliotecario(id: number): boolean {
        return this.registroBibliotecarios
            .existeBibliotecario(id);
    }

    public obtenerBibliotecarios(): Bibliotecario[] {
        return this.registroBibliotecarios
            .obtenerBibliotecarios();
    }

    public consultarCantidadBibliotecarios(): number {
        return this.registroBibliotecarios
            .consultarCantidadBibliotecarios();
    }

    public obtenerBibliotecariosActivos(): Bibliotecario[] {
        return this.registroBibliotecarios
            .obtenerBibliotecariosActivos();
    }

    public obtenerBibliotecariosInactivos(): Bibliotecario[] {
        return this.registroBibliotecarios
            .obtenerBibliotecariosInactivos();
    }

    public activarBibliotecario(id: number): boolean {
        const bibliotecario =
            this.buscarBibliotecarioPorId(id);

        if (bibliotecario === undefined) {
            return false;
        }

        return bibliotecario.activar();
    }

    public desactivarBibliotecario(id: number): boolean {
        const bibliotecario =
            this.buscarBibliotecarioPorId(id);

        if (bibliotecario === undefined) {
            return false;
        }

        return bibliotecario.desactivar();
    }

    public async realizarPrestamo(
        idPrestamo: number,
        idLibro: number,
        idUsuario: number,
        idBibliotecario: number,
        fechaPrestamo: Date = new Date()
    ): Promise<Prestamo | null> {
        const resultado =
            await this.realizarPrestamoDetallado(
                idPrestamo,
                idLibro,
                idUsuario,
                idBibliotecario,
                fechaPrestamo
            );

        return resultado.exito
            ? resultado.datos
            : null;
    }
    public buscarPrestamoPorId(
        id: number
    ): Prestamo | undefined {
        return this.registroPrestamos
            .buscarPrestamoPorId(id);
    }

    public existePrestamo(id: number): boolean {
        return this.registroPrestamos.existePrestamo(id);
    }

    public usuarioTienePrestamosActivos(
        idUsuario: number
    ): boolean {
        const usuario = this.buscarUsuarioPorId(idUsuario);

        if (usuario === undefined) {
            return false;
        }

        return this.registroPrestamos
            .usuarioTienePrestamosActivos(usuario);
    }

    public libroTienePrestamoActivo(idLibro: number): boolean {
        return this.registroPrestamos
            .libroTienePrestamoActivo(idLibro);
    }

    public obtenerHistorialUsuario(
        idUsuario: number
    ): ResumenPrestamoDTO[] {
        const usuario = this.buscarUsuarioPorId(idUsuario);

        if (usuario === undefined) {
            return [];
        }

        return this.registroPrestamos
            .obtenerResumenHistorialUsuario(usuario);
    }

    public consultarCantidadPrestamosActivos(): number {
        return this.registroPrestamos
            .obtenerPrestamosActivos().length;
    }

    public finalizarPrestamo(
        idPrestamo: number,
        estadoLibro: EstadoLibro,
        observaciones: string = "",
        fechaDevolucion: Date = new Date()
    ): boolean {
        const prestamo = this.buscarPrestamoPorId(idPrestamo);

        if (prestamo === undefined) {
            return false;
        }

        return finalizarPrestamo(
            prestamo,
            estadoLibro,
            observaciones,
            fechaDevolucion
        );
    }

    public consultarCantidadPrestamosFinalizados(): number {
        return this.registroPrestamos
            .obtenerPrestamosFinalizados().length;
    }

    public obtenerReportesDevoluciones():
        ReporteDevolucionDTO[] {
        return this.registroPrestamos
            .obtenerReportesDevoluciones();
    }

    public obtenerReportesDevolucionesConDanos():
        ReporteDevolucionDTO[] {
        return this.registroPrestamos
            .obtenerReportesDevolucionesConDanos();
    }

    public existenDevolucionesConDanos(): boolean {
        return this.registroPrestamos
            .existenDevolucionesConDanos();
    }

    public todosLosPrestamosEstanFinalizados(): boolean {
        return this.registroPrestamos
            .todosLosPrestamosEstanFinalizados();
    }

    public asignarMembresiaUsuario(
        idUsuario: number,
        membresia: Membresia
    ): boolean {
        const usuario = this.buscarUsuarioPorId(idUsuario);

        if (usuario === undefined) {
            return false;
        }

        const existeMembresia = this.obtenerUsuarios().some(
            usuarioRegistrado =>
                usuarioRegistrado.getMembresia()?.id === membresia.id
        );

        if (existeMembresia) {
            return false;
        }

        return usuario.asignarMembresia(membresia);
    }

    public obtenerMembresiaUsuario(
        idUsuario: number
    ): Membresia | null {
        const usuario = this.buscarUsuarioPorId(idUsuario);

        return usuario?.getMembresia() ?? null;
    }

    public retirarMembresiaUsuario(idUsuario: number): boolean {
        const usuario = this.buscarUsuarioPorId(idUsuario);

        return usuario?.retirarMembresia() ?? false;
    }

    public activarMembresiaUsuario(idUsuario: number): boolean {
        const membresia =
            this.obtenerMembresiaUsuario(idUsuario);

        return membresia?.activar() ?? false;
    }

    public desactivarMembresiaUsuario(idUsuario: number): boolean {
        const membresia =
            this.obtenerMembresiaUsuario(idUsuario);

        return membresia?.desactivar() ?? false;
    }

    public renovarMembresiaUsuario(
        idUsuario: number,
        meses: number
    ): boolean {
        const membresia =
            this.obtenerMembresiaUsuario(idUsuario);

        return membresia?.renovar(meses) ?? false;
    }

    public obtenerUsuariosConMembresiaActiva(): Usuario[] {
        return this.obtenerUsuarios().filter(
            usuario => usuario.tieneMembresiaActiva()
        );
    }

    public obtenerMultasUsuario(idUsuario: number): Multa[] {
        const usuario = this.buscarUsuarioPorId(idUsuario);

        return usuario?.obtenerMultas() ?? [];
    }

    public obtenerMultasPendientesUsuario(
        idUsuario: number
    ): Multa[] {
        const usuario = this.buscarUsuarioPorId(idUsuario);

        return usuario?.obtenerMultasPendientes() ?? [];
    }

    public consultarSaldoMultasUsuario(idUsuario: number): number {
        const usuario = this.buscarUsuarioPorId(idUsuario);

        return usuario?.consultarSaldoMultas() ?? 0;
    }

    public abonarMultaUsuario(
        idUsuario: number,
        idMulta: number,
        monto: number
    ): boolean {
        const usuario = this.buscarUsuarioPorId(idUsuario);

        return usuario?.abonarMulta(idMulta, monto) ?? false;
    }

    public obtenerUsuariosConMultasPendientes(): Usuario[] {
        return this.obtenerUsuarios().filter(
            usuario => usuario.tieneMultasPendientes()
        );
    }

    public consultarSaldoTotalMultas(): number {
        return this.obtenerUsuarios().reduce(
            (total, usuario) =>
                total + usuario.consultarSaldoMultas(),
            0
        );
    }

    public obtenerResumenesPrestamosVencidos(
        fechaReferencia: Date = new Date()
    ): ResumenPrestamoDTO[] {
        return this.registroPrestamos
            .obtenerResumenesPrestamosVencidos(fechaReferencia);
    }

    public existenPrestamosVencidos(
        fechaReferencia: Date = new Date()
    ): boolean {
        return this.registroPrestamos
            .existenPrestamosVencidos(fechaReferencia);
    }

    public consultarCantidadPrestamosVencidos(
        fechaReferencia: Date = new Date()
    ): number {
        return this.registroPrestamos
            .obtenerPrestamosVencidos(fechaReferencia).length;
    }

    public async realizarPrestamoDetallado(
        idPrestamo: number,
        idLibro: number,
        idUsuario: number,
        idBibliotecario: number,
        fechaPrestamo: Date = new Date()
    ): Promise<ResultadoRealizacionPrestamo> {
        if (
            !esEnteroPositivo(idPrestamo) ||
            !esEnteroPositivo(idLibro) ||
            !esEnteroPositivo(idUsuario) ||
            !esEnteroPositivo(idBibliotecario)
        ) {
            return crearFallo("ID_INVALIDO");
        }

        if (!esFechaValida(fechaPrestamo)) {
            return crearFallo("FECHA_INVALIDA");
        }

        if (this.existePrestamo(idPrestamo)) {
            return crearFallo(
                "ID_PRESTAMO_DUPLICADO"
            );
        }

        const libro = await this.buscarLibroPorId(idLibro);

        if (libro === undefined) {
            return crearFallo("LIBRO_NO_ENCONTRADO");
        }

        const usuario = this.buscarUsuarioPorId(idUsuario);

        if (usuario === undefined) {
            return crearFallo("USUARIO_NO_ENCONTRADO");
        }

        const bibliotecario =
            this.buscarBibliotecarioPorId(idBibliotecario);

        if (bibliotecario === undefined) {
            return crearFallo(
                "BIBLIOTECARIO_NO_ENCONTRADO"
            );
        }

        if (!bibliotecario.estaActivo()) {
            return crearFallo(
                "BIBLIOTECARIO_INACTIVO"
            );
        }

        if (!libro.estaDisponible()) {
            return crearFallo("LIBRO_NO_DISPONIBLE");
        }

        const evaluacion =
            usuario.evaluarSolicitudPrestamo();

        if (!evaluacion.exito) {
            return evaluacion;
        }

        const prestamo = crearPrestamo(
            idPrestamo,
            libro,
            usuario,
            bibliotecario,
            this.registroPrestamos,
            fechaPrestamo
        );

        if (prestamo === null) {
            return crearFallo(
                "ERROR_CREACION_PRESTAMO"
            );
        }

        return crearExito(prestamo);
    }
}
