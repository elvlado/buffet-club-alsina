# Manual de uso — Buffet Club Alsina

**Guía para el día a día: app de mostrador + planilla de Google**

| Dato | Valor |
|---|---|
| App | https://elvlado.github.io/buffet-club-alsina/ |
| Usuario | `admin` |
| Contraseña | La que te entregó el responsable (no está en este manual) |
| Base de datos | Planilla de Google del buffet (privada) |
| Versión del manual | Diciembre 2026 |

> Las capturas de este manual usan **datos de ejemplo**. Los productos, precios y ventas reales van a ser distintos.

---

## Índice

1. Antes de empezar
2. Ingresar y salir
3. Recorrido por la app
4. Resumen
5. Pedidos: cargar una venta
6. Tickets: ver, imprimir y anular
7. Stock
8. Gastos
9. Cierre de caja
10. La planilla de Google (el “Excel”)
11. Seguridad y reglas de oro
12. Problemas frecuentes
13. Rutina diaria sugerida
14. Glosario
15. Ayuda rápida

---

## 1. Antes de empezar

La app tiene dos partes que trabajan juntas:

- **La app** es la pantalla del mostrador: ahí cargás ventas, gastos y el cierre.
- **La planilla de Google** es la base de datos: guarda todo. Es privada y vive en la cuenta de Google del buffet.

Cada venta que confirmás en la app se guarda en la planilla y descuenta stock. Si editás un precio o un stock en la planilla, la app lo toma al refrescar (como máximo en 1 minuto, o al recargar la página).

**Qué necesitás**

- Una notebook o PC con **Chrome, Edge o Firefox** actualizado.
- Conexión a internet.
- La dirección de la app y la contraseña.
- No hay nada que instalar.

> **Importante:** la dirección de la app es pública, pero los datos están protegidos por el login. No compartas la contraseña ni la planilla con personas que no deban ver costos y ventas.

---

## 2. Ingresar y salir

1. Abrí la dirección de la app en el navegador.
2. Usuario: `admin`.
3. Escribí la contraseña que te entregaron.
4. Tocá **Ingresar**.

![Pantalla de ingreso](manual/capturas/login.png)

**Para salir:** botón **Salir**, arriba a la derecha.

**Para cambiar la contraseña:** botón **Clave**, arriba a la derecha. Pedí la contraseña actual, la nueva (mínimo 8 caracteres) y repetila. Se guarda al instante.

![Cambiar contraseña](manual/capturas/clave.png)

**Cosas que tenés que saber:**

- La sesión dura **6 horas**. Si pasa ese tiempo, la app te pide ingresar de nuevo.
- Después de **5 intentos fallidos**, el ingreso se bloquea **5 minutos**.
- Si usás una computadora compartida, tocá **Salir** al terminar.
- La contraseña no se muestra en este manual: se entrega aparte.

---

## 3. Recorrido por la app

El menú de la izquierda tiene seis secciones:

| Sección | Para qué sirve |
|---|---|
| **Resumen** | Ver cómo viene la semana: ventas, margen, ticket promedio, Top 5 y alertas. |
| **Pedidos** | Cargar una venta y generar el ticket. |
| **Stock** | Ver existencias, ajustar stock y crear productos. |
| **Tickets** | Buscar ventas, ver el detalle, descargar el PDF y anular. |
| **Gastos** | Registrar gastos y decidir si afectan la caja. |
| **Caja** | Hacer el arqueo del día y guardar el cierre. |

Arriba a la derecha siempre están el usuario, **Clave** y **Salir**.

![Resumen general](manual/capturas/resumen.png)

---

## 4. Resumen

Muestra la **semana actual, de lunes a domingo**.

| Indicador | Qué significa |
|---|---|
| **Ticket promedio** | Ventas de la semana divididas por la cantidad de tickets. |
| **Ventas de la semana** | Total vendido en la semana. |
| **Tickets emitidos** | Cantidad de ventas de la semana. |
| **Margen de la semana** | Lo que quedó después de restar el costo de lo vendido. Es un dato **interno**. |

También vas a ver:

