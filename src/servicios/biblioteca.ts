import type { Libro } from "../entidades/libro.js";
import type { Usuario } from "../entidades/usuario.js";
import type { Bibliotecario } from "../entidades/bibliotecario.js";
import type { Prestamo } from "../entidades/prestamo.js";
import type { Membresia } from "../entidades/membresia.js";
import type { Multa } from "../entidades/multa.js";
import type { EstadoLibro } from "../entidades/detalleDevolucion.js";
import type { RepositorioLibros } from "../interfaces/repositorioLibros.js";
import type { RepositorioUsuarios } from "../interfaces/repositorioUsuarios.js";
import type { RepositorioBibliotecarios } from "../interfaces/repositorioBibliotecarios.js";
import type { OyenteApartado } from "../interfaces/oyenteApartado.js";

import type { ResumenPrestamoDTO } from
    "../dto/resumenPrestamo.js";

import type { EstadisticasPrestamosDTO } from
    "../dto/estadisticasPrestamo.js";

import type { ReporteDevolucionDTO } from
    "../dto/reporteDevolucion.js";

import type {
    ResultadoRealizacionPrestamo
} from "../tipos/resultadoPrestamo.js";
import type { ResultadoListaEspera } from "../tipos/resultadoListaEspera.js";
import type { ResultadoAnulacionPrestamo } from "../tipos/resultadoAnulacion.js";
import type { ResultadoDevolucionPrestamo } from "../tipos/resultadoDevolucion.js";
import type { ResultadoRetiradaLibro } from "../tipos/resultadoRetirada.js";
import { Catalogo } from "../entidades/catalogo.js";
import { RegistroPrestamos } from "../entidades/registroPrestamos.js";
import { ListaEspera } from "../entidades/listaEspera.js";

