# Puesta a punto antes de entregar

Checklist para el dueño de la planilla. Se hace **una sola vez**, antes de que el buffet empiece a cargar datos reales.

> **El manual del cliente está en `docs/manual/index.html`** (y en `docs/MANUAL-CLIENTE.md`). No contiene la contraseña.

---

## 1. Limpiar los datos de prueba

Las pruebas de conexión dejaron movimientos de ejemplo en la planilla. Hay que borrarlos antes de arrancar.

1. Abrí la planilla de Google del buffet.
2. Menú **Extensiones → Apps Script**.
3. Arriba, en el selector de funciones, elegí **`limpiarDatosDePrueba`**.
4. Tocá **Ejecutar**.
5. Si Google pide permisos, aceptalos.
6. Mirá el registro de ejecución: tiene que decir *“Listo. Se limpiaron ventas, detalles, cierres y gastos.”*

Qué borra:

| Pestaña | Qué pasa |
|---|---|
| `Ventas` | Se borran todas las filas (queda el encabezado). |
| `DetalleVentas` | Se borran todas las filas. |
| `Cierres` | Se borran todas las filas. |
| `Gastos` | Se borran todas las filas, incluida la fila `PRUEBA CONEXION`. |
| `Productos` | **No se toca.** |
| `Config` | **No se toca.** |

> ⚠️ **Importante:** esta función borra **todas** las filas de esas cuatro pestañas. Usala **solo ahora**, en la puesta a punto. Si el buffet ya empezó a cargar ventas reales, **no la ejecutes**.

La app no guarda una copia aparte: lee la planilla. Después de limpiar, recargá la app con **Ctrl + F5** (o esperá 1 minuto) y va a mostrar todo en cero.

---

## 2. Ajustar el stock real

La migración inicial dejó todos los productos con **stock 50** y stock mínimo 10. Además, las ventas de prueba descontaron algunas unidades. Por eso el stock que muestra la app **no es el real**.

1. Hacé un conteo físico del buffet.
2. En la app, andá a **Stock** y corregí con **− / +**.
3. O editá la columna `Stock` en la pestaña `Productos` de la planilla.
4. Revisá que no queden productos con stock negativo.

> Si borraste ventas de prueba con `limpiarDatosDePrueba`, el stock **no se devuelve solo**. El conteo físico es obligatorio.

---

## 3. Revisar precios y costos

1. Abrí la pestaña `Productos`.
2. Revisá `Pre_compra` (costo) y `Pre_venta` (precio al público).
3. Los productos que quedaron con precio 0 aparecen como **“Sin precio”** y **no se pueden vender**. Corregilos o marcalos como inactivos.
4. Si un producto ya no se vende, poné `Activo = NO`. **No borres la fila.**

---

## 4. Ajustar el stock mínimo

El valor 10 es provisorio. Poné un mínimo realista por producto para que las alertas sirvan.

- Ejemplo: si vendés 20 cervezas por día y el proveedor tarda 2 días, el mínimo debería ser mayor que 10.
- Se edita en la columna `Stock_minimo` de `Productos`, o desde la app al crear un producto.

---

## 5. Ordenar la planilla

- La **Hoja 1** original ya no se usa. Podés ocultarla o borrarla.
- Verificá que existan las pestañas: `Productos`, `Ventas`, `DetalleVentas`, `Gastos`, `Cierres`, `Config`.
- No cambies los nombres de las pestañas ni los encabezados.

---

## 6. Verificar la privacidad

1. En Google Sheets, tocá **Compartir**.
2. Tiene que estar en **Restringido** o compartida solo con personas concretas.
3. **Nunca** uses “Cualquiera con el link”.
4. Revisá quién tiene acceso y quitá a quien no corresponda.
5. Si la cuenta de Google lo permite, activá la verificación en dos pasos.

La app es pública, pero los datos están detrás del login. La planilla no debe ser pública.

---

## 7. Contraseña y acceso

1. Si todavía no la cambiaste, entrá a la app y usá el botón **Clave**.
2. Entregá la contraseña **en persona o por un canal privado**. No la mandes por grupos ni la escribas en la planilla.
3. Guardala en un lugar seguro.
4. Si se olvida, se puede resetear desde Apps Script con una función temporal:

```js
function cambiarClave() { setPassword('nueva_clave'); }
```

Ejecutarla una vez y después borrarla.

Recordá:

- Usuario: `admin`.
- La sesión dura 6 horas.
- Después de 5 intentos fallidos, el login se bloquea 5 minutos.

---

## 8. Probar el circuito completo

Con la planilla ya limpia y el stock cargado:

1. Cargá **una venta de prueba** desde la app.
2. Verificá que el stock bajó.
3. Abrí el ticket y probá **Descargar PDF**.
4. Anulá el ticket.
5. Verificá que el stock volvió y que la venta salió de los totales.
6. Cargá un gasto de prueba y anulalo.
7. Hacé un cierre de prueba y revisá que los números cierren.

Si algo no coincide, no empieces a cargar datos reales hasta resolverlo.

---

## 9. Entregar el manual

- Abrí o imprimí `docs/manual/index.html`.
- Está pensado para A4 y tiene botón **Imprimir / Guardar PDF**.
- También podés compartir el link publicado:
  `https://elvlado.github.io/buffet-club-alsina/docs/manual/`
- El manual **no incluye la contraseña**: entregala aparte.

---

## 10. Cosas para explicarle al cliente

- La app no se instala: se abre desde el navegador.
- La planilla es la base de datos y es privada.
- Los cambios en la planilla se ven en la app al refrescar (máximo 1 minuto).
- Para corregir una venta: **anular y volver a cargar**, no editar la planilla.
- Para dar de baja un producto: `Activo = NO`, no borrar la fila.
- Los costos y márgenes son internos.
- Hacer el cierre todos los días.

---

## Después de la entrega

- No volver a ejecutar `limpiarDatosDePrueba` con datos reales.
- Si hay que actualizar el backend, se pega el nuevo `apps-script/Code.gs` y se publica una **nueva versión** de la misma implementación (la URL `/exec` no cambia).
- Si se crea una **implementación nueva** (no una versión), la URL cambia y hay que actualizar `js/config.js`.
