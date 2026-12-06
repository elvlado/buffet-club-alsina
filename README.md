# Buffet Club Alsina — CRM de mostrador

App web para registrar ventas, controlar stock y hacer cierre de caja en el buffet del Club Alsina.

- **Frontend:** HTML/CSS/JS estático (GitHub Pages)
- **Base de datos:** Google Sheets
- **Backend:** Google Apps Script (Web App)

## Estado

La app funciona en **modo demo** sin configurar nada (datos locales en el navegador). Para usarla en producción hay que conectar la planilla con Apps Script (ver `docs/SETUP.md`).

## Desarrollo

```bash
npm test
```

Abrir `index.html` con un servidor estático o directamente en el navegador para probar el modo demo.

## Conexión real

1. Seguir `docs/SETUP.md` (lo hace el dueño de la planilla).
2. Pegar la URL del Web App en `js/config.js`:

```js
window.APP_CONFIG = {
  businessName: 'Buffet Club Alsina',
  apiUrl: 'https://script.google.com/macros/s/.../exec',
  demoMode: false,
};
```

3. Publicar.

## Estructura

- `index.html` — interfaz
- `assets/styles.css` — estilos
- `js/core.js` — lógica pura (precios, fechas, KPIs, carrito)
- `js/mock.js` — datos demo
- `js/api.js` — cliente API / mock
- `js/app.js` — UI
- `apps-script/Code.gs` — backend Google Sheets
- `docs/SETUP.md` — configuración de Google
- `docs/USO.md` — guía para el buffet
- `tests/` — tests (`node --test`)

## Acceso

- Usuario: `admin`
- La contraseña inicial la genera `setup()` y aparece en el registro de ejecución. **Cambiala** desde la app con el botón **Clave**.
