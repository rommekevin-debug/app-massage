const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [, , out, json] = process.argv;
  const jobs = JSON.parse(json);
  const b = await chromium.launch();
  const p = await b.newPage();
  p.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && console.log('console:', m.text().slice(0, 300)));
  p.on('pageerror', (e) => console.log('pageerror:', e.message));
  await p.goto('http://localhost:5199/');
  await p.waitForFunction(() => window.ready, null, { timeout: 60000 });
  if (fs.existsSync('pose.js')) await p.addScriptTag({ content: fs.readFileSync('pose.js', 'utf8') });
  const meta = {};
  for (const j of jobs) {
    await p.evaluate((g) => Object.assign(window, { __flip: 0, __test: null, __flatS: undefined, __flatC: undefined, __flatT: undefined }, g || {}), j.g);
    const r = await p.evaluate((o) => window.render(o), j);
    const name = j.name || `${j.gender}-${j.view}`;
    fs.writeFileSync(`${out}/${name}.png`, Buffer.from(r.png.split(',')[1], 'base64'));
    meta[name] = { marks: r.marks, size: r.size, upm: r.upm };
    console.log('ok', name);
  }
  fs.writeFileSync(`${out}/marks.json`, JSON.stringify(meta, null, 1));
  await b.close();
})();
