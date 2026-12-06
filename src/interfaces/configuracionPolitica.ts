
export interface ConfiguracionPolitica {

    maxPrestamosActivos?: number;

    plazoPrestamo?: number;

    tarifaMultaDiaria?: number;
}

export type ConfiguracionPoliticaCompleta =
    Required<ConfiguracionPolitica>;

export type CambiosConfiguracionPolitica =
    Partial<ConfiguracionPoliticaCompleta>;

export type ConfiguracionPoliticaProtegida =
    Readonly<ConfiguracionPoliticaCompleta>;
