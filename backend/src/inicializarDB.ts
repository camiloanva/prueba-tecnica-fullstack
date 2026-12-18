import { readFileSync } from "node:fs";
import { pool } from "./db";

async function inicializarDB() {

    try {
        const sql = readFileSync("./sql/schema.sql", "utf-8");

        await pool.query(sql);

        console.log("Esquema de base de datos inicializado correctamente");

    } catch (error) {
        console.error("Error inicializando la base de datos:", error);
        process.exitCode = 1;

    } finally {
        await pool.end();
    }
}

inicializarDB();