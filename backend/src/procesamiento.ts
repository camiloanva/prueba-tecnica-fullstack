import { PoolClient } from "pg";
import {
    normalizarDocumento,
    normalizarMonto,
    normalizarPeriodo
} from "./normalizacion";

import { ErrorValidacion } from "./errores";

export async function procesarPago(
    db: PoolClient,
    evento: any
): Promise<string> {

    const data = evento.data;
    const aprobado = evento.type === "payment.succeeded";

    const fecha = aprobado
        ? data.paid_at
        : data.failed_at;

    if (
        typeof data.payment_id !== "string" ||
        !data.payment_id.trim() ||
        typeof data.subscription_id !== "string" ||
        !data.subscription_id.trim() ||
        typeof data.customer_document !== "string" ||
        typeof fecha !== "string" ||
        isNaN(Date.parse(fecha)) ||
        data.currency !== "COP"
    ) {
        throw new ErrorValidacion("Datos del pago inválidos");
    }

    const documento = normalizarDocumento(data.customer_document);

    if (!documento) {
        throw new ErrorValidacion("Documento inválido");
    }

    const monto = normalizarMonto(
        data.amount,
        evento.api_version
    );

    const periodo = normalizarPeriodo(
        data.billing_period,
        fecha,
        evento.api_version
    );

    const resultado = await db.query(
        `INSERT INTO pagos (
            payment_id,
            subscription_id,
            documento,
            monto,
            moneda,
            periodo,
            estado,
            fecha_pago,
            codigo_error,
            evento_id
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
        ON CONFLICT (payment_id) DO NOTHING`,
        [
            data.payment_id,
            data.subscription_id,
            documento,
            monto,
            data.currency,
            periodo,
            aprobado ? "aprobado" : "fallido",
            fecha,
            aprobado ? null : data.failure_code ?? null,
            evento.id
        ]
    );

    return resultado.rowCount === 0
        ? "duplicado"
        : "procesado";
}

export async function procesarReembolso(
    db: PoolClient,
    evento: any
): Promise<string> {

    const data = evento.data;

    if (
        typeof data.refund_id !== "string" ||
        !data.refund_id.trim() ||
        typeof data.payment_id !== "string" ||
        !data.payment_id.trim() ||
        typeof data.refunded_at !== "string" ||
        isNaN(Date.parse(data.refunded_at)) ||
        data.currency !== "COP"
    ) {
        throw new ErrorValidacion("Datos del reembolso inválidos");
    }

    const monto = normalizarMonto(
        data.amount,
        evento.api_version
    );

    const resultado = await db.query(
        `INSERT INTO reembolsos (
            refund_id,
            payment_id,
            monto,
            moneda,
            motivo,
            fecha_reembolso,
            evento_id
        ) VALUES ($1,$2,$3,$4,$5,$6,$7)
        ON CONFLICT (refund_id) DO NOTHING`,
        [
            data.refund_id,
            data.payment_id,
            monto,
            data.currency,
            data.reason ?? null,
            data.refunded_at,
            evento.id
        ]
    );

    return resultado.rowCount === 0
        ? "duplicado"
        : "procesado";
}

export async function procesarCancelacion(
    db: PoolClient,
    evento: any
): Promise<string> {

    const data = evento.data;

    if (
        typeof data.subscription_id !== "string" ||
        !data.subscription_id.trim() ||
        typeof data.customer_document !== "string" ||
        typeof data.effective_at !== "string" ||
        isNaN(Date.parse(data.effective_at))
    ) {
        throw new ErrorValidacion("Datos de la cancelación inválidos");
    }

    const documento = normalizarDocumento(
        data.customer_document
    );

    if (!documento) {
        throw new ErrorValidacion("Documento inválido");
    }

    await db.query(
        `INSERT INTO cancelaciones (
            evento_id,
            subscription_id,
            documento,
            motivo,
            fecha_cancelacion
        ) VALUES ($1,$2,$3,$4,$5)`,
        [
            evento.id,
            data.subscription_id,
            documento,
            data.reason ?? null,
            data.effective_at
        ]
    );

    return "procesado";
}

export async function procesarEvento(
    db: PoolClient,
    evento: any
): Promise<string> {

    if (
        evento.api_version !== "2026-01" &&
        evento.api_version !== "2024-06"
    ) {
        return "version_desconocida";
    }

    switch (evento.type) {

        case "payment.succeeded":
        case "payment.failed":
            return await procesarPago(db, evento);

        case "payment.refunded":
            return await procesarReembolso(db, evento);

        case "subscription.cancelled":
            return await procesarCancelacion(db, evento);

        default:
            return "tipo_desconocido";
    }
}