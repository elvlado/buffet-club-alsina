/**
 * Buffet Club Alsina - Google Apps Script backend
 * Pegar este archivo en Extensiones > Apps Script de la planilla.
 *
 * 1) Ejecutar setup() una vez (autorizar permisos).
 *    La contraseña inicial se genera sola y se muestra en el registro de ejecución.
 * 2) Implementar > Nueva implementación > Aplicación web:
 *    - Ejecutar como: Yo
 *    - Quién tiene acceso: Cualquier persona
 * 3) Copiar la URL /exec y pegarla en js/config.js (apiUrl).
 */

const TZ = 'America/Argentina/Buenos_Aires';
const SHEETS = {
  products: 'Productos',
  sales: 'Ventas',
  details: 'DetalleVentas',
  cierres: 'Cierres',
  gastos: 'Gastos',
  config: 'Config',
};
const SESSION_HOURS = 6;
const LOCK_MS = 25000;

function doGet() {
  return jsonOut({ ok: true, service: 'Buffet Club Alsina API', now: new Date().toISOString() });
}

function doPost(e) {
  try {
    const body = parseBody_(e);
    const action = String(body.action || '');
    const payload = body.payload || {};
    const token = String(body.token || '');

    if (action === 'login') return jsonOut(login_(payload));
    const session = requireSession_(token);

    switch (action) {
      case 'bootstrap': return jsonOut(bootstrap_());
      case 'sale': return jsonOut(createSale_(payload, session));
      case 'void': return jsonOut(voidSale_(payload, session));
      case 'stock': return jsonOut(adjustStock_(payload, session));
      case 'product': return jsonOut(createProduct_(payload, session));
      case 'cierre': return jsonOut(saveCierre_(payload, session));
      case 'gasto': return jsonOut(createGasto_(payload, session));
      case 'void_gasto': return jsonOut(voidGasto_(payload, session));
      case 'change_password': return jsonOut(changePassword_(payload, session));
      default: return jsonOut({ ok: false, error: 'Acción no soportada: ' + action });
    }
  } catch (err) {
    const message = err && err.message ? err.message : String(err);
    const code = message === 'SESSION_EXPIRED' ? 'SESSION_EXPIRED' : 'ERROR';
    return jsonOut({ ok: false, error: friendlyError_(message), code: code });
  }
}

function parseBody_(e) {
  if (!e || !e.postData || !e.postData.contents) return {};
  try { return JSON.parse(e.postData.contents); } catch (_e) { return {}; }
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function friendlyError_(message) {
  if (message === 'SESSION_EXPIRED') return 'La sesión venció. Volvé a iniciar sesión.';
  return message;
}

/* ================= SETUP / MIGRACIÓN ================= */

function setup() {
  const ss = SpreadsheetApp.getActive();
  const initialPassword = ensureConfig_(ss);
  ensureSheet_(ss, SHEETS.products, ['Codigo','Producto','Categoria','Pre_compra','Pre_venta','Stock','Stock_minimo','Activo']);
  ensureSheet_(ss, SHEETS.sales, ['ticket','fecha','hora','cliente','pago','total','costo_total','estado','anulado_en','usuario']);
  ensureSheet_(ss, SHEETS.details, ['ticket','codigo','producto','cantidad','precio_unitario','costo_unitario','subtotal']);
  ensureSheet_(ss, SHEETS.cierres, ['id','fecha','hora','usuario','tickets','total','margen','efectivo_esperado','efectivo_contado','efectivo_diferencia','mp_esperado','mp_contado','mp_diferencia','transferencia','tarjeta','observaciones']);
  ensureSheet_(ss, SHEETS.gastos, ['id','fecha','hora_carga','categoria','descripcion','medio_pago','monto','comprobante','observaciones','afecta_caja','usuario','estado','anulado_en']);
  migrateProducts_(ss);
  SpreadsheetApp.flush();
  return 'OK. Pestañas creadas y productos migrados.' +
    (initialPassword ? ' Contraseña inicial generada: ' + initialPassword + ' (anotala y cambiala desde la app).' : '');
}

function ensureSheet_(ss, name, headers) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sh.setFrozenRows(1);
  } else {
    // asegurar encabezados
    const current = sh.getRange(1, 1, 1, headers.length).getValues()[0];
    const empty = current.every(function (v) { return v === '' || v === null; });
    if (empty) sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function ensureConfig_(ss) {
  ensureSheet_(ss, SHEETS.config, ['clave','valor']);
  const props = PropertiesService.getScriptProperties();
  let generated = '';
  if (!props.getProperty('password_hash')) {
    generated = randomPassword_();
    setPassword_(generated);
  }
  // marca de setup
  props.setProperty('setup_at', new Date().toISOString());
  return generated;
}

function randomPassword_() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid(), Utilities.Charset.UTF_8);
  let out = '';
  for (let i = 0; i < 14; i++) out += alphabet[Math.abs(bytes[i]) % alphabet.length];
  return out;
}

