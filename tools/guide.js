// Render the comparison slide for a local guide or "best of" list: 1080x1350, same look as card.js.
// Each place gets one row, marked on the things the guide itself measured (wifi, outlets, price, quality...).
// Usage: node tools/guide.js out.png "Nov 12" "Headline" "Source name(s)" "WiFi|Outlets|Time limit" \
//          "Place|Address|+Yes|~Few|1 hour" "Place|Address|-No|?|90 min" ...
// 2 to 4 measures, 2 to 5 places. A value's first character sets its mark:
//   + good (check)   ~ mixed (tilde)   - bad (cross)   ? the guide does not say   anything else: plain text
const { chromium } = require('playwright');
const [, , out, date, head, src, cols, ...rows] = process.argv;
const measures = (cols || '').split('|').map(s => s.trim());
const places = rows.map(r => r.split('|').map(s => s.trim()));
const die = m => { console.error(m); process.exit(1); };
if (!out || !head || !src || !cols || places.length < 2)
  die('usage: node tools/guide.js out.png date headline source "Measure|Measure" "Place|Address|value|value" ...');
if (measures.length < 2 || measures.length > 4) die('pass 2 to 4 measures');
if (places.length > 5) die('at most 5 places per slide; put the rest on a second slide');
places.forEach(p => {
  if (p.length !== measures.length + 2) die(`"${p[0]}" needs an address and ${measures.length} values, got ${p.length - 2} values`);
  if (p.slice(2).some(v => !v || /^[+~-]\s*$/.test(v))) die(`"${p[0]}" has an empty value; use ? when the guide does not say`);
});
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const svg = (cls, d) => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
// Icon over each column, picked from the measure's words; a measure with no match shows its name alone.
const ICONS = [
  [/wi-?fi|internet/, '<path d="M2 9a15 15 0 0 1 20 0M5.5 13a10 10 0 0 1 13 0M9 16.800a5 5 0 0 1 6 0"/><circle cx="12" cy="20" r=".8" fill="currentColor"/>'],
  [/outlet|charg|plug|power/, '<path d="M8.500 2.500v5M15.500 2.500v5M5.500 7.500h13v3.500a6.500 6.500 0 0 1-13 0ZM12 17.500v4"/>'],
  [/time|limit|rule|wait|hour/, '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>'],
  [/noise|sound|quiet|music/, '<path d="M3 9.500v5h3.500L12 19V5L6.500 9.500ZM15.500 9a4 4 0 0 1 0 6M18.500 6a8.500 8.500 0 0 1 0 12"/>'],
  [/price|cost|value/, '<path d="M12 2.500v19M16.500 6.500C15.500 5.300 14 4.800 12 4.800c-2.500 0-4.300 1.200-4.300 3.300 0 4.700 9 2.700 9 7.500 0 2.200-2 3.500-4.700 3.500-2.200 0-3.900-.700-5-2.200"/>'],
  [/quality|rating|score|rank/, '<path d="m12 2.800 2.800 5.900 6.400.8-4.700 4.400 1.200 6.400L12 17.200l-5.700 3.100 1.200-6.400L2.800 9.500l6.400-.8Z"/>'],
  [/food|dish|order|menu|cuisine/, '<path d="M7 2.500v19M4.500 2.500V8a2.500 2.500 0 0 0 5 0V2.500M17.500 21.500v-19C15 4 14 7 14 11h3.500"/>'],
  [/seat|space|room|table/, '<path d="M6.500 2.500V13h11M6.500 13v8.500M17.500 13v8.500M6.500 17h11"/>'],
];
const colIcon = m => { const hit = ICONS.find(([re]) => re.test(m.toLowerCase())); return hit ? svg('ci', hit[1]) : ''; };
const MARK = {
  '+': ['good', '<path d="m5 12.500 4.500 4.500L19 7.500"/>'],
  '~': ['mixed', '<path d="M4.500 13.500c2.500-4 5-4 7.500-1.500s5 2.500 7.500-1.500"/>'],
  '-': ['bad', '<path d="m6.500 6.500 11 11M17.500 6.500l-11 11"/>'],
};
const cell = v => {
  if (v === '?') return '<div class="cell none">–</div>';
  const m = MARK[v[0]];
  return m ? `<div class="cell ${m[0]}">${svg('mk', m[1])}<span>${esc(v.slice(1).trim())}</span></div>`
    : `<div class="cell"><span>${esc(v)}</span></div>`;
};
const unsaid = places.some(p => p.slice(2).includes('?'));
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 1080px; height: 1350px; }
body { font-family: "Inter", sans-serif; background: #f3f1ec; color: #15201d;
  padding: 80px 72px; display: flex; flex-direction: column; justify-content: space-between; }
