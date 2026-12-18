# Decisiones de implementación

## 1. Arquitectura

- Backend desarrollado con Node.js, Express y TypeScript; PostgreSQL para persistencia y React con Vite para el frontend.
- Separación de rutas, procesamiento de eventos, normalización, cartera y revisión de inconsistencias.
- Consultas SQL parametrizadas mediante pg, sin utilizar ORM.
- Credenciales mediante variables de entorno.
- Interfaz adaptable con CSS nativo y consumo de API mediante Fetch.
- Comandos npm para instalación, inicialización, importación, replay y pruebas.

## 2. Procesamiento y base de datos

- Auditoría: conservación del contenido original de los eventos mediante JSONB.
- Idempotencia: claves primarias sobre event.id, payment_id y refund_id para controlar reintentos y reemisiones.
- Atomicidad: transacciones SQL para evitar registros incompletos y permitir reintentos ante errores internos.
- Eventos fuera de orden: almacenamiento independiente de pagos y reembolsos, sin llave foránea entre ambos.
- Suscripciones desconocidas: conservación de sus operaciones para revisión.
- Montos: almacenamiento en centavos mediante BIGINT. El valor del plan conserva los pesos del CSV.
- Normalización: documentos sin caracteres no numéricos y conversión de montos según la versión de PagoNorte.
- Validación: eventos con estructura general inválida reciben HTTP 400. Los eventos con datos internos inválidos se conservan para revisión y reciben HTTP 200. Los errores internos generan ROLLBACK y HTTP 500.
- Eventos desconocidos: se almacenan sin afectar automáticamente la cartera.
- Replay: envío HTTP secuencial respetando el orden original del JSON.

## 3. Reglas de negocio

- Periodos exigibles: generación mensual desde el inicio de la suscripción hasta la fecha de corte. Si el día de cobro no existe en un mes, se utiliza el último día.
- Periodos de facturación: billing_period para la versión actual. En la versión anterior se obtiene el mes de paid_at o failed_at en America/Bogota.
- Montos de reembolsos: se aplica la normalización correspondiente a la versión del evento.
- Cobertura: un periodo está cubierto si existe un pago aprobado con saldo neto positivo. Los reembolsos parciales conservan la cobertura y los totales la eliminan.
- Diferencias de monto: un pago aprobado inferior al valor del plan conserva la cobertura, pero se reporta para revisión.
- Cancelaciones: prioridad del estado cancelado, utilizando effective_at y limitando las obligaciones hasta el día de cancelación inclusive.
- Fecha de corte: incluye todas las operaciones hasta finalizar el día seleccionado en America/Bogota.
- Recaudo: pagos aprobados menos reembolsos, agrupados por el mes efectivo de cada operación. Se incluyen operaciones válidas sin suscripción identificada.
- Conciliación: asociación mediante subscription_id y payment_id.
- Casos para revisión: eventos inválidos o desconocidos, documentos inconsistentes, suscripciones desconocidas, diferencias de monto, múltiples cobros y reembolsos inconsistentes.

## 4. Alcance y mejoras para producción

- Implementar autenticación, autorización y verificación de las notificaciones de la pasarela.
- Incorporar colas de procesamiento, monitoreo y alertas para controlar los tiempos de respuesta.
- Separar repositorios y servicios conforme aumente la complejidad.
- Incorporar migraciones versionadas, paginación y filtros desde el backend.
- Mejorar el tipado y la validación de los datos externos.
- Utilizar aritmética monetaria con control de precisión para grandes volúmenes.
- Implementar pruebas de integración, concurrencia y fallos de infraestructura.
- La aplicación está orientada a un entorno local y no incluye un despliegue de producción.

## 5. Verificación

- Conexión exitosa entre Express y PostgreSQL.
- Importación de los 15 clientes del CSV.
- Pruebas manuales de recepción, validación y almacenamiento de eventos.
- Ejecución consecutiva del replay para comprobar idempotencia.
- 10 pruebas unitarias sobre periodos exigibles, estados y cobertura ante reembolsos.
- Comprobación de tipos del backend mediante tsc --noEmit.
- Compilación exitosa del frontend mediante npm run build.
- Verificación funcional de las consultas, filtros y fecha de corte.