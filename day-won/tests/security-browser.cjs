// Browser check: harmful text from the admin wording or from user tricks must show up as plain text and never run.
// Needs Playwright (npm i -D playwright && npx playwright install chromium). Run from the website folder: node tests/security-browser.cjs
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const BAD = '<img src=x onerror="window.__pwned=1"><script>window.__pwned=1</script>';
const text = {}; for (const k of JSON.parse(JSON.stringify(require('vm').runInNewContext(fs.readFileSync(path.join(ROOT, 'text.js'), 'utf8').replace('window.DayWonText =', 'x ='), {}))).groups.flatMap(g => g.items.map(i => i.k))) text[k] = BAD + ' ' + k;
(async () => { const b = await chromium.launch(); let fails = 0; const ok = (n, c) => { console.log((c ? 'PASS  ' : 'FAIL  ') + n); if (!c) fails++; };
  for (const mode of ['', '?app=1']) {
    const ctx = await b.newContext({ viewport:{ width:393, height:852 }, isMobile:true, serviceWorkers:'block' });
    await ctx.route('**/*', r => { const u = new URL(r.request().url());
      if (u.hostname !== 'site.test') return r.abort();
      if (u.pathname === '/api/settings') return r.fulfill({ json:{ text, tips:true, partner:true } });
      if (u.pathname === '/api/tricks') return r.fulfill({ json:{ tricks:[{ id:'a', t:BAD, cat:'general', helped:1 }] } });
      if (u.pathname.startsWith('/api/')) return r.fulfill({ status:404, body:'' });
      const f = path.join(ROOT, u.pathname === '/' ? 'index.html' : u.pathname); return fs.existsSync(f) ? r.fulfill({ path:f }) : r.fulfill({ status:404, body:'' }); });
    const p = await ctx.newPage(); const csp = []; p.on('console', m => { if (/Content Security Policy/.test(m.text())) csp.push(m.text()); });
    await p.goto('https://site.test/' + mode); await p.waitForSelector('#loader', { state:'detached', timeout:20000 }); await p.waitForTimeout(600);
    await p.click('#onbSkip').catch(() => {}); await p.waitForTimeout(300);
    if (mode) for (const t of ['home','s3','s4','tips','s5']) { await p.$eval(`#tabbar [data-go=${t}]`, e => e.click()).catch(() => {}); await p.waitForTimeout(250); }
    else await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); } });
    await p.evaluate(() => [...document.querySelectorAll('[data-tt=tricks]')].forEach(e => e.click())); await p.waitForTimeout(400);
    const r = await p.evaluate(() => ({ pwned: window.__pwned, tags: document.querySelectorAll('img[src="x"],[onerror]').length, shown: document.body.innerText.includes('<img src=x') }));
    const name = mode ? 'app mode' : 'website';
    ok(`${name}: injected code never ran`, r.pwned === undefined);
    ok(`${name}: no injected elements in the page`, r.tags === 0);
    ok(`${name}: the text shows as harmless plain text`, r.shown);
    await ctx.close(); }
  await b.close(); console.log(fails ? `${fails} failed` : 'all passed'); process.exit(fails ? 1 : 0); })();