function setPassword(password) {
  setPassword_(String(password || ''));
  return 'Contraseña actualizada.';
}

function setPassword_(password) {
  if (!password || password.length < 4) throw new Error('La contraseña es muy corta.');
  const salt = Utilities.getUuid();
  const hash = sha256_(salt + '::' + password);
  const props = PropertiesService.getScriptProperties();
  props.setProperty('password_salt', salt);
  props.setProperty('password_hash', hash);
  props.deleteProperty('session_token'); // invalida sesiones
}

function sha256_(text) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, text, Utilities.Charset.UTF_8);
  return bytes.map(function (b) {
    const v = (b < 0) ? b + 256 : b;
    return ('0' + v.toString(16)).slice(-2);
  }).join('');
}

/* ================= AUTH ================= */

function login_(payload) {
  const user = String(payload.user || '').trim();
  const pass = String(payload.pass || '');
  if (user !== 'admin') return { ok: false, error: 'Usuario o contraseña incorrectos.' };

  const props = PropertiesService.getScriptProperties();
  const lockKey = 'login_lock_until';
  const lockUntil = Number(props.getProperty(lockKey) || 0);
  if (lockUntil && Date.now() < lockUntil) {
    return { ok: false, error: 'Demasiados intentos. Esperá unos minutos y probá de nuevo.' };
  }

  const salt = props.getProperty('password_salt') || '';
  const expected = props.getProperty('password_hash') || '';
  const actual = sha256_(salt + '::' + pass);
  if (!expected || actual !== expected) {
    const attempts = Number(props.getProperty('login_attempts') || 0) + 1;
    props.setProperty('login_attempts', String(attempts));
    if (attempts >= 5) {
      props.setProperty(lockKey, String(Date.now() + 5 * 60 * 1000));
      props.setProperty('login_attempts', '0');
    }
    return { ok: false, error: 'Usuario o contraseña incorrectos.' };
  }

  props.setProperty('login_attempts', '0');
  props.deleteProperty(lockKey);
  const token = Utilities.getUuid() + Utilities.getUuid().replace(/-/g, '');
  const exp = Date.now() + SESSION_HOURS * 60 * 60 * 1000;
  CacheService.getScriptCache().put('sess_' + token, JSON.stringify({ user: user, exp: exp }), SESSION_HOURS * 60 * 60);
  return { ok: true, token: token, user: user, exp: exp };
}

function changePassword_(payload, session) {
  const current = String(payload.current || '');
  const next = String(payload.next || '');
  if (!next || next.length < 8) return { ok: false, error: 'La nueva contraseña debe tener al menos 8 caracteres.' };
  if (next === current) return { ok: false, error: 'La nueva contraseña debe ser distinta de la actual.' };
  const props = PropertiesService.getScriptProperties();
  const salt = props.getProperty('password_salt') || '';
  const expected = props.getProperty('password_hash') || '';
  const actual = sha256_(salt + '::' + current);
  if (!expected || actual !== expected) return { ok: false, error: 'La contraseña actual no es correcta.' };
  setPassword_(next);
  props.setProperty('password_changed_at', new Date().toISOString());
  return { ok: true, user: (session && session.user) || 'admin' };
}

function requireSession_(token) {
  if (!token) throw new Error('SESSION_EXPIRED');
  const raw = CacheService.getScriptCache().get('sess_' + token);
  if (!raw) throw new Error('SESSION_EXPIRED');
  const session = JSON.parse(raw);
  if (!session.exp || Date.now() > Number(session.exp)) throw new Error('SESSION_EXPIRED');
  return session;
}
/* ================= DATOS ================= */

function ss_() { return SpreadsheetApp.getActive(); }
function sheet_(name) {
  const sh = ss_().getSheetByName(name);
  if (!sh) throw new Error('Falta la pestaña ' + name + '. Ejecutá setup().');
  return sh;
}

