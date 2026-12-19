// Render the "key points" slide that follows a story card in a carousel: 1080x1350, same look as card.js.
// Usage: node tools/points.js out.png "Nov 12" "Headline" "Source name(s)" "Point one." "Point two." ...
// Pass 3 to 5 points: short facts pulled from every source that covered the story, no full sentences copied.
const { chromium } = require('playwright');
const [, , out, date, head, src, ...points] = process.argv;
if (!out || !head || src === undefined || points.length < 2) {
  console.error('usage: node tools/points.js out.png date headline source point point [point ...]'); process.exit(1);
}
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const total = points.join(' ').length;
const psize = total > 520 ? 38 : total > 400 ? 42 : 46;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 1080px; height: 1350px; }
body { font-family: "Inter", sans-serif; background: #f3f1ec; color: #15201d;
  padding: 96px 88px; display: flex; flex-direction: column; justify-content: space-between; }
.top { display: flex; justify-content: space-between; align-items: center;
  font-size: 28px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; }
.brand { color: #1f6b5c; } .date { color: #7b8682; letter-spacing: .06em; }
.cat { display: inline-block; font-size: 34px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase;
  color: #f3f1ec; background: #1f6b5c; padding: 10px 20px; border-radius: 6px; margin-bottom: 36px; }
.head { font-family: "Inter Display", "Inter", sans-serif; font-weight: 800; font-size: 64px; line-height: 1.05;
  letter-spacing: -.01em; text-wrap: balance; padding-bottom: 36px; border-bottom: 3px solid #d6d2c8; }
ul { list-style: none; margin-top: 40px; }
li { position: relative; padding-left: 52px; font-size: ${psize}px; line-height: 1.3; font-weight: 450;
  color: #2b3835; text-wrap: pretty; }
li + li { margin-top: 30px; }
li::before { content: ""; position: absolute; left: 4px; top: .48em; width: 20px; height: 20px;
  border-radius: 4px; background: #1f6b5c; }
.foot { display: flex; justify-content: space-between; align-items: baseline; gap: 24px;
  font-size: 30px; color: #55625e; border-top: 3px solid #15201d; padding-top: 28px; }
.foot b { color: #15201d; font-weight: 600; } .bio { color: #1f6b5c; font-weight: 600; white-space: nowrap; }
</style></head><body>
<div class="top"><span class="brand">UWS Briefly</span><span class="date">${esc(date)}</span></div>
<div><span class="cat">Key points</span><div class="head">${esc(head)}</div>
<ul>${points.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>
<div class="foot"><span>Via <b>${esc(src)}</b></span><span class="bio">Full story: link in bio</span></div>
</body></html>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  await p.setContent(html, { waitUntil: 'load' });
  // Shrink the points a step at a time until they clear the footer rule.
  const ok = await p.evaluate(() => {
    const mid = document.body.children[1], foot = document.querySelector('.foot');
    const fits = () => mid.getBoundingClientRect().bottom <= foot.getBoundingClientRect().top - 40;
    const lis = [...document.querySelectorAll('li')], head = document.querySelector('.head');
    for (let i = 0; i < 12 && !fits(); i++) {
      lis.forEach(li => { li.style.fontSize = parseFloat(getComputedStyle(li).fontSize) - 1.5 + 'px'; });
      if (i % 3 === 2) head.style.fontSize = parseFloat(getComputedStyle(head).fontSize) - 4 + 'px';
    }
    return fits();
  });
  await p.screenshot({ path: out });
  await b.close();
  if (!ok) { console.error(`${out}: points do not fit; cut a point or shorten them`); process.exit(2); }
  console.log(out);
})();
