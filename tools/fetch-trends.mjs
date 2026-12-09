#!/usr/bin/env node
// Radar de tendencias: descarga el feed RSS de Google Trends (España por defecto)
// y guarda data/tendencias/AAAA-MM-DD.json y .md. No publica nada en los sitios:
// sirve para detectar necesidades recurrentes que merezcan una herramienta.
//
// Uso: node tools/fetch-trends.mjs [--geo ES] [--file feed.xml]

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

export function decode(s = '') {
  return s
    .replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/, '$1')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
    .trim();
}

function tag(xml, name) {
  const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, 'i'));
  return m ? decode(m[1]) : '';
}

function all(xml, name) {
  return [...xml.matchAll(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, 'gi'))].map((m) => m[1]);
}

/** «500,000+» o «500 mil+» → 500000 */
export function trafficNumber(s = '') {
  const n = Number(s.replace(/[^\d]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

// Pistas de necesidad recurrente (no de noticia del día)
const EVERGREEN = /\b(c[oó]mo|qu[eé] es|cu[aá]ndo|cu[aá]nto|calendario|festivo|puente|plazo|ayuda|bono|renta|hipoteca|eur[ií]bor|precio|horario|requisitos|solicitud|calculadora|vs|o)\b/i;
const YEAR = /\b20\d\d\b/;

export function parseFeed(xml) {
  return all(xml, 'item').map((item) => {
    const title = tag(item, 'title');
    const traffic = tag(item, 'ht:approx_traffic');
    const news = all(item, 'ht:news_item').map((n) => ({
      title: tag(n, 'ht:news_item_title'),
      url: tag(n, 'ht:news_item_url'),
      source: tag(n, 'ht:news_item_source'),
    }));
    return {
      title,
      traffic,
      trafficNumber: trafficNumber(traffic),
      pubDate: tag(item, 'pubDate'),
      news,
      recurrente: EVERGREEN.test(title) || YEAR.test(title),
    };
  });
}

export function toMarkdown(date, geo, items) {
  const rows = items
    .sort((a, b) => b.trafficNumber - a.trafficNumber)
    .map((t) => `| ${t.title.replace(/\|/g, '/')} | ${t.traffic} | ${t.recurrente ? 'Sí' : ''} | ${t.news[0]?.source ?? ''} |`);
  return [
    `# Tendencias ${geo} — ${date}`,
    '',
    '«Recurrente» marca títulos con forma de necesidad repetible (cómo, calendario, plazos, años…). Es una pista, no una decisión.',
    '',
    '| Tendencia | Búsquedas | Recurrente | Primera fuente |',
    '|-----------|-----------|------------|----------------|',
    ...rows,
    '',
  ].join('\n');
}

async function main() {
  const args = process.argv.slice(2);
  const geo = args.includes('--geo') ? args[args.indexOf('--geo') + 1] : 'ES';
  const file = args.includes('--file') ? args[args.indexOf('--file') + 1] : null;

  let xml;
  if (file) {
    xml = readFileSync(file, 'utf8');
  } else {
    const res = await fetch(`https://trends.google.com/trending/rss?geo=${encodeURIComponent(geo)}`, {
      headers: { 'User-Agent': 'webs-adsense-trends/1.0' },
    });
    if (!res.ok) throw new Error(`Google Trends respondió ${res.status}`);
    xml = await res.text();
  }

  const items = parseFeed(xml);
  if (items.length === 0) throw new Error('El feed no trae tendencias: puede que haya cambiado de formato.');

  const date = new Date().toISOString().slice(0, 10);
  const dir = join(ROOT, 'data', 'tendencias');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${date}-${geo}.json`), JSON.stringify({ date, geo, items }, null, 2));
  writeFileSync(join(dir, `${date}-${geo}.md`), toMarkdown(date, geo, items));
  console.log(`${items.length} tendencias guardadas (${items.filter((i) => i.recurrente).length} con pinta de recurrentes).`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
