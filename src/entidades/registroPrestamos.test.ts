import { assert, describe, expect, it } from "vitest";
import { PoliticaMiembro } from "../politicas/politicaMiembro.js";
import { PoliticaRegular } from "../politicas/politicaRegular.js";
import { Bibliotecario } from "./bibliotecario.js";
import { Libro } from "./libro.js";
import { Prestamo } from "./prestamo.js";
import { RegistroPrestamos } from "./registroPrestamos.js";
import { Usuario } from "./usuario.js";

function crearUsuario(id: number, nombre: string): Usuario {
    return new Usuario(id, nombre, new PoliticaRegular(), new PoliticaMiembro());
}

function crearEscenario() {
    const ana = crearUsuario(1, "Ana");
    const carlos = crearUsuario(2, "Carlos");
    const roberto = new Bibliotecario(1, "Roberto");
    const laura = new Bibliotecario(2, "Laura");

    const activo = new Prestamo(1, new Libro(1, "1984", "George Orwell"), ana, new Date("2026-11-01T10:00:00Z"), roberto);
    assert(activo.libro.prestar());
    assert(ana.registrarPrestamo());

    const finalizado = new Prestamo(2, new Libro(2, "Física", "Serway"), ana, new Date("2026-11-05T10:00:00Z"), roberto);
    assert(finalizado.finalizar(new Date("2026-11-10T10:00:00Z"), "Bueno"));

    const danado = new Prestamo(3, new Libro(3, "Ficciones", "Jorge Luis Borges"), carlos, new Date("2026-11-10T10:00:00Z"), laura);
    assert(danado.finalizar(new Date("2026-11-20T10:00:00Z"), "Dañado", "Tapa rota"));

    const anulado = new Prestamo(4, new Libro(4, "Don Quijote", "Miguel de Cervantes"), ana, new Date("2026-11-15T10:00:00Z"), laura);
    assert(anulado.anular(new Date("2026-11-16T10:00:00Z"), "Registrado por error"));

    const segundoActivo = new Prestamo(5, new Libro(5, "El principito", "Antoine de Saint-Exupéry"), ana, new Date("2026-11-18T10:00:00Z"), laura);
    assert(segundoActivo.libro.prestar());
    assert(ana.registrarPrestamo());

    const registro = crearRegistroCon([activo, finalizado, danado, anulado, segundoActivo]);

    return { registro, ana, carlos, activo, finalizado, danado, anulado, segundoActivo };
}

function crearRegistroCon(prestamos: Prestamo[]): RegistroPrestamos {
    const registro = new RegistroPrestamos();

    for (const prestamo of prestamos) {
        assert(registro.registrarPrestamo(prestamo));
    }

    return registro;
}

