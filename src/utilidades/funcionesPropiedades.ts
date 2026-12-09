export function obtenerPropiedad<T, K extends keyof T>(
    objeto: T,
    propiedad: K
): T[K] {
    return objeto[propiedad];
}

export function obtenerValoresPropiedad<T, K extends keyof T>(
    elementos: Iterable<T>,
    propiedad: K
): T[K][] {
    const resultados: T[K][] = [];

    for (const elemento of elementos) {
        resultados.push(elemento[propiedad]);
    }

    return resultados;
}

export function buscarPorPropiedad<T, K extends keyof T>(
    elementos: Iterable<T>,
    propiedad: K,
    valor: T[K]
): T | undefined {
    for (const elemento of elementos) {
        if (elemento[propiedad] === valor) {
            return elemento;
        }
    }

    return undefined;
}

export function filtrarPorPropiedad<T, K extends keyof T>(
    elementos: Iterable<T>,
    propiedad: K,
    valor: T[K]
): T[] {
    const resultados: T[] = [];

    for (const elemento of elementos) {
        if (elemento[propiedad] === valor) {
            resultados.push(elemento);
        }
    }

    return resultados;
}

export function existePorPropiedad<T, K extends keyof T>(
    elementos: Iterable<T>,
    propiedad: K,
    valor: T[K]
): boolean {
    for (const elemento of elementos) {
        if (elemento[propiedad] === valor) {
            return true;
        }
    }

    return false;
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
    elementos: Iterable<T>,
    propiedad: K
): T[K][] {
    const valoresUnicos = new Set<T[K]>();

    for (const elemento of elementos) {
        valoresUnicos.add(elemento[propiedad]);
    }

    return [...valoresUnicos];
}
