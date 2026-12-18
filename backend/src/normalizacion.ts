import { ErrorValidacion } from "./errores";

export function normalizarDocumento(documento: string): string {
    return documento.replace(/\D/g, "");
}

export function normalizarMonto(
    monto: unknown,
    version: string
): number {
    if (version === "2026-01") {
        if (
            typeof monto !== "number" ||
            !Number.isSafeInteger(monto) ||
            monto <= 0
        ) {
            throw new ErrorValidacion("Monto inválido");
        }

        return monto;
    }

    if (version === "2024-06") {
        if (
            typeof monto !== "string" ||
            !/^\d+\.\d{2}$/.test(monto)
        ) {
            throw new ErrorValidacion("Monto inválido");
        }

        const centavos = Number(monto.replace(".", ""));

        if (!Number.isSafeInteger(centavos) || centavos <= 0) {
            throw new ErrorValidacion("Monto inválido");
        }

        return centavos;
    }

    throw new ErrorValidacion("Versión de API no soportada");
}

export function normalizarPeriodo(
    periodo: unknown,
    fecha: string,
    version: string
): string {
    if (version === "2026-01") {
        if (
            typeof periodo !== "string" ||
            !/^\d{4}-(0[1-9]|1[0-2])$/.test(periodo)
        ) {
            throw new ErrorValidacion("Periodo inválido");
        }

        return `${periodo}-01`;
    }

    if (version === "2024-06") {
        const partes = new Intl.DateTimeFormat("en-CA", {
            timeZone: "America/Bogota",
            year: "numeric",
            month: "2-digit"
        }).formatToParts(new Date(fecha));

        const anio = partes.find(p => p.type === "year")?.value;
        const mes = partes.find(p => p.type === "month")?.value;

        return `${anio}-${mes}-01`;
    }

    throw new ErrorValidacion("Versión de API no soportada");
}