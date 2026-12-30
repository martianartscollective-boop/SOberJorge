// Builds grounded/text.js: the list of every editable line (key + original wording) that admin.html shows.
// Run after changing T(...) calls (app.js) or data-tx elements (index.html):  node tools/build-text.mjs
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const html = fs.readFileSync(ROOT + '/index.html', 'utf8'), src = fs.readFileSync(ROOT + '/app.js', 'utf8');
const items = new Map(); const warn = [];
const add = (k, d) => { if (typeof d !== 'string') return; if (items.has(k)) { if (items.get(k) !== d) warn.push(`${k}: two different defaults`); return; } items.set(k, d); };
const ev = (code) => vm.runInNewContext('(' + code + ')', {});
const block = (start) => { let i = src.indexOf(start + ' ='); if (i < 0) throw new Error('missing ' + start); i = src.indexOf('=', i) + 1;
  while (/\s/.test(src[i])) i++; const open = src[i], close = open === '[' ? ']' : '}'; let depth = 0, q = null;
  for (let j = i; j < src.length; j++) { const c = src[j];
    if (q) { if (c === '\\') j++; else if (c === q) q = null; continue; }
    if (c === "'" || c === '"' || c === '`') q = c; else if (c === open) depth++; else if (c === close && --depth === 0) return src.slice(i, j + 1); } };
const unhtml = (h) => h.replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();

// 1. static elements: <x data-tx="key">original</x>
for (const m of html.matchAll(/<(\w+)\b[^>]*\bdata-tx="([\w.-]+)"[^>]*>([\s\S]*?)<\/\1>/g)) add(m[2], unhtml(m[3]));
// 2. T('key', 'original'), Th(...), Tf(...)
for (const m of src.matchAll(/\bT[hf]?\(\s*'([\w.-]+)'\s*,\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")/g)) add(m[1], ev(m[2]));
// 3. lists
ev(block('const TIPS_GENERAL')).forEach(([t, d], i) => { add(`tip.general.${i}.t`, t); add(`tip.general.${i}.d`, d); });
Object.entries(ev(block('const TIPS_FOR'))).forEach(([k, list]) => list.forEach(([t, d], i) => { add(`tip.${k}.${i}.t`, t); add(`tip.${k}.${i}.d`, d); }));
ev(block('const DISTRACT')).forEach(([, t], i) => add(`dist.${i}`, t));
ev(block('const MILES')).forEach(([, , , t, p], i) => { add(`mile.${i}.t`, t); add(`mile.${i}.d`, p); });
for (const m of block('const ADD').matchAll(/\n  (\w+):\{l:'((?:[^'\\]|\\.)*)'/g)) add('add.' + m[1], ev(`'${m[2]}'`));
for (const m of block('const TRIG').matchAll(/\n  (\w+):\['((?:[^'\\]|\\.)*)'/g)) add('trig.' + m[1], ev(`'${m[2]}'`));
const quiz = src.slice(src.indexOf('function renderQuiz(){'), src.indexOf("const f = el.querySelector('#qForm');"));
const LENGTHS = ev(block('const LENGTHS'));
for (const m of quiz.matchAll(/OPT\('(\w+)',\s*(\[\[[\s\S]*?\]\]|LENGTHS)/g)) { if (['addictions', 'triggers', 'apps'].includes(m[1])) continue;
  (m[2] === 'LENGTHS' ? LENGTHS : ev(m[2])).forEach(([v, l]) => add(`q.${m[1]}.${v}`, l)); }
// 4. server-side wording
const { REMIND_DEFAULTS } = await import(pathToFileURL(ROOT + '/api/send-reminders.js'));
const { OG_DEFAULTS } = await import(pathToFileURL(ROOT + '/api/og.js'));
Object.entries({ ...OG_DEFAULTS, ...REMIND_DEFAULTS }).forEach(([k, d]) => add(k, d));

const GROUPS = [
  ['Link preview (when the site link is shared)', ['og.']], ['Sharing pictures and reels', ['share.']],
  ['Reminder emails and texts', ['remind.']], ['Loading screen', ['loader.']], ['Pop-up messages', ['toast.']], ['Top bar', ['nav.']], ['App menu (top right in the app)', ['menu.']], ['App tabs (bottom)', ['tab.']], ['App: Today screen', ['home.']], ['App: Me screen', ['me.']],
  ['Start page', ['onb.']], ['Home', ['hero.']], ['Your story section', ['story.']], ['Questions', ['q.']],
  ['Addiction names', ['add.']], ['Trigger names', ['trig.']], ['Your plan section', ['plan.']], ['Chips section', ['chips.', 'chip.']],
  ['Tips and tricks section', ['tips.']], ['General tips', ['tip.general.']], ['Tips for each urge', ['tip.']], ['Healthy distractions', ['dist.']],
  ['HALT check', ['halt.']], ['Urge timer', ['urge.']], ['User tricks', ['tricks.']], ['Fun facts', ['facts.', 'mile.']],
  ['Account section', ['keep.', 'auth.']], ['Partner', ['partner.']], ['Footer and help', ['help.']], ['About section (privacy, terms, socials)', ['about.']], ['Phone app: blocking apps', ['block.', 'blocked.', 'apps.']], ['Phone app: place alerts', ['places.']],
];
const groups = GROUPS.map(([name, pre]) => ({ name, items: [] })); const other = { name: 'Other', items: [] };
for (const [k, d] of items) { const gi = GROUPS.findIndex(([, pre]) => pre.some((p) => k.startsWith(p))); (gi < 0 ? other : groups[gi]).items.push({ k, d }); }
if (other.items.length) groups.push(other);
const out = `// Made by tools/build-text.mjs from index.html and app.js: every line the admin can reword. Don't edit by hand.\nwindow.DayWonText = ${JSON.stringify({ groups: groups.filter((g) => g.items.length) }, null, 0).replace(/\},\{"name"/g, '},\n{"name"')};\n`;
fs.writeFileSync(ROOT + '/text.js', out);
console.log(`text.js: ${items.size} lines in ${groups.filter((g) => g.items.length).length} groups${other.items.length ? ', OTHER: ' + other.items.map((i) => i.k).join(' ') : ''}`);
if (warn.length) console.log('WARN', warn.join('; '));
