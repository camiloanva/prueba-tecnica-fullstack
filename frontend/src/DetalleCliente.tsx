import type { Cliente } from "./types";

import { formatearPesos } from "./formato";

interface Props {
    cliente: Cliente;
}

export default function DetalleCliente({ cliente }: Props) {

    return (
        <section className="detalle-cliente">

            <h3>Detalle de {cliente.nombre}</h3>

            <p>Plan: {cliente.plan}</p>

            <h4>Periodos pendientes</h4>

            {cliente.periodosPendientes.length === 0 && (
                <p>El cliente no tiene periodos pendientes.</p>
            )}

            {cliente.periodosPendientes.map(periodo => {

                const pagos = cliente.pagos.filter(
                    pago => pago.periodo === periodo
                );

                return (
                    <div key={periodo} className="periodo-detalle">

                        <h4>Periodo: {periodo}</h4>

                        {pagos.length === 0 && (
                            <p>No se registraron intentos de cobro.</p>
                        )}

                        {pagos.map(pago => (
                            <div key={pago.payment_id}>

                                <p>
                                    Estado: {pago.estado}
                                </p>

                                <p>
                                    Monto: {formatearPesos(pago.monto)}
                                </p>

                                {pago.codigo_error && (
                                    <p>
                                        Motivo del rechazo: {pago.codigo_error}
                                    </p>
                                )}

                                {Number(pago.total_reembolsado) > 0 && (
                                    <p>
                                        Dinero devuelto: {
                                            formatearPesos(
                                                pago.total_reembolsado
                                            )
                                        }
                                    </p>
                                )}

                                {pago.estado === "aprobado" &&
                                    Number(pago.total_reembolsado) >=
                                    Number(pago.monto) && (
                                        <p>Pago sin cobertura por devolución.</p>
                                    )
                                }

                            </div>
                        ))}

                    </div>
                );
            })}
        </section>
    );
}