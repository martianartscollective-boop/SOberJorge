// Admin page logic (admin.html).
{
const $ = s => document.querySelector(s);
const B = window.DayWonBrand;
const BRAND = { c1:'#5175ff', c2:'#0e2ac5', c3:'#020b40', ink:'#ffffff', text:'1' };
const DEFAULTS = { enabled:true, visitorChips:11, userMaxChips:30, chipSize:1, fallSpeed:1, hideWhileTyping:true,
  dailyCheckin:true, calculator:true, appBlocker:true, reels:true, tips:true, partner:true, tricksAutoPublish:false,
  supporterNote:"It's strongly recommended to do this with a peer mentor, sponsor, partner or someone who supports you. Sit down together for these questions if you can." };
const fields = ['visitorChips','userMaxChips','chipSize','fallSpeed'], outs = {visitorChips:'o1',userMaxChips:'o2',chipSize:'o3',fallSpeed:'o4'};
const toggles = ['enabled','hideWhileTyping','dailyCheckin','calculator','appBlocker','reels','tips','partner','tricksAutoPublish'];
const offByDefault = ['tricksAutoPublish'];
let password = '', current = null;
const api = async body => { const r = await fetch('/api/admin', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({password, ...body})});
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Something went wrong.'); return j; };
const show = () => fields.forEach(f => { const v = +$('#'+f).value; $('#'+outs[f]).textContent = f === 'chipSize' || f === 'fallSpeed' ? v.toFixed(2) + '×' : v; });
const fill = s => { current = s; renderWords(s.text || {}); fields.forEach(f => $('#'+f).value = s[f]); toggles.forEach(t => $('#'+t).checked = offByDefault.includes(t) ? !!s[t] : s[t] !== false); $('#supporterNote').value = s.supporterNote ?? ''; SOCS.forEach(k => $('#soc_' + k).value = s.socials?.[k] || ''); $('#follow').value = (s.follow || []).join('\n'); show(); };
const brand = () => ({ c1:$('#c1').value, c2:$('#c2').value, c3:$('#c3').value, ink:$('#ink').value, text:$('#btext').value.trim() || '1' });
const fillBrand = b => { b = {...BRAND, ...(b||{})}; ['c1','c2','c3','ink'].forEach(k => $('#'+k).value = b[k]); $('#btext').value = b.text; preview(); };
function preview(){
  const b = brand();
  document.documentElement.style.setProperty('--orb', `radial-gradient(circle at 50% 30%,${b.c1},${b.c2} 55%,${b.c3})`);
  $('#markT').textContent = b.text; $('#markT').style.color = b.ink;
  [['p32',32,{}],['p180',180,{bg:true,pad:.1}]].forEach(([id,n,o]) => { const c = $('#'+id), g = c.getContext('2d'); g.clearRect(0,0,n,n); g.drawImage(B.icon(n,b,o),0,0); });
  $('#pOg').getContext('2d').drawImage(B.preview(b),0,0);
}
['c1','c2','c3','ink','btext'].forEach(k => $('#'+k).addEventListener('input', preview));
fields.forEach(f => $('#'+f).addEventListener('input', show));
$('#login').onsubmit = async e => { e.preventDefault(); password = $('#pw').value; $('#lmsg').textContent = '';
  try { const j = await api({action:'get'}); fill(j.settings); fillBrand(j.settings.brand); $('#sc').textContent = j.stats.confirmed; $('#sp').textContent = j.stats.pending; $('#st').textContent = j.stats.texts || 0; $('#login').hidden = true; $('#panel').hidden = false; loadTricks(); }
  catch (err) { $('#lmsg').textContent = /fetch|Load failed|NetworkError/i.test(err.message) ? 'The admin service is not reachable. It only works on your Vercel site.' : err.message; } };
const SOCS = ['x','instagram','facebook','linkedin','linktree'];
const collect = () => { const s = {...current, supporterNote:$('#supporterNote').value, text:{...(current.text || {})},
  socials:Object.fromEntries(SOCS.map(k => [k, $('#soc_' + k).value.trim()]).filter(([, v]) => v)), follow:$('#follow').value.split(/\s+/).map(x => x.trim()).filter(Boolean)}; toggles.forEach(t => s[t] = $('#'+t).checked); fields.forEach(f => s[f] = +$('#'+f).value); return s; };
$('#form').onsubmit = async e => { e.preventDefault(); const m = $('#smsg'); m.className = 'msg'; m.textContent = 'Saving…';
  try { const j = await api({action:'save', settings:collect()}); fill(j.settings); m.className = 'msg ok'; m.textContent = 'Saved. Visitors see it within about a minute.'; }
  catch (err) { m.className = 'msg err'; m.textContent = err.message; } };
$('#reset').onclick = () => { fill({...current, ...DEFAULTS}); $('#smsg').textContent = 'Defaults loaded. Press Save to keep them.'; };
const png = c => c.toDataURL('image/png').split(',')[1], jpg = c => c.toDataURL('image/jpeg', .9).split(',')[1];
async function saveLogo(b, original){
  const m = $('#lgmsg'); m.className = 'msg'; m.textContent = 'Saving…';
  try {
    await document.fonts.load('800 100px Raleway'); await document.fonts.load('900 100px "Space Grotesk"');
    await api({action:'save', settings:{...collect(), brand:b}});
    const icons = original ? {32:null,180:null,192:null,512:null,og:null} : {
      32: png(B.icon(32,b)), 180: png(B.icon(180,b,{bg:true,pad:.1})), 192: png(B.icon(192,b,{bg:true,pad:.1})), 512: png(B.icon(512,b,{bg:true,pad:.1})), og: jpg(B.preview(b)) };
    const j = await api({action:'icons', icons}); fill(j.settings);
    m.className = 'msg ok'; m.textContent = original ? 'Back to the original logo.' : 'Logo saved everywhere: tab icon, phone icon and shared-link picture.';
  } catch (err) { m.className = 'msg err'; m.textContent = err.message; }
}
$('#logoForm').onsubmit = e => { e.preventDefault(); saveLogo(brand(), false); };
$('#logoReset').onclick = () => { fillBrand(BRAND); saveLogo({...BRAND}, true); };
fillBrand(BRAND);
/* ---- words on the site ---- */
const WT = window.DayWonText || {groups:[]};
const hideable = k => /^(tip\.|dist\.)/.test(k);
function renderWords(text){
  const open = new Set([...document.querySelectorAll('#wList details[open]')].map(d => d.dataset.g));
  $('#wList').innerHTML = WT.groups.map((g, gi) => {
    const changed = g.items.filter(i => typeof text[i.k] === 'string' && text[i.k] !== i.d).length;
    return `<details data-g="${gi}" ${open.has(String(gi)) ? 'open' : ''}><summary>${esc(g.name)} <em>${g.items.length} lines${changed ? ` · ${changed} changed` : ''}</em></summary>${g.items.map(i => {
      const v = typeof text[i.k] === 'string' ? text[i.k] : i.d, rows = Math.min(8, Math.max(1, Math.ceil(v.length / 52) + (v.match(/\n/g) || []).length));
      return `<div class="tx${v !== i.d ? ' chg' : ''}" data-s="${esc((g.name + ' ' + i.k + ' ' + i.d + ' ' + v).toLowerCase())}"><div class="k"><span>${esc(i.k)}</span><button type="button" data-orig>Original</button></div><textarea data-k="${esc(i.k)}" rows="${rows}">${esc(v)}</textarea></div>`; }).join('')}</details>`; }).join('');
  $$('#wList textarea').forEach(t => t.oninput = () => { const d = item(t.dataset.k).d; t.parentNode.classList.toggle('chg', t.value !== d); });
  $$('#wList [data-orig]').forEach(b => b.onclick = () => { const t = b.closest('.tx').querySelector('textarea'); t.value = item(t.dataset.k).d; t.oninput(); });
  search();
}
const $$ = s => [...document.querySelectorAll(s)];
const item = k => { for (const g of WT.groups) for (const i of g.items) if (i.k === k) return i; return {d:''}; };
function search(){
  const q = $('#wSearch').value.trim().toLowerCase();
  $$('#wList details').forEach(d => { let any = false;
    d.querySelectorAll('.tx').forEach(x => { const hit = !q || x.dataset.s.includes(q); x.hidden = !hit; any ||= hit; });
    d.hidden = !any; if (q && any) d.open = true; });
}
$('#wSearch').oninput = search;
$('#words').onsubmit = async e => { e.preventDefault(); const m = $('#wmsg'); m.className = 'msg'; m.textContent = 'Saving…';
  const text = {};
  $$('#wList textarea').forEach(t => { const k = t.dataset.k, d = item(k).d, v = t.value.replace(/\r/g, '');
    if (v === d) return; if (!v.trim() && !hideable(k)) return; text[k] = v; });
  try { const j = await api({action:'save', settings:{...collect(), text}}); fill(j.settings); m.className = 'msg ok'; m.textContent = `Saved${Object.keys(text).length ? ` (${Object.keys(text).length} changed)` : ''}. Live within about a minute.`; }
  catch (err) { m.className = 'msg err'; m.textContent = err.message; } };
const esc = t => String(t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function loadTricks(){
  const box = $('#tricks');
  try {
    const { tricks } = await api({action:'tricks'});
    if (!tricks.length) { box.innerHTML = '<small>No tricks yet.</small>'; return; }
    box.innerHTML = tricks.map(t => `<div class="trick${t.ok && (t.reports||0) < 3 ? '' : ' wait'}"><p>${esc(t.t)}</p>
      <small>${esc(t.cat)} · ${new Date(t.ts).toLocaleDateString()} · ${t.ok ? ((t.reports||0) >= 3 ? 'hidden by reports' : 'showing') : 'waiting'} · helped ${t.helped||0} · reports ${t.reports||0}</small>
      <div class="row" style="margin-top:6px">${t.ok && (t.reports||0) < 3 ? `<button type="button" class="ghost" data-op="hide" data-id="${esc(t.id)}">Hide</button>` : `<button type="button" data-op="approve" data-id="${esc(t.id)}">Approve</button>`}<button type="button" class="ghost" data-op="delete" data-id="${esc(t.id)}">Delete</button></div></div>`).join('');
    box.querySelectorAll('[data-op]').forEach(b => b.onclick = async () => {
      if (b.dataset.op === 'delete' && !confirm('Delete this trick for good?')) return;
      try { await api({action:'trick', id:b.dataset.id, op:b.dataset.op}); loadTricks(); } catch (err) { alert(err.message); } });
  } catch (err) { box.innerHTML = `<small>${esc(err.message)}</small>`; }
}
}