- **Evolución de ventas semanales:** ingresos y cantidad de pedidos por día.
- **Top 5 más vendidos:** los productos que más unidades vendieron en la semana.
- **Productos con bajo stock:** los que llegaron al stock mínimo o lo pasaron.
- **Últimos tickets:** las ventas más recientes.

El botón **Exportar CSV** descarga la información de la semana para abrir en Excel o Google Sheets.

> El **margen** es interno: no se muestra en el ticket del cliente ni en el PDF.

---

## 5. Pedidos: cargar una venta

1. Andá a **Pedidos**.
2. Buscá el producto en el catálogo o usá el filtro.
3. Tocá **+ Agregar** en cada producto. Podés cambiar la cantidad con **+ / −** en el carrito.
4. Revisá el **cliente** (por defecto dice “Consumidor Final”) y elegí el **método de pago**.
5. Verificá el **total a cobrar**.
6. Tocá **Confirmar pedido y generar ticket**.

![Pedidos con carrito](manual/capturas/pedidos.png)

**Qué pasa al confirmar:**

- Se genera un ticket nuevo (`TK-0001`, `TK-0002`, etc.).
- El stock se descuenta solo.
- La venta aparece en **Tickets**, en **Caja** y en **Resumen**.

**Medios de pago disponibles:** Efectivo, Transferencia, MercadoPago y Tarjeta.

**Si un producto no se puede vender:**

- Tiene **precio 0** (la app lo muestra como “Sin precio”).
- O está marcado como **inactivo** en la planilla (`Activo = NO`).

> Si recargás la página antes de confirmar, el carrito se vacía. Confirmá la venta antes de cerrar o recargar.

---

## 6. Tickets: ver, imprimir y anular

En **Tickets** está el historial de ventas.

- Podés filtrar por **medio de pago**.
- **Exportar CSV** descarga el historial.
- Tocá **Ver** para abrir el detalle de un ticket.

![Detalle de un ticket](manual/capturas/ticket.png)

**Descargar o imprimir el ticket**

1. Abrí el detalle del ticket.
2. Tocá **Descargar PDF**.
3. Se abre una ventana con el comprobante.
4. En el navegador elegí **Guardar como PDF** o **Imprimir**.

El comprobante muestra productos, cantidades, precios, total y medio de pago. **No muestra costos ni margen.**

**Anular un ticket**

1. Abrí el detalle del ticket.
2. Tocá **Anular ticket** y confirmá.

Al anular:

- El stock **vuelve** a la cantidad anterior.
- La venta deja de contar en Resumen, Caja y métricas.
- El ticket queda en el historial marcado como **Anulado**.

> Anular no se puede deshacer. Si te equivocaste al anular, tenés que volver a cargar la venta.

---

## 7. Stock

En **Stock** ves todos los productos con su costo, precio, margen y existencias.

![Control de stock](manual/capturas/stock.png)

| Columna | Qué es |
|---|---|
| **SKU** | Código interno del producto. No se repite. |
| **Producto** | Nombre que ve el cliente. |
| **Categoría** | Gaseosas, Cervezas, Golosinas, etc. |
| **Costo** | Lo que pagás por unidad. Es interno. |
| **Venta** | Precio al público. |
| **Margen** | Venta menos costo, en pesos y en porcentaje. |
| **Stock** | Unidades disponibles. |
| **Estado** | Disponible, Bajo stock, Sin stock o Sin precio. |
| **Ajuste** | Botones **− / +** para corregir el stock de a una unidad. |

**Ajustar stock**

- Usá **−** o **+**. Cada toque guarda el cambio al instante.
- Usalo para corregir diferencias después de contar la mercadería.
- También podés editar el stock directamente en la planilla (`Productos`).

**Ver solo lo que está bajo**

- Botón **Solo bajo stock**.
- La campanita o el número del menú te avisa cuántos productos están en alerta.

**Crear un producto**

1. Tocá **+ Nuevo producto**.
2. Completá nombre, categoría, costo, precio, stock inicial y stock mínimo.
3. Tocá **Guardar producto**.

![Nuevo producto](manual/capturas/producto.png)

El código (SKU) se genera solo a partir de la categoría.

> **Stock mínimo:** es el punto de alerta. Si ponés 10, el producto aparece en “bajo stock” cuando queda en 10 o menos. Ajustalo a la realidad del buffet.

