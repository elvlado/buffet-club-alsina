# Buffet Club Alsina — Plan de implementación

> **Para agentes:** ejecutar tarea por tarea, con TDD y commits frecuentes. El diseño está en `docs/superpowers/specs/2026-12-05-buffet-club-alsina-design.md`.

**Goal:** App web para el buffet del Club Alsina con ventas, stock, tickets y cierre de caja sobre Google Sheets.

**Architecture:** Frontend estático (HTML/CSS/JS sin build) publicado en GitHub Pages; backend en un único `Code.gs` de Apps Script desplegado como Web App; Google Sheets como base de datos. El frontend usa un proveedor de datos intercambiable (mock local / API real).

**Tech stack:** HTML, CSS, JavaScript (ES2020, sin dependencias), Node `node --test` para tests, Google Apps Script (V8), GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-05-buffet-club-alsina-design.md`

## Global Constraints

- ARS, `es-AR`, zona `America/Argentina/Buenos_Aires`, semana lunes–domingo.
- Sin framework, sin bundler, sin dependencias npm de runtime.
- El repo es público: nunca commitear costos reales, contraseñas ni datos del negocio.
- Credenciales: hash SHA-256 + sal en Script Properties. Contraseña inicial generada en `setup()` (mostrada en el registro).
- Login `admin`; token de sesión de 12 h; bloqueo 5 min tras 5 intentos.
- Toda escritura valida stock y precios en el servidor y usa `LockService`.
- La hoja original no se modifica.
- Nombres de archivos y funciones en inglés; textos de UI en español rioplatense.
- `js/core.js` debe poder ejecutarse en navegador y en Node (guard `module.exports`).

## Review Focus

- Vender un producto con stock 0 o precio 0: la app debe bloquearlo con un mensaje claro.
- Dos ventas simultáneas del último ítem: el servidor debe rechazar la segunda, no dejar stock negativo.
- Cambiar un precio en la planilla con la app abierta: el próximo refresco debe traerlo, sin tocar tickets viejos.
- Anular un ticket dos veces: la segunda debe rechazarse y no devolver stock dos veces.
- Cierre de un día sin ventas o con solo ventas anuladas: totales en cero, sin errores ni división por cero.
- Fecha cerca de medianoche: la venta debe quedar en el día correcto de Argentina.

---

### Task 1: Scaffold, utilidades de dinero y fechas

**Files:** `package.json`, `.gitignore`, `js/core.js`, `tests/core.test.js`, `README.md`

**Interfaces:**
- Produce: `parsePriceEs(value) -> number | null`, `formatMoney(n) -> string`, `formatPct(n) -> string`, `toISODate(date) -> "YYYY-MM-DD"`, `weekRange(date) -> {start, end, days}` con días `YYYY-MM-DD` de lunes a domingo, `previousWeekRange(date)`.

- [ ] Test `parsePriceEs`: `"$1.460,00" -> 1460`, `"2X $500" -> 250`, `"4 X $1000" -> 250`, `"" -> null`, `1460 -> 1460`, `"$ 2.500" -> 2500`.
- [ ] Test `formatMoney(1460) -> "$1.460"`; `weekRange(new Date("2026-12-05T12:00:00-03:00"))` empieza 2026-11-30 y termina 2026-12-06.
- [ ] Implementar y correr `node --test`.
- [ ] Commit.

### Task 2: Agregaciones de negocio

**Files:** `js/core.js`, `tests/core.test.js`

**Interfaces:**
- Produce: `summarize({products, sales, details, now}) -> {kpis, series, top5, lowStock}`; `summarizeDay({sales, details, date}) -> {byMethod, totals, margin, tickets}`; `cierreTotals(daySummary, counts) -> {...}`; `nextTicketNumber(last) -> "TK-0002"`; `nextSku(products, category)`.
- `kpis`: `avgTicket, weeklyRevenue, weeklyTickets, lowStockCount, weeklyMargin, revenueTrend, ticketsTrend, marginTrend`.
- `series`: 7 elementos `{date, label, revenue, orders}`.

- [ ] Tests con ventas de ejemplo: ticket promedio, exclusión de anulados, Top 5 por unidades, bajo stock por `<=`, serie de 7 días, día sin ventas.
- [ ] Tests de cierre: esperado por medio, diferencias con contado, margen.
- [ ] Implementar.
- [ ] Commit.

### Task 3: Shell, login y estilos

**Files:** `index.html`, `assets/styles.css`, `js/config.js`, `js/api.js`, `js/app.js`

**Interfaces:**
- `window.APP_CONFIG = { apiUrl: "", businessName: "Buffet Club Alsina" }`.
- `Api.login(user, pass)`, `Api.logout()`, `Api.getBootstrap()`, `Api.getTickets(filters)`, `Api.getDay(date)`, `Api.createSale(payload)`, `Api.voidSale(id)`, `Api.adjustStock(code, delta)`, `Api.createProduct(payload)`, `Api.saveCierre(payload)`.
- Mock automático si `apiUrl` está vacío o `?demo=1`.

- [ ] Layout: login a pantalla completa y app con sidebar/topbar.
- [ ] Login mock `admin`/demo, sesión en `localStorage`, Salir.
- [ ] Navegación entre 5 vistas vacías con placeholders.
- [ ] Franja "Modo demostración" cuando corresponde.
- [ ] Verificar en navegador local.
- [ ] Commit.

### Task 4: Proveedor de datos y datos demo

**Files:** `js/api.js`, `js/mock.js` (nuevo), `js/core.js`

**Interfaces:**
- Mock con 38 productos reales (nombres y precios de venta), costos ficticios, stock 50, mínimo 10, categorías y SKU del diseño.
- Tickets demo de la semana en curso para que el panel tenga datos.
- Mismas firmas que la API real, incluyendo errores `{code, message}`.

- [ ] Implementar mock con estado en `localStorage` para que las pruebas sobrevivan al refresh.
- [ ] Implementar cliente HTTP real (`text/plain` para evitar preflight, token en body).
- [ ] Tests de contrato mock vs core.
- [ ] Commit.

### Task 5: Vista Resumen

**Files:** `js/app.js`, `js/charts.js` (nuevo), `assets/styles.css`

**Interfaces:**
- `renderChart(el, series)` genera SVG con eje izquierdo $, derecho pedidos y etiquetas Lun–Dom.
- Consume `summarize`.

- [ ] 4 tarjetas KPI + margen dentro de la tarjeta de ventas.
- [ ] Gráfico real, con estado vacío.
- [ ] Top 5 y bajo stock con acciones.
- [ ] Últimos tickets.
- [ ] Exportar CSV.
- [ ] Verificar con mock y captura.
- [ ] Commit.

### Task 6: Vista Pedidos

**Files:** `js/app.js`, `js/core.js`, `assets/styles.css`

**Interfaces:**
- `cartAdd`, `cartSetQty`, `cartRemove`, `cartTotals` en `core.js`.

- [ ] Catálogo con filtro, badge de stock y bloqueo sin stock/precio.
- [ ] Carrito con cantidades, límite de stock, cliente y pago (Efectivo, Transferencia, MercadoPago, Tarjeta).
- [ ] Confirmar: `Api.createSale`, refresco, toast y salto a Tickets.
- [ ] Manejo de error sin vaciar carrito.
- [ ] Tests de carrito.
- [ ] Commit.

### Task 7: Vista Stock

**Files:** `js/app.js`, `assets/styles.css`

- [ ] Tabla con SKU, producto, categoría, costo, venta, margen $/%, stock, estado y ajuste ±1.
- [ ] Filtro "Solo bajo stock" y búsqueda.
- [ ] Modal nuevo producto (nombre, categoría, costo, venta, stock, mínimo).
- [ ] Alta y ajuste contra la API/mock, con refresh.
- [ ] "Sin precio" para productos no vendibles.
- [ ] Commit.

### Task 8: Vista Tickets

**Files:** `js/app.js`, `assets/styles.css`

- [ ] Tabla con filtro por pago, búsqueda y estado (incluye Anulado).
- [ ] Detalle con ítems, costo, margen y total.
- [ ] Anular con confirmación, devolución de stock y refresco.
- [ ] Exportar CSV.
- [ ] Commit.

### Task 9: Vista Caja

**Files:** `js/app.js`, `js/core.js`, `assets/styles.css`

- [ ] Selector de fecha y filtro por medio.
- [ ] Totales y desglose por medio; lista de tickets del día.
- [ ] Arqueo: efectivo contado, MP informado, diferencias.
- [ ] Guardar cierre con observaciones; aviso si ya existe.
- [ ] Historial y export CSV.
- [ ] Tests de cálculo de cierre.
- [ ] Commit.

### Task 10: Backend Apps Script

**Files:** `apps-script/Code.gs`, `apps-script/appsscript.json`, `tests/apps-script.test.js`

**Interfaces:**
- `doGet(e)` y `doPost(e)` despachan `{action, token, payload}`.
- Acciones: `login`, `bootstrap`, `tickets`, `day`, `sale`, `void`, `stock`, `product`, `cierre`.
- `setup()`, `setPassword(pass)`, `cleanupTestSales()`.
- Puras: `parsePriceEs`, `weekInfo`, `buildSale`, `summarizeRows`, `cierreFromRows`.

- [ ] Tests de las puras con `node --test` leyendo el archivo (sin SpreadsheetApp).
- [ ] `setup()`: lee la hoja original, migra 38 productos, crea pestañas, formato, propiedades.
- [ ] Auth con hash/sal, token en `CacheService`, bloqueo de intentos.
- [ ] Venta con `LockService`, validación y escritura por lotes.
- [ ] Anulación, stock, producto, cierre.
- [ ] `bootstrap`, `tickets`, `day`.
- [ ] Commit.

### Task 11: Guías, deploy y prueba real

**Files:** `docs/SETUP.md`, `docs/USO.md`, `README.md`, `js/config.js`

- [ ] Guía con capturas/pasos de Google para el usuario.
- [ ] Guía de uso para el buffet.
- [ ] Repo GitHub público y Pages.
- [ ] Prueba local completa en navegador.
- [ ] Con la URL real: login, venta, stock, anulación, cierre; limpiar datos de prueba.
- [ ] Publicar URL final.
- [ ] Commit.

## Verificación final

- `node --test` en verde.
- Recorrido manual de las 5 vistas en modo demo y real.
- Revisar que el repo no tenga costos reales ni contraseñas.
- Revisar la hoja: original intacta, pestañas nuevas con datos, stock coherente.
