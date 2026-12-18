import { useEffect, useState } from "react";
import {
    consultarCartera,
    consultarRecaudo,
    consultarRevision
} from "./api";

import type { Cliente, Recaudo, CasoRevision } from "./types";

import "./App.css";

import TablaClientes from "./TablaClientes";

import TablaRecaudo from "./TablaRecaudo";

import TablaRevision from "./TablaRevision";

function App() {

    const [fechaCorte, setFechaCorte] = useState("2026-11-18");

    const [datos, setDatos] = useState<{
        clientes: Cliente[];
        recaudo: Recaudo[];
        casos: CasoRevision[];
    }>({
        clientes: [],
        recaudo: [],
        casos: []
    });

    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        let ignorar = false;

        async function cargarDatos() {

            setCargando(true);
            setError("");

            try {
                const [clientes, recaudo, casos] = await Promise.all([
                    consultarCartera(fechaCorte),
                    consultarRecaudo(fechaCorte),
                    consultarRevision(fechaCorte)
                ]);

                if (!ignorar) {
                    setDatos({ clientes, recaudo, casos });
                }

            } catch (error) {
                if (!ignorar) {
                    setError("No fue posible consultar la información");
                    console.error(error);
                }

            } finally {
                if (!ignorar) {
                    setCargando(false);
                }
            }
        }

        cargarDatos();

        return () => {
            ignorar = true;
        };

    }, [fechaCorte]);

    return (
    <main className="dashboard">

        <header className="dashboard-header">

            <div>
                <h1>Amparo</h1>
                <p>Gestión de cartera</p>
            </div>

            <label className="date-filter">
                Fecha de corte
                <input
                    type="date"
                    value={fechaCorte}
                    onChange={(e) => {
                        if (e.target.value) {
                            setFechaCorte(e.target.value);
                        }
                    }}
                />
            </label>

        </header>

        {cargando && (
            <p className="loading">Cargando información...</p>
        )}

        {error && (
            <p className="error-message" role="alert">{error}</p>
        )}

        {!cargando && !error && (
            <>
                <section className="summary-grid">

                    <article className="summary-card total">
                        <span>Total de clientes</span>
                        <strong>{datos.clientes.length}</strong>
                    </article>

                    <article className="summary-card success">
                        <span>Al día</span>
                        <strong>
                            {datos.clientes.filter(
                                c => c.estado === "al_dia"
                            ).length}
                        </strong>
                    </article>

                    <article className="summary-card danger">
                        <span>En mora</span>
                        <strong>
                            {datos.clientes.filter(
                                c => c.estado === "en_mora"
                            ).length}
                        </strong>
                    </article>

                    <article className="summary-card neutral">
                        <span>Cancelados</span>
                        <strong>
                            {datos.clientes.filter(
                                c => c.estado === "cancelado"
                            ).length}
                        </strong>
                    </article>

                </section>

                <TablaClientes clientes={datos.clientes} />

                <TablaRecaudo recaudo={datos.recaudo} />

                <TablaRevision casos={datos.casos} />

            </>
        )}

    </main>
);
}

export default App;