
export function obtenerPropiedad<T, K extends keyof T>(
    objeto: T,
    propiedad: K
): T[K] {
    return objeto[propiedad];
}

export function obtenerValoresPropiedad<T, K extends keyof T>(
    elementos: readonly T[],
    propiedad: K
): T[K][] {
    return elementos.map(
        elemento => elemento[propiedad]
    );
}

export function buscarPorPropiedad<T, K extends keyof T>(
    elementos: readonly T[],
    propiedad: K,
    valor: T[K]
): T | undefined {
    return elementos.find(
        elemento => elemento[propiedad] === valor
    );
}

export function filtrarPorPropiedad<T, K extends keyof T>(
    elementos: readonly T[],
    propiedad: K,
    valor: T[K]
): T[] {
    return elementos.filter(
        elemento => elemento[propiedad] === valor
    );
}

export function existePorPropiedad<T, K extends keyof T>(
    elementos: readonly T[],
    propiedad: K,
    valor: T[K]
): boolean {
    return elementos.some(
        elemento => elemento[propiedad] === valor
    );
}

export function compararPorPropiedad<T, K extends keyof T>(
    primerElemento: T,
    segundoElemento: T,
    propiedad: K
): boolean {
    return primerElemento[propiedad] ===
        segundoElemento[propiedad];
}

export function obtenerValoresUnicos<T, K extends keyof T>(
    elementos: readonly T[],
    propiedad: K
): T[K][] {
    return [
        ...new Set(
            obtenerValoresPropiedad(elementos, propiedad)
        )
    ];
}