function rows_(name) {
  const sh = sheet_(name);
  const values = sh.getDataRange().getValues();
  if (values.length < 2) return { headers: values[0] || [], rows: [] };
  const headers = values[0].map(function (h) { return String(h).trim(); });
  const rows = [];
  for (var i = 1; i < values.length; i++) {
    const row = values[i];
    const empty = row.every(function (v) { return v === '' || v === null; });
    if (empty) continue;
    const obj = {};
    headers.forEach(function (h, idx) { obj[h] = row[idx]; });
    rows.push(obj);
  }
  return { headers: headers, rows: rows };
}

function appendRow_(name, obj, headers) {
  const sh = sheet_(name);
  const row = headers.map(function (h) { return obj[h] !== undefined ? obj[h] : ''; });
  sh.appendRow(row);
}

function nowParts_() {
  const now = new Date();
  return {
    fecha: Utilities.formatDate(now, TZ, 'yyyy-MM-dd'),
    hora: Utilities.formatDate(now, TZ, 'HH:mm'),
    iso: Utilities.formatDate(now, TZ, "yyyy-MM-dd'T'HH:mm:ssXXX"),
  };
}

function asNumber_(value) {
  if (value === '' || value === null || value === undefined) return 0;
  if (typeof value === 'number') return isFinite(value) ? value : 0;
  const text = String(value).trim();
  if (!text) return 0;
  // formato argentino
  let clean = text.replace(/[^\d,.-]/g, '');
  if (clean.indexOf(',') > -1) clean = clean.replace(/\./g, '').replace(',', '.');
  const n = Number(clean);
  return isFinite(n) ? n : 0;
}

function normalizeProduct_(row) {
  return {
    codigo: String(row.Codigo || row.codigo || '').trim(),
    producto: String(row.Producto || row.producto || '').trim(),
    categoria: String(row.Categoria || row.categoria || '').trim(),
    pre_compra: asNumber_(row.Pre_compra !== undefined ? row.Pre_compra : row.pre_compra),
    pre_venta: asNumber_(row.Pre_venta !== undefined ? row.Pre_venta : row.pre_venta),
    stock: Math.max(0, Math.floor(asNumber_(row.Stock !== undefined ? row.Stock : row.stock))),
    stock_minimo: Math.max(0, Math.floor(asNumber_(row.Stock_minimo !== undefined ? row.Stock_minimo : row.stock_minimo))),
    activo: String(row.Activo || row.activo || 'SI').trim().toUpperCase() === 'NO' ? 'NO' : 'SI',
  };
}

function productHeaders_() { return ['Codigo','Producto','Categoria','Pre_compra','Pre_venta','Stock','Stock_minimo','Activo']; }
function salesHeaders_() { return ['ticket','fecha','hora','cliente','pago','total','costo_total','estado','anulado_en','usuario']; }
function detailHeaders_() { return ['ticket','codigo','producto','cantidad','precio_unitario','costo_unitario','subtotal']; }
function cierreHeaders_() { return ['id','fecha','hora','usuario','tickets','total','margen','efectivo_esperado','efectivo_contado','efectivo_diferencia','mp_esperado','mp_contado','mp_diferencia','transferencia','tarjeta','observaciones']; }

function gastoHeaders_() { return ['id','fecha','hora_carga','categoria','descripcion','medio_pago','monto','comprobante','observaciones','afecta_caja','usuario','estado','anulado_en']; }
function normalizeGasto_(row) {
  return {
    id: String(row.id || '').trim(),
    fecha: normalizeDate_(row.fecha),
    hora_carga: normalizeTime_(row.hora_carga),
    categoria: String(row.categoria || 'Otros').trim(),
    descripcion: String(row.descripcion || '').trim(),
    medio_pago: String(row.medio_pago || 'Efectivo').trim(),
    monto: asNumber_(row.monto),
    comprobante: String(row.comprobante || '').trim(),
    observaciones: String(row.observaciones || '').trim(),
    afecta_caja: String(row.afecta_caja || 'SI').trim().toUpperCase() === 'NO' ? 'NO' : 'SI',
    usuario: String(row.usuario || '').trim(),
    estado: String(row.estado || 'Activo').trim(),
    anulado_en: String(row.anulado_en || '').trim(),
  };
}

function bootstrap_() {
  const products = rows_(SHEETS.products).rows.map(normalizeProduct_).filter(function (p) { return p.codigo && p.producto; });
  const sales = rows_(SHEETS.sales).rows.map(normalizeSale_).filter(function (s) { return s.ticket; });
  const details = rows_(SHEETS.details).rows.map(normalizeDetail_).filter(function (d) { return d.ticket; });
  const cierres = rows_(SHEETS.cierres).rows.map(normalizeCierre_).filter(function (c) { return c.fecha; });
  const gastos = rows_(SHEETS.gastos).rows.map(normalizeGasto_).filter(function (g) { return g.id || g.fecha; });
  return { ok: true, products: products, sales: sales, details: details, cierres: cierres, gastos: gastos, serverTime: nowParts_() };
}