describe("RegistroPrestamos: guardar y buscar", () => {
    it("empieza vacío", () => {
        const registro = new RegistroPrestamos();

        expect(registro.consultarCantidadPrestamos()).toBe(0);
        expect(registro.obtenerPrestamos().length).toBe(0);
        expect(registro.buscarPrestamoPorId(1)).toBe(undefined);
        expect(registro.existePrestamo(1)).toBe(false);
    });

    it("guarda los préstamos que recibe y los encuentra por id", () => {
        const { registro, finalizado } = crearEscenario();

        expect(registro.consultarCantidadPrestamos()).toBe(5);
        expect(registro.existePrestamo(2)).toBe(true);
        expect(registro.buscarPrestamoPorId(2)).toBe(finalizado);
        expect(registro.existePrestamo(99)).toBe(false);
        expect(registro.buscarPrestamoPorId(99)).toBe(undefined);
    });

    it("no guarda dos veces el mismo préstamo ni otro con un id repetido", () => {
        const { registro, activo, ana } = crearEscenario();
        const repetido = new Prestamo(1, new Libro(6, "Rayuela", "Julio Cortázar"), ana, new Date("2026-11-20T10:00:00Z"), activo.bibliotecario);

        expect(registro.registrarPrestamo(activo)).toBe(false);
        expect(registro.registrarPrestamo(repetido)).toBe(false);
        expect(registro.consultarCantidadPrestamos()).toBe(5);
        expect(registro.buscarPrestamoPorId(1)).toBe(activo);
    });

    it("no cambia si se modifica la lista que entrega", () => {
        const { registro } = crearEscenario();
        const prestamos = registro.obtenerPrestamos();

        prestamos.length = 0;

        expect(registro.consultarCantidadPrestamos()).toBe(5);
        expect(registro.obtenerPrestamos().length).toBe(5);
    });

    it("busca el préstamo activo de un libro", () => {
        const { registro, activo, segundoActivo } = crearEscenario();

        expect(registro.buscarPrestamoActivoPorLibro(1)).toBe(activo);
        expect(registro.buscarPrestamoActivoPorLibro(5)).toBe(segundoActivo);
        expect(registro.buscarPrestamoActivoPorLibro(2)).toBe(undefined);
        expect(registro.buscarPrestamoActivoPorLibro(4)).toBe(undefined);
        expect(registro.buscarPrestamoActivoPorLibro(99)).toBe(undefined);
    });

    it("busca el primer préstamo activo de un usuario", () => {
        const { registro, ana, carlos, activo } = crearEscenario();

        expect(registro.buscarPrimerPrestamoActivoPorUsuario(ana)).toBe(activo);
        expect(registro.buscarPrimerPrestamoActivoPorUsuario(carlos)).toBe(undefined);
    });

    it("busca el primer préstamo activo de un bibliotecario", () => {
        const { registro, activo, segundoActivo } = crearEscenario();

        expect(registro.buscarPrimerPrestamoActivoPorBibliotecario(1)).toBe(activo);
        expect(registro.buscarPrimerPrestamoActivoPorBibliotecario(2)).toBe(segundoActivo);
        expect(registro.buscarPrimerPrestamoActivoPorBibliotecario(99)).toBe(undefined);
    });

    it("busca la primera devolución con daños", () => {
        const { registro, danado } = crearEscenario();

        expect(registro.buscarPrimeraDevolucionConDanos()).toBe(danado);
    });

    it("no encuentra devoluciones con daños si todas fueron en buen estado", () => {
        const { activo, finalizado } = crearEscenario();
        const registro = new RegistroPrestamos();
        registro.registrarPrestamo(activo);
        registro.registrarPrestamo(finalizado);

        expect(registro.buscarPrimeraDevolucionConDanos()).toBe(undefined);
    });

    it("busca el préstamo activo de un libro para un usuario", () => {
        const { registro, ana, carlos, activo, segundoActivo } = crearEscenario();

        expect(registro.buscarPrestamoActivoPorLibroYUsuario(1, ana)).toBe(activo);
        expect(registro.buscarPrestamoActivoPorLibroYUsuario(5, ana)).toBe(segundoActivo);
        expect(registro.buscarPrestamoActivoPorLibroYUsuario(1, carlos)).toBe(undefined);
        expect(registro.buscarPrestamoActivoPorLibroYUsuario(2, ana)).toBe(undefined);
    });

    it("reconoce al usuario por su id aunque llegue como otro objeto", () => {
        const { registro, activo } = crearEscenario();
        const otraAna = crearUsuario(1, "Ana");

        expect(registro.buscarPrimerPrestamoActivoPorUsuario(otraAna)).toBe(activo);
        expect(registro.buscarPrestamoActivoPorLibroYUsuario(1, otraAna)).toBe(activo);
    });

    it("no encuentra nada en un registro vacío", () => {
        const registro = new RegistroPrestamos();
        const ana = crearUsuario(1, "Ana");

        expect(registro.buscarPrestamoActivoPorLibro(1)).toBe(undefined);
        expect(registro.buscarPrimerPrestamoActivoPorUsuario(ana)).toBe(undefined);
        expect(registro.buscarPrimerPrestamoActivoPorBibliotecario(1)).toBe(undefined);
        expect(registro.buscarPrimeraDevolucionConDanos()).toBe(undefined);
        expect(registro.buscarPrestamoActivoPorLibroYUsuario(1, ana)).toBe(undefined);
    });
});

describe("RegistroPrestamos: siguiente id", () => {
    it("empieza por el 1 en un registro vacío", () => {
        const registro = new RegistroPrestamos();

        expect(registro.calcularSiguienteIdPrestamo()).toBe(1);
    });

    it("sigue al mayor id con préstamos consecutivos", () => {
        const { registro } = crearEscenario();

        expect(registro.calcularSiguienteIdPrestamo()).toBe(6);
    });

    it("sigue al mayor id aunque haya huecos, sin repetir uno existente", () => {
        const { activo, finalizado, segundoActivo } = crearEscenario();
        const registro = crearRegistroCon([activo, finalizado, segundoActivo]);

        expect(registro.obtenerIdsPrestamos()).toEqual([1, 2, 5]);
        expect(registro.calcularSiguienteIdPrestamo()).toBe(6);
    });
});

