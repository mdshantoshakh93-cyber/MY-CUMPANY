// Shared helpers for Subscription Store pricing, durations, and FX conversion

function parseMoney(v) {
  if (typeof v === 'number') return Number.isFinite(v) && v >= 0 ? v : null;
  const s = String(v == null ? '' : v).replace(/,/g, '').trim();
  if (!s) return null;
  const m = s.match(/\d+(\.\d+)?/);
  return m ? Number(m[0]) : null;
}

function formatUSD(amount) {
  const n = Number(amount);
  if (!Number.isFinite(n)) return '';
  return '$' + (Number.isInteger(n) ? n.toLocaleString('en-US') : n.toFixed(2));
}

function formatBDT(amount) {
  const n = Math.round(Number(amount));
  if (!Number.isFinite(n)) return '';
  return '৳' + n.toLocaleString('en-US');
}

function parseDurations(sub) {
  const baseUsd = parseMoney(sub && sub.priceUSD);
  const baseBdt = parseMoney(sub && sub.priceBDT);
  const rawLines = String((sub && sub.durationOptions) || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const list = [];
  for (const line of rawLines) {
    const parts = line.split('|').map((x) => x.trim());
    const label = parts[0];
    if (!label) continue;
    const pUsd = parts[1] !== undefined && parts[1] !== '' ? parseMoney(parts[1]) : baseUsd;
    const pBdt = parts[2] !== undefined && parts[2] !== '' ? parseMoney(parts[2]) : null;
    if (pUsd != null || pBdt != null) {
      list.push({ label, priceUSD: pUsd, priceBDT: pBdt });
    }
  }
  if (!list.length) {
    list.push({
      label: String((sub && sub.duration) || '1 Month').trim() || '1 Month',
      priceUSD: baseUsd,
      priceBDT: baseBdt
    });
  }
  return list;
}

function computePrice({ option, sub, currency, fxRate }) {
  const opt = option || parseDurations(sub)[0];
  const usd = opt && opt.priceUSD != null ? opt.priceUSD : parseMoney(sub && sub.priceUSD);
  const explicitBdt = opt && opt.priceBDT != null
    ? opt.priceBDT
    : (parseDurations(sub).length === 1 ? parseMoney(sub && sub.priceBDT) : null);

  if (currency === 'BDT') {
    if (explicitBdt != null && explicitBdt > 0) {
      return {
        ok: true,
        currency: 'BDT',
        amount: Math.round(explicitBdt),
        formatted: formatBDT(explicitBdt),
        unitPriceUSD: usd,
        fxApplied: false,
        fxRate: null
      };
    }
    if (usd != null && usd > 0 && Number.isFinite(fxRate) && fxRate > 0) {
      const converted = Math.round(usd * fxRate);
      return {
        ok: true,
        currency: 'BDT',
        amount: converted,
        formatted: formatBDT(converted),
        unitPriceUSD: usd,
        fxApplied: true,
        fxRate
      };
    }
    return {
      ok: false,
      currency: 'BDT',
      amount: null,
      formatted: 'Rate unavailable (Pay in USD)',
      unitPriceUSD: usd,
      fxApplied: false,
      fxRate: null
    };
  }

  if (usd != null && usd > 0) {
    return {
      ok: true,
      currency: 'USD',
      amount: Number(usd.toFixed(2)),
      formatted: formatUSD(usd),
      unitPriceUSD: Number(usd.toFixed(2)),
      fxApplied: false,
      fxRate: null
    };
  }

  return {
    ok: false,
    currency: 'USD',
    amount: null,
    formatted: 'Price unavailable',
    unitPriceUSD: null,
    fxApplied: false,
    fxRate: null
  };
}

module.exports = { parseMoney, formatUSD, formatBDT, parseDurations, computePrice };