function normalizeSale_(row) {
  return {
    ticket: String(row.ticket || '').trim(),
    fecha: normalizeDate_(row.fecha),
    hora: normalizeTime_(row.hora),
    cliente: String(row.cliente || 'Consumidor Final').trim(),
    pago: String(row.pago || 'Efectivo').trim(),
    total: asNumber_(row.total),
    costo_total: asNumber_(row.costo_total),
    estado: String(row.estado || 'Completado').trim(),
    anulado_en: String(row.anulado_en || '').trim(),
    usuario: String(row.usuario || '').trim(),
  };
}
function normalizeDetail_(row) {
  return {
    ticket: String(row.ticket || '').trim(),
    codigo: String(row.codigo || '').trim(),
    producto: String(row.producto || '').trim(),
    cantidad: asNumber_(row.cantidad),
    precio_unitario: asNumber_(row.precio_unitario),
    costo_unitario: asNumber_(row.costo_unitario),
    subtotal: asNumber_(row.subtotal),
  };
}
function normalizeCierre_(row) {
  return {
    id: String(row.id || '').trim(),
    fecha: normalizeDate_(row.fecha),
    hora: normalizeTime_(row.hora),
    usuario: String(row.usuario || '').trim(),
    tickets: asNumber_(row.tickets),
    total: asNumber_(row.total),
    margen: asNumber_(row.margen),
    efectivo_esperado: asNumber_(row.efectivo_esperado),
    efectivo_contado: asNumber_(row.efectivo_contado),
    efectivo_diferencia: asNumber_(row.efectivo_diferencia),
    mp_esperado: asNumber_(row.mp_esperado),
    mp_contado: asNumber_(row.mp_contado),
    mp_diferencia: asNumber_(row.mp_diferencia),
    transferencia: asNumber_(row.transferencia),
    tarjeta: asNumber_(row.tarjeta),
    observaciones: String(row.observaciones || '').trim(),
  };
}

function normalizeDate_(value) {
  if (value instanceof Date) return Utilities.formatDate(value, TZ, 'yyyy-MM-dd');
  const text = String(value || '').trim();
  if (!text) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  const m = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) return m[3] + '-' + ('0'+m[2]).slice(-2) + '-' + ('0'+m[1]).slice(-2);
  const d = new Date(text);
  if (!isNaN(d.getTime())) return Utilities.formatDate(d, TZ, 'yyyy-MM-dd');
  return text;
}
function normalizeTime_(value) {
  if (value instanceof Date) return Utilities.formatDate(value, TZ, 'HH:mm');
  const text = String(value || '').trim();
  if (!text) return '';
  const m = text.match(/(\d{1,2}):(\d{2})/);
  if (m) return ('0'+m[1]).slice(-2) + ':' + m[2];
  return text;
}
/* ================= MIGRACIÓN ================= */

const CATEGORY_BY_PRODUCT = {
  'LINEA COCA 500': 'Gaseosas',
  'LINEA PEPSI 500': 'Gaseosas',
  'LINEA MANAOS 500': 'Gaseosas',
  'AGUA 500': 'Aguas',
  'POWER': 'Jugos y energizantes',
  'BAGGIO': 'Jugos y energizantes',
  'CUNNINGTON': 'Jugos y energizantes',
  'PLACER 500': 'Jugos y energizantes',
  'LINEA COCA 1,75': 'Gaseosas',
  'PLACER1,5': 'Jugos y energizantes',
  'AGUA 2 LITROS': 'Aguas',
  'BRAHMA LATA': 'Cervezas',
  'MILLER LATA': 'Cervezas',
  'ANDES LATA': 'Cervezas',
  'BRAHMA LITRO': 'Cervezas',
  'MILLER LITRO': 'Cervezas',
  'STELLA LITRO': 'Cervezas',
  'FERNET': 'Tragos',
  'GANCIA': 'Tragos',
  'CYNAR': 'Tragos',
  'GUAYMALLEN': 'Golosinas',
  'JORGITO': 'Golosinas',
  'MENTITAS': 'Golosinas',
  'BULDOG': 'Golosinas',
  'BOLSA MOGUL': 'Golosinas',
  'PIPAS': 'Golosinas',
  'CLUB SOCIAL': 'Galletitas',
  'GONGYS': 'Golosinas',
  'YUMMY': 'Golosinas',
  'ROLL TUBO MOGUL': 'Golosinas',
  'BOLSITA CARAMELOS': 'Golosinas',
  'JUGUETES': 'Varios',
  'POP CHICLE': 'Golosinas',
  'FLYN PAFF': 'Golosinas',
  'SUGUS CONFI': 'Golosinas',
  'PICO DULCE': 'Golosinas',
  'BON O BON': 'Golosinas',
  'CARAMELOS': 'Golosinas'
};
const PREFIX = { Gaseosas:'GAS', Aguas:'AGU', 'Jugos y energizantes':'JUG', Cervezas:'CER', Tragos:'TRA', Golosinas:'GOL', Galletitas:'GAL', Varios:'VAR' };

