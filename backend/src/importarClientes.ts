import { readFileSync } from "node:fs";
import { parse } from "csv-parse/sync";
import { pool } from "./db";

interface ClienteCSV {
    documento: string;
    nombre: string;
    plan: string;
    valor_plan: string;
    fecha_inicio: string;
    dia_cobro: string;
    subscription_id: string;
}

async function importarClientes() {
    try {
        const archivo = readFileSync(
            "../datos/clientes.csv",
            "utf-8"
        );

        const clientes = parse(archivo, {
            columns: true,
            skip_empty_lines: true,
            bom: true
        }) as ClienteCSV[];

        for (const cliente of clientes) {
            await pool.query(
                `INSERT INTO clientes (
                    documento,
                    nombre,
                    plan,
                    valor_plan,
                    fecha_inicio,
                    dia_cobro,
                    subscription_id
                ) VALUES ($1, $2, $3, $4, $5, $6, $7)
                ON CONFLICT (documento) DO NOTHING`,
                [
                    cliente.documento,
                    cliente.nombre,
                    cliente.plan,
                    Number(cliente.valor_plan),
                    cliente.fecha_inicio,
                    Number(cliente.dia_cobro),
                    cliente.subscription_id
                ]
            );
        }

        console.log(`Clientes procesados: ${clientes.length}`);

    } catch (error) {
        console.error("Error importando clientes:", error);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

importarClientes();