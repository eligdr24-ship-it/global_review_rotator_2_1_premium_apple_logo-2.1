let current = null;
const $ = id => document.getElementById(id);
function theme(){ document.documentElement.dataset.theme = localStorage.theme === 'dark' ? 'dark' : ''; }
theme();
$('theme').onclick = () => { localStorage.theme = localStorage.theme === 'dark' ? 'light' : 'dark'; theme(); };
async function api(p,opt){
  const r = await fetch(p,opt);
  const text = await r.text();
  let j;
  try { j = text ? JSON.parse(text) : {}; }
  catch { throw new Error(`Backend returned ${r.status}: ${text.slice(0,120)}`); }
  if(!r.ok) throw new Error(j.error || 'Request failed');
  return j;
}
function fill(s){
  const set = (id, val) => { const el = $(id); if (el) el.textContent = val ?? '—'; };
  set('totalLinks', s.totalLinks);
  set('linksRemaining', s.linksRemaining);
  set('doneToday', s.doneToday);
  set('totalTexts', s.totalTexts);
  set('textsRemaining', s.textsRemaining);
}
function setEmpty(msg){
  $('txt').value = msg;
  $('open').href = '#';
  $('linkLabel').textContent = '';
  current = null;
}
async function loadNext(){
  const j = await api('/api/next');
  fill(j.status);
  if (j.completed) { setEmpty('All available links or text suggestions have already been marked done. Upload more data or reset progress in admin.'); return; }
  current = j;
  $('txt').value = j.text;
  $('open').href = j.link;
  $('linkLabel').textContent = `Link ${j.linkIdx+1}: ${j.link}`;
  $('copy').textContent = 'Copy Text';
}
$('next').onclick = loadNext;
$('copy').onclick = async()=>{ try { await navigator.clipboard.writeText($('txt').value); $('copy').textContent = 'Copied ✅'; } catch { alert('Copy failed. Select the text and copy manually.'); } };
$('done').onclick = async()=>{
  if(!current) return;
  await api('/api/done',{ method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ linkIdx:current.linkIdx, textIdx:current.textIdx }) });
  await loadNext();
};
api('/api/status').then(fill).then(loadNext).catch(e=>alert(e.message));