function parsePriceEs_(value) {
  if (value === '' || value === null || value === undefined) return null;
  if (typeof value === 'number') return isFinite(value) ? value : null;
  var text = String(value).trim();
  if (!text) return null;
  var combo = text.match(/^(\d+)\s*[xX]\s*\$?\s*([\d.,]+)$/);
  if (combo) {
    var units = Number(combo[1]);
    var amount = asNumber_(combo[2]);
    return units ? (amount / units) : null;
  }
  var n = asNumber_(text);
  return isFinite(n) && text.match(/\d/) ? n : null;
}

function nextSku_(products, categoria) {
  var prefix = PREFIX[categoria] || 'GEN';
  var max = 0;
  products.forEach(function (p) {
    var m = String(p.codigo || '').match(new RegExp('^' + prefix + '-(\\d+)$'));
    if (m) max = Math.max(max, Number(m[1]));
  });
  return prefix + '-' + ('000' + (max + 1)).slice(-3);
}

function migrateProducts_(ss) {
  var dest = sheet_(SHEETS.products);
  // si ya tiene datos (más allá del header), no pisa
  if (dest.getLastRow() > 1) return;

  // buscar hoja origen: la primera que no sea del sistema
  var system = {};
  system[SHEETS.products]=1; system[SHEETS.sales]=1; system[SHEETS.details]=1; system[SHEETS.cierres]=1; system[SHEETS.gastos]=1; system[SHEETS.config]=1;
  var source = null;
  ss.getSheets().forEach(function (sh) {
    if (!source && !system[sh.getName()]) source = sh;
  });
  if (!source) return;

  var values = source.getDataRange().getValues();
  if (values.length < 2) return;
  var headers = values[0].map(function(h){ return String(h).trim().toLowerCase(); });
  var idxProd = headers.indexOf('producto');
  var idxCompra = headers.indexOf('pre compra');
  var idxVenta = headers.indexOf('pre venta');
  var idxCodigo = headers.indexOf('codigo producto');
  if (idxProd === -1) { idxProd = 1; idxCompra = 2; idxVenta = 3; idxCodigo = 0; }

  var products = [];
  for (var i = 1; i < values.length; i++) {
    var row = values[i];
    var nombre = String(row[idxProd] || '').trim();
    if (!nombre) continue;
    var categoria = CATEGORY_BY_PRODUCT[nombre.toUpperCase()] || 'Varios';
    // normalizar nombre de sheet original (mayúsculas)
    var nombreLindo = nombre.charAt(0).toUpperCase() + nombre.slice(1).toLowerCase();
    // mantener nombres conocidos más prolijos
    var pretty = ({
      'LINEA COCA 500':'Linea Coca 500','LINEA PEPSI 500':'Linea Pepsi 500','LINEA MANAOS 500':'Linea Manaos 500',
      'AGUA 500':'Agua 500','AGUA 2 LITROS':'Agua 2 litros','LINEA COCA 1,75':'Linea Coca 1,75','PLACER1,5':'Placer 1,5',
      'BRAHMA LATA':'Brahma Lata','MILLER LATA':'Miller Lata','ANDES LATA':'Andes Lata','BRAHMA LITRO':'Brahma Litro',
      'MILLER LITRO':'Miller Litro','STELLA LITRO':'Stella Litro','BON O BON':'Bon o Bon','POP CHICLE':'Pop chicle',
      'FLYN PAFF':'Flyn Paff','SUGUS CONFI':'Sugus confi','PICO DULCE':'Pico dulce','BOLSITA CARAMELOS':'Bolsita caramelos',
      'ROLL TUBO MOGUL':'Roll Tubo Mogul','BOLSA MOGUL':'Bolsa Mogul','CLUB SOCIAL':'Club Social'
    })[nombre.toUpperCase()] || nombreLindo;

    var compra = parsePriceEs_(row[idxCompra]);
    var venta = parsePriceEs_(row[idxVenta]);
    var codigo = String(row[idxCodigo] || '').trim();
    var product = {
      Codigo: codigo,
      Producto: pretty,
      Categoria: categoria,
      Pre_compra: compra === null ? 0 : compra,
      Pre_venta: venta === null ? 0 : venta,
      Stock: 50,
      Stock_minimo: 10,
      Activo: 'SI'
    };
    // SKU si falta
    if (!product.Codigo) {
      // asignar después de acumular para evitar colisiones
    }
    products.push(product);
  }

  // asignar SKUs
  var used = [];
  products.forEach(function (p) {
    if (!p.Codigo) {
      p.Codigo = nextSku_(used, p.Categoria);
    }
    used.push({ codigo: p.Codigo });
  });

  if (!products.length) return;
  var out = products.map(function(p){ return productHeaders_().map(function(h){ return p[h]; }); });
  dest.getRange(2, 1, out.length, productHeaders_().length).setValues(out);
}
/* ================= OPERACIONES ================= */

