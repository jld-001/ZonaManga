import { readFile } from "node:fs/promises";
import { Bibliotecario } from "./entidades/bibliotecario.js";
import { Libro } from "./entidades/libro.js";
import { crearServidor } from "./http/fabricaServidor.js";
import { crearBibliotecaEnMemoria } from "./servicios/fabricaBiblioteca.js";
import { crearUsuarioPorPerfil } from "./servicios/fabricaUsuarios.js";

const puerto = 3000;
const biblioteca = crearBibliotecaEnMemoria(1, "Biblioteca de anime");

await biblioteca.registrarLibro(new Libro(1, "One Piece, vol. 1", "Eiichiro Oda"));
await biblioteca.registrarLibro(new Libro(2, "Spy x Family, vol. 1", "Tatsuya Endo"));
await biblioteca.registrarLibro(new Libro(3, "Sword Art Online, vol. 1", "Reki Kawahara"));
await biblioteca.registrarLibro(new Libro(4, "Re:Zero, vol. 1", "Tappei Nagatsuki"));

await biblioteca.registrarUsuario(crearUsuarioPorPerfil(1, "Ana", "Regular"));
await biblioteca.registrarUsuario(crearUsuarioPorPerfil(2, "Carlos", "Regular"));
await biblioteca.registrarBibliotecario(new Bibliotecario(1, "Roberto"));

await biblioteca.realizarPrestamo(4, 2, 1);

const pagina = await readFile(new URL("../publico/index.html", import.meta.url), "utf-8");
const script = await readFile(new URL("../publico/prestamo.js", import.meta.url), "utf-8");

crearServidor(biblioteca, {
    "/": { contenido: pagina, tipo: "text/html; charset=utf-8" },
    "/prestamo.js": { contenido: script, tipo: "text/javascript; charset=utf-8" }
}).listen(puerto, () => {
    console.log(`Servidor escuchando en http://localhost:${puerto}`);
});