.top { display: flex; justify-content: space-between; align-items: center;
  font-size: 28px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; }
.brand { color: #1f6b5c; } .date { color: #7b8682; letter-spacing: .06em; }
.head { font-family: "Inter Display", "Inter", sans-serif; font-weight: 800; font-size: 60px; line-height: 1.05;
  letter-spacing: -.01em; text-wrap: balance; margin-bottom: 32px; }
.grid { display: grid; grid-template-columns: repeat(${measures.length}, 1fr); column-gap: 16px; }
.cols { background: #1f6b5c; color: #f3f1ec; border-radius: 10px; padding: 16px 20px; }
.col { display: flex; align-items: center; gap: 10px; font-size: 28px; font-weight: 600; line-height: 1.1; }
.ci { width: 34px; height: 34px; flex: none; }
.place { padding: 22px 20px; border-bottom: 2px solid #d6d2c8; }
.place:last-of-type { border-bottom: 0; }
.name { display: flex; justify-content: space-between; align-items: baseline; gap: 20px; margin-bottom: 12px; }
.name b { font-size: 38px; font-weight: 750; line-height: 1.1; }
.name span { font-size: 28px; color: #55625e; white-space: nowrap; }
.cell { display: flex; align-items: center; gap: 10px; font-size: 32px; font-weight: 600; line-height: 1.1; }
.mk { width: 36px; height: 36px; flex: none; padding: 5px; border-radius: 50%; color: #fff; stroke-width: 3.2; }
.good .mk { background: #1f6b5c; } .mixed .mk { background: #b07a1c; } .bad .mk { background: #a8402f; }
.none { color: #7b8682; }
.key { font-size: 26px; color: #55625e; padding: 16px 20px 0; }
.foot { display: flex; justify-content: space-between; align-items: baseline; gap: 24px;
  font-size: 30px; color: #55625e; border-top: 3px solid #15201d; padding-top: 28px; }
.foot b { color: #15201d; font-weight: 600; } .bio { color: #1f6b5c; font-weight: 600; white-space: nowrap; }
</style></head><body>
<div class="top"><span class="brand">UWS Briefly</span><span class="date">${esc(date)}</span></div>
<div><div class="head">${esc(head)}</div>
<div class="grid cols">${measures.map(m => `<div class="col">${colIcon(m)}<span>${esc(m)}</span></div>`).join('')}</div>
${places.map(p => `<div class="place"><div class="name"><b>${esc(p[0])}</b><span>${esc(p[1])}</span></div><div class="grid">${p.slice(2).map(cell).join('')}</div></div>`).join('')}
${unsaid ? '<div class="key">– means the guide doesn’t say</div>' : ''}</div>
<div class="foot"><span>Via <b>${esc(src)}</b></span><span class="bio">Full story: link in bio</span></div>
</body></html>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  await p.setContent(html, { waitUntil: 'load' });
  const problem = await p.evaluate(() => {
    const mid = document.body.children[1].getBoundingClientRect();
    if (mid.bottom > document.querySelector('.foot').getBoundingClientRect().top - 24
      || mid.top < document.querySelector('.top').getBoundingClientRect().bottom + 24) return 'too tall';
    const wide = [...document.querySelectorAll('.cell, .col, .name')].find(e => e.scrollWidth > e.clientWidth + 1);
    return wide ? `too wide: "${wide.textContent}"` : '';
  });
  await p.screenshot({ path: out });
  await b.close();
  if (problem) { console.error(`${out}: guide does not fit (${problem}); shorten the text or use fewer places`); process.exit(2); }
  console.log(out);
})();
