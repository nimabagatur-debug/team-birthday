// Team Birthday Album — front-end logic (Supabase version)
{
const CFG = window.ALBUM_CONFIG || {};
const ALBUM = String(CFG.album || '2027');
const START = ALBUM + '-01-01', END = ALBUM + '-12-31';
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const MAX = 2 * 1024 * 1024;
// Card pictures (images/card1.jpg ... card8.jpg) and the page colours that go with each
const CARDS = [
  {img:'images/card14.jpg', bg:'#faf5ed', accent:'#966e2c', ink:'#372c1b'},
  {img:'images/card1.jpg', bg:'#faf2ed', accent:'#c04f0c', ink:'#37251b'},
  {img:'images/card15.jpg', bg:'#edf7fa', accent:'#007fad', ink:'#1b2f37'},
  {img:'images/card2.jpg', bg:'#edf8fa', accent:'#1d809b', ink:'#1b3137'},
  {img:'images/card16.jpg', bg:'#25140e', accent:'#d4410c', ink:'#ffffff', title:'#f9af95'},
  {img:'images/card3.jpg', bg:'#faf4ed', accent:'#96682c', ink:'#372b1b', pos:'center 35%'},
  {img:'images/card17.jpg', bg:'#faf6ed', accent:'#966f0d', ink:'#372f1b', pos:'center 30%'},
  {img:'images/card4.jpg', bg:'#edf7fa', accent:'#2a7d98', ink:'#1b3037'},
  {img:'images/card18.jpg', bg:'#f2faed', accent:'#457e25', ink:'#25371b'},
  {img:'images/card5.jpg', bg:'#faf3ed', accent:'#a76125', ink:'#37281b'},
  {img:'images/card19.jpg', bg:'#faf4ed', accent:'#b45d03', ink:'#37291b'},
  {img:'images/card6.jpg', bg:'#faedf2', accent:'#c6396c', ink:'#371b25'},
  {img:'images/card20.jpg', bg:'#faedf0', accent:'#c63957', ink:'#371b21', pos:'center 45%'},
  {img:'images/card7.jpg', bg:'#faedf3', accent:'#d9267d', ink:'#371b28', pos:'center 80%'},
  {img:'images/card21.jpg', bg:'#faf6ed', accent:'#946b0f', ink:'#372e1b'},
  {img:'images/card8.jpg', bg:'#faf2ed', accent:'#a66030', ink:'#37261b', pos:'center 85%'},
  {img:'images/card22.jpg', bg:'#faf6ed', accent:'#8f6e1f', ink:'#372f1b'},
  {img:'images/card9.jpg', bg:'#f5edfa', accent:'#922cd3', ink:'#2c1b37'},
  {img:'images/card23.jpg', bg:'#faeded', accent:'#d7282f', ink:'#371b1c'},
  {img:'images/card10.jpg', bg:'#25120e', accent:'#de3717', ink:'#ffffff', title:'#f5a899', pos:'center 40%'},
  {img:'images/card24.jpg', bg:'#faedf2', accent:'#c6396e', ink:'#371b25'},
  {img:'images/card11.jpg', bg:'#faf6ed', accent:'#9d6b07', ink:'#372e1b'},
  {img:'images/card25.jpg', bg:'#24222c', accent:'#d9467a', ink:'#ffffff', title:'#ffd36b'},
  {img:'images/card12.jpg', bg:'#edf3fa', accent:'#2375c7', ink:'#1b2937'},
  {img:'images/card26.jpg', bg:'#faefed', accent:'#c64e39', ink:'#371f1b'},
  {img:'images/card13.jpg', bg:'#faf5ed', accent:'#996b1f', ink:'#372c1b'},
  {img:'images/card27.jpg', bg:'#fbedf3', accent:'#c2337a', ink:'#3a1b2a'},
  {img:'images/card28.jpg', bg:'#f3ecfb', accent:'#8a3fc4', ink:'#2c1b3a', pos:'left center'}
];
const AVC = ['#ffcf3f','#9cc0ff','#ffb3c1','#8de3b8','#ffd59e','#c6d2ff'];
const pad = n => String(n).padStart(2, '0');

const pattern = () => {
  const b = '<ellipse rx="13" ry="16" fill="#fff" fill-opacity=".16"/><path d="M0 16 q-4 14 3 26" stroke="#fff" stroke-opacity=".16" stroke-width="1.5" fill="none"/>';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><g transform="translate(40 50)">${b}</g><g transform="translate(160 130) rotate(12)">${b}</g><g transform="translate(90 175) rotate(-10) scale(.8)">${b}</g><g fill="#fff" fill-opacity=".22"><rect x="120" y="30" width="8" height="12" rx="2" transform="rotate(25 124 36)"/><circle cx="190" cy="60" r="4"/><circle cx="20" cy="140" r="3"/><rect x="60" y="110" width="7" height="11" rx="2" transform="rotate(-30 63 115)"/><circle cx="200" cy="200" r="3"/><rect x="150" y="190" width="8" height="12" rx="2" transform="rotate(60 154 196)"/></g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};
document.documentElement.style.setProperty('--pat', pattern());

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ubToday = () => new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Ulaanbaatar', year:'numeric', month:'2-digit', day:'2-digit'}).format(new Date());
const ubTime = iso => { try { return new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Ulaanbaatar', hour:'2-digit', minute:'2-digit'}).format(new Date(iso)); } catch (e) { return ''; } };
const dayNum = s => Date.UTC(+s.slice(0,4), +s.slice(5,7)-1, +s.slice(8,10)) / 864e5;
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const label = {done:'Complete', today:'Today', soon:'Coming soon'};

// Preview another day (view only): add ?preview=2027-01-09 to the address
const qp = new URLSearchParams(location.search).get('preview');
let realToday = ubToday();
let preview = /^\d{4}-\d{2}-\d{2}$/.test(qp || '');
let today = preview ? qp : realToday;

let people = [], greetings = [], sb = null, state = 'loading', errMsg = '';
let photoFile = null, photoUrl = null, board = null, fromAlbum = false, newId = null, sending = false;

const byName = n => people.find(p => p.name === n);
const byId = id => people.find(p => p.id === id);
const dateTxt = p => `${p.d} ${MONTHS[p.m-1]} ${ALBUM}`;
const status = p => p.date < today ? 'done' : p.date === today ? 'today' : 'soon';
const byPerson = id => greetings.filter(g => g.to === id).sort((a, b) => a.at < b.at ? -1 : 1);
const todays = () => people.filter(p => status(p) === 'today');
const av = p => `<span class="av" style="background:${p.c}">${esc(p.name[0])}</span>`;
const plusIcon = '<svg viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="10" fill="currentColor"/><path d="M11 6v10M6 11h10" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>';

function setPeople(rows) {
  people = rows.map(r => ({id: String(r.id), name: String(r.name), m: +r.month, d: +r.day}))
    .filter(p => p.m >= 1 && p.m <= 12 && p.d >= 1 && p.d <= 31)
    .map(p => ({...p, date: `${ALBUM}-${pad(p.m)}-${pad(p.d)}`}))
    .sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.name.localeCompare(b.name));
  people.forEach((p, i) => { p.t = CARDS[i % CARDS.length]; p.c = AVC[i % AVC.length]; });
}
function setGreetings(rows) {
  greetings = rows.map(r => {
    let url = null;
    if (r.photo_path) { const u = sb.storage.from('photos').getPublicUrl(r.photo_path).data.publicUrl; if (/^https:\/\//.test(u)) url = u; }
    return {id: String(r.id), to: String(r.to_id), from: (byId(String(r.from_id)) || {}).name || String(r.from_id), text: String(r.message || '').slice(0, 500), photo: url, at: String(r.created_at || '')};
  });
}

function setTheme(p) {
  const c = p ? p.t : null, el = $('vBoard'), r = document.documentElement.style;
  el.style.setProperty('--pageBg', c ? c.bg : '#f6f3ee');
  el.style.setProperty('--pageInk', c ? c.ink : '#1d2233');
  el.style.setProperty('--title', c ? (c.title || c.accent) : '#1d2233');
  el.style.setProperty('--theme', c ? c.accent : '#5a6378');
  r.setProperty('--theme', c ? c.accent : '#2f6fe4');
  const img = $('heroCard');
  if (c) { if (img.getAttribute('src') !== c.img) img.src = c.img; img.hidden = false; } else img.hidden = true;
}

function post(g) {
  const f = byName(g.from) || {name: g.from || '?', c: '#ddd'};
  const big = !g.photo && g.text.length < 60;
  const img = g.photo ? `<img src="${esc(g.photo)}" alt="Photo from ${esc(g.from)}" loading="lazy">` : '';
  return `<article class="post${big ? ' big' : ''}${g.id === newId ? ' new' : ''}">${img}${g.text ? `<p class="msg">${esc(g.text)}</p>` : ''}<footer>${av(f)}<span><b>From ${esc(g.from)}</b><small>${esc(ubTime(g.at))}</small></span></footer></article>`;
}

function banner() {
  let t = '';
  if (state === 'setup') t = 'Setup needed: add your Supabase URL and key in config.js.';
  else if (state === 'error') t = 'Greetings could not be loaded. Check your connection and reload the page.' + (errMsg ? ' (' + errMsg + ')' : '');
  else if (preview) t = `Preview of ${today}. Posting is off in preview.`;
  $('banner').textContent = t; $('banner').hidden = !t;
}

function renderBoard() {
  banner();
  const ts = todays();
  $('backBtn').hidden = !fromAlbum;
  $('chips').innerHTML = !fromAlbum && ts.length > 1 ? ts.map(p => `<button class="chip" data-id="${esc(p.id)}" aria-pressed="${p.id === board}">${esc(p.name)}</button>`).join('') : '';
  $('boardNote').textContent = people.length ? `Album ${ALBUM}: ${plural(people.length, 'colleague')}. Greetings open only on each birthday (Ulaanbaatar time).` : '';
  if (state === 'loading') { setTheme(null); $('ribbon').textContent = ''; $('bTitle').textContent = 'Loading…'; $('bSub').textContent = ''; $('actions').innerHTML = ''; $('wallBox').innerHTML = ''; return; }
  if (!board) {
    const next = people.filter(p => status(p) === 'soon')[0];
    const last = people.filter(p => status(p) === 'done').slice(-1)[0];
    setTheme(next || last || null);
    const t = today.split('-');
    $('ribbon').textContent = `Today is ${+t[2]} ${MONTHS[+t[1]-1]}`;
    $('bTitle').textContent = next ? `Next up: ${next.name}` : people.length ? 'Every birthday celebrated' : 'Birthday Album';
    $('bSub').textContent = next ? `${next.name}'s board opens on ${next.d} ${MONTHS[next.m-1]}, in ${plural(dayNum(next.date) - dayNum(today), 'day')}.` : people.length ? `All boards in the ${ALBUM} album are complete.` : '';
    $('actions').innerHTML = (last ? `<button class="add" data-open="${esc(last.id)}">See ${esc(last.name)}'s board</button>` : '') + `<a class="sec2" href="#album">All boards</a>`;
    $('wallBox').innerHTML = '';
    return;
  }
  const p = byId(board), s = status(p), list = byPerson(p.id);
  setTheme(p);
  $('ribbon').textContent = s === 'today' ? `Today, ${p.d} ${MONTHS[p.m-1]}` : dateTxt(p);
  $('bTitle').textContent = p.name;
  $('bSub').textContent = s === 'today' ? `${plural(list.length, 'greeting')} so far. Add yours before midnight.` : s === 'done' ? `${plural(list.length, 'greeting')} from the team. This board is complete.` : 'This board opens on the birthday.';
  let a = '';
  if (s === 'today' && !preview && state === 'ok') a += `<button class="add" id="addBtn">${plusIcon}Add a greeting</button>`;
  if (s !== 'soon' && list.length) a += `<button class="sec2" id="sumBtn">Make summary</button>`;
  if (s === 'soon') a += `<span class="state">Greetings open on ${esc(p.d + ' ' + MONTHS[p.m-1])}</span>`;
  $('actions').innerHTML = a;
  $('wallBox').innerHTML = s === 'soon' ? '' : list.length ? `<div class="wall">${list.map(post).join('')}</div>` : `<div class="emptyWall">No greetings yet.${s === 'today' && !preview ? ' Be the first to add one!' : ''}</div>`;
}

function renderAlbum() {
  const done = people.filter(p => status(p) !== 'soon').length;
  $('progTxt').textContent = `${done} of ${people.length} boards done`;
  $('progBar').style.width = (people.length ? done / people.length * 100 : 0) + '%';
  $('albumNote').textContent = `Album runs from ${START} to ${END}.`;
  $('covers').innerHTML = state === 'loading' ? '<p>Loading…</p>' : people.map(p => {
    const s = status(p), n = byPerson(p.id).length;
    return `<button class="cover cv-${s}" data-open="${esc(p.id)}" style="--theme:${p.t.accent}"><div class="art" style="--pageBg:${p.t.bg}"><img src="${p.t.img}" alt="" loading="lazy" style="object-position:${p.t.pos || 'center'}"></div><div class="info"><span><b>${esc(p.name)}</b>${esc(dateTxt(p))}<small>${s === 'soon' ? 'Not open yet' : plural(n, 'greeting')}</small></span><span class="pill ${s}">${label[s]}</span></div></button>`;
  }).join('');
}

function route() {
  const album = location.hash === '#album';
  $('tToday').removeAttribute('aria-current'); $('tAlbum').removeAttribute('aria-current');
  if (album && !fromAlbum) { $('vAlbum').hidden = false; $('vBoard').hidden = true; $('tAlbum').setAttribute('aria-current', 'page'); renderAlbum(); return; }
  $('vAlbum').hidden = true; $('vBoard').hidden = false;
  if (!fromAlbum) { const ts = todays(); if (!ts.some(p => p.id === board)) board = ts[0] ? ts[0].id : null; $('tToday').setAttribute('aria-current', 'page'); }
  else $('tAlbum').setAttribute('aria-current', 'page');
  renderBoard();
}
const rerender = () => { if (!$('vAlbum').hidden) renderAlbum(); else renderBoard(); };
function openBoard(id) { board = id; fromAlbum = true; if (location.hash !== '#album') location.hash = '#album'; else route(); scrollTo(0, 0); }

function fillFrom() {
  const p = byId(board); $('mTitle').textContent = 'Greeting for ' + p.name;
  const sent = new Set(byPerson(board).map(g => g.from));
  $('from').innerHTML = '<option value="">Choose your name</option>' + people.filter(x => x.id !== board).slice().sort((a, b) => a.name.localeCompare(b.name))
    .map(x => `<option value="${esc(x.name)}" ${sent.has(x.name) ? 'disabled' : ''}>${esc(x.name)}${sent.has(x.name) ? ' (already posted)' : ''}</option>`).join('');
}
let lastFocus = null;
function openModal(id) { lastFocus = document.activeElement; $(id).hidden = false; const f = $(id).querySelector('select,textarea,button.go'); if (f) f.focus(); }
function closeModal() { if (sending) return; for (const m of document.querySelectorAll('.overlay')) m.hidden = true; if (lastFocus) lastFocus.focus(); }
function clearPhoto() { photoFile = null; if (photoUrl) URL.revokeObjectURL(photoUrl); photoUrl = null; $('photo').value = ''; $('preview').hidden = true; }
function resetForm() { $('msg').value = ''; $('count').textContent = '0'; clearPhoto(); $('err').textContent = ''; }
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div'); box.className = 'confetti'; document.body.appendChild(box);
  const cols = ['#ffcf3f','#ff5a5f','#9cc0ff','#2bb673','#ffffff','#e8457c'];
  for (let i = 0; i < 80; i++) {
    const c = document.createElement('i'); c.style.left = Math.random() * 100 + '%'; c.style.background = cols[i % cols.length]; box.appendChild(c);
    c.animate([{transform:'translateY(0) rotate(0)'},{transform:`translate(${(Math.random()-.5)*220}px,${innerHeight+60}px) rotate(${Math.random()*720}deg)`}], {duration:1800+Math.random()*1400, delay:Math.random()*300, easing:'cubic-bezier(.2,.6,.4,1)', fill:'forwards'});
  }
  setTimeout(() => box.remove(), 3600);
}
function summary() {
  const p = byId(board), list = byPerson(board);
  let t = `Happy birthday, ${p.name}!\n\nHere are the greetings from your team on ${dateTxt(p)}:\n`;
  for (const g of list) t += `\n${g.from}:\n${g.text || '(sent a photo)'}${g.text && g.photo ? ' (with a photo)' : ''}\n`;
  return t + `\nWith warm wishes from all of us.`;
}
function takeFile(f) {
  $('err').textContent = ''; if (!f) return;
  if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { $('err').textContent = 'This file type is not supported. Choose a JPG, PNG or WebP photo.'; $('photo').value = ''; return; }
  if (f.size > MAX) { $('err').textContent = `This photo is ${(f.size/1048576).toFixed(1)} MB. The limit is 2 MB, so choose a smaller one.`; $('photo').value = ''; return; }
  if (photoUrl) URL.revokeObjectURL(photoUrl);
  photoFile = f; photoUrl = URL.createObjectURL(f); $('pImg').src = photoUrl; $('preview').hidden = false;
}

document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]'); if (o) { openBoard(o.dataset.open); return; }
  const c = e.target.closest('.chip'); if (c) { board = c.dataset.id; renderBoard(); return; }
  if (e.target.closest('#addBtn')) { resetForm(); fillFrom(); openModal('addModal'); return; }
  if (e.target.closest('#sumBtn')) { $('letter').textContent = summary(); $('copied').hidden = true; openModal('sumModal'); return; }
  if (e.target.closest('[data-close]') || e.target.classList.contains('overlay')) closeModal();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
$('backBtn').addEventListener('click', () => { fromAlbum = false; board = null; location.hash = '#album'; route(); });
$('tToday').addEventListener('click', () => { fromAlbum = false; board = null; if (location.hash !== '#album') setTimeout(route); });
$('tAlbum').addEventListener('click', () => { fromAlbum = false; if (location.hash === '#album') setTimeout(route); });
$('msg').addEventListener('input', () => { $('count').textContent = $('msg').value.length; });
$('photo').addEventListener('change', e => takeFile(e.target.files[0]));
const drop = $('drop');
['dragenter','dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave','drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', e => takeFile(e.dataTransfer.files[0]));
$('pDel').addEventListener('click', clearPhoto);

$('form').addEventListener('submit', async e => {
  e.preventDefault(); if (sending) return;
  const from = $('from').value, text = $('msg').value.trim(), p = byId(board);
  if (!from) { $('err').textContent = 'Choose your name first.'; return; }
  if (!text && !photoFile) { $('err').textContent = 'Write a message or add a photo.'; return; }
  realToday = ubToday();
  if (preview || p.date !== realToday) { $('err').textContent = "Greetings for this board are closed. They're open only on the birthday."; return; }
  const fromP = byName(from);
  if (greetings.some(g => g.to === p.id && g.from === from)) { $('err').textContent = `${from} has already posted a greeting for ${p.name}.`; return; }
  const btn = $('form').querySelector('.go'); sending = true; btn.disabled = true; btn.textContent = 'Posting…'; $('err').textContent = '';
  try {
    let photo_path = null;
    if (photoFile) {
      const ext = {'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[photoFile.type];
      photo_path = `${ALBUM}/${p.id}/${fromP.id}-${Date.now()}.${ext}`;
      const up = await sb.storage.from('photos').upload(photo_path, photoFile, {contentType: photoFile.type, upsert: false});
      if (up.error) throw {msg: 'The photo could not be uploaded. Try a smaller photo or post without one.'};
    }
    const ins = await sb.from('greetings').insert({album: ALBUM, to_id: p.id, from_id: fromP.id, message: text || null, photo_path}).select().single();
    if (ins.error) {
      if (ins.error.code === '23505') throw {msg: `${from} has already posted a greeting for ${p.name}.`};
      if (ins.error.code === '42501') throw {msg: "Greetings for this board are closed. They're open only on the birthday."};
      throw {msg: 'Your greeting was not posted. Check your connection and try again.'};
    }
    newId = String(ins.data.id);
    await loadGreetings();
    sending = false; closeModal(); confetti(); toast('Greeting posted');
  } catch (err) {
    $('err').textContent = err && err.msg ? err.msg : 'Your greeting was not posted. Check your connection and try again.';
  } finally { sending = false; btn.disabled = false; btn.textContent = 'Post greeting'; }
});
$('copyBtn').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(summary()); $('copied').textContent = 'Copied'; }
  catch (err) { const r = document.createRange(); r.selectNodeContents($('letter')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); $('copied').textContent = 'Text selected. Copy it manually.'; }
  $('copied').hidden = false;
});
window.addEventListener('hashchange', () => { if (location.hash !== '#album') fromAlbum = false; route(); });

