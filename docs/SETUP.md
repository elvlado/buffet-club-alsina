# Configuración (una sola vez)

Esta guía la hace **el dueño de la cuenta de Google** donde está la planilla. El buffet no necesita hacer nada de esto.

## Qué hace esto

Conecta la planilla de Google con la app web. Después de hacerlo:

- la app lee productos/precios/stock desde la planilla;
- cada venta que se carga en la app descuenta stock y guarda el ticket en la planilla;
- los cambios que hagas en la planilla se ven en la app.

La planilla sigue siendo privada. El "puente" (Apps Script) corre con tu cuenta.

## Paso 1 — Abrir Apps Script

1. Abrí tu planilla de Google (la que ya tenés con los productos).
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
- generó la **contraseña inicial** y la muestra en el registro de ejecución (anotala).

> Si ya habías ejecutado `setup()` antes, **no cambia** tu contraseña actual.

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

Lo más simple es desde la app: botón **Clave** (arriba a la derecha).

- Pedí la contraseña actual, la nueva (mínimo 8 caracteres) y repetila.
- Se guarda al instante en la planilla (hasheada con sal).

También podés hacerlo desde Apps Script, creando una función temporal:

```js
function cambiarClave() { setPassword('nueva_clave'); }
```

Ejecutala una vez y después borrala.

## Seguridad y privacidad

- **La planilla es privada**: compartila solo con las personas que la necesiten (paso 6). Nunca uses "cualquiera con el link".
- **Contraseña**: cambiá la inicial por una propia en cuanto puedas (botón **Clave**).
- **La app no se indexa** en buscadores (`robots.txt` + `noindex`), pero la URL es pública: el acceso a los datos está protegido por el login.
- **Costos y márgenes** solo se ven después de iniciar sesión.
- **Errores de acceso**: después de 5 intentos fallidos, el login se bloquea 5 minutos.
- **Sesión**: dura 6 horas; después hay que volver a ingresar.
- El repositorio es público, pero no contiene datos del negocio: los datos viven en tu planilla.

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
