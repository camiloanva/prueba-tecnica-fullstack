import { Router } from "express";
import { obtenerCartera, obtenerRecaudo } from "./cartera";
import { obtenerCasosRevision } from "./revision";

export const carteraRouter = Router();

carteraRouter.get("/", async (req, res) => {

    const fechaCorte = req.query.fechaCorte ?? "2026-11-18";

    if (
        typeof fechaCorte !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(fechaCorte) ||
        isNaN(Date.parse(fechaCorte)) ||
        new Date(fechaCorte).toISOString().slice(0, 10) !== fechaCorte
    ) {
        return res.status(400).json({
            mensaje: "Fecha de corte inválida. Utilice YYYY-MM-DD"
        });
    }

    try {
        const clientes = await obtenerCartera(fechaCorte);

        return res.status(200).json({
            fechaCorte,
            clientes
        });

    } catch (error) {
        console.error("Error consultando cartera:", error);

        return res.status(500).json({
            mensaje: "Error consultando cartera"
        });
    }
});

carteraRouter.get("/recaudo", async (req, res) => {

    const fechaCorte = req.query.fechaCorte ?? "2026-11-18";

    if (
        typeof fechaCorte !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(fechaCorte) ||
        isNaN(Date.parse(fechaCorte)) ||
        new Date(fechaCorte).toISOString().slice(0, 10) !== fechaCorte
    ) {
        return res.status(400).json({
            mensaje: "Fecha de corte inválida"
        });
    }

    try {
        const recaudo = await obtenerRecaudo(fechaCorte);

        return res.status(200).json({
            fechaCorte,
            recaudo
        });

    } catch (error) {
        console.error("Error consultando recaudo:", error);

        return res.status(500).json({
            mensaje: "Error consultando recaudo"
        });
    }
});

carteraRouter.get("/revision", async (req, res) => {

    const fechaCorte = req.query.fechaCorte ?? "2026-11-18";

    if (
        typeof fechaCorte !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(fechaCorte) ||
        isNaN(Date.parse(fechaCorte)) ||
        new Date(fechaCorte).toISOString().slice(0, 10) !== fechaCorte
    ) {
        return res.status(400).json({
            mensaje: "Fecha de corte inválida"
        });
    }

    try {
        const casos = await obtenerCasosRevision(fechaCorte);

        return res.status(200).json({
            fechaCorte,
            casos
        });

    } catch (error) {
        console.error("Error consultando casos:", error);

        return res.status(500).json({
            mensaje: "Error consultando casos para revisión"
        });
    }
});