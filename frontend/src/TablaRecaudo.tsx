import type { Recaudo } from "./types";
import { formatearPesos } from "./formato";

interface Props {
    recaudo: Recaudo[];
}

export default function TablaRecaudo({ recaudo }: Props) {

    return (
        <section className="panel">

            <h2>Recaudo neto mensual</h2>

            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Periodo</th>
                            <th>Total cobrado</th>
                            <th>Total devuelto</th>
                            <th>Recaudo neto</th>
                        </tr>
                    </thead>

                    <tbody>
                        {recaudo.map(periodo => (
                            <tr key={periodo.periodo}>
                                <td>{periodo.periodo}</td>
                                <td>
                                    {formatearPesos(periodo.total_cobrado)}
                                </td>
                                <td>
                                    {formatearPesos(periodo.total_devuelto)}
                                </td>
                                <td>
                                    {formatearPesos(periodo.recaudo_neto)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {recaudo.length === 0 && (
                <p>No existen operaciones para la fecha seleccionada.</p>
            )}

        </section>
    );
}