---

## 8. Gastos

En **Gastos** registrás todo lo que sale de la caja o lo que queda a cuenta.

![Registrar gasto](manual/capturas/gasto-modal.png)

**Cargar un gasto**

1. Tocá **+ Nuevo gasto**.
2. Completá:
   - **Fecha** del gasto (puede ser hoy u otro día).
   - **Categoría** (Mercadería, Bebidas, Limpieza, Sueldos, Servicios, Mantenimiento u Otros).
   - **Descripción** clara.
   - **Monto**.
   - **Medio de pago**.
   - **Comprobante / N°** (factura, remito, ticket; opcional).
   - **Impacto en caja**.
   - **Nota** (opcional).
3. Tocá **Guardar gasto**.

**Afecta caja vs. a cuenta**

| Opción | Qué hace |
|---|---|
| **Afecta caja (sale del día)** | Descuenta el gasto del efectivo o del medio de pago en el cierre. Es plata que salió hoy. |
| **A cuenta / no afecta caja** | Solo queda registrado. **No** descuenta del arqueo. |

Ejemplo: si pagás $1.200 de limpieza en efectivo hoy, elegí **Afecta caja**. Si registrás una factura que se paga la semana que viene, elegí **A cuenta**.

**Listado de gastos**

- Filtrá por **fecha** o por **categoría**.
- Arriba ves tres totales: gastos del día, los que afectan caja y los que no.
- Para anular un gasto, tocá el botón de anular en la fila.

![Listado de gastos](manual/capturas/gastos.png)

> Si un gasto no descuenta la caja, revisá que no esté en **A cuenta**.

---

## 9. Cierre de caja

En **Caja** hacés el arqueo del día.

![Cierre de caja](manual/capturas/caja.png)

**Paso a paso**

1. Elegí la **fecha** (por defecto, hoy).
2. Revisá los totales:
   - **Ventas del día** y cantidad de tickets.
   - **Efectivo (ventas)**.
   - **MercadoPago (ventas)**.
   - **Margen del día**.
3. Leé la línea de gastos: cuánto afecta caja, cuánto es a cuenta y el **neto**.
4. Contá la plata y completá:
   - **Efectivo contado en caja**.
   - **MercadoPago informado**.
5. Mirá las **diferencias**:
   - **$0**: coincide.
   - **Positiva (+)**: sobra plata.
   - **Negativa (−)**: falta plata.
6. Escribí una **observación** si hay diferencias.
7. Tocá **Guardar cierre del día**.

**Cómo se calcula**

- **Efectivo esperado** = ventas en efectivo − gastos en efectivo que afectan caja.
- **Diferencia** = contado − esperado.
- **Neto** = ventas del día − gastos que afectan caja.

El **historial de cierres** queda abajo. Podés exportarlo a CSV.

> Si ya guardaste un cierre para esa fecha, la app te avisa. Podés guardar otro, pero queda como un registro más. Lo normal es hacer **un cierre por día**.

---

## 10. La planilla de Google (el “Excel”)

La planilla es la base de datos. La app la lee y escribe todo el tiempo.

### 10.1 Pestañas

| Pestaña | Qué guarda | ¿Se toca a mano? |
|---|---|---|
| **Productos** | Catálogo, precios, costos, stock y stock mínimo. | **Sí** |
| **Ventas** | Cabecera de cada ticket. | **No** |
| **DetalleVentas** | Productos de cada ticket. | **No** |
| **Gastos** | Gastos cargados desde la app o desde la planilla. | **Sí, con cuidado** |
| **Cierres** | Cierres de caja guardados. | **No** |
| **Config** | Configuración interna. | **No** |

> La **Hoja 1** original ya no se usa. Se puede ocultar o borrar. La app solo trabaja con las pestañas de la tabla.

### 10.2 Productos

Columnas:

| Codigo | Producto | Categoria | Pre_compra | Pre_venta | Stock | Stock_minimo | Activo |
|---|---|---|---|---|---|---|---|
| GAS-001 | Línea Coca 500 | Gaseosas | 1000 | 2500 | 42 | 10 | SI |
| CER-001 | Brahma Lata | Cervezas | 1400 | 3500 | 48 | 12 | SI |
| GOL-001 | Guaymallen | Golosinas | 280 | 700 | 36 | 8 | SI |

