# Uso diario — Buffet Club Alsina

> Esta es una guía corta. El **manual completo con capturas** está en `docs/MANUAL-CLIENTE.md` y en la versión imprimible `docs/manual/index.html`.

## Ingresar

- Abrí la app (link de la notebook).
- Usuario: `admin`
- Contraseña: la que te pasó el dueño de la planilla. Podés cambiarla con el botón **Clave**.

## Cargar una venta

1. Ir a **Pedidos**.
2. Tocar **+ Agregar** en los productos.
3. Revisar cantidades, cliente y medio de pago.
4. **Confirmar pedido y generar ticket**.

La venta descuenta stock automáticamente y queda en Tickets y en Caja.

## Ver el resumen

En **Resumen** ves la semana (lunes a domingo): ticket promedio, ventas, margen, Top 5 y productos con bajo stock.

## Stock

- **+ / -** ajusta stock a mano.
- **+ Nuevo producto** agrega un producto nuevo.
- También se puede editar desde la planilla de Google (precio, costo, stock, nombre). Los cambios aparecen en la app al refrescarse.

## Anular un ticket

En **Tickets → Ver → Anular ticket**. Esto devuelve el stock y lo saca de las métricas/caja.

## Guardar ticket en PDF

En **Tickets → Ver → Descargar PDF**. Se abre el comprobante y podés guardarlo como PDF (o imprimirlo) desde el navegador. El PDF no muestra costos ni margen.

## Gastos

1. Ir a **Gastos**.
2. **+ Nuevo gasto**.
3. Cargar fecha, categoría, descripción, monto, medio de pago y comprobante/nota.
4. Elegir si **afecta caja** (sale del día) o **a cuenta / no afecta caja** (solo registro).
5. Guardar.

Los gastos se pueden ver/editar también en la pestaña `Gastos` de la planilla.

## Cierre de caja

1. Ir a **Caja**.
2. Elegir la fecha (por defecto hoy).
3. Filtrar por medio de pago si querés ver solo Efectivo o MercadoPago.
4. Cargar **efectivo contado** y/o **MercadoPago informado**.
5. Revisar la diferencia. El efectivo esperado descuenta los gastos en efectivo que afectan caja.
6. **Guardar cierre del día**.

El cierre queda guardado en el historial y también en la planilla.

## Editar productos/precios (planilla)

En la pestaña **Productos** de la planilla:

- `Pre_venta`: precio al público.
- `Pre_compra`: costo (solo interno).
- `Stock`: cantidad actual.
- `Stock_minimo`: dispara alerta de bajo stock.
- `Activo`: `SI` o `NO`.

No cambies los encabezados de las pestañas.
