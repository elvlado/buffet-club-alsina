# Configuración (una sola vez)

Esta guía la hace **el dueño de la cuenta de Google** donde está la planilla. El buffet no necesita hacer nada de esto.

## Qué hace esto

Conecta la planilla de Google con la app web. Después de hacerlo:

- la app lee productos/precios/stock desde la planilla;
- cada venta que se carga en la app descuenta stock y guarda el ticket en la planilla;
- los cambios que hagas en la planilla se ven en la app.

La planilla sigue siendo privada. El "puente" (Apps Script) corre con tu cuenta.

## Paso 1 — Abrir Apps Script

1. Abrí la planilla: https://docs.google.com/spreadsheets/d/1DJ_vyA58P8rHC5nQxPysLABj3VPh4ExcB33zp6QJizg/edit
2. Menú **Extensiones → Apps Script**.
3. Se abre un editor con un archivo `Código.gs`.

## Paso 2 — Pegar el código

1. Borrá todo lo que haya en `Código.gs`.
2. Abrí el archivo `apps-script/Code.gs` de este proyecto y copiá **todo** su contenido.
3. Pegalo en el editor de Apps Script.
4. Guardá (Ctrl+S). Poné de nombre al proyecto: `Buffet Club Alsina API`.

## Paso 3 — Ejecutar setup() (autoriza y crea pestañas)

1. En la barra superior del editor, elegí la función **`setup`**.
2. Hacé clic en **Ejecutar**.
3. Google va a pedir autorización:
   - Elegí tu cuenta.
   - Si aparece "Google no verificó esta app", hacé clic en **Configuración avanzada** → **Ir a Buffet Club Alsina API (no seguro)** → **Permitir**.
   - Es normal: es tu propio script.
4. Esperá a que termine ("Ejecución finalizada").

Qué hizo `setup()`:
- creó las pestañas `Productos`, `Ventas`, `DetalleVentas`, `Cierres`, `Gastos` y `Config` (si no existían);
- migró los productos de tu hoja original a `Productos`, con SKU, categoría, stock inicial 50 y stock mínimo 10;
- configuró la contraseña inicial (`buffet2026`).

> La hoja original **no se modifica**.

## Paso 4 — Publicar como aplicación web

1. En Apps Script: **Implementar → Nueva implementación**.
2. En "Selecciona el tipo", elegí **Aplicación web**.
3. Configurá así:
   - **Descripción:** Buffet Club Alsina
   - **Ejecutar como:** Yo (tu cuenta)
   - **Quién tiene acceso:** Cualquier persona
4. Clic en **Implementar**.
5. Copiá la **URL de la aplicación web** (termina en `/exec`). Se ve así:
   `https://script.google.com/macros/s/AKfy.../exec`

## Paso 5 — Conectarla a la app

1. Pasame esa URL.
2. Yo la pego en `js/config.js` (`apiUrl`) y publico la app.
3. Desde ese momento la app queda conectada a tu planilla.

## Paso 6 — Compartir la planilla con el buffet

1. En la planilla: **Compartir**.
2. Agregá el Gmail de la persona del buffet como **Editor**.
3. No uses "cualquiera con el link". Así la planilla queda privada.

## Si querés cambiar la contraseña

En Apps Script, ejecutá la función `setPassword` desde el editor:

- Abrí `Code.gs`, cambiá temporalmente la llamada o usá el menú de ejecución.
- Forma simple: en el editor, arriba, elegí la función `setPassword` no sirve porque necesita parámetro; entonces usá **Ejecución >** consola: pegá `setPassword('nueva_clave')` dentro de una función temporal, o ejecutá desde el editor creando una función:

```js
function cambiarClave() { setPassword('nueva_clave'); }
```

Ejecutala una vez y después borrala.

## Si actualizás el código del script más adelante

1. Pegá el código nuevo en Apps Script.
2. **Implementar → Administrar implementaciones → (lápiz) editar**.
3. En "Versión" elegí **Nueva versión**.
4. **Implementar**.

La URL no cambia si actualizás la misma implementación.

## Problemas comunes

- **"La sesión venció"**: volvé a iniciar sesión en la app.
- **"Falta la pestaña..."**: ejecutá `setup()` de nuevo.
- **La app no carga datos**: revisá que la URL en `js/config.js` sea la de `/exec` y que la implementación tenga acceso "Cualquier persona".
- **Cambié un precio en la planilla y no aparece**: esperá el refresco automático (60 s) o recargá la app.

## Limpieza de pruebas

Si querés borrar ventas de prueba sin tocar productos: en Apps Script ejecutá `limpiarDatosDePrueba()`.
