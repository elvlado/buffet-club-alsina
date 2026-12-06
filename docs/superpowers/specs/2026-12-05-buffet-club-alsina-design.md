# Buffet Club Alsina — Diseño

Fecha: 2026-12-05
Estado: aprobado por el usuario

## Intención

Reemplazar el prototipo `Buffet.html` por una aplicación real para el buffet del Club Alsina (Alsina, Argentina). La app se usa en una única notebook en el mostrador y permite registrar ventas, controlar stock y cerrar caja. La dueña del buffet administra productos, precios y stock desde una planilla de Google, que es la base de datos. La app y la planilla se mantienen sincronizadas en ambos sentidos.

El objetivo inmediato es que el cliente pueda usar y testear la app con sus productos reales.

## Objetivos

- Registrar ventas en el mostrador descontando stock de forma atómica.
- Ver un resumen semanal con ticket promedio, ventas, tickets, margen, Top 5 de productos y alertas de bajo stock.
- Administrar el stock desde la app o desde la planilla.
- Consultar el historial de tickets, ver el detalle y anular ventas con devolución de stock.
- Hacer el cierre de caja por día, con filtro por medio de pago y arqueo de efectivo y MercadoPago.
- Editar productos, costos y precios en Google Sheets sin tocar código.
- Login simple para proteger costos y márgenes.

## No objetivos

- Pedidos online por parte de clientes.
- Impresión de tickets (solo registro digital).
- Facturación electrónica / AFIP.
- Multi-sucursal, multi-usuario con roles.
- Gestión de proveedores, compras o cuentas corrientes.
- App móvil nativa.

## Restricciones

- Una sola notebook en el mostrador, con wifi estable.
- Google Sheets es la única base de datos.
- Moneda ARS, formato `es-AR`, zona horaria `America/Argentina/Buenos_Aires`.
- La semana corre de lunes a domingo.
- El repo de GitHub (`elvlado/buffet-club-alsina`) es público y no puede contener costos reales, credenciales ni datos del negocio.
- La planilla y el script quedan en la cuenta de Google del usuario; el buffet accede como editor.
- El único paso manual del usuario es pegar/ejecutar el script en Apps Script y desplegarlo como app web.

## Arquitectura

```
Notebook del mostrador
  └── GitHub Pages (HTML/CSS/JS estático)
        └── fetch HTTPS ──> Google Apps Script (Web App, JSON)
                              └── Google Sheets (base de datos)
```

- **Frontend estático**: `index.html` + `assets/styles.css` + módulos JS. Sin framework ni build. Se publica en GitHub Pages.
- **Backend**: un único archivo `apps-script/Code.gs` desplegado como Web App, ejecutado como el dueño de la planilla y accesible para cualquiera con la URL. Toda acción valida un token de sesión.
- **Base de datos**: pestañas `Productos`, `Ventas`, `DetalleVentas`, `Cierres`. La hoja original queda intacta como respaldo.
- **Credenciales**: hash SHA-256 con sal en Script Properties. La contraseña real no se versiona.

### Por qué no otras opciones

- **Todo dentro de Apps Script (HtmlService)**: una sola URL y sin CORS, pero cada cambio visual exige volver a pegar el HTML y desplegar. Se descarta por mantenibilidad.
- **Excel Online + Microsoft Graph**: requiere registrar una app en Azure y autenticación OAuth. Mucho más trabajo para el mismo resultado.
- **Base de datos propia (Supabase)**: más robusta a largo plazo, pero la dueña perdería la planilla como panel de edición, que fue un requisito explícito.

## Modelo de datos

### Productos

| Columna | Tipo | Regla |
|---|---|---|
| codigo | texto | único, generado por categoría (`GAS-001`) |
| producto | texto | obligatorio |
| categoria | texto | libre; la app arma los filtros desde los datos |
| pre_compra | número | costo unitario; vacío = desconocido |
| pre_venta | número | precio unitario; 0 = no vendible |
| stock | entero | >= 0 |
| stock_minimo | entero | >= 0, por defecto 10 |
| activo | texto | `SI` / `NO` |

### Ventas

`ticket`, `fecha` (yyyy-mm-dd), `hora` (HH:mm), `cliente`, `pago`, `total`, `costo_total`, `estado` (`Completado` / `Anulado`), `anulado_en`.

El costo se congela en la venta para que el margen histórico no cambie si después se actualiza el costo del producto.

### DetalleVentas

`ticket`, `codigo`, `producto`, `cantidad`, `precio_unitario`, `costo_unitario`, `subtotal`.

### Cierres