**Qué podés cambiar**

- **Producto:** nombre visible.
- **Categoria:** agrupación del catálogo.
- **Pre_compra:** costo por unidad. Es interno.
- **Pre_venta:** precio al público.
- **Stock:** unidades disponibles.
- **Stock_minimo:** punto de alerta.
- **Activo:** `SI` para venderlo, `NO` para ocultarlo.

**Cómo agregar un producto desde la planilla**

1. Agregá una fila al final de `Productos`.
2. Escribí un **Codigo** único (por ejemplo `GEN-001`).
3. Completá nombre, categoría, costo, precio, stock y stock mínimo.
4. Poné `SI` en **Activo**.
5. Esperá hasta 1 minuto o recargá la app.

> Si el **Codigo** se repite, la app puede mostrar mal el producto. Usá códigos distintos.

**Cómo dar de baja un producto**

- No borres la fila: poné **Activo = NO**. Así deja de aparecer para vender, pero queda el historial.

### 10.3 Ventas y DetalleVentas

Son el registro de las ventas. **No las edites a mano**: si necesitás corregir algo, anulá el ticket desde la app y volvé a cargarlo. Así el stock y los totales quedan bien.

### 10.4 Gastos

| Columna | Qué poner |
|---|---|
| **id** | Dejalo como está si lo cargó la app. Si agregás una fila, usá un ID único (por ejemplo `GAS-0001`). |
| **fecha** | `AAAA-MM-DD` (ejemplo: `2026-12-06`). |
| **hora_carga** | La completa la app. |
| **categoria** | Mercadería, Bebidas, Limpieza, Sueldos, Servicios, Mantenimiento u Otros. |
| **descripcion** | Texto claro. |
| **medio_pago** | Efectivo, Transferencia, MercadoPago o Tarjeta. |
| **monto** | Número, sin puntos de miles. |
| **comprobante** | Factura, remito o nota. |
| **observaciones** | Texto libre. |
| **afecta_caja** | `SI` o `NO`. |
| **usuario** | `admin`. |
| **estado** | `Activo` o `Anulado`. |
| **anulado_en** | Fecha y hora de anulación (la completa la app). |

**Ejemplo:**

| id | fecha | categoria | descripcion | medio_pago | monto | afecta_caja | estado |
|---|---|---|---|---|---|---|---|
| GAS-0001 | 2026-12-06 | Limpieza | Servilletas y detergente | Efectivo | 1200 | SI | Activo |
| GAS-0002 | 2026-12-06 | Servicios | Factura de luz | Transferencia | 18000 | NO | Activo |

> Si cargás un gasto directo en la planilla, respetá el formato de fecha y no cambies los nombres de las columnas.

### 10.5 Cierres y Config

- **Cierres:** se completan desde la app. No los edites.
- **Config:** configuración interna. **No la toques.**

### 10.6 Sincronización y respaldos

- La app se actualiza sola **cada 1 minuto** y también al volver a la pestaña.
- Si no ves un cambio, recargá con **Ctrl + F5**.
- Google Sheets guarda el historial de versiones: **Archivo → Historial de versiones**. Sirve para recuperar una edición anterior.

---

## 11. Seguridad y reglas de oro

1. **La contraseña es personal.** No la compartas por grupos ni la escribas en la planilla.
2. **La planilla es privada.** Compartila solo con quien deba ver costos y ventas. Nunca uses “cualquiera con el link”.
3. **Cerrá sesión** si usás una computadora compartida.
4. **No edites** las pestañas `Ventas`, `DetalleVentas`, `Cierres` ni `Config`.
5. **No borres encabezados** ni cambies los nombres de las pestañas.
6. **No borres filas de productos** para darlos de baja: usá `Activo = NO`.
7. **Los costos y márgenes son internos.** No los muestres al cliente ni los saques en capturas.
8. **Hacé el cierre todos los días.** Es la mejor forma de detectar diferencias a tiempo.
9. **Ante una duda, no borres: anulá.** Anular deja rastro y devuelve el stock.

---

## 12. Problemas frecuentes

