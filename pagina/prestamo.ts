interface PrestamoRegistrado {
    readonly id: number;
}

interface RespuestaError {
    readonly mensaje: string;
}

const formulario = document.querySelector<HTMLFormElement>("form");
const boton = document.querySelector<HTMLButtonElement>("form button");
const resultado = document.querySelector<HTMLParagraphElement>("#resultado");

if (formulario === null || boton === null || resultado === null) {
    throw new Error("Faltan el formulario, su botón o la zona de resultado en la página.");
}

formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    void registrarPrestamo(formulario, boton, resultado);
});

async function registrarPrestamo(
    formulario: HTMLFormElement,
    boton: HTMLButtonElement,
    resultado: HTMLParagraphElement
): Promise<void> {
    const datos = new FormData(formulario);
    const cuerpo = {
        idLibro: Number(datos.get("idLibro")),
        idUsuario: Number(datos.get("idUsuario")),
        idBibliotecario: Number(datos.get("idBibliotecario"))
    };

    boton.disabled = true;
    resultado.textContent = "Registrando el préstamo…";

    try {
        const respuesta = await fetch("/prestamos", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(cuerpo)
        });
        const contenido: unknown = await respuesta.json();

        if (respuesta.ok && esPrestamoRegistrado(contenido)) {
            resultado.textContent = `Préstamo nº ${contenido.id} registrado.`;
            formulario.reset();
        } else if (esRespuestaError(contenido)) {
            resultado.textContent = contenido.mensaje;
        } else {
            resultado.textContent = "El servidor respondió algo inesperado.";
        }
    } catch {
        resultado.textContent = "No se pudo conectar con el servidor.";
    } finally {
        boton.disabled = false;
    }
}

function esPrestamoRegistrado(valor: unknown): valor is PrestamoRegistrado {
    return typeof valor === "object" && valor !== null &&
        "id" in valor && typeof valor.id === "number";
}

function esRespuestaError(valor: unknown): valor is RespuestaError {
    return typeof valor === "object" && valor !== null &&
        "mensaje" in valor && typeof valor.mensaje === "string";
}