function withLock_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(LOCK_MS);
  try { return fn(); }
  finally { lock.releaseLock(); }
}

function nextTicket_(salesRows) {
  var max = 0;
  salesRows.forEach(function (r) {
    var m = String(r.ticket || '').match(/(\d+)/);
    if (m) max = Math.max(max, Number(m[1]));
  });
  return 'TK-' + ('0000' + (max + 1)).slice(-4);
}

function createSale_(payload, session) {
  return withLock_(function () {
    var items = Array.isArray(payload.items) ? payload.items : [];
    if (!items.length) return { ok:false, error:'El pedido no tiene productos.' };

    var prodSheet = sheet_(SHEETS.products);
    var prodValues = prodSheet.getDataRange().getValues();
    var prodHeaders = prodValues[0].map(String);
    var col = {};
    prodHeaders.forEach(function(h,i){ col[h] = i; });
    var idxCodigo = col['Codigo']; var idxNombre = col['Producto']; var idxVenta = col['Pre_venta'];
    var idxCompra = col['Pre_compra']; var idxStock = col['Stock']; var idxActivo = col['Activo'];
    if (idxCodigo === undefined) return { ok:false, error:'La hoja Productos no tiene el formato esperado. Ejecutá setup().' };

    var productMap = {};
    for (var r = 1; r < prodValues.length; r++) {
      var code = String(prodValues[r][idxCodigo] || '').trim();
      if (code) productMap[code] = { row: r + 1, values: prodValues[r] };
    }

    var lines = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var code = String(it.codigo || '').trim();
      var qty = Math.floor(asNumber_(it.cantidad));
      var entry = productMap[code];
      if (!entry) return { ok:false, error:'Producto no encontrado: ' + code };
      var pv = asNumber_(entry.values[idxVenta]);
      var pc = asNumber_(entry.values[idxCompra]);
      var stock = Math.floor(asNumber_(entry.values[idxStock]));
      var activo = String(entry.values[idxActivo] || 'SI').toUpperCase();
      var nombre = String(entry.values[idxNombre] || code);
      if (activo !== 'SI' || pv <= 0) return { ok:false, error:'Producto no vendible: ' + nombre };
      if (qty <= 0) return { ok:false, error:'Cantidad inválida para ' + nombre };
      if (stock < qty) return { ok:false, error:'Stock insuficiente para ' + nombre + '. Disponible: ' + stock };
      lines.push({ entry: entry, code: code, nombre: nombre, qty: qty, pv: pv, pc: pc, stock: stock });
    }

    var salesData = rows_(SHEETS.sales).rows;
    var ticket = nextTicket_(salesData);
    var stamp = nowParts_();
    var total = 0;
    var costoTotal = 0;
    var detailRows = [];

    lines.forEach(function (l) {
      var subtotal = l.pv * l.qty;
      var subcosto = l.pc * l.qty;
      total += subtotal;
      costoTotal += subcosto;
      detailRows.push({
        ticket: ticket, codigo: l.code, producto: l.nombre, cantidad: l.qty,
        precio_unitario: l.pv, costo_unitario: l.pc, subtotal: subtotal
      });
      // descontar stock en memoria y en hoja
      var newStock = l.stock - l.qty;
      prodSheet.getRange(l.entry.row, idxStock + 1).setValue(newStock);
    });

    var sale = {
      ticket: ticket, fecha: stamp.fecha, hora: stamp.hora,
      cliente: String(payload.cliente || 'Consumidor Final').trim() || 'Consumidor Final',
      pago: String(payload.pago || 'Efectivo').trim() || 'Efectivo',
      total: total, costo_total: costoTotal, estado: 'Completado', anulado_en: '', usuario: session.user || 'admin'
    };

    appendRow_(SHEETS.sales, sale, salesHeaders_());
    var dHeaders = detailHeaders_();
    var dSheet = sheet_(SHEETS.details);
    if (detailRows.length) {
      var dOut = detailRows.map(function(dr){ return dHeaders.map(function(h){ return dr[h]; }); });
      dSheet.getRange(dSheet.getLastRow() + 1, 1, dOut.length, dHeaders.length).setValues(dOut);
    }
    return { ok:true, ticket: ticket, sale: sale };
  });
}