describe("RegistroPrestamos: listas filtradas", () => {
    it("separa los préstamos activos de los finalizados", () => {
        const { registro } = crearEscenario();

        expect(registro.obtenerPrestamosActivos().map(p => p.id)).toEqual([1, 5]);
        expect(registro.obtenerPrestamosFinalizados().map(p => p.id)).toEqual([2, 3]);
    });

    it("entrega el historial completo de un usuario, anulados incluidos", () => {
        const { registro, ana, carlos } = crearEscenario();

        expect(registro.obtenerHistorialUsuario(ana).map(p => p.id)).toEqual([1, 2, 4, 5]);
        expect(registro.obtenerHistorialUsuario(carlos).map(p => p.id)).toEqual([3]);
        expect(registro.obtenerHistorialUsuario(crearUsuario(1, "Ana")).map(p => p.id)).toEqual([1, 2, 4, 5]);
    });

    it("entrega solo los préstamos activos de un usuario", () => {
        const { registro, ana, carlos } = crearEscenario();

        expect(registro.obtenerPrestamosActivosPorUsuario(ana).map(p => p.id)).toEqual([1, 5]);
        expect(registro.obtenerPrestamosActivosPorUsuario(carlos).map(p => p.id)).toEqual([]);
        expect(registro.obtenerPrestamosActivosPorUsuario(crearUsuario(1, "Ana")).map(p => p.id)).toEqual([1, 5]);
    });

    it("entrega el historial de un libro", () => {
        const { registro } = crearEscenario();

        expect(registro.obtenerHistorialLibro(1).map(p => p.id)).toEqual([1]);
        expect(registro.obtenerHistorialLibro(99).map(p => p.id)).toEqual([]);
    });

    it("entrega los préstamos que atendió un bibliotecario", () => {
        const { registro } = crearEscenario();

        expect(registro.obtenerPrestamosPorBibliotecario(1).map(p => p.id)).toEqual([1, 2]);
        expect(registro.obtenerPrestamosPorBibliotecario(2).map(p => p.id)).toEqual([3, 4, 5]);
        expect(registro.obtenerPrestamosPorBibliotecario(99).map(p => p.id)).toEqual([]);
    });

    it("entrega las devoluciones con daños", () => {
        const { registro } = crearEscenario();

        expect(registro.obtenerDevolucionesConDanos().map(p => p.id)).toEqual([3]);
    });

    it("entrega los préstamos de un rango de fechas, con los dos bordes incluidos", () => {
        const { registro } = crearEscenario();

        const enRango = registro.obtenerPrestamosPorRangoFechas(new Date("2026-11-05T10:00:00Z"), new Date("2026-11-15T10:00:00Z"));

        expect(enRango.map(p => p.id)).toEqual([2, 3, 4]);
    });

    it("con los dos bordes iguales entrega el préstamo de ese instante", () => {
        const { registro } = crearEscenario();

        expect(registro.obtenerPrestamosPorRangoFechas(new Date("2026-11-10T10:00:00Z"), new Date("2026-11-10T10:00:00Z")).map(p => p.id)).toEqual([3]);
    });

    it("con un rango que lo abarca todo entrega todos los préstamos", () => {
        const { registro } = crearEscenario();

        expect(registro.obtenerPrestamosPorRangoFechas(new Date("2026-11-01T00:00:00Z"), new Date("2026-11-30T23:59:59Z")).length).toBe(5);
    });

    it("no entrega nada con un rango sin coincidencias, invertido o con fechas inválidas", () => {
        const { registro } = crearEscenario();

        expect(registro.obtenerPrestamosPorRangoFechas(new Date("2026-10-01T00:00:00Z"), new Date("2026-10-31T23:59:59Z")).length).toBe(0);
        expect(registro.obtenerPrestamosPorRangoFechas(new Date("2026-11-20T00:00:00Z"), new Date("2026-11-01T00:00:00Z")).length).toBe(0);
        expect(registro.obtenerPrestamosPorRangoFechas(new Date(NaN), new Date("2026-11-20T00:00:00Z")).length).toBe(0);
        expect(registro.obtenerPrestamosPorRangoFechas(new Date("2026-11-01T00:00:00Z"), new Date(NaN)).length).toBe(0);
    });

    it("no cambia si se modifica una lista filtrada que entrega", () => {
        const { registro } = crearEscenario();
        const activos = registro.obtenerPrestamosActivos();
        const enRango = registro.obtenerPrestamosPorRangoFechas(new Date("2026-11-01T00:00:00Z"), new Date("2026-11-30T23:59:59Z"));

        activos.length = 0;
        enRango.length = 0;

        expect(registro.obtenerPrestamosActivos().length).toBe(2);
        expect(registro.consultarCantidadPrestamos()).toBe(5);
    });
});

