// Utilidades puras compartidas entre el navegador y los tests.
// En el navegador se expone como window.Core; en Node como module.exports.
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Core = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const DAY_LABELS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const money = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 });
  const decimal = new Intl.NumberFormat('es-AR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  function parsePriceEs(value) {
    if (value === null || value === undefined) return null;
    if (typeof value === 'number') return Number.isFinite(value) ? value : null;

    const text = String(value).trim();
    if (!text) return null;

    const combo = text.match(/^(\d+)\s*[xX]\s*\$?\s*([\d.,]+)$/);
    if (combo) {
      const units = Number(combo[1]);
      const amount = parseAmount(combo[2]);
      if (!units || amount === null) return null;
      return amount / units;
    }

    return parseAmount(text);
  }

  function parseAmount(text) {
    let clean = String(text).replace(/[^\d.,-]/g, '');
    if (!clean || !/\d/.test(clean)) return null;

    const negative = clean.startsWith('-');
    clean = clean.replace(/-/g, '');

    if (clean.includes(',')) {
      clean = clean.replace(/\./g, '').replace(',', '.');
    } else if (clean.includes('.')) {
      // En formato argentino el punto es separador de miles: 1.460 -> 1460.
      if (/^\d{1,3}(\.\d{3})+$/.test(clean)) clean = clean.replace(/\./g, '');
    }

    const number = Number(clean);
    if (!Number.isFinite(number)) return null;
    return negative ? -number : number;
  }

  function formatMoney(value) {
    const number = Number(value);
    return '$' + money.format(Number.isFinite(number) ? number : 0);
  }

  function formatPct(value) {
    if (value === null || value === undefined || !Number.isFinite(Number(value))) return '—';
    const number = Number(value);
    return (number > 0 ? '+' : '') + decimal.format(number) + '%';
  }

  function pad(value) {
    return String(value).padStart(2, '0');
  }

  function toISODate(date) {
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  }

  function parseISODate(iso) {
    const [year, month, day] = String(iso).split('-').map(Number);
    return new Date(year, month - 1, day);
  }

  function addDays(date, days) {
    const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    next.setDate(next.getDate() + days);
    return next;
  }

  function weekRange(date) {
    const base = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const offset = (base.getDay() + 6) % 7; // lunes = 0
    const start = addDays(base, -offset);
    const days = [];
    for (let i = 0; i < 7; i += 1) days.push(toISODate(addDays(start, i)));
    return { start: days[0], end: days[6], days };
  }

  function previousWeekRange(date) {
    return weekRange(addDays(date, -7));
  }

  function dayLabel(iso) {
    return DAY_LABELS[(parseISODate(iso).getDay() + 6) % 7];
  }

  return {
    parsePriceEs,
    formatMoney,
    formatPct,
    toISODate,
    parseISODate,
    addDays,
    weekRange,
    previousWeekRange,
    dayLabel,
    DAY_LABELS,
  };
});