`id`, `fecha`, `hora`, `usuario`, `tickets`, `total`, `margen`, `efectivo_esperado`, `efectivo_contado`, `efectivo_diferencia`, `mp_esperado`, `mp_contado`, `mp_diferencia`, `transferencia`, `tarjeta`, `observaciones`.

## Comportamiento

### Sincronización

- La app obtiene los datos al iniciar sesión, al volver a la pestaña y cada 60 segundos.
- Después de cada escritura vuelve a pedir el estado.
- Si una escritura falla, muestra el error y no descarta el carrito.
- Los cambios de precio o de stock hechos en la planilla se reflejan en la próxima actualización.

### Venta

- El catálogo solo muestra productos `activo = SI` con `pre_venta > 0` y stock disponible.
- El carrito no permite superar el stock.
- El backend recalcula precios y total desde la planilla; no confía en el cliente.
- Bajo `LockService`, escribe una fila en `Ventas`, una por ítem en `DetalleVentas` y descuenta el stock.
- Si no hay stock suficiente o un producto cambió, rechaza la venta completa sin escribir nada.
- El número de ticket es correlativo `TK-0001` y se reserva bajo el mismo bloqueo.

### Anulación

- Marca el ticket como `Anulado`, guarda la fecha/hora y devuelve el stock de todos los ítems.
- Los tickets anulados no suman en KPIs, Top 5 ni caja, pero siguen visibles en el historial.

### Resumen

- KPIs: ticket promedio, ventas de la semana, tickets de la semana, margen de la semana, productos con bajo stock.
- Tendencias contra el mismo tramo de la semana anterior.
- Serie diaria lunes–domingo de ingresos y cantidad de pedidos.
- Top 5 por unidades vendidas en la semana (solo tickets completados).
- Bajo stock: `stock <= stock_minimo` y `activo = SI`.

### Caja

- Vista por fecha (hoy por defecto) con filtro por medio: Todos, Efectivo, MercadoPago, Transferencia, Tarjeta.
- Totales esperados por medio, cantidad de tickets, total y margen.
- Arqueo: efectivo contado y saldo informado de MercadoPago; diferencia contra lo esperado.
- Guardar cierre agrega una fila en `Cierres` con fecha, hora, usuario y observaciones.
- Si ya existe un cierre para esa fecha, la app avisa antes de guardar otro.
- Historial de cierres y exportación CSV.

### Login

- Usuario `admin`, contraseña configurable (generada en setup / cambiable desde la app).
- El backend valida contra el hash y devuelve un token de sesión de 12 horas.
- El token se guarda en `localStorage`; el botón Salir lo borra.
- Tras 5 intentos fallidos, se bloquea el login 5 minutos.

## Interfaz

- Misma estética que el prototipo: fondo claro, tarjetas, sidebar oscuro activo, tipografía Inter, gráfico SVG.
- Marca: `Buffet Club Alsina`, inicial `B`.
- Sidebar: Resumen, Pedidos, Stock, Tickets, Caja.
- Topbar: búsqueda global, usuario y Salir.
- Stock suma columnas de costo y margen.
- Tickets muestra el estado (incluye Anulado) y el detalle con margen.
- Modo demo cuando no hay URL de API o con `?demo=1`, con una franja visible "Modo demostración". En producción no aparece.
- Responsive: sidebar compacto por debajo de 768 px; uso principal en notebook.

## Seguridad

- Credenciales fuera del repositorio; hash + sal en Script Properties.
- Token de sesión requerido en todas las acciones.
- Validación de stock y precios en el servidor.
- Límite de intentos de login.
- La planilla se comparte solo con el Gmail del buffet como editor; se retira el acceso público.
- El repo público no contiene costos ni datos reales; el modo demo usa costos ficticios.

## Publicación

- GitHub Pages desde `elvlado/buffet-club-alsina` (rama `main`, raíz).
- URL esperada: `https://elvlado.github.io/buffet-club-alsina/`.
- El usuario despliega el Web App de Apps Script y entrega la URL; se configura en `js/config.js` y se vuelve a publicar.

## Criterios de aceptación

1. Login correcto entra; incorrecto muestra error; Salir vuelve al login.
2. Una venta descuenta stock, crea ticket y detalle, y aparece en Resumen, Tickets y Caja.
3. No se puede vender más que el stock ni un producto sin precio.
4. Anular devuelve el stock y excluye la venta de las métricas.
5. Editar un precio en la planilla se refleja en la app sin reiniciar.
6. El cierre guarda los totales y diferencias del día y queda en el historial.
7. La app funciona en la notebook desde la URL publicada.
8. La hoja original queda intacta.