describe("RegistroPrestamos: transformaciones", () => {
    it("entrega los ids de todos los préstamos en orden", () => {
        const { registro } = crearEscenario();

        expect(registro.obtenerIdsPrestamos()).toEqual([1, 2, 3, 4, 5]);
    });

    it("entrega los títulos de los libros prestados ahora", () => {
        const { registro } = crearEscenario();

        expect(registro.obtenerTitulosLibrosPrestados()).toEqual(["1984", "El principito"]);
    });

    it("entrega el resumen de texto de cada préstamo", () => {
        const { registro, activo } = crearEscenario();
        const resumenes = registro.obtenerResumenesTextuales();

        expect(resumenes.length).toBe(5);
        expect(resumenes[0]).toBe(activo.obtenerResumen());
    });

    it("entrega el resumen de cada préstamo con su estado", () => {
        const { registro } = crearEscenario();
        const resumenes = registro.obtenerResumenesPrestamos();

        expect(resumenes.map(r => r.id)).toEqual([1, 2, 3, 4, 5]);
        expect(resumenes.map(r => r.estado)).toEqual(["Activo", "Finalizado", "Finalizado", "Anulado", "Activo"]);
    });

    it("entrega los resúmenes de los activos y del historial de un usuario", () => {
        const { registro, ana, carlos } = crearEscenario();

        expect(registro.obtenerResumenesPrestamosActivos().map(r => r.id)).toEqual([1, 5]);
        expect(registro.obtenerResumenHistorialUsuario(ana).map(r => r.id)).toEqual([1, 2, 4, 5]);
        expect(registro.obtenerResumenHistorialUsuario(carlos).map(r => r.usuario)).toEqual(["Carlos"]);
    });

    it("entrega el reporte de cada devolución, sin los anulados", () => {
        const { registro } = crearEscenario();
        const reportes = registro.obtenerReportesDevoluciones();

        expect(reportes.map(r => r.idPrestamo)).toEqual([2, 3]);
        expect(reportes.map(r => r.duracionDias)).toEqual([5, 10]);
    });

    it("entrega el reporte de las devoluciones con daños", () => {
        const { registro } = crearEscenario();
        const reportes = registro.obtenerReportesDevolucionesConDanos();

        expect(reportes.map(r => r.idPrestamo)).toEqual([3]);
        expect(reportes[0]?.presentaDanos).toBe(true);
        expect(reportes[0]?.observaciones).toBe("Tapa rota");
    });
});

