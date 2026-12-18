import express from "express";

const app = express();

import { pool } from "./db";

import { eventosRouter } from "./eventos.routes";

import { carteraRouter } from "./cartera.routes";

app.use(express.json());

app.use("/eventos", eventosRouter);

app.use("/cartera", carteraRouter);

app.get("/", (req, res) => {
    res.json({
        mensaje: "API de Amparo funcionando"
    });
});

app.get("/db-test", async (req, res) => {
    try {
        const resultado = await pool.query("SELECT NOW()");

        res.json({
            mensaje: "Conexión exitosa a PostgreSQL",
            fecha: resultado.rows[0].now
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: "Error de conexión a PostgreSQL"
        });
    }
});

app.listen(3000, () => {
    console.log("Servidor ejecutándose en el puerto 3000");
});