async function loadGreetings() {
  const r = await sb.from('greetings').select('id,to_id,from_id,message,photo_path,created_at').eq('album', ALBUM).order('created_at');
  if (r.error) throw r.error;
  setGreetings(r.data || []);
}

route();
(async () => {
  if (!CFG.supabaseUrl || !CFG.supabaseAnonKey || /YOUR-/.test(CFG.supabaseUrl + CFG.supabaseAnonKey) || !window.supabase) { state = 'setup'; route(); return; }
  try {
    sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey);
    const pr = await sb.from('people').select('id,name,month,day');
    if (pr.error) throw pr.error;
    setPeople(pr.data || []);
    await loadGreetings();
    state = 'ok'; route();
    // Live updates: new greetings appear without reloading
    sb.channel('greetings-live').on('postgres_changes', {event: '*', schema: 'public', table: 'greetings'}, async () => {
      try { await loadGreetings(); rerender(); } catch (e) {}
    }).subscribe();
    // Fallback refresh every minute, and roll over to the next day at midnight
    setInterval(async () => {
      const t = ubToday();
      if (!preview && t !== realToday) { realToday = today = t; if (!fromAlbum) board = null; route(); }
      try { await loadGreetings(); rerender(); } catch (e) {}
    }, 60000);
  } catch (e) { errMsg = String((e && (e.message || e.code)) || e || '').slice(0, 160); console.error('Birthday Album:', e); state = 'error'; route(); }
})();
}