describe("RegistroPrestamos: preguntas de sí o no", () => {
    it("sabe si hay préstamos activos", () => {
        const { registro, finalizado } = crearEscenario();

        expect(registro.existenPrestamosActivos()).toBe(true);
        expect(crearRegistroCon([finalizado]).existenPrestamosActivos()).toBe(false);
        expect(new RegistroPrestamos().existenPrestamosActivos()).toBe(false);
    });

    it("sabe si un usuario tiene préstamos activos", () => {
        const { registro, ana, carlos } = crearEscenario();

        expect(registro.usuarioTienePrestamosActivos(ana)).toBe(true);
        expect(registro.usuarioTienePrestamosActivos(carlos)).toBe(false);
        expect(registro.usuarioTienePrestamosActivos(crearUsuario(1, "Ana"))).toBe(true);
    });

    it("sabe si un libro está prestado ahora", () => {
        const { registro } = crearEscenario();

        expect(registro.libroTienePrestamoActivo(1)).toBe(true);
        expect(registro.libroTienePrestamoActivo(2)).toBe(false);
        expect(registro.libroTienePrestamoActivo(4)).toBe(false);
        expect(registro.libroTienePrestamoActivo(99)).toBe(false);
    });

    it("sabe si hubo devoluciones con daños", () => {
        const { registro, finalizado } = crearEscenario();

        expect(registro.existenDevolucionesConDanos()).toBe(true);
        expect(crearRegistroCon([finalizado]).existenDevolucionesConDanos()).toBe(false);
    });

    it("dice que todos están finalizados cuando no queda ninguno activo, anulados incluidos", () => {
        const { registro, finalizado, danado, anulado } = crearEscenario();

        expect(registro.todosLosPrestamosEstanFinalizados()).toBe(false);
        expect(crearRegistroCon([finalizado, danado]).todosLosPrestamosEstanFinalizados()).toBe(true);
        expect(crearRegistroCon([anulado]).todosLosPrestamosEstanFinalizados()).toBe(true);
        expect(new RegistroPrestamos().todosLosPrestamosEstanFinalizados()).toBe(true);
    });

    it("sabe si todas las devoluciones fueron sin daños", () => {
        const { registro, finalizado } = crearEscenario();

        expect(registro.todosLosPrestamosFinalizadosSinDanos()).toBe(false);
        expect(crearRegistroCon([finalizado]).todosLosPrestamosFinalizadosSinDanos()).toBe(true);
        expect(new RegistroPrestamos().todosLosPrestamosFinalizadosSinDanos()).toBe(true);
    });

    it("comprueba que los préstamos cuadran con sus libros y usuarios", () => {
        const { registro } = crearEscenario();

        expect(registro.todosLosPrestamosSonConsistentes()).toBe(true);
    });

    it("detecta un préstamo activo cuyo libro figura como disponible", () => {
        const { registro, activo } = crearEscenario();
        activo.libro.devolver();

        expect(registro.todosLosPrestamosSonConsistentes()).toBe(false);
    });

    it("detecta un préstamo activo de un usuario que no tiene préstamos", () => {
        const { registro, ana } = crearEscenario();
        ana.registrarDevolucion();
        ana.registrarDevolucion();

        expect(registro.todosLosPrestamosSonConsistentes()).toBe(false);
    });
});

