
export function identidad<T>(elemento: T): T {
    return elemento;
}

export function obtenerPrimero<T>(
    elementos: readonly T[]
): T | undefined {
    return elementos[0];
}

export function obtenerUltimo<T>(
    elementos: readonly T[]
): T | undefined {
    return elementos[elementos.length - 1];
}

export function obtenerElementoPorIndice<T>(
    elementos: readonly T[],
    indice: number
): T | undefined {
    if (
        !Number.isSafeInteger(indice) ||
        indice < 0 ||
        indice >= elementos.length
    ) {
        return undefined;
    }

    return elementos[indice];
}

export function copiarElementos<T>(
    elementos: readonly T[]
): T[] {
    return [...elementos];
}

export function combinarElementos<T>(
    primerosElementos: readonly T[],
    segundosElementos: readonly T[]
): T[] {
    return [
        ...primerosElementos,
        ...segundosElementos
    ];
}

export function filtrarElementos<T>(
    elementos: readonly T[],
    condicion: (elemento: T) => boolean
): T[] {
    return elementos.filter(condicion);
}

export function transformarElementos<T, R>(
    elementos: readonly T[],
    transformacion: (elemento: T) => R
): R[] {
    return elementos.map(transformacion);
}

export function buscarElemento<T>(
    elementos: readonly T[],
    condicion: (elemento: T) => boolean
): T | undefined {
    return elementos.find(condicion);
}

export function crearPar<T, U>(
    primerElemento: T,
    segundoElemento: U
): [T, U] {
    return [primerElemento, segundoElemento];
}
