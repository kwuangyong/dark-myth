// Chụp khung mẫu black-figure: node episodes/zeus-metis/style/shoot.js [a b c]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const names = { a: 'style-a-zeus-metis-dien.png', b: 'style-b-zeus-can-mat.png', c: 'style-c-bong-nuot-binh-ran.png' };
(async () => {
  const which = process.argv.slice(2).length ? process.argv.slice(2) : ['a', 'b', 'c'];
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  const file = 'file://' + path.join(__dirname, 'style-frame.html');
  for (const f of which) {
    await page.goto(file + '?f=' + f);
    await page.waitForFunction(() => window.DONE === true, null, { timeout: 60000 });
    const err = await page.evaluate(() => window.ERR);
    if (err) { console.error(f, err); continue; }
    const url = await page.evaluate(() => document.getElementById('c').toDataURL('image/png'));
    const out = path.join(__dirname, names[f]);
    fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
    console.log('wrote', out);
  }
  await browser.close();
})();
