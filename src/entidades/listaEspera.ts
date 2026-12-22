import type { Apartado } from "../tipos/apartado.js";
import type { OyenteApartado } from "../interfaces/oyenteApartado.js";

export class ListaEspera {

    private static readonly diasApartado = 2;

    private static readonly milisegundosPorDia = 24 * 60 * 60 * 1000;

    private readonly esperas = new Map<number, number[]>();

    private readonly apartados = new Map<number, Apartado>();

    private readonly oyentes: OyenteApartado[] = [];

    public suscribir(oyente: OyenteApartado): void {
        this.oyentes.push(oyente);
    }

    public apuntar(idLibro: number, idUsuario: number): boolean {
        if (this.estaEnLista(idLibro, idUsuario)) {
            return false;
        }

        const espera = this.esperas.get(idLibro) ?? [];

        espera.push(idUsuario);
        this.esperas.set(idLibro, espera);

        return true;
    }

    public estaEnLista(idLibro: number, idUsuario: number): boolean {
        return this.obtenerEsperando(idLibro).includes(idUsuario);
    }

    public obtenerEsperando(idLibro: number): number[] {
        return [...(this.esperas.get(idLibro) ?? [])];
    }

    public buscarApartado(idLibro: number): Apartado | undefined {
        const apartado = this.apartados.get(idLibro);

        return apartado === undefined
            ? undefined
            : this.copiar(apartado);
    }

    public apartarParaElSiguiente(idLibro: number, fechaAviso: Date): boolean {
        const idUsuario = this.esperas.get(idLibro)?.shift();

        if (idUsuario === undefined) {
            this.apartados.delete(idLibro);
            return false;
        }

        const apartado: Apartado = {
            idLibro,
            idUsuario,
            fechaLimite: new Date(
                fechaAviso.getTime() +
                ListaEspera.diasApartado * ListaEspera.milisegundosPorDia
            )
        };

        this.apartados.set(idLibro, apartado);
        this.avisar(apartado);

        return true;
    }

    public revisarApartadosVencidos(fecha: Date): void {
        const vencidos = [...this.apartados.values()].filter(
            apartado => fecha.getTime() >= apartado.fechaLimite.getTime()
        );

        for (const apartado of vencidos) {
            this.apartarParaElSiguiente(apartado.idLibro, fecha);
        }
    }

    public retirarApartado(idLibro: number): boolean {
        return this.apartados.delete(idLibro);
    }

    private avisar(apartado: Apartado): void {
        for (const oyente of this.oyentes) {
            oyente.avisarApartado(this.copiar(apartado));
        }
    }

    private copiar(apartado: Apartado): Apartado {
        return {
            idLibro: apartado.idLibro,
            idUsuario: apartado.idUsuario,
            fechaLimite: new Date(apartado.fechaLimite.getTime())
        };
    }
}
