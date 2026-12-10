import type { ConsultableEstado } from "./consultableEstado.js";

export interface Activable extends ConsultableEstado {
    activar(): boolean;
    desactivar(): boolean;
}
