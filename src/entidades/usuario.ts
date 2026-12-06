
import { Persona } from "./persona.js";
import type { Membresia } from "./membresia.js";
import type { Multa } from "./multa.js";
import type { PoliticaPrestamo } from "../interfaces/politicaPrestamos.js";

import type {
    ResultadoSolicitudPrestamo
} from "../tipos/resultadoPrestamo.js";

import {
    crearExito,
    crearFallo
} from "../tipos/resultado.js";

import { validarContratoPolitica } from "../validadores/validadorPoliticaPrestamo.js";

export class Usuario extends Persona {

    private prestamosActivos = 0;
    private usuarioSuspendido = false;

    private membresia: Membresia | null = null;

    private readonly multas = new Map<number, Multa>();

    private readonly politicaRegular: PoliticaPrestamo;

    private readonly politicaMiembro: PoliticaPrestamo;

    constructor(
        id: number,
        nombre: string,
        politicaRegular: PoliticaPrestamo,
        politicaMiembro: PoliticaPrestamo
    ) {
        super(id, nombre);

        const resultadoRegular =
            validarContratoPolitica(politicaRegular);

        if (!resultadoRegular.exito) {
            throw new Error(
                `Política regular inválida: ${resultadoRegular.error}`
            );
        }

        const resultadoMiembro =
            validarContratoPolitica(politicaMiembro);

        if (!resultadoMiembro.exito) {
            throw new Error(
                `Política de miembro inválida: ${resultadoMiembro.error}`
            );
        }

        this.politicaRegular = politicaRegular;
        this.politicaMiembro = politicaMiembro;
    }

    public override obtenerRol(): string {
        return "Usuario";
    }

    public override obtenerDescripcion(): string {
        const estado = this.estaSuspendido()
            ? "Suspendido"
            : "No suspendido";

        return `${super.obtenerDescripcion()} | ${this.formatearEstado(estado)} | Préstamos activos: ${this.consultarPrestamosActivos()}`;
    }

    private obtenerPoliticaPrestamo(): PoliticaPrestamo {
        return this.tieneMembresiaActiva()
            ? this.politicaMiembro
            : this.politicaRegular;
    }

    public obtenerMaxPrestamosActivos(): number {
        return this.obtenerPoliticaPrestamo()
            .obtenerMaxPrestamosActivos();
    }

    public obtenerPlazoPrestamo(): number {
        return this.obtenerPoliticaPrestamo()
            .obtenerPlazoPrestamo();
    }

    public obtenerTarifaMultaDiaria(): number {
        return this.obtenerPoliticaPrestamo()
            .obtenerTarifaMultaDiaria();
    }

    public puedeSolicitarPrestamo(): boolean {
        return this.evaluarSolicitudPrestamo().exito;
    }

    public registrarPrestamo(): boolean {
        if (!this.puedeSolicitarPrestamo()) {
            return false;
        }

        this.prestamosActivos++;

        return true;
    }

    public registrarDevolucion(): boolean {
        if (this.prestamosActivos <= 0) {
            return false;
        }

        this.prestamosActivos--;

        return true;
    }

    public consultarPrestamosActivos(): number {
        return this.prestamosActivos;
    }

    public suspender(): void {
        this.usuarioSuspendido = true;
    }

    public reactivar(): void {
        this.usuarioSuspendido = false;
    }

    public estaSuspendido(): boolean {
        return this.usuarioSuspendido;
    }

    public asignarMembresia(membresia: Membresia): boolean {
        if (this.membresia !== null) {
            return false;
        }

        if (membresia.titular.trim() !== this.nombre) {
            return false;
        }

        this.membresia = membresia;

        return true;
    }

    public retirarMembresia(): boolean {
        if (this.membresia === null) {
            return false;
        }

        this.membresia = null;

        return true;
    }

    public getMembresia(): Membresia | null {
        return this.membresia;
    }

    public tieneMembresiaActiva(): boolean {
        return this.membresia?.estaActiva() ?? false;
    }

    public registrarMulta(multa: Multa): boolean {
        if (this.multas.has(multa.id)) {
            return false;
        }

        this.multas.set(multa.id, multa);

        return true;
    }

    public buscarMultaPorId(id: number): Multa | undefined {
        return this.multas.get(id);
    }

    public obtenerMultas(): Multa[] {
        return [...this.multas.values()];
    }

    public obtenerMultasPendientes(): Multa[] {
        return this.obtenerMultas().filter(
            multa => !multa.estaPagada()
        );
    }

    public obtenerMultasPagadas(): Multa[] {
        return this.obtenerMultas().filter(
            multa => multa.estaPagada()
        );
    }

    public tieneMultasPendientes(): boolean {
        return this.obtenerMultas().some(
            multa => !multa.estaPagada()
        );
    }

    public consultarSaldoMultas(): number {
        return this.obtenerMultas().reduce(
            (total, multa) => total + multa.getSaldo(),
            0
        );
    }

    public abonarMulta(idMulta: number, monto: number): boolean {
        const multa = this.buscarMultaPorId(idMulta);

        if (multa === undefined) {
            return false;
        }

        return multa.abonar(monto);
    }

    public evaluarSolicitudPrestamo(): ResultadoSolicitudPrestamo {
        if (this.estaSuspendido()) {
            return crearFallo("USUARIO_SUSPENDIDO");
        }

        if (this.tieneMultasPendientes()) {
            return crearFallo("MULTAS_PENDIENTES");
        }

        if (
            this.membresia !== null &&
            !this.tieneMembresiaActiva()
        ) {
            return crearFallo("MEMBRESIA_INACTIVA");
        }

        if (
            this.consultarPrestamosActivos() >=
            this.obtenerMaxPrestamosActivos()
        ) {
            return crearFallo(
                "LIMITE_PRESTAMOS_ALCANZADO"
            );
        }

        return crearExito(undefined);
    }
}