| Problema | Qué hacer |
|---|---|
| “Usuario o contraseña incorrectos” | Revisá mayúsculas y que no esté activado Bloq Mayús. Después de 5 intentos, esperá 5 minutos. |
| “La sesión venció” | Volvé a ingresar con usuario y contraseña. Es normal después de 6 horas. |
| “No aparecen los cambios” | Esperá 1 minuto o recargá con Ctrl + F5. Verificá que editaste la pestaña correcta. |
| “Error de conexión” | Revisá internet. Si sigue, avisá al responsable: puede que la implementación de Apps Script esté caída. |
| “No puedo vender un producto” | Tiene precio 0 o está inactivo. Corregí `Pre_venta` o poné `Activo = SI`. |
| “Me equivoqué en un ticket” | Abrí el ticket, tocalo **Anular** y volvé a cargar la venta. |
| “El stock no coincide” | Contá la mercadería y ajustá con **+ / −** o en la planilla. |
| “Un gasto no descuenta la caja” | Está en **A cuenta / no afecta caja**. Si corresponde, anulalo y cargalo como **Afecta caja**. |
| “No puedo entrar desde otra computadora” | Usá la misma dirección, usuario y contraseña. La sesión no se comparte entre equipos. |
| “El PDF sale sin datos” | Cerrá la ventana y volvé a tocar **Descargar PDF** desde el detalle del ticket. |

---

## 13. Rutina diaria sugerida

**Al abrir**

- Ingresá a la app y verificá que carga el Resumen.
- Mirá los productos con **bajo stock**.
- Contá el fondo de caja inicial, si corresponde.

**Durante el día**

- Cargá cada venta en **Pedidos** y entregá el ticket.
- Registrá los gastos en **Gastos** en el momento.
- Si te equivocaste, anulá el ticket o el gasto y volvé a cargarlo.

**Al cerrar**

- Contá el efectivo y el MercadoPago.
- Cargá los gastos del día que falten.
- Hacé el **Cierre de caja** y guardá.
- Anotá las diferencias en observaciones.
- Tocá **Salir** si la computadora queda en el local.

**Una vez por semana**

- Revisá precios, costos y stock mínimo.
- Hacé un conteo físico y ajustá.
- Exportá los CSV si necesitás respaldo.
- Revisá el historial de versiones de la planilla.

---

## 14. Glosario

| Término | Significado |
|---|---|
| **Ticket** | Comprobante de una venta. |
| **SKU / Código** | Código interno único de un producto. |
| **Costo** | Lo que pagás por unidad. |
| **Precio de venta** | Lo que cobrás al cliente. |
| **Margen** | Precio de venta menos costo. |
| **Stock** | Unidades disponibles. |
| **Stock mínimo** | Nivel que dispara la alerta de bajo stock. |
| **Arqueo** | Conteo y comparación de la plata real contra lo esperado. |
| **Afecta caja** | Gasto que sale de la caja del día y descuenta del arqueo. |
| **A cuenta** | Gasto que solo se registra y no descuenta del arqueo. |
| **Neto** | Ventas del día menos gastos que afectan caja. |
| **CSV** | Archivo de texto con datos separados por comas, se abre en Excel o Sheets. |
| **Planilla** | Google Sheets donde vive la base de datos. |
| **Implementación** | Versión publicada del backend de Apps Script. |

---

## 15. Ayuda rápida

**Vender**

Pedidos → + Agregar → cliente y pago → Confirmar pedido y generar ticket.

**Anular una venta**

Tickets → Ver → Anular ticket.

**Guardar el ticket en PDF**

Tickets → Ver → Descargar PDF → Guardar como PDF.

**Ajustar stock**

Stock → − / + en la fila del producto.

**Crear producto**

Stock → + Nuevo producto → completar → Guardar producto.

**Cargar gasto**

Gastos → + Nuevo gasto → completar → Guardar gasto.

**Cerrar caja**

Caja → contar efectivo y MP → completar → Guardar cierre del día.

**Cambiar contraseña**

Clave → actual + nueva + repetir → Guardar.

---

*Manual del Buffet Club Alsina — diciembre 2026. Para actualizaciones, editá `docs/MANUAL-CLIENTE.md` y `docs/manual/index.html`.*