describe("RegistroPrestamos: estadísticas", () => {
    it("suma y promedia los días de los préstamos devueltos", () => {
        const { registro } = crearEscenario();

        expect(registro.calcularTotalDiasPrestados()).toBe(15);
        expect(registro.calcularPromedioDuracionPrestamos()).toBe(7.5);
    });

    it("da 0 de promedio si no hay ninguna devolución", () => {
        const { activo } = crearEscenario();

        expect(crearRegistroCon([activo]).calcularPromedioDuracionPrestamos()).toBe(0);
        expect(new RegistroPrestamos().calcularPromedioDuracionPrestamos()).toBe(0);
    });

    it("encuentra el préstamo devuelto que más duró", () => {
        const { registro, danado } = crearEscenario();

        expect(registro.obtenerPrestamoDeMayorDuracion()).toBe(danado);
        expect(new RegistroPrestamos().obtenerPrestamoDeMayorDuracion()).toBe(undefined);
    });

    it("ante un empate de duración se queda con el primero", () => {
        const { finalizado, ana } = crearEscenario();
        const otroDeCincoDias = new Prestamo(6, new Libro(6, "Rayuela", "Julio Cortázar"), ana, new Date("2026-11-20T10:00:00Z"), finalizado.bibliotecario);
        assert(otroDeCincoDias.finalizar(new Date("2026-11-25T10:00:00Z"), "Bueno"));

        expect(crearRegistroCon([finalizado, otroDeCincoDias]).obtenerPrestamoDeMayorDuracion()).toBe(finalizado);
    });

    it("cuenta los préstamos de cada libro, sin los anulados", () => {
        const { registro, finalizado, ana } = crearEscenario();
        const otraVezFisica = new Prestamo(6, finalizado.libro, ana, new Date("2026-11-12T10:00:00Z"), finalizado.bibliotecario);

        expect(registro.contabilizarPrestamosPorLibro()).toEqual({ 1: 1, 2: 1, 3: 1, 5: 1 });
        expect(crearRegistroCon([finalizado, otraVezFisica]).contabilizarPrestamosPorLibro()).toEqual({ 2: 2 });
    });

    it("cuenta las devoluciones por estado físico del libro", () => {
        const { registro } = crearEscenario();

        expect(registro.contabilizarPrestamosPorEstadoFisico()).toEqual({ Bueno: 1, Deteriorado: 0, Dañado: 1 });
    });

    it("resume las estadísticas generales sin contar los anulados", () => {
        const { registro } = crearEscenario();

        expect(registro.obtenerEstadisticasGenerales()).toEqual({
            totalPrestamos: 4,
            prestamosActivos: 2,
            prestamosFinalizados: 2,
            devolucionesConDanos: 1,
            totalDiasPrestados: 15,
            promedioDuracionDias: 7.5
        });
    });

    it("da estadísticas a cero en un registro vacío", () => {
        expect(new RegistroPrestamos().obtenerEstadisticasGenerales()).toEqual({
            totalPrestamos: 0,
            prestamosActivos: 0,
            prestamosFinalizados: 0,
            devolucionesConDanos: 0,
            totalDiasPrestados: 0,
            promedioDuracionDias: 0
        });
    });

    it("entrega sin repetir los libros, bibliotecarios y usuarios que aparecen", () => {
        const { registro, ana } = crearEscenario();
        const usuarios = registro.obtenerUsuariosUnicos();

        expect(registro.obtenerIdsLibrosUnicos()).toEqual([1, 2, 3, 4, 5]);
        expect(registro.obtenerIdsBibliotecariosUnicos()).toEqual([1, 2]);
        expect(usuarios.map(u => u.id)).toEqual([1, 2]);
        expect(usuarios[0]).toBe(ana);
        expect(registro.consultarCantidadUsuariosConPrestamos()).toBe(2);
    });

    it("si el mismo usuario llega como dos objetos, se queda con el primero", () => {
        const { activo, ana } = crearEscenario();
        const otraAna = crearUsuario(1, "Ana");
        const deOtraAna = new Prestamo(6, new Libro(6, "Rayuela", "Julio Cortázar"), otraAna, new Date("2026-11-20T10:00:00Z"), activo.bibliotecario);
        const usuarios = crearRegistroCon([activo, deOtraAna]).obtenerUsuariosUnicos();

        expect(usuarios.length).toBe(1);
        expect(usuarios[0]).toBe(ana);
    });

    it("no repite un libro que se prestó dos veces", () => {
        const { finalizado, ana } = crearEscenario();
        const otraVezFisica = new Prestamo(6, finalizado.libro, ana, new Date("2026-11-12T10:00:00Z"), finalizado.bibliotecario);

        expect(crearRegistroCon([finalizado, otraVezFisica]).obtenerIdsLibrosUnicos()).toEqual([2]);
    });
});

describe("RegistroPrestamos: préstamos vencidos", () => {
    it("en la hora límite exacta el préstamo todavía no está vencido", () => {
        const { registro } = crearEscenario();

        expect(registro.obtenerPrestamosVencidos(new Date("2026-11-08T10:00:00Z")).map(p => p.id)).toEqual([]);
        expect(registro.existenPrestamosVencidos(new Date("2026-11-08T10:00:00Z"))).toBe(false);
    });

    it("un segundo después de la hora límite ya está vencido", () => {
        const { registro } = crearEscenario();

        expect(registro.obtenerPrestamosVencidos(new Date("2026-11-08T10:00:01Z")).map(p => p.id)).toEqual([1]);
        expect(registro.existenPrestamosVencidos(new Date("2026-11-08T10:00:01Z"))).toBe(true);
    });

    it("no cuenta los préstamos posteriores a la fecha de referencia", () => {
        const { registro } = crearEscenario();

        expect(registro.obtenerPrestamosVencidos(new Date("2026-11-10T10:00:00Z")).map(p => p.id)).toEqual([1]);
    });

    it("solo cuenta los activos: ni devueltos ni anulados", () => {
        const { registro } = crearEscenario();

        expect(registro.obtenerPrestamosVencidos(new Date("2026-11-26T10:00:00Z")).map(p => p.id)).toEqual([1, 5]);
        expect(registro.obtenerResumenesPrestamosVencidos(new Date("2026-11-26T10:00:00Z")).map(r => r.id)).toEqual([1, 5]);
    });

    it("rechaza una fecha de referencia inválida", () => {
        const { registro } = crearEscenario();

        expect(() => registro.obtenerPrestamosVencidos(new Date(NaN))).toThrow("La fecha de referencia no es válida.");
        expect(() => registro.existenPrestamosVencidos(new Date(NaN))).toThrow("La fecha de referencia no es válida.");
    });
});
