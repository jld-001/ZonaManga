
export class Coleccion<T> {

    private readonly elementos: T[];

    constructor(elementosIniciales: readonly T[] = []) {
        this.elementos = [...elementosIniciales];
    }

    public agregar(elemento: T): void {
        this.elementos.push(elemento);
    }

    public agregarVarios(elementos: readonly T[]): void {
        for (const elemento of elementos) {
            this.agregar(elemento);
        }
    }

    public obtenerTodos(): T[] {
        return [...this.elementos];
    }

    public consultarCantidad(): number {
        return this.elementos.length;
    }

    public estaVacia(): boolean {
        return this.elementos.length === 0;
    }

    public obtenerPrimero(): T | undefined {
        return this.elementos[0];
    }

    public obtenerUltimo(): T | undefined {
        return this.elementos[this.elementos.length - 1];
    }

    public obtenerPorIndice(indice: number): T | undefined {
        if (!this.esIndiceValido(indice)) {
            return undefined;
        }

        return this.elementos[indice];
    }

    public contiene(elemento: T): boolean {
        return this.elementos.includes(elemento);
    }

    public buscar(
        condicion: (elemento: T) => boolean
    ): T | undefined {
        return this.elementos.find(condicion);
    }

    public filtrar(
        condicion: (elemento: T) => boolean
    ): T[] {
        return this.elementos.filter(condicion);
    }

    public transformar<R>(
        transformacion: (elemento: T) => R
    ): R[] {
        return this.elementos.map(transformacion);
    }

    public eliminar(elemento: T): boolean {
        const indice = this.elementos.indexOf(elemento);

        if (indice === -1) {
            return false;
        }

        return this.eliminarPorIndice(indice);
    }

    public eliminarPorIndice(indice: number): boolean {
        if (!this.esIndiceValido(indice)) {
            return false;
        }

        this.elementos.splice(indice, 1);

        return true;
    }

    public vaciar(): void {
        this.elementos.length = 0;
    }

    private esIndiceValido(indice: number): boolean {
        return Number.isSafeInteger(indice) &&
            indice >= 0 &&
            indice < this.elementos.length;
    }
}
