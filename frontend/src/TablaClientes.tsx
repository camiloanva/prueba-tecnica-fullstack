import { Fragment, useState } from "react";
import type { Cliente, EstadoCliente } from "./types";
import DetalleCliente from "./DetalleCliente";

interface Props {
    clientes: Cliente[];
}

const estados: Record<EstadoCliente, string> = {
    al_dia: "Al día",
    en_mora: "En mora",
    cancelado: "Cancelado"
};



export default function TablaClientes({ clientes }: Props) {

    const [filtro, setFiltro] = useState("todos");

    const clientesFiltrados = clientes.filter(
        cliente => filtro === "todos" || cliente.estado === filtro
    );

    const [seleccionado, setSeleccionado] = useState<string | null>(null);

    return (
        <section className="panel">

            <div className="panel-header">
                <h2>Clientes</h2>

                <select
                    aria-label="Filtrar clientes por estado"
                    value={filtro}
                    onChange={e => setFiltro(e.target.value)}
                >
                    <option value="todos">Todos los estados</option>
                    <option value="al_dia">Al día</option>
                    <option value="en_mora">En mora</option>
                    <option value="cancelado">Cancelados</option>
                </select>
            </div>

            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Documento</th>
                            <th>Nombre</th>
                            <th>Plan</th>
                            <th>Estado</th>
                            <th>Periodos pendientes</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>

                    <tbody>
                        {clientesFiltrados.map(cliente => (
                            <Fragment key={cliente.documento}>

                                <tr>
                                    <td>{cliente.documento}</td>
                                    <td>{cliente.nombre}</td>
                                    <td>{cliente.plan}</td>
                                    <td>
                                        <span className={`estado ${cliente.estado}`}>
                                            {estados[cliente.estado]}
                                        </span>
                                    </td>
                                    <td>
                                        {cliente.periodosPendientes.length > 0
                                            ? cliente.periodosPendientes.join(", ")
                                            : "Ninguno"}
                                    </td>
                                    <td>
                                        {cliente.periodosPendientes.length > 0 && (
                                            <button
                                                type="button"
                                                onClick={() => setSeleccionado(
                                                    seleccionado === cliente.documento
                                                        ? null
                                                        : cliente.documento
                                                )}
                                            >
                                                {seleccionado === cliente.documento
                                                    ? "Cerrar detalle"
                                                    : "Ver detalle"}
                                            </button>
                                        )}
                                    </td>
                                </tr>

                                {seleccionado === cliente.documento && (
                                    <tr>
                                        <td colSpan={6}>
                                            <DetalleCliente cliente={cliente} />
                                        </td>
                                    </tr>
                                )}

                            </Fragment>
                        ))}
                    </tbody>
                </table>
            </div>

            {clientesFiltrados.length === 0 && (
                <p>No se encontraron clientes para este estado.</p>
            )}

            <p>Clientes mostrados: {clientesFiltrados.length}</p>

        </section>
    );
}