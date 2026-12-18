import type { CasoRevision } from "./types";

interface Props {
    casos: CasoRevision[];
}

const etiquetas: Record<string, string> = {
    invalido: "Evento inválido",
    tipo_desconocido: "Evento no soportado",
    version_desconocida: "Versión no soportada",
    suscripcion_desconocida: "Suscripción desconocida",
    documento_inconsistente: "Documento inconsistente",
    monto_inconsistente: "Monto incorrecto",
    multiples_cobros: "Múltiples cobros",
    reembolso_excesivo: "Reembolso excesivo",
    reembolso_sin_pago_aprobado: "Reembolso sin pago aprobado"
};

export default function TablaRevision({ casos }: Props) {

    return (
        <section className="panel">

            <h2>Casos para revisar ({casos.length})</h2>

            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Tipo de inconsistencia</th>
                            <th>Referencia</th>
                            <th>Descripción</th>
                        </tr>
                    </thead>

                    <tbody>
                        {casos.map(caso => (
                            <tr key={`${caso.tipo}-${caso.referencia}`}>
                                <td>
                                    {etiquetas[caso.tipo] ?? caso.tipo}
                                </td>
                                <td>{caso.referencia}</td>
                                <td>{caso.descripcion}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {casos.length === 0 && (
                <p>No se encontraron inconsistencias.</p>
            )}

        </section>
    );
}