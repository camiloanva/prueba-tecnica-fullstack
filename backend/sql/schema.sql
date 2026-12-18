-- Tabla clientes
CREATE TABLE IF NOT EXISTS clientes (
    documento TEXT PRIMARY KEY,
    nombre TEXT NOT NULL,
    plan TEXT NOT NULL,
    valor_plan INTEGER NOT NULL CHECK (valor_plan > 0),
    fecha_inicio DATE NOT NULL,
    dia_cobro INTEGER NOT NULL CHECK (dia_cobro BETWEEN 1 AND 31),
    subscription_id TEXT UNIQUE NOT NULL
);

-- Tabla eventos
CREATE TABLE IF NOT EXISTS eventos (
    id TEXT PRIMARY KEY,
    api_version TEXT NOT NULL,
    tipo TEXT NOT NULL,
    creado_en TIMESTAMPTZ NOT NULL,
    payload JSONB NOT NULL, -- objeto JSON
    estado TEXT NOT NULL DEFAULT 'pendiente',
    observacion TEXT,
    recibido_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabla pagos
CREATE TABLE IF NOT EXISTS pagos (
    payment_id TEXT PRIMARY KEY,
    subscription_id TEXT NOT NULL,
    documento TEXT NOT NULL,
    monto BIGINT NOT NULL CHECK (monto > 0),
    moneda TEXT NOT NULL,
    periodo DATE NOT NULL,
    estado TEXT NOT NULL CHECK (
        estado IN ('aprobado', 'fallido')
    ),
    fecha_pago TIMESTAMPTZ NOT NULL,
    codigo_error TEXT,
    evento_id TEXT NOT NULL REFERENCES eventos(id)
);

--Tabla reembolsos
CREATE TABLE IF NOT EXISTS reembolsos (
    refund_id TEXT PRIMARY KEY,
    payment_id TEXT NOT NULL,
    monto BIGINT NOT NULL CHECK (monto > 0),
    moneda TEXT NOT NULL,
    motivo TEXT,
    fecha_reembolso TIMESTAMPTZ NOT NULL,
    evento_id TEXT NOT NULL REFERENCES eventos(id)
);

--Tabla cancelaciones 
CREATE TABLE IF NOT EXISTS cancelaciones (
    evento_id TEXT PRIMARY KEY REFERENCES eventos(id),
    subscription_id TEXT NOT NULL,
    documento TEXT NOT NULL,
    motivo TEXT,
    fecha_cancelacion TIMESTAMPTZ NOT NULL
);