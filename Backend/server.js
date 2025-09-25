const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');
require('dotenv').config();


const app = express();
app.use(cors());
app.use(express.json());
const PORT = process.env.PORT || 5000;
const cache = new Map(); // key: `${year}-${country}` -> {ts, data}
const CACHE_TTL = 1000 * 60 * 60; // 1 hour

function getFallbackHolidays(country, year) {
  if (country === 'IN') {
    const y = String(year).padStart(4, '0');
    return [
      { date: `${y}-01-26`, localName: 'Republic Day', name: 'Republic Day' },
      { date: `${y}-05-01`, localName: 'Labour Day', name: 'Labour Day' },
      { date: `${y}-08-15`, localName: 'Independence Day', name: 'Independence Day' },
      { date: `${y}-10-02`, localName: 'Gandhi Jayanti', name: 'Gandhi Jayanti' },
      { date: `${y}-12-25`, localName: 'Christmas Day', name: 'Christmas Day' },
    ];
  }
  return null;
}


app.get('/api/holidays', async (req, res) => {
// Query params: year, country (ISO alpha-2 like US, IN, GB)
const yearRaw = req.query.year || new Date().getFullYear();
const year = Number(yearRaw);
const country = (req.query.country || 'US').toUpperCase();

// Basic validation
if (!Number.isFinite(year) || year < 1900 || year > 3000) {
  return res.status(400).json({ message: 'Invalid year parameter' });
}
if (!country || typeof country !== 'string' || country.length !== 2) {
  return res.status(400).json({ message: 'Invalid country parameter' });
}


const cacheKey = `${year}-${country}`;
const now = Date.now();
if (cache.has(cacheKey)) {
const entry = cache.get(cacheKey);
if (now - entry.ts < CACHE_TTL) return res.json(entry.data);
}


try {
const url = `https://date.nager.at/api/v3/PublicHolidays/${year}/${country}`;

// simple retry with backoff and timeout
const maxAttempts = 3;
let lastErr = null;
let data = null;
for (let attempt = 1; attempt <= maxAttempts; attempt++) {
  try {
    const r = await fetch(url, { timeout: 8000 });
    if (!r.ok) {
      const detail = await r.text().catch(() => '');
      throw new Error(`Upstream ${r.status} ${r.statusText}: ${detail}`);
    }
    // Some upstreams sometimes truncate JSON; guard parsing
    const text = await r.text();
    try {
      data = JSON.parse(text);
      break;
    } catch (parseErr) {
      throw new Error(`Invalid JSON from upstream: ${parseErr?.message || 'parse error'}`);
    }
  } catch (e) {
    lastErr = e;
    if (attempt < maxAttempts) {
      const delay = 300 * attempt; // 300ms, 600ms
      await new Promise(resDelay => setTimeout(resDelay, delay));
      continue;
    }
  }
}

if (!data) {
  // If we have any cached data (even stale), serve it
  if (cache.has(cacheKey)) {
    const entry = cache.get(cacheKey);
    res.set('X-Cache', 'stale');
    return res.json({ stale: true, data: entry.data });
  }
  // Try country-specific static fallback
  const fallback = getFallbackHolidays(country, year);
  if (fallback) {
    res.set('X-Fallback', 'static');
    return res.json(fallback);
  }
  // No cache and upstream failed: return safe empty array with warning
  res.set('X-Upstream-Error', String(lastErr?.message || 'unknown'));
  return res.json({ stale: false, data: [] });
}

// Normalize: keep only date and localName/name
const normalized = data.map(h => ({ date: h.date, localName: h.localName, name: h.name }));
cache.set(cacheKey, { ts: now, data: normalized });
res.json(normalized);
} catch (err) {
console.error('Holiday fetch failed:', err);
// If something unexpected happens after our guards, return empty array to avoid breaking UX
res.set('X-Upstream-Error', String(err?.message || 'unknown'));
return res.json({ stale: false, data: [] });
}
});
app.listen(PORT, () => console.log(`Holiday API proxy running on port ${PORT}`));