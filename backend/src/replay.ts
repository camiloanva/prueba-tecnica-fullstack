import { readFileSync } from "node:fs";

async function replay() {
    const archivo = readFileSync("../datos/eventos.json", "utf-8");
    const eventos = JSON.parse(archivo);

    let exitosos = 0;
    let errores = 0;

    for (const evento of eventos) {
        const respuesta = await fetch("http://localhost:3000/eventos", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(evento)
        });

        if (respuesta.ok) {
            exitosos++;
        } else {
            errores++;
        }

        console.log(evento.id, respuesta.status);
    }

    console.log("Total de eventos:", eventos.length);
    console.log("Respuestas exitosas:", exitosos);
    console.log("Respuestas con error:", errores);

    if (errores > 0) {
        process.exitCode = 1;
    }
}

replay().catch(error => {
    console.error("Error durante la reproducción:", error);
    process.exitCode = 1;
});