import { pool } from "./db";

export function generarPeriodos(
    fechaInicio: string,
    diaCobro: number,
    fechaCorte: string
): string[] {

    const periodos: string[] = [];

    const inicio = new Date(fechaInicio + "T00:00:00Z");
    const corte = new Date(fechaCorte + "T00:00:00Z");

    let anio = inicio.getUTCFullYear();
    let mes = inicio.getUTCMonth();
    let primerPeriodo = true;

    while (true) {
        const ultimoDia = new Date(
            Date.UTC(anio, mes + 1, 0)
        ).getUTCDate();

        const dia = Math.min(diaCobro, ultimoDia);

        const fechaCobro = primerPeriodo
            ? inicio
            : new Date(Date.UTC(anio, mes, dia));

        if (fechaCobro > corte) {
            break;
        }

        const periodo = `${anio}-${String(mes + 1).padStart(2, "0")}`;

        periodos.push(periodo);

        primerPeriodo = false;
        mes++;

        if (mes > 11) {
            mes = 0;
            anio++;
        }
    }

    return periodos;
}

export async function obtenerPagos(fechaCorte: string) {

    const resultado = await pool.query(
        `SELECT
            p.payment_id,
            p.subscription_id,
            p.documento,
            TO_CHAR(p.periodo, 'YYYY-MM') AS periodo,
            p.monto,
            p.estado,
            p.fecha_pago,
            p.codigo_error,
            COALESCE(r.total_reembolsado, 0) AS total_reembolsado
        FROM pagos p
        LEFT JOIN (
            SELECT
                payment_id,
                SUM(monto) AS total_reembolsado
            FROM reembolsos
            WHERE fecha_reembolso <
                (($1::date + 1)::timestamp AT TIME ZONE 'America/Bogota')
            GROUP BY payment_id
        ) r ON p.payment_id = r.payment_id
        WHERE p.fecha_pago <
            (($1::date + 1)::timestamp AT TIME ZONE 'America/Bogota')
        ORDER BY p.fecha_pago`,
        [fechaCorte]
    );

    return resultado.rows;
}

export function obtenerPeriodosCubiertos(pagos: {
    periodo: string;
    estado: string;
    monto: string | number;
    total_reembolsado: string | number;
}[]): string[] {

    const periodos = new Set<string>();

    for (const pago of pagos) {

        if (pago.estado !== "aprobado") {
            continue;
        }

        const montoNeto = Number(pago.monto)
            - Number(pago.total_reembolsado);

        if (montoNeto > 0) {
            periodos.add(pago.periodo);
        }
    }

    return Array.from(periodos);
}

export function calcularEstado(
    periodosExigibles: string[],
    periodosCubiertos: string[],
    cancelado: boolean
) {
    const periodosPendientes = periodosExigibles.filter(
        periodo => !periodosCubiertos.includes(periodo)
    );

    let estado: string;

    if (cancelado) {
        estado = "cancelado";
    } else if (periodosPendientes.length > 0) {
        estado = "en_mora";
    } else {
        estado = "al_dia";
    }

    return {
        estado,
        periodosPendientes
    };
}

export async function obtenerCartera(fechaCorte: string) {

    const resultado = await pool.query(
        `SELECT
            c.documento,
            c.nombre,
            c.plan,
            c.valor_plan,
            TO_CHAR(c.fecha_inicio, 'YYYY-MM-DD') AS fecha_inicio,
            c.dia_cobro,
            c.subscription_id,
            TO_CHAR(
                ca.fecha_cancelacion AT TIME ZONE 'America/Bogota',
                'YYYY-MM-DD'
            ) AS fecha_cancelacion
        FROM clientes c
        LEFT JOIN (
            SELECT
                subscription_id,
                MIN(fecha_cancelacion) AS fecha_cancelacion
            FROM cancelaciones
            WHERE fecha_cancelacion <
                (($1::date + 1)::timestamp AT TIME ZONE 'America/Bogota')
            GROUP BY subscription_id
        ) ca ON c.subscription_id = ca.subscription_id
        ORDER BY c.nombre`,
        [fechaCorte]
    );

    const pagos = await obtenerPagos(fechaCorte);

    return resultado.rows.map(cliente => {

        const cancelado = cliente.fecha_cancelacion !== null;

        const periodosExigibles = generarPeriodos(
            cliente.fecha_inicio,
            cliente.dia_cobro,
            cliente.fecha_cancelacion ?? fechaCorte
        );

        const pagosCliente = pagos.filter(
            pago => pago.subscription_id === cliente.subscription_id
        );

        const periodosCubiertos = obtenerPeriodosCubiertos(
            pagosCliente
        );

        const resultadoEstado = calcularEstado(
            periodosExigibles,
            periodosCubiertos,
            cancelado
        );

        return {
            ...cliente,
            periodosExigibles,
            periodosCubiertos,
            ...resultadoEstado,
            pagos: pagosCliente
        };
    });
}

export async function obtenerRecaudo(fechaCorte: string) {

    const resultado = await pool.query(
        `SELECT
            periodo,
            SUM(cobrado) AS total_cobrado,
            SUM(devuelto) AS total_devuelto,
            SUM(cobrado) - SUM(devuelto) AS recaudo_neto
        FROM (
            SELECT
                TO_CHAR(
                    fecha_pago AT TIME ZONE 'America/Bogota',
                    'YYYY-MM'
                ) AS periodo,
                monto AS cobrado,
                0 AS devuelto
            FROM pagos
            WHERE estado = 'aprobado'
            AND fecha_pago <
                (($1::date + 1)::timestamp AT TIME ZONE 'America/Bogota')

            UNION ALL

            SELECT
                TO_CHAR(
                    fecha_reembolso AT TIME ZONE 'America/Bogota',
                    'YYYY-MM'
                ) AS periodo,
                0 AS cobrado,
                monto AS devuelto
            FROM reembolsos
            WHERE fecha_reembolso <
                (($1::date + 1)::timestamp AT TIME ZONE 'America/Bogota')
        ) operaciones
        GROUP BY periodo
        ORDER BY periodo`,
        [fechaCorte]
    );

    return resultado.rows;
}