import {
    anularPrestamo,
    crearPrestamo,
    finalizarPrestamoDetallado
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
    private readonly listaEspera = new ListaEspera();
    private readonly repositorioUsuarios: RepositorioUsuarios;
    private readonly repositorioBibliotecarios: RepositorioBibliotecarios;

    constructor(
        id: number,
        nombre: string,
        repositorioLibros: RepositorioLibros,
        repositorioUsuarios: RepositorioUsuarios,
        repositorioBibliotecarios: RepositorioBibliotecarios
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

        this.repositorioUsuarios = repositorioUsuarios;

        this.repositorioBibliotecarios = repositorioBibliotecarios;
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

    public async retirarLibro(id: number): Promise<ResultadoRetiradaLibro> {
        if (!esEnteroPositivo(id)) {
            return crearFallo("ID_INVALIDO");
        }

        const libro = await this.catalogo.buscarLibroPorId(id);

        if (libro === undefined) {
            return crearFallo("LIBRO_NO_ENCONTRADO");
        }

        if (!libro.estaDisponible()) {
            return crearFallo("LIBRO_NO_DISPONIBLE");
        }

        if (this.listaEspera.buscarApartado(id) !== undefined) {
            return crearFallo("LIBRO_APARTADO");
        }

        if (!(await this.catalogo.eliminarLibro(id))) {
            return crearFallo("ERROR_RETIRADA");
        }

        return crearExito(undefined);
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

    public async registrarUsuario(usuario: Usuario): Promise<boolean> {
        return this.repositorioUsuarios.registrarUsuario(usuario);
    }

    public async buscarUsuarioPorId(id: number): Promise<Usuario | undefined> {
        return this.repositorioUsuarios.buscarUsuarioPorId(id);
    }

    public async existeUsuario(id: number): Promise<boolean> {
        return this.repositorioUsuarios.existeUsuario(id);
    }

    public async obtenerUsuarios(): Promise<Usuario[]> {
        return this.repositorioUsuarios.obtenerUsuarios();
    }

    public async consultarCantidadUsuarios(): Promise<number> {
        return this.repositorioUsuarios.consultarCantidadUsuarios();
    }

    public async obtenerUsuariosSuspendidos(): Promise<Usuario[]> {
        const usuarios = await this.obtenerUsuarios();

        return usuarios.filter(
            usuario => usuario.estaSuspendido()
        );
    }

    public async obtenerUsuariosNoSuspendidos(): Promise<Usuario[]> {
        const usuarios = await this.obtenerUsuarios();

        return usuarios.filter(
            usuario => !usuario.estaSuspendido()
        );
    }

    public async obtenerUsuariosConPrestamosActivos(): Promise<Usuario[]> {
        const usuarios = await this.obtenerUsuarios();

        return usuarios.filter(
            usuario => usuario.consultarPrestamosActivos() > 0
        );
    }

    public async suspenderUsuario(id: number): Promise<boolean> {
        const usuario = await this.buscarUsuarioPorId(id);

        if (usuario === undefined || usuario.estaSuspendido()) {
            return false;
        }

        usuario.suspender();

        return true;
    }

    public async reactivarUsuario(id: number): Promise<boolean> {
        const usuario = await this.buscarUsuarioPorId(id);

        if (usuario === undefined || !usuario.estaSuspendido()) {
            return false;
        }

        usuario.reactivar();

        return true;
    }

    public async registrarBibliotecario(bibliotecario: Bibliotecario): Promise<boolean> {
        return this.repositorioBibliotecarios.registrarBibliotecario(bibliotecario);
    }

    public async buscarBibliotecarioPorId(id: number): Promise<Bibliotecario | undefined> {
        return this.repositorioBibliotecarios.buscarBibliotecarioPorId(id);
    }

    public async existeBibliotecario(id: number): Promise<boolean> {
        return this.repositorioBibliotecarios.existeBibliotecario(id);
    }

    public async obtenerBibliotecarios(): Promise<Bibliotecario[]> {
        return this.repositorioBibliotecarios.obtenerBibliotecarios();
    }

    public async consultarCantidadBibliotecarios(): Promise<number> {
        return this.repositorioBibliotecarios.consultarCantidadBibliotecarios();
    }

    public async obtenerBibliotecariosActivos(): Promise<Bibliotecario[]> {
        const bibliotecarios = await this.obtenerBibliotecarios();

        return bibliotecarios.filter(
            bibliotecario => bibliotecario.estaActivo()
        );
    }

    public async obtenerBibliotecariosInactivos(): Promise<Bibliotecario[]> {
        const bibliotecarios = await this.obtenerBibliotecarios();

        return bibliotecarios.filter(
            bibliotecario => !bibliotecario.estaActivo()
        );
    }

    public async activarBibliotecario(id: number): Promise<boolean> {
        const bibliotecario = await this.buscarBibliotecarioPorId(id);

        if (bibliotecario === undefined) {
            return false;
        }

        return bibliotecario.activar();
    }

    public async desactivarBibliotecario(id: number): Promise<boolean> {
        const bibliotecario = await this.buscarBibliotecarioPorId(id);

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

    public async usuarioTienePrestamosActivos(
        idUsuario: number
    ): Promise<boolean> {
        const usuario = await this.buscarUsuarioPorId(idUsuario);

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

    public async obtenerHistorialUsuario(
        idUsuario: number
    ): Promise<ResumenPrestamoDTO[]> {
        const usuario = await this.buscarUsuarioPorId(idUsuario);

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
        return this.finalizarPrestamoDetallado(
            idPrestamo,
            estadoLibro,
            observaciones,
            fechaDevolucion
        ).exito;
    }

    public finalizarPrestamoDetallado(
        idPrestamo: number,
        estadoLibro: EstadoLibro,
        observaciones: string = "",
        fechaDevolucion: Date = new Date()
    ): ResultadoDevolucionPrestamo {
        const prestamo = this.buscarPrestamoPorId(idPrestamo);

        if (prestamo === undefined) {
            return crearFallo("PRESTAMO_NO_ENCONTRADO");
        }

        const resultado = finalizarPrestamoDetallado(
            prestamo,
            estadoLibro,
            observaciones,
            fechaDevolucion
        );

        if (!resultado.exito) {
            return resultado;
        }

        this.listaEspera.apartarParaElSiguiente(
            prestamo.libro.id,
            fechaDevolucion
        );

        return resultado;
    }

    public anularPrestamo(
        idPrestamo: number,
        motivo: string,
        fechaAnulacion: Date = new Date()
    ): ResultadoAnulacionPrestamo {
        const prestamo = this.buscarPrestamoPorId(idPrestamo);

        if (prestamo === undefined) {
            return crearFallo("PRESTAMO_NO_ENCONTRADO");
        }

        const resultado = anularPrestamo(prestamo, motivo, fechaAnulacion);

        if (!resultado.exito) {
            return resultado;
        }

        this.listaEspera.apartarParaElSiguiente(
            prestamo.libro.id,
            fechaAnulacion
        );

        return resultado;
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

    public async asignarMembresiaUsuario(
        idUsuario: number,
        membresia: Membresia
    ): Promise<boolean> {
        const usuario = await this.buscarUsuarioPorId(idUsuario);

        if (usuario === undefined) {
            return false;
        }

        const usuarios = await this.obtenerUsuarios();

        const existeMembresia = usuarios.some(
            usuarioRegistrado =>
                usuarioRegistrado.getMembresia()?.id === membresia.id
        );

        if (existeMembresia) {
            return false;
        }

        return usuario.asignarMembresia(membresia);
    }

    public async obtenerMembresiaUsuario(
        idUsuario: number
    ): Promise<Membresia | null> {
        const usuario = await this.buscarUsuarioPorId(idUsuario);

        return usuario?.getMembresia() ?? null;
    }

    public async retirarMembresiaUsuario(idUsuario: number): Promise<boolean> {
        const usuario = await this.buscarUsuarioPorId(idUsuario);

        return usuario?.retirarMembresia() ?? false;
    }

    public async activarMembresiaUsuario(idUsuario: number): Promise<boolean> {
        const membresia =
            await this.obtenerMembresiaUsuario(idUsuario);

        return membresia?.activar() ?? false;
    }

    public async desactivarMembresiaUsuario(idUsuario: number): Promise<boolean> {
        const membresia =
            await this.obtenerMembresiaUsuario(idUsuario);

        return membresia?.desactivar() ?? false;
    }

    public async renovarMembresiaUsuario(
        idUsuario: number,
        meses: number
    ): Promise<boolean> {
        const membresia =
            await this.obtenerMembresiaUsuario(idUsuario);

        return membresia?.renovar(meses) ?? false;
    }

    public async obtenerUsuariosConMembresiaActiva(): Promise<Usuario[]> {
        const usuarios = await this.obtenerUsuarios();

        return usuarios.filter(
            usuario => usuario.tieneMembresiaActiva()
        );
    }

    public async obtenerMultasUsuario(idUsuario: number): Promise<Multa[]> {
        const usuario = await this.buscarUsuarioPorId(idUsuario);

        return usuario?.obtenerMultas() ?? [];
    }

    public async obtenerMultasPendientesUsuario(
        idUsuario: number
    ): Promise<Multa[]> {
        const usuario = await this.buscarUsuarioPorId(idUsuario);

        return usuario?.obtenerMultasPendientes() ?? [];
    }

    public async consultarSaldoMultasUsuario(idUsuario: number): Promise<number> {
        const usuario = await this.buscarUsuarioPorId(idUsuario);

        return usuario?.consultarSaldoMultas() ?? 0;
    }

    public async abonarMultaUsuario(
        idUsuario: number,
        idMulta: number,
        monto: number
    ): Promise<boolean> {
        const usuario = await this.buscarUsuarioPorId(idUsuario);

        return usuario?.abonarMulta(idMulta, monto) ?? false;
    }

    public async obtenerUsuariosConMultasPendientes(): Promise<Usuario[]> {
        const usuarios = await this.obtenerUsuarios();

        return usuarios.filter(
            usuario => usuario.tieneMultasPendientes()
        );
    }

    public async consultarSaldoTotalMultas(): Promise<number> {
        const usuarios = await this.obtenerUsuarios();

        return usuarios.reduce(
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

        const [libro, usuario, bibliotecario] = await Promise.all([
            this.buscarLibroPorId(idLibro),
            this.buscarUsuarioPorId(idUsuario),
            this.buscarBibliotecarioPorId(idBibliotecario)
        ]);

        if (libro === undefined) {
            return crearFallo("LIBRO_NO_ENCONTRADO");
        }

        if (usuario === undefined) {
            return crearFallo("USUARIO_NO_ENCONTRADO");
        }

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

        const apartado = this.listaEspera.buscarApartado(idLibro);

        if (apartado !== undefined && apartado.idUsuario !== idUsuario) {
            return crearFallo("LIBRO_APARTADO");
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

        if (apartado !== undefined) {
            this.listaEspera.retirarApartado(idLibro);
        }

        return crearExito(prestamo);
    }

    public suscribirAvisosApartado(oyente: OyenteApartado): void {
        this.listaEspera.suscribir(oyente);
    }

    public revisarApartadosVencidos(fecha: Date): void {
        this.listaEspera.revisarApartadosVencidos(fecha);
    }

    public obtenerListaEspera(idLibro: number): number[] {
        return this.listaEspera.obtenerEsperando(idLibro);
    }

    public async apuntarEnListaEspera(
        idLibro: number,
        idUsuario: number
    ): Promise<ResultadoListaEspera> {
        if (!esEnteroPositivo(idLibro) || !esEnteroPositivo(idUsuario)) {
            return crearFallo("ID_INVALIDO");
        }

        const [libro, usuario] = await Promise.all([
            this.buscarLibroPorId(idLibro),
            this.buscarUsuarioPorId(idUsuario)
        ]);

        if (libro === undefined) {
            return crearFallo("LIBRO_NO_ENCONTRADO");
        }

        if (usuario === undefined) {
            return crearFallo("USUARIO_NO_ENCONTRADO");
        }

        const apartado = this.listaEspera.buscarApartado(idLibro);

        if (
            libro.estaDisponible() &&
            (apartado === undefined || apartado.idUsuario === idUsuario)
        ) {
            return crearFallo("LIBRO_DISPONIBLE");
        }

        if (this.listaEspera.estaEnLista(idLibro, idUsuario)) {
            return crearFallo("YA_EN_LISTA_ESPERA");
        }

        if (
            this.registroPrestamos.buscarPrestamoActivoPorLibroYUsuario(
                idLibro,
                usuario
            ) !== undefined
        ) {
            return crearFallo("LIBRO_PRESTADO_AL_USUARIO");
        }

        const evaluacion = usuario.evaluarSolicitudPrestamo();

        if (!evaluacion.exito) {
            return evaluacion;
        }

        this.listaEspera.apuntar(idLibro, idUsuario);

        return crearExito(undefined);
    }
}
