import { Router } from "express";

import { pool } from "./db";

import { procesarEvento } from "./procesamiento";

import { ErrorValidacion } from "./errores";

export const eventosRouter = Router();

eventosRouter.post("/", async (req, res) => {
    const evento = req.body;

    if (
        !evento ||
        typeof evento.id !== "string" ||
        !evento.id.trim() ||
        typeof evento.api_version !== "string" ||
        !evento.api_version.trim() ||
        typeof evento.type !== "string" ||
        !evento.type.trim() ||
        typeof evento.created_at !== "string" ||
        isNaN(Date.parse(evento.created_at)) ||
        !evento.data ||
        typeof evento.data !== "object" ||
        Array.isArray(evento.data)
    ) {
        return res.status(400).json({
            mensaje: "Estructura del evento inválida"
        });
    }

    const db = await pool.connect().catch(() => null);

    if (!db) {
        return res.status(500).json({
            mensaje: "Error de conexión"
        });
    }

    try {
        await db.query("BEGIN");

        const resultado = await db.query(
            `INSERT INTO eventos (
                id,
                api_version,
                tipo,
                creado_en,
                payload
            ) VALUES ($1, $2, $3, $4, $5)
            ON CONFLICT (id) DO NOTHING
            RETURNING id`,
            [
                evento.id,
                evento.api_version,
                evento.type,
                evento.created_at,
                JSON.stringify(evento)
            ]
        );

        if (resultado.rowCount === 0) {
            await db.query("COMMIT");

            return res.status(200).json({
                mensaje: "Evento duplicado"
            });
        }

        let estado: string;
        let observacion: string | null = null;

        try {
            estado = await procesarEvento(db, evento);

        } catch (error) {
            if (error instanceof ErrorValidacion) {
                estado = "invalido";
                observacion = error.message;
            } else {
                throw error;
            }
        }

        await db.query(
            `UPDATE eventos
            SET estado = $1, observacion = $2
            WHERE id = $3`,
            [estado, observacion, evento.id]
        );

        await db.query("COMMIT");

        return res.status(200).json({
            mensaje: "Evento recibido correctamente",
            estado
        });

    } catch (error) {
        await db.query("ROLLBACK");

        console.error("Error procesando evento:", error);

        return res.status(500).json({
            mensaje: "Error procesando evento"
        });

    } finally {
        db.release();
    }
});