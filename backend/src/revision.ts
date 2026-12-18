import { pool } from "./db";
import { obtenerPagos } from "./cartera";

type CasoRevision = {
    tipo: string;
    referencia: string;
    descripcion: string;
};

export async function obtenerCasosRevision(
    fechaCorte: string
): Promise<CasoRevision[]> {

    const casos: CasoRevision[] = [];

    const { rows: eventos } = await pool.query(
        `SELECT id, tipo, estado, observacion
         FROM eventos
         WHERE estado IN (
            'invalido',
            'tipo_desconocido',
            'version_desconocida'
         )
         AND creado_en <
            (($1::date + 1)::timestamp AT TIME ZONE 'America/Bogota')`,
        [fechaCorte]
    );

    for (const evento of eventos) {
        casos.push({
            tipo: evento.estado,
            referencia: evento.id,
            descripcion: evento.observacion ??
                `Evento no soportado: ${evento.tipo}`
        });
    }

    const { rows: clientes } = await pool.query(
        "SELECT * FROM clientes"
    );

    const pagos = await obtenerPagos(fechaCorte);

    for (const pago of pagos) {

        const cliente = clientes.find(
            c => c.subscription_id === pago.subscription_id
        );

        if (!cliente) {
            casos.push({
                tipo: "suscripcion_desconocida",
                referencia: pago.payment_id,
                descripcion: "Pago asociado a una suscripción no registrada"
            });

            continue;
        }

        if (cliente.documento !== pago.documento) {
            casos.push({
                tipo: "documento_inconsistente",
                referencia: pago.payment_id,
                descripcion: "El documento no coincide con el titular de la suscripción"
            });
        }

        if (
            pago.estado === "aprobado" &&
            Number(pago.monto) !== cliente.valor_plan * 100
        ) {
            casos.push({
                tipo: "monto_inconsistente",
                referencia: pago.payment_id,
                descripcion: "El monto aprobado no coincide con el valor del plan"
            });
        }
    }

    const cobrosPorPeriodo = new Map<string, number>();

    for (const pago of pagos) {

        if (pago.estado === "aprobado") {
            const clave = `${pago.subscription_id} / ${pago.periodo}`;

            cobrosPorPeriodo.set(
                clave,
                (cobrosPorPeriodo.get(clave) ?? 0) + 1
            );
        }

        if (Number(pago.total_reembolsado) > Number(pago.monto)) {
            casos.push({
                tipo: "reembolso_excesivo",
                referencia: pago.payment_id,
                descripcion: "El total reembolsado supera el monto original"
            });
        }
    }

    for (const [clave, cantidad] of cobrosPorPeriodo) {

        if (cantidad > 1) {
            casos.push({
                tipo: "multiples_cobros",
                referencia: clave,
                descripcion: `${cantidad} pagos aprobados para el mismo periodo`
            });
        }
    }

    const { rows: reembolsos } = await pool.query(
        `SELECT r.refund_id, r.payment_id
        FROM reembolsos r
        LEFT JOIN pagos p
            ON r.payment_id = p.payment_id
            AND p.fecha_pago <
                (($1::date + 1)::timestamp AT TIME ZONE 'America/Bogota')
        WHERE r.fecha_reembolso <
            (($1::date + 1)::timestamp AT TIME ZONE 'America/Bogota')
        AND (
            p.payment_id IS NULL
            OR p.estado <> 'aprobado'
        )`,
        [fechaCorte]
    );

    for (const reembolso of reembolsos) {
        casos.push({
            tipo: "reembolso_sin_pago_aprobado",
            referencia: reembolso.refund_id,
            descripcion: `No existe un pago aprobado asociado: ${reembolso.payment_id}`
        });
    }

    return casos;
}