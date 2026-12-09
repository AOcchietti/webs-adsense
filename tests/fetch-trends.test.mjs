import test from 'node:test';
import assert from 'node:assert/strict';
import { parseFeed, trafficNumber, toMarkdown, decode } from '../tools/fetch-trends.mjs';

const FEED = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:ht="https://trends.google.com/trending/rss" version="2.0"><channel>
<title>Daily Search Trends</title>
<item>
  <title>barcelona - manchester city</title>
  <ht:approx_traffic>500,000+</ht:approx_traffic>
  <pubDate>Wed, 9 Dec 2026 04:00:00 -0800</pubDate>
  <ht:news_item>
    <ht:news_item_title><![CDATA[Crónica del partido &amp; resumen]]></ht:news_item_title>
    <ht:news_item_url>https://example.com/a</ht:news_item_url>
    <ht:news_item_source>Diario Ejemplo</ht:news_item_source>
  </ht:news_item>
</item>
<item>
  <title>calendario 2027</title>
  <ht:approx_traffic>5,000+</ht:approx_traffic>
  <pubDate>Wed, 9 Dec 2026 02:00:00 -0800</pubDate>
</item>
<item>
  <title>c&#243;mo pedir el bono</title>
  <ht:approx_traffic>2,000+</ht:approx_traffic>
</item>
</channel></rss>`;

test('parsea título, tráfico y noticias', () => {
  const items = parseFeed(FEED);
  assert.equal(items.length, 3);
  assert.equal(items[0].title, 'barcelona - manchester city');
  assert.equal(items[0].trafficNumber, 500000);
  assert.equal(items[0].news[0].title, 'Crónica del partido & resumen');
  assert.equal(items[0].news[0].source, 'Diario Ejemplo');
});

test('marca como recurrentes las necesidades repetibles y no las noticias', () => {
  const items = parseFeed(FEED);
  assert.equal(items[0].recurrente, false);
  assert.equal(items[1].recurrente, true);
  assert.equal(items[2].title, 'cómo pedir el bono');
  assert.equal(items[2].recurrente, true);
});

test('convierte tráfico en número con distintos formatos', () => {
  assert.equal(trafficNumber('20 mil+'), 20);
  assert.equal(trafficNumber('20.000+'), 20000);
  assert.equal(trafficNumber(''), 0);
});

test('genera una tabla markdown ordenada por tráfico', () => {
  const md = toMarkdown('2026-12-09', 'ES', parseFeed(FEED));
  const rows = md.split('\n').filter((l) => l.startsWith('| ') && !l.startsWith('| Tendencia'));
  assert.ok(rows[0].includes('barcelona'));
  assert.ok(md.includes('| calendario 2027 | 5,000+ | Sí |'));
});

test('decodifica entidades y CDATA', () => {
  assert.equal(decode('<![CDATA[a &amp; b]]>'), 'a & b');
  assert.equal(decode('&#xF1;u'), 'ñu');
});
