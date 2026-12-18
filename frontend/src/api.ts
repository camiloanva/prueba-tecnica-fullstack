import type { Cliente, Recaudo, CasoRevision } from "./types";

async function solicitar<T>(ruta: string): Promise<T> {

    const respuesta = await fetch(`/api${ruta}`);

    if (!respuesta.ok) {
        throw new Error(`Error HTTP: ${respuesta.status}`);
    }

    return await respuesta.json();
}

export async function consultarCartera(fechaCorte: string) {

    const respuesta = await solicitar<{
        fechaCorte: string;
        clientes: Cliente[];
    }>(`/cartera?fechaCorte=${fechaCorte}`);

    return respuesta.clientes;
}

export async function consultarRecaudo(fechaCorte: string) {

    const respuesta = await solicitar<{
        fechaCorte: string;
        recaudo: Recaudo[];
    }>(`/cartera/recaudo?fechaCorte=${fechaCorte}`);

    return respuesta.recaudo;
}

export async function consultarRevision(fechaCorte: string) {

    const respuesta = await solicitar<{
        fechaCorte: string;
        casos: CasoRevision[];
    }>(`/cartera/revision?fechaCorte=${fechaCorte}`);

    return respuesta.casos;
}