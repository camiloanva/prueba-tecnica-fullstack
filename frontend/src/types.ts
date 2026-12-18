export type EstadoCliente = "al_dia" | "en_mora" | "cancelado";

export interface Pago {
    payment_id: string;
    subscription_id: string;
    documento: string;
    periodo: string;
    monto: string;
    estado: "aprobado" | "fallido";
    fecha_pago: string;
    codigo_error: string | null;
    total_reembolsado: string;
}

export interface Cliente {
    documento: string;
    nombre: string;
    plan: string;
    valor_plan: number;
    fecha_inicio: string;
    dia_cobro: number;
    subscription_id: string;
    fecha_cancelacion: string | null;
    estado: EstadoCliente;
    periodosExigibles: string[];
    periodosCubiertos: string[];
    periodosPendientes: string[];
    pagos: Pago[];
}

export interface Recaudo {
    periodo: string;
    total_cobrado: string;
    total_devuelto: string;
    recaudo_neto: string;
}

export interface CasoRevision {
    tipo: string;
    referencia: string;
    descripcion: string;
}