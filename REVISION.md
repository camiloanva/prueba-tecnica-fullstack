# Revisión de código - Recordatorios por WhatsApp

## 1. Decisión

No se recomienda integrar el cambio todavía. Se identificaron problemas de seguridad, concurrencia y manejo de errores que pueden afectar el funcionamiento del servicio.

## 2. Hallazgos

### 1. Inyección SQL — Bloquea

Archivo: src/recordatorios.ts, líneas 25-29.

El parámetro plan se concatena directamente en la consulta SQL, permitiendo que un valor manipulado altere la consulta.

Propuesta: utilizar consultas parametrizadas y validar los valores permitidos para plan.

### 2. Credencial expuesta — Bloquea

Archivo: src/recordatorios.ts, líneas 5-7.

El token del servicio de WhatsApp está escrito directamente en el código, exponiendo las credenciales a quienes tengan acceso al repositorio.

Propuesta: utilizar variables de entorno. Si la credencial es real, revocarla y generar una nueva.

### 3. Recordatorios duplicados — Bloquea

Archivos:
- src/recordatorios.ts, líneas 33-40 y 52-57.
- migracion.sql, líneas 1-7.

Dos peticiones simultáneas pueden consultar los recordatorios antes de que alguna registre el envío, provocando mensajes duplicados para un mismo cliente.

Propuesta: agregar una restricción UNIQUE sobre documento y fecha, y reservar el envío antes de contactar al proveedor. Controlar los estados de envío y los reintentos.

### 4. Manejo incorrecto de errores — Importante

Archivos:
- src/rutas.ts, líneas 12-14.
- src/recordatorios.ts, líneas 43-61.

Cuando falla un envío, Promise.all puede rechazar la operación después de que otros mensajes ya hayan sido enviados. El endpoint responde HTTP 200 con enviados: 0, ocultando el error y los resultados parciales.

Propuesta: controlar individualmente los resultados de los envíos, registrar los errores y utilizar códigos HTTP adecuados ante fallos del servicio.

### 5. Zona horaria incorrecta — Importante

Archivo: src/recordatorios.ts, líneas 11-13.

La función hoy() utiliza UTC mediante toISOString(). Una ejecución manual durante la noche en Colombia puede registrar el recordatorio con la fecha del día siguiente.

Propuesta: calcular la fecha explícitamente en America/Bogota y mantener ese criterio al consultar la cartera.

### 6. Prueba insuficiente — Importante

Archivo: src/recordatorios.test.ts, líneas 4-6 y 13-18.

La prueba simula una lista vacía de clientes en mora y únicamente verifica que el resultado exista. No comprueba que se envíen mensajes ni que se registren correctamente.

Propuesta: probar clientes en mora, envíos exitosos, errores del proveedor y prevención de duplicados, verificando las llamadas y los resultados esperados.

### 7. Posible error en el monto informado — Importante

Archivo: src/recordatorios.ts, líneas 15-17 y 45-49.

La función formatearPesos divide el monto entre 100. Si valor_plan está almacenado en pesos, como aparece en los datos del ejercicio, el valor informado será incorrecto.

Por ejemplo, una deuda de $49.900 se mostraría como $499.

Propuesta: confirmar la unidad monetaria utilizada por el servicio y aplicar un formato consistente en pesos colombianos.

## 3. Aspectos por confirmar

- ¿El endpoint cuenta con autenticación y autorización mediante middleware?
- ¿El proveedor de WhatsApp permite utilizar identificadores de idempotencia?
- ¿Qué política existe para reintentar envíos fallidos o de resultado incierto?
- ¿El campo valor_plan se almacena en pesos o centavos?
- ¿Existe un límite de solicitudes simultáneas al proveedor?
- ¿Es necesario registrar en consola toda la información personal del cliente?