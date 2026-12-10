
import type { Activable } from "../interfaces/activable.js";
import { Persona } from "./persona.js";

export class Bibliotecario extends Persona implements Activable {

    private activo = true;

    constructor(id: number, nombre: string) {
        super(id, nombre);
    }

    public override obtenerRol(): string {
        return "Bibliotecario";
    }

    public override obtenerDescripcion(): string {
        const estado = this.estaActivo()
            ? "Activo"
            : "Inactivo";

        return `${super.obtenerDescripcion()} | ${this.formatearEstado(estado)}`;
    }

    public estaActivo(): boolean {
        return this.activo;
    }

    public activar(): boolean {
        if (this.estaActivo()) {
            return false;
        }

        this.activo = true;

        return true;
    }

    public desactivar(): boolean {
        if (!this.estaActivo()) {
            return false;
        }

        this.activo = false;

        return true;
    }
}
