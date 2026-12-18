import { test } from "node:test";
import assert from "node:assert/strict";
import {
    generarPeriodos,
    obtenerPeriodosCubiertos,
    calcularEstado
} from "./cartera";

test("Generar periodos de Ana", () => {
    assert.deepEqual(
        generarPeriodos("2026-08-01", 1, "2026-11-18"),
        ["2026-08", "2026-09", "2026-10", "2026-11"]
    );
});

test("Generar periodos de Karen", () => {
    assert.deepEqual(
        generarPeriodos("2026-10-05", 5, "2026-11-18"),
        ["2026-10", "2026-11"]
    );
});

test("Excluir periodos cuyo cobro aún no vence", () => {
    assert.deepEqual(
        generarPeriodos("2026-08-15", 15, "2026-11-10"),
        ["2026-08", "2026-09", "2026-10"]
    );
});

test("Ajustar el día de cobro al último día del mes", () => {
    assert.deepEqual(
        generarPeriodos("2026-01-31", 31, "2026-02-28"),
        ["2026-01", "2026-02"]
    );
});

test("Excluir periodos anteriores al inicio del contrato", () => {
    assert.deepEqual(
        generarPeriodos("2026-12-01", 1, "2026-11-18"),
        []
    );
});

test("Cliente al día", () => {
    const resultado = calcularEstado(
        ["2026-08", "2026-09"],
        ["2026-08", "2026-09"],
        false
    );

    assert.equal(resultado.estado, "al_dia");
    assert.deepEqual(resultado.periodosPendientes, []);
});

test("Cliente en mora", () => {
    const resultado = calcularEstado(
        ["2026-08", "2026-09"],
        ["2026-08"],
        false
    );

    assert.equal(resultado.estado, "en_mora");
    assert.deepEqual(resultado.periodosPendientes, ["2026-09"]);
});

test("Cliente cancelado", () => {
    const resultado = calcularEstado(
        ["2026-08", "2026-09"],
        ["2026-08"],
        true
    );

    assert.equal(resultado.estado, "cancelado");
    assert.deepEqual(resultado.periodosPendientes, ["2026-09"]);
});

test("Reembolso total elimina la cobertura", () => {
    const resultado = obtenerPeriodosCubiertos([
        {
            periodo: "2026-09",
            estado: "aprobado",
            monto: 4990000,
            total_reembolsado: 4990000
        }
    ]);

    assert.deepEqual(resultado, []);
});

test("Reembolso parcial conserva la cobertura", () => {
    const resultado = obtenerPeriodosCubiertos([
        {
            periodo: "2026-09",
            estado: "aprobado",
            monto: 7990000,
            total_reembolsado: 2000000
        }
    ]);

    assert.deepEqual(resultado, ["2026-09"]);
});