function voidSale_(payload, session) {
  return withLock_(function () {
    var ticket = String(payload.ticket || '').trim();
    if (!ticket) return { ok:false, error:'Falta el ticket.' };

    var saleSheet = sheet_(SHEETS.sales);
    var values = saleSheet.getDataRange().getValues();
    var headers = values[0].map(String);
    var c = {}; headers.forEach(function(h,i){ c[h]=i; });
    var rowIndex = -1;
    for (var i = 1; i < values.length; i++) {
      if (String(values[i][c['ticket']] || '').trim() === ticket) { rowIndex = i + 1; break; }
    }
    if (rowIndex === -1) return { ok:false, error:'Ticket no encontrado.' };
    var estado = String(saleSheet.getRange(rowIndex, c['estado'] + 1).getValue() || '').trim();
    if (estado === 'Anulado') return { ok:false, error:'El ticket ya estaba anulado.' };

    // devolver stock
    var det = rows_(SHEETS.details).rows.filter(function(d){ return String(d.ticket).trim() === ticket; });
    var prodSheet = sheet_(SHEETS.products);
    var pValues = prodSheet.getDataRange().getValues();
    var pHeaders = pValues[0].map(String);
    var pc = {}; pHeaders.forEach(function(h,i){ pc[h]=i; });
    var map = {};
    for (var r = 1; r < pValues.length; r++) {
      var code = String(pValues[r][pc['Codigo']] || '').trim();
      if (code) map[code] = r + 1;
    }
    det.forEach(function (d) {
      var code = String(d.codigo || '').trim();
      var row = map[code];
      if (!row) return;
      var current = asNumber_(prodSheet.getRange(row, pc['Stock'] + 1).getValue());
      prodSheet.getRange(row, pc['Stock'] + 1).setValue(current + asNumber_(d.cantidad));
    });

    var stamp = nowParts_();
    saleSheet.getRange(rowIndex, c['estado'] + 1).setValue('Anulado');
    if (c['anulado_en'] !== undefined) saleSheet.getRange(rowIndex, c['anulado_en'] + 1).setValue(stamp.fecha + ' ' + stamp.hora);
    return { ok:true, ticket: ticket };
  });
}
function adjustStock_(payload, session) {
  return withLock_(function () {
    var code = String(payload.codigo || '').trim();
    var delta = Math.floor(asNumber_(payload.delta));
    if (!code) return { ok:false, error:'Falta el código de producto.' };

    var sh = sheet_(SHEETS.products);
    var values = sh.getDataRange().getValues();
    var headers = values[0].map(String);
    var c = {}; headers.forEach(function(h,i){ c[h]=i; });
    for (var i = 1; i < values.length; i++) {
      if (String(values[i][c['Codigo']] || '').trim() === code) {
        var current = asNumber_(values[i][c['Stock']]);
        var next = Math.max(0, current + delta);
        sh.getRange(i + 1, c['Stock'] + 1).setValue(next);
        return { ok:true, codigo: code, stock: next };
      }
    }
    return { ok:false, error:'Producto no encontrado.' };
  });
}

function createProduct_(payload, session) {
  return withLock_(function () {
    var nombre = String(payload.producto || '').trim();
    if (!nombre) return { ok:false, error:'El nombre es obligatorio.' };
    var categoria = String(payload.categoria || 'Varios').trim() || 'Varios';
    var products = rows_(SHEETS.products).rows.map(normalizeProduct_);
    var codigo = nextSku_(products, categoria);
    var row = {
      Codigo: codigo,
      Producto: nombre,
      Categoria: categoria,
      Pre_compra: asNumber_(payload.pre_compra),
      Pre_venta: asNumber_(payload.pre_venta),
      Stock: Math.max(0, Math.floor(asNumber_(payload.stock))),
      Stock_minimo: Math.max(0, Math.floor(asNumber_(payload.stock_minimo !== undefined ? payload.stock_minimo : 10))),
      Activo: 'SI'
    };
    appendRow_(SHEETS.products, row, productHeaders_());
    return { ok:true, product: normalizeProduct_(row) };
  });
}

