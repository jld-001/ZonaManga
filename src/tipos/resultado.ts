export type Exito<T> = {
    readonly exito: true;
    readonly datos: T;
};

export type Fallo<E> = {
    readonly exito: false;
    readonly error: E;
};

export type Resultado<T, E> =
    Exito<T> | Fallo<E>;

export function crearExito<T>(
    datos: T
): Exito<T> {
    return {
        exito: true,
        datos
    };
}

export function crearFallo<E>(
    error: E
): Fallo<E> {
    return {
        exito: false,
        error
    };
}

export function casoNoContemplado(
    valor: never
): never {
    throw new Error(
        `Caso no contemplado: ${String(valor)}`
    );
}