function saveCierre_(payload, session) {
  return withLock_(function () {
    var stamp = nowParts_();
    var cierre = {
      id: 'CIE-' + Utilities.getUuid().slice(0, 8),
      fecha: String(payload.fecha || stamp.fecha),
      hora: stamp.hora,
      usuario: session.user || 'admin',
      tickets: asNumber_(payload.tickets),
      total: asNumber_(payload.total),
      margen: asNumber_(payload.margin),
      efectivo_esperado: asNumber_(payload.efectivoEsperado),
      efectivo_contado: asNumber_(payload.efectivoContado),
      efectivo_diferencia: asNumber_(payload.efectivoDiferencia),
      mp_esperado: asNumber_(payload.mpEsperado),
      mp_contado: asNumber_(payload.mpContado),
      mp_diferencia: asNumber_(payload.mpDiferencia),
      transferencia: asNumber_(payload.transferencia),
      tarjeta: asNumber_(payload.tarjeta),
      observaciones: String(payload.observaciones || '').trim()
    };
    appendRow_(SHEETS.cierres, cierre, cierreHeaders_());
    return { ok:true, cierre: normalizeCierre_(cierre) };
  });
}

/* ================= UTILIDAD MANUAL ================= */
function limpiarDatosDePrueba() {
  // Borra filas (no encabezados) de Ventas, DetalleVentas, Cierres y Gastos.
  // NO toca Productos.
  ['Ventas','DetalleVentas','Cierres','Gastos'].forEach(function(name) {
    var sh = ss_().getSheetByName(name);
    if (!sh) return;
    var last = sh.getLastRow();
    if (last > 1) sh.getRange(2, 1, last - 1, sh.getLastColumn()).clearContent();
  });
  return 'Listo. Se limpiaron ventas, detalles, cierres y gastos.';
}

function createGasto_(payload, session) {
  return withLock_(function () {
    var monto = asNumber_(payload.monto);
    if (!(monto > 0)) return { ok:false, error:'El monto del gasto debe ser mayor a 0.' };
    var stamp = nowParts_();
    var gasto = {
      id: 'GAS-' + Utilities.getUuid().slice(0, 8),
      fecha: String(payload.fecha || stamp.fecha),
      hora_carga: stamp.hora,
      categoria: String(payload.categoria || 'Otros').trim() || 'Otros',
      descripcion: String(payload.descripcion || '').trim(),
      medio_pago: String(payload.medio_pago || 'Efectivo').trim() || 'Efectivo',
      monto: monto,
      comprobante: String(payload.comprobante || '').trim(),
      observaciones: String(payload.observaciones || '').trim(),
      afecta_caja: String(payload.afecta_caja || 'SI').toUpperCase() === 'NO' ? 'NO' : 'SI',
      usuario: session.user || 'admin',
      estado: 'Activo',
      anulado_en: ''
    };
    appendRow_(SHEETS.gastos, gasto, gastoHeaders_());
    return { ok:true, gasto: normalizeGasto_(gasto) };
  });
}

function voidGasto_(payload, session) {
  return withLock_(function () {
    var id = String(payload.id || '').trim();
    if (!id) return { ok:false, error:'Falta el id del gasto.' };
    var sh = sheet_(SHEETS.gastos);
    var values = sh.getDataRange().getValues();
    var headers = values[0].map(String);
    var c = {}; headers.forEach(function(h,i){ c[h]=i; });
    for (var i = 1; i < values.length; i++) {
      if (String(values[i][c['id']] || '').trim() === id) {
        var estado = String(values[i][c['estado']] || '').trim();
        if (estado === 'Anulado') return { ok:false, error:'El gasto ya estaba anulado.' };
        var stamp = nowParts_();
        sh.getRange(i + 1, c['estado'] + 1).setValue('Anulado');
        sh.getRange(i + 1, c['anulado_en'] + 1).setValue(stamp.fecha + ' ' + stamp.hora);
        return { ok:true, id: id };
      }
    }
    return { ok:false, error:'Gasto no encontrado.' };
  });
}
