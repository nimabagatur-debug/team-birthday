// Team Birthday Album — front-end logic (Supabase version)
{
const CFG = window.ALBUM_CONFIG || {};
const ALBUM = String(CFG.album || '2027');
const START = ALBUM + '-01-01', END = ALBUM + '-12-31';
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const MAX = 2 * 1024 * 1024;
const THANKS_DAYS = 7; // the birthday person can post a thank-you note from the birthday until 7 days after
const REVIEW_FROM = ALBUM + '-12-01'; // year in review and team awards appear from this date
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

// Stickers (drawn in code, no image files needed)
const STICKERS = {
  cake: '<svg viewBox="0 0 64 64"><rect x="12" y="30" width="40" height="22" rx="5" fill="#ffb3c1"/><path d="M12 36q5 6 10 0t10 0 10 0 10 0v-4H12z" fill="#fff"/><rect x="12" y="46" width="40" height="6" rx="3" fill="#e8457c"/><rect x="30" y="18" width="4" height="12" rx="2" fill="#9cc0ff"/><path d="M32 8q5 6 0 10-5-4 0-10z" fill="#ffcf3f"/></svg>',
  balloons: '<svg viewBox="0 0 64 64"><path d="M22 40q-2 10 4 18M42 38q3 10-2 20" stroke="#888" stroke-width="1.5" fill="none"/><ellipse cx="22" cy="24" rx="11" ry="14" fill="#ff5a5f"/><ellipse cx="42" cy="22" rx="11" ry="14" fill="#2f6fe4"/><ellipse cx="18" cy="19" rx="3" ry="5" fill="#fff" opacity=".45"/><ellipse cx="38" cy="17" rx="3" ry="5" fill="#fff" opacity=".45"/></svg>',
  gift: '<svg viewBox="0 0 64 64"><rect x="10" y="26" width="44" height="30" rx="4" fill="#2bb673"/><rect x="8" y="20" width="48" height="10" rx="3" fill="#36c985"/><rect x="29" y="20" width="6" height="36" fill="#ffcf3f"/><path d="M32 20q-14-14-16-4 2 6 16 4zM32 20q14-14 16-4-2 6-16 4z" fill="#ffcf3f"/></svg>',
  hat: '<svg viewBox="0 0 64 64"><path d="M32 6 50 56H14z" fill="#9b5de5"/><path d="M26 22h12M22 34h20M18 46h28" stroke="#ffcf3f" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="6" r="5" fill="#ff5a5f"/><rect x="10" y="54" width="44" height="5" rx="2.5" fill="#ff9f1c"/></svg>',
  star: '<svg viewBox="0 0 64 64"><path d="M32 4l8 18 20 2-15 13 5 20-18-11-18 11 5-20L4 24l20-2z" fill="#ffcf3f" stroke="#f2a900" stroke-width="2" stroke-linejoin="round"/><circle cx="25" cy="32" r="2.5" fill="#5a3b00"/><circle cx="39" cy="32" r="2.5" fill="#5a3b00"/><path d="M26 39q6 5 12 0" stroke="#5a3b00" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>',
  heart: '<svg viewBox="0 0 64 64"><path d="M32 56S6 40 6 22a13 13 0 0 1 26-4 13 13 0 0 1 26 4c0 18-26 34-26 34z" fill="#e8457c"/><ellipse cx="20" cy="20" rx="5" ry="3" fill="#fff" opacity=".45" transform="rotate(-30 20 20)"/></svg>',
  trophy: '<svg viewBox="0 0 64 64"><path d="M18 8h28v14a14 14 0 0 1-28 0z" fill="#ffcf3f"/><path d="M18 12H8q0 14 12 14M46 12h10q0 14-12 14" stroke="#f2a900" stroke-width="4" fill="none"/><rect x="28" y="36" width="8" height="10" fill="#f2a900"/><rect x="18" y="46" width="28" height="10" rx="3" fill="#8a5a00"/><path d="M32 14l2 5h5l-4 3 2 5-5-3-5 3 2-5-4-3h5z" fill="#fff"/></svg>',
  flower: '<svg viewBox="0 0 64 64"><path d="M32 34v26" stroke="#2bb673" stroke-width="4"/><path d="M32 50q10-10 18-6-8 10-18 6z" fill="#2bb673"/><g fill="#ff9fbd"><circle cx="32" cy="14" r="9"/><circle cx="44" cy="24" r="9"/><circle cx="20" cy="24" r="9"/><circle cx="26" cy="37" r="9"/><circle cx="38" cy="37" r="9"/></g><circle cx="32" cy="27" r="7" fill="#ffcf3f"/></svg>'
};
const STICKER_NAMES = {cake:'Cake', balloons:'Balloons', gift:'Gift', hat:'Party hat', star:'Star', heart:'Heart', trophy:'Trophy', flower:'Flower'};
const REACTS = [['heart','❤️','Love'],['party','🎉','Celebrate'],['laugh','😂','Funny'],['clap','👏','Applause']];

// Star signs (western zodiac), by month and day
const ZODIAC = [
  [1,19,'♑','Capricorn','patient, hardworking and always reliable'],[2,18,'♒','Aquarius','an original thinker full of big ideas'],
  [3,20,'♓','Pisces','kind, creative and caring'],[4,19,'♈','Aries','bold, energetic and first to start'],
  [5,20,'♉','Taurus','steady, loyal and loves good food'],[6,20,'♊','Gemini','curious, chatty and quick to learn'],
  [7,22,'♋','Cancer','the caring heart of the team'],[8,22,'♌','Leo','confident, warm and born to lead'],
  [9,22,'♍','Virgo','careful, practical and great with details'],[10,22,'♎','Libra','fair, friendly and keeps the peace'],
  [11,21,'♏','Scorpio','focused, determined and loyal'],[12,21,'♐','Sagittarius','cheerful, adventurous and honest'],
  [12,31,'♑','Capricorn','patient, hardworking and always reliable']
];
const zodiacOf = p => ZODIAC.find(z => p.m < z[0] || (p.m === z[0] && p.d <= z[1]));

const pattern = () => {
  const b = '<ellipse rx="13" ry="16" fill="#fff" fill-opacity=".16"/><path d="M0 16 q-4 14 3 26" stroke="#fff" stroke-opacity=".16" stroke-width="1.5" fill="none"/>';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><g transform="translate(40 50)">${b}</g><g transform="translate(160 130) rotate(12)">${b}</g><g transform="translate(90 175) rotate(-10) scale(.8)">${b}</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};
document.documentElement.style.setProperty('--pat', pattern());

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ubToday = () => new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Ulaanbaatar', year:'numeric', month:'2-digit', day:'2-digit'}).format(new Date());
const ubTime = iso => { try { return new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Ulaanbaatar', hour:'2-digit', minute:'2-digit'}).format(new Date(iso)); } catch (e) { return ''; } };
const dayNum = s => Date.UTC(+s.slice(0,4), +s.slice(5,7)-1, +s.slice(8,10)) / 864e5;
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const label = {done:'Complete', today:'Open now', soon:'Coming soon'};
const WD = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const addDays = (s, n) => new Date(Date.UTC(+s.slice(0,4), +s.slice(5,7)-1, +s.slice(8,10)) + n * 864e5).toISOString().slice(0, 10);
const wdOf = s => WD[new Date(s + 'T00:00:00Z').getUTCDay()];
const shortDate = s => `${wdOf(s)} ${+s.slice(8,10)} ${MONTHS[+s.slice(5,7)-1].slice(0,3)}`;
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Preview another day (view only): add ?preview=2027-01-09 to the address
const qp = new URLSearchParams(location.search).get('preview');
let realToday = ubToday();
let preview = /^\d{4}-\d{2}-\d{2}$/.test(qp || '');
let today = preview ? qp : realToday;

let holidays = new Set(), people = [], greetings = [], reactions = [], thanks = [], sb = null, state = 'loading', errMsg = '';
let photoFile = null, photoUrl = null, sticker = null, board = null, fromAlbum = false, newId = null, sending = false, lastBalloons = null;
let me = null; try { me = localStorage.getItem('ba_me'); } catch (e) {}

const byName = n => people.find(p => p.name === n);
const byId = id => people.find(p => p.id === id);
const dateTxt = p => `${p.d} ${MONTHS[p.m-1]} ${ALBUM}`;
// Greetings open on the birthday. If it falls on a weekend or public holiday, they open on the
// last working day before it and stay open until the first working day after it.
const isWork = s => { const d = new Date(s + 'T00:00:00Z').getUTCDay(); return d !== 0 && d !== 6 && !holidays.has(s); };
function setWindows() { for (const p of people) { let o = p.date, c = p.date, i = 0; while (!isWork(o) && i++ < 20) o = addDays(o, -1); i = 0; while (!isWork(c) && i++ < 20) c = addDays(c, 1); p.open = o; p.close = c; } }
const inWindow = (p, d) => d >= p.open && d <= p.close;
const status = p => today < p.open ? 'soon' : today > p.close ? 'done' : 'today';
const byPerson = id => greetings.filter(g => g.to === id).sort((a, b) => a.at < b.at ? -1 : 1);
const todays = () => people.filter(p => status(p) === 'today');
const av = p => `<span class="av" style="background:${p.c}">${esc(p.name[0])}</span>`;
const meP = () => byId(me);
const plusIcon = '<svg viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="10" fill="currentColor"/><path d="M11 6v10M6 11h10" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>';
const reviewOpen = () => preview || today >= REVIEW_FROM;
const thanksOpen = p => !preview && dayNum(realToday) >= dayNum(p.date) && dayNum(realToday) - dayNum(p.date) <= THANKS_DAYS && realToday.slice(0, 4) === ALBUM;

function setPeople(rows) {
  people = rows.map(r => ({id: String(r.id), name: String(r.name), m: +r.month, d: +r.day}))
    .filter(p => p.m >= 1 && p.m <= 12 && p.d >= 1 && p.d <= 31)
    .map(p => ({...p, date: `${ALBUM}-${pad(p.m)}-${pad(p.d)}`}))
    .sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.name.localeCompare(b.name));
  people.forEach((p, i) => { p.t = CARDS[i % CARDS.length]; p.c = AVC[i % AVC.length]; });
  setWindows();
  if (me && !byId(me)) me = null;
}
function setGreetings(rows) {
  greetings = rows.map(r => {
    let url = null;
    if (r.photo_path) { const u = sb.storage.from('photos').getPublicUrl(r.photo_path).data.publicUrl; if (/^https:\/\//.test(u)) url = u; if (window.__pics && window.__pics[r.photo_path]) url = window.__pics[r.photo_path]; }
    return {id: String(r.id), to: String(r.to_id), fromId: String(r.from_id), from: (byId(String(r.from_id)) || {}).name || String(r.from_id), text: String(r.message || '').slice(0, 500), photo: url, sticker: STICKERS[r.sticker] ? r.sticker : null, at: String(r.created_at || '')};
  });
}
const setReactions = rows => { reactions = rows.map(r => ({g: String(r.greeting_id), by: String(r.reactor_id), e: String(r.emoji)})).filter(r => REACTS.some(x => x[0] === r.e)); };
const setThanks = rows => { thanks = rows.map(r => ({p: String(r.person_id), text: String(r.message || '').slice(0, 500), at: String(r.created_at || '')})); };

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

function renderMe() {
  const p = meP();
  $('meBtn').innerHTML = p ? `${av(p)}<span>${esc(p.name)}</span>` : 'Who are you?';
  $('meBtn').setAttribute('aria-label', p ? `You are ${p.name}. Change` : 'Choose your name');
}

function reactRow(g) {
  return `<div class="reacts">${REACTS.map(([k, emo, name]) => {
    const list = reactions.filter(r => r.g === g.id && r.e === k), mine = !!me && list.some(r => r.by === me);
    return `<button class="rx" data-rx="${k}" data-g="${esc(g.id)}" aria-pressed="${mine}" aria-label="${name}${list.length ? ', ' + list.length : ''}">${emo}${list.length ? `<b>${list.length}</b>` : ''}</button>`;
  }).join('')}</div>`;
}

function post(g) {
  const f = byName(g.from) || {name: g.from || '?', c: '#ddd'};
  const big = !g.photo && !g.sticker && g.text.length < 60;
  const img = g.photo ? `<img src="${esc(g.photo)}" alt="Photo from ${esc(g.from)}" loading="lazy">` : '';
  const stk = g.sticker ? (g.photo ? `<span class="stkBadge" aria-label="${STICKER_NAMES[g.sticker]} sticker">${STICKERS[g.sticker]}</span>` : `<div class="stkBig" aria-label="${STICKER_NAMES[g.sticker]} sticker">${STICKERS[g.sticker]}</div>`) : '';
  return `<article class="post${big ? ' big' : ''}${g.id === newId ? ' new' : ''}">${img}${stk}${g.text ? `<p class="msg">${esc(g.text)}</p>` : ''}<footer>${av(f)}<span><b>From ${esc(g.from)}</b><small>${esc(ubTime(g.at))}</small></span></footer>${state === 'ok' || window.__pics ? reactRow(g) : ''}</article>`;
}

function banner() {
  let t = '';
  if (state === 'setup') t = 'Setup needed: add your Supabase URL and key in config.js.';
  else if (state === 'error') t = 'Greetings could not be loaded. Check your connection and reload the page.' + (errMsg ? ' (' + errMsg + ')' : '');
  else if (preview) t = `Preview of ${today}. Posting is off in preview.`;
  $('banner').textContent = t; $('banner').hidden = !t;
}

function renderUpcoming() {
  const box = $('upcoming');
  const next = fromAlbum ? [] : people.filter(p => status(p) === 'soon').slice(0, 3);
  if (!next.length || state === 'loading') { box.hidden = true; box.innerHTML = ''; return; }
  box.hidden = false;
  box.innerHTML = `<h2>Coming up</h2><div class="upRow">${next.map(p => {
    const n = dayNum(p.date) - dayNum(today);
    return `<button class="upc" data-open="${esc(p.id)}" style="--theme:${p.t.accent}"><img src="${p.t.img}" alt="" style="object-position:${p.t.pos || 'center'}"><span><b>${esc(p.name)}</b><small>${p.d} ${MONTHS[p.m-1]}</small></span><span class="days">${n}<small>${n === 1 ? 'day' : 'days'}</small></span></button>`;
  }).join('')}</div>`;
}

function renderThanks(p) {
  const box = $('thanksBox'), t = p ? thanks.find(x => x.p === p.id) : null;
  if (!t || status(p) === 'soon') { box.hidden = true; box.innerHTML = ''; return; }
  box.hidden = false;
  box.innerHTML = `<h3>💌 A thank-you from ${esc(p.name)}</h3><p>${esc(t.text)}</p><small>${esc(ubTime(t.at))}</small>`;
}

function renderBoard() {
  banner(); renderMe();
  const ts = todays();
  $('backBtn').hidden = !fromAlbum;
  $('chips').innerHTML = !fromAlbum && ts.length > 1 ? ts.map(p => `<button class="chip" data-id="${esc(p.id)}" aria-pressed="${p.id === board}">${esc(p.name)}</button>`).join('') : '';
  $('boardNote').textContent = people.length ? `Album ${ALBUM}: ${plural(people.length, 'colleague')}. Greetings open on each birthday (Ulaanbaatar time), or from the working day before if it falls on a weekend or holiday.` : '';
  renderUpcoming();
  if (state === 'loading') { setTheme(null); $('ribbon').textContent = ''; $('bTitle').textContent = 'Loading…'; $('bSub').textContent = ''; $('zodiac').hidden = true; $('actions').innerHTML = ''; $('wallBox').innerHTML = ''; renderThanks(null); return; }
  if (!board) {
    const next = people.filter(p => status(p) === 'soon')[0];
    const last = people.filter(p => status(p) === 'done').slice(-1)[0];
    setTheme(next || last || null);
    const t = today.split('-');
    $('zodiac').hidden = true;
    $('ribbon').textContent = `Today is ${+t[2]} ${MONTHS[+t[1]-1]}`;
    $('bTitle').textContent = next ? `Next up: ${next.name}` : people.length ? 'Every birthday celebrated' : 'Birthday Album';
    $('bSub').textContent = next ? `${next.name}'s birthday is on ${shortDate(next.date)}. Greetings open ${next.open === next.date ? 'that day' : 'on ' + shortDate(next.open)}, in ${plural(dayNum(next.open) - dayNum(today), 'day')}.` : people.length ? `All boards in the ${ALBUM} album are complete.` : '';
    $('actions').innerHTML = (last ? `<button class="add" data-open="${esc(last.id)}">See ${esc(last.name)}'s board</button>` : '') + `<a class="sec2" href="#album">All boards</a>`;
    $('wallBox').innerHTML = '';
    renderThanks(null);
    return;
  }
  const p = byId(board), s = status(p), list = byPerson(p.id), z = zodiacOf(p);
  setTheme(p);
  const wide = p.open !== p.close;
  $('ribbon').textContent = s === 'today' && p.date === today ? `Today, ${p.d} ${MONTHS[p.m-1]}` : s === 'today' ? `Birthday on ${shortDate(p.date)}` : dateTxt(p);
  $('bTitle').textContent = p.name;
  $('zodiac').hidden = false;
  $('zodiac').innerHTML = `<b aria-hidden="true">${z[2]}</b> ${z[3]}: ${z[4]}`;
  const why = wide ? (isWork(p.date) ? '' : holidays.has(p.date) ? ' (the birthday is a public holiday)' : ' (the birthday is on a weekend)') : '';
  $('bSub').textContent = s === 'today' ? `${plural(list.length, 'greeting')} so far. ` + (p.close === today ? 'Add yours before midnight.' : `Greetings are open until ${shortDate(p.close)}${why}.`) : s === 'done' ? `${plural(list.length, 'greeting')} from the team. This board is complete.` : wide ? `Greetings open ${shortDate(p.open)} to ${shortDate(p.close)}${why}.` : 'This board opens on the birthday.';
  let a = '';
  if (s === 'today' && !preview && state === 'ok') a += `<button class="add" id="addBtn">${plusIcon}Add a greeting</button>`;
  if (me === p.id && thanksOpen(p) && state === 'ok' && !thanks.some(x => x.p === p.id)) a += `<button class="add" id="thxBtn">💌 Say thank you</button>`;
  if (s !== 'soon' && list.length) a += `<button class="sec2" id="sumBtn">Make summary</button>`;
  if (s === 'soon') a += `<span class="state">Greetings open on ${esc(shortDate(p.open))}</span>`;
  $('actions').innerHTML = a;
  renderThanks(p);
  $('wallBox').innerHTML = s === 'soon' ? '' : list.length ? `<div class="wall">${list.map(post).join('')}</div>` : `<div class="emptyWall">No greetings yet.${s === 'today' && !preview ? ' Be the first to add one!' : ''}</div>`;
  if (s === 'today' && lastBalloons !== p.id + today) { lastBalloons = p.id + today; balloons(); }
}

// Team awards, worked out from the greetings and reactions
function awards() {
  const count = fn => { const m = {}; for (const x of fn) m[x] = (m[x] || 0) + 1; return Object.entries(m).filter(([k]) => byId(k)).sort((a, b) => b[1] - a[1] || byId(a[0]).name.localeCompare(byId(b[0]).name))[0]; };
  const firsts = people.map(p => byPerson(p.id)[0]).filter(Boolean).map(g => g.fromId);
  const gById = Object.fromEntries(greetings.map(g => [g.id, g]));
  const list = [
    ['💌', 'Greeting champion', count(greetings.map(g => g.fromId)), 'greeting'],
    ['🐦', 'Early bird', count(firsts), 'first greeting'],
    ['📸', 'Team photographer', count(greetings.filter(g => g.photo).map(g => g.fromId)), 'photo'],
    ['⭐', 'Most loved greetings', count(reactions.map(r => gById[r.g] && gById[r.g].fromId).filter(Boolean)), 'reaction'],
    ['🎂', 'Biggest board', count(greetings.map(g => g.to)), 'greeting']
  ];
  return list.filter(x => x[2]).map(([ic, title, [id, n], unit]) => ({ic, title, p: byId(id), n, unit}));
}
const awardsHtml = () => { const a = awards(); return a.length ? `<div class="awards">${a.map(x => `<div class="award"><span class="ic" aria-hidden="true">${x.ic}</span><span><b>${x.title}</b><strong>${esc(x.p.name)}</strong><small>${plural(x.n, x.unit)}</small></span></div>`).join('')}</div>` : '<p>Awards appear once greetings are posted.</p>'; };

function renderAlbum() {
  renderMe();
  const done = people.filter(p => status(p) !== 'soon').length;
  $('progTxt').textContent = `${done} of ${people.length} boards done`;
  $('progBar').style.width = (people.length ? done / people.length * 100 : 0) + '%';
  $('albumNote').textContent = `Album runs from ${START} to ${END}.`;
  const yb = $('yearBox');
  if (reviewOpen() && state !== 'loading' && greetings.length) {
    yb.hidden = false;
    yb.innerHTML = `<div class="yrHead"><div><h2>Our ${ALBUM} in birthdays</h2><p>${plural(greetings.length, 'greeting')}, ${plural(greetings.filter(g => g.photo).length, 'photo')} and ${plural(reactions.length, 'reaction')} this year.${preview ? ' (Shown from 1 December.)' : ''}</p></div><button class="play" id="playBtn">▶ Play year in review</button></div>${awardsHtml()}`;
  } else { yb.hidden = true; yb.innerHTML = ''; }
  const cover = p => {
    const s = status(p), n = byPerson(p.id).length;
    return `<button class="cover cv-${s}" data-open="${esc(p.id)}" style="--theme:${p.t.accent}"><div class="art" style="--pageBg:${p.t.bg}"><img src="${p.t.img}" alt="" loading="lazy" style="object-position:${p.t.pos || 'center'}"></div><div class="info"><span><b>${esc(p.name)}</b>${esc(p.d + ' ' + MONTHS[p.m-1])}<small>${s === 'soon' ? 'Not open yet' : plural(n, 'greeting')}</small></span><span class="pill ${s}">${label[s]}</span></div></button>`;
  };
  if (state === 'loading') { $('monthNav').innerHTML = ''; $('covers').innerHTML = '<p>Loading…</p>'; return; }
  const curM = +today.slice(5, 7), inAlbum = today.slice(0, 4) === ALBUM;
  $('monthNav').innerHTML = MONTHS.map((mn, i) => {
    const n = people.filter(p => p.m === i + 1).length;
    return `<button class="mchip${inAlbum && i + 1 === curM ? ' now' : ''}" data-month="${i + 1}" ${n ? '' : 'disabled'}>${mn.slice(0, 3)}<small>${n}</small></button>`;
  }).join('');
  $('covers').innerHTML = MONTHS.map((mn, i) => {
    const ps = people.filter(p => p.m === i + 1);
    if (!ps.length) return '';
    const dn = ps.filter(p => status(p) !== 'soon').length;
    return `<section class="msec${inAlbum && i + 1 === curM ? ' now' : ''}" id="m${i + 1}"><header><h2>${mn}</h2><span>${plural(ps.length, 'birthday')}${dn ? ', ' + dn + ' done' : ''}</span></header><div class="mgrid">${ps.map(cover).join('')}</div></section>`;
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

// ----- Forms and dialogs -----
function fillFrom() {
  const p = byId(board); $('mTitle').textContent = 'Greeting for ' + p.name;
  const sent = new Set(byPerson(board).map(g => g.from));
  $('from').innerHTML = '<option value="">Choose your name</option>' + people.filter(x => x.id !== board).slice().sort((a, b) => a.name.localeCompare(b.name))
    .map(x => `<option value="${esc(x.name)}" ${sent.has(x.name) ? 'disabled' : ''} ${x.id === me && !sent.has(x.name) ? 'selected' : ''}>${esc(x.name)}${sent.has(x.name) ? ' (already posted)' : ''}</option>`).join('');
}
function renderStickerPick() {
  $('stickerPick').innerHTML = Object.keys(STICKERS).map(k => `<button type="button" class="stk" role="radio" data-stk="${k}" aria-checked="${sticker === k}" aria-label="${STICKER_NAMES[k]}">${STICKERS[k]}</button>`).join('');
}
let lastFocus = null;
function openModal(id) { lastFocus = document.activeElement; $(id).hidden = false; const f = $(id).querySelector('select,textarea,button.go'); if (f) f.focus(); }
function closeModal() { if (sending) return; for (const m of document.querySelectorAll('.overlay')) m.hidden = true; if (lastFocus) lastFocus.focus(); }
function clearPhoto() { photoFile = null; if (photoUrl) URL.revokeObjectURL(photoUrl); photoUrl = null; $('photo').value = ''; $('preview').hidden = true; }
function resetForm() { $('msg').value = ''; $('count').textContent = '0'; clearPhoto(); sticker = null; renderStickerPick(); $('err').textContent = ''; }
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
function openMe(after) {
  meAfter = after || null;
  $('meSel').innerHTML = '<option value="">Choose your name</option>' + people.slice().sort((a, b) => a.name.localeCompare(b.name)).map(x => `<option value="${esc(x.id)}" ${x.id === me ? 'selected' : ''}>${esc(x.name)}</option>`).join('');
  openModal('meModal');
}
let meAfter = null;

function confetti() {
  if (reduceMotion()) return;
  const box = document.createElement('div'); box.className = 'confetti'; document.body.appendChild(box);
  const cols = ['#ffcf3f','#ff5a5f','#9cc0ff','#2bb673','#ffffff','#e8457c'];
  for (let i = 0; i < 80; i++) {
    const c = document.createElement('i'); c.style.left = Math.random() * 100 + '%'; c.style.background = cols[i % cols.length]; box.appendChild(c);
    c.animate([{transform:'translateY(0) rotate(0)'},{transform:`translate(${(Math.random()-.5)*220}px,${innerHeight+60}px) rotate(${Math.random()*720}deg)`}], {duration:1800+Math.random()*1400, delay:Math.random()*300, easing:'cubic-bezier(.2,.6,.4,1)', fill:'forwards'});
  }
  setTimeout(() => box.remove(), 3600);
}
// Balloons float up when a birthday board opens
function balloons() {
  if (reduceMotion()) return;
  const box = document.createElement('div'); box.className = 'balloons'; box.setAttribute('aria-hidden', 'true'); document.body.appendChild(box);
  const cols = ['#ff5a5f','#ffcf3f','#2f6fe4','#2bb673','#e8457c','#9b5de5','#ff9f1c'];
  for (let i = 0; i < 16; i++) {
    const c = cols[i % cols.length], x = 3 + Math.random() * 90;
    box.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 70 140" style="left:${x}%"><path d="M35 82q-6 20 4 56" stroke="#999" stroke-width="1.5" fill="none"/><ellipse cx="35" cy="40" rx="28" ry="36" fill="${c}"/><path d="M30 76h10l-5 8z" fill="${c}"/><ellipse cx="25" cy="26" rx="7" ry="11" fill="#fff" opacity=".35"/></svg>`);
    const el = box.lastElementChild, drift = (Math.random() - .5) * 160;
    el.animate([{transform:'translate(0,0) rotate(-4deg)'},{transform:`translate(${drift/2}px,-${innerHeight*.6}px) rotate(5deg)`},{transform:`translate(${drift}px,-${innerHeight+220}px) rotate(-4deg)`}], {duration:5200+Math.random()*2600, delay:Math.random()*1400, easing:'ease-in', fill:'forwards'});
  }
  setTimeout(() => box.remove(), 9800);
}
function summary() {
  const p = byId(board), list = byPerson(board);
  let t = `Happy birthday, ${p.name}!\n\nHere are the greetings from your team on ${dateTxt(p)}:\n`;
  for (const g of list) t += `\n${g.from}:\n${g.text || (g.photo ? '(sent a photo)' : '(sent a sticker)')}${g.text && g.photo ? ' (with a photo)' : ''}\n`;
  return t + `\nWith warm wishes from all of us.`;
}
function takeFile(f) {
  $('err').textContent = ''; if (!f) return;
  if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { $('err').textContent = 'This file type is not supported. Choose a JPG, PNG or WebP photo.'; $('photo').value = ''; return; }
  if (f.size > MAX) { $('err').textContent = `This photo is ${(f.size/1048576).toFixed(1)} MB. The limit is 2 MB, so choose a smaller one.`; $('photo').value = ''; return; }
  if (photoUrl) URL.revokeObjectURL(photoUrl);
  photoFile = f; photoUrl = URL.createObjectURL(f); $('pImg').src = photoUrl; $('preview').hidden = false;
}

async function react(gid, key) {
  if (!me) { openMe(() => react(gid, key)); return; }
  if (reactions.some(r => r.g === gid && r.by === me && r.e === key)) { toast('You already reacted with this one'); return; }
  const g = greetings.find(x => x.id === gid); if (!g) return;
  if (g.fromId === me) { toast("You can't react to your own greeting"); return; }
  reactions.push({g: gid, by: me, e: key}); rerender();
  const r = await sb.from('reactions').insert({album: ALBUM, greeting_id: gid, reactor_id: me, emoji: key});
  if (r.error && r.error.code !== '23505') { reactions = reactions.filter(x => !(x.g === gid && x.by === me && x.e === key)); rerender(); toast('Reaction not saved. Try again.'); }
}

// ----- Year in review slideshow -----
let rvSlides = [], rvI = 0, rvTimer = null, rvPaused = false;
const RV_MS = 6500;
function buildSlides() {
  const s = [];
  s.push(`<div class="slide center"><div><div class="date">Mobicom Transmission Network Team</div><div class="big">Our ${ALBUM}<br>in birthdays</div><div class="stats"><div><strong>${people.length}</strong>birthdays</div><div><strong>${greetings.length}</strong>greetings</div><div><strong>${greetings.filter(g => g.photo).length}</strong>photos</div><div><strong>${reactions.length}</strong>reactions</div></div></div></div>`);
  for (const p of people) {
    const list = byPerson(p.id); if (!list.length) continue;
    const quotes = list.filter(g => g.text).slice(0, 3).map(g => `<div class="q">${esc(g.text.length > 140 ? g.text.slice(0, 137) + '…' : g.text)}<b>${esc(g.from)}</b></div>`).join('');
    const pics = list.filter(g => g.photo).slice(0, 3).map(g => `<img src="${esc(g.photo)}" alt="">`).join('');
    const t = thanks.find(x => x.p === p.id);
    s.push(`<div class="slide"><img class="card" src="${p.t.img}" alt=""><div><div class="date">${p.d} ${MONTHS[p.m-1]}</div><h2>${esc(p.name)}</h2><p style="color:#c9cfe6;font-weight:700;margin:6px 0 0">${plural(list.length, 'greeting')}</p>${quotes}${pics ? `<div class="photos">${pics}</div>` : ''}${t ? `<div class="q">💌 ${esc(t.text.length > 120 ? t.text.slice(0, 117) + '…' : t.text)}<b>${esc(p.name)}</b></div>` : ''}</div></div>`);
  }
  s.push(`<div class="slide center"><div><div class="big" style="font-size:clamp(32px,6vw,60px)">Team awards</div><div style="margin-top:24px;text-align:start">${awardsHtml()}</div></div></div>`);
  s.push(`<div class="slide center"><div><div class="big">Thank you, team!</div><p style="font-size:20px;color:#c9cfe6;margin-top:16px">See you in the ${+ALBUM + 1} album 🎂</p></div></div>`);
  return s;
}
function showSlide(i) {
  rvI = (i + rvSlides.length) % rvSlides.length;
  $('rvStage').innerHTML = rvSlides[rvI];
  $('rvCount').textContent = `${rvI + 1} / ${rvSlides.length}`;
  const bar = $('rvProg'); bar.getAnimations().forEach(a => a.cancel()); bar.style.width = '0';
  clearTimeout(rvTimer);
  if (!rvPaused) {
    if (!reduceMotion()) bar.animate([{width:'0%'},{width:'100%'}], {duration: RV_MS, fill:'forwards'});
    rvTimer = setTimeout(() => { if (rvI < rvSlides.length - 1) showSlide(rvI + 1); else { rvPaused = true; $('rvPlay').textContent = 'Play'; } }, RV_MS);
  }
}
function openReview() { rvSlides = buildSlides(); rvPaused = false; $('rvPlay').textContent = 'Pause'; $('review').hidden = false; document.body.style.overflow = 'hidden'; showSlide(0); $('rvNext').focus(); }
function closeReview() { clearTimeout(rvTimer); $('review').hidden = true; document.body.style.overflow = ''; }
$('rvPrev').addEventListener('click', () => showSlide(rvI - 1));
$('rvNext').addEventListener('click', () => showSlide(rvI + 1));
$('rvPlay').addEventListener('click', () => { rvPaused = !rvPaused; $('rvPlay').textContent = rvPaused ? 'Play' : 'Pause'; showSlide(rvI); });
$('rvClose').addEventListener('click', closeReview);

// ----- Events -----
document.addEventListener('click', e => {
  const mc = e.target.closest('[data-month]'); if (mc) { const sec = $('m' + mc.dataset.month); if (sec) sec.scrollIntoView({behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start'}); return; }
  const o = e.target.closest('[data-open]'); if (o) { openBoard(o.dataset.open); return; }
  const c = e.target.closest('.chip'); if (c) { board = c.dataset.id; renderBoard(); return; }
  const rx = e.target.closest('[data-rx]'); if (rx) { if (state === 'ok' || window.__pics) react(rx.dataset.g, rx.dataset.rx); return; }
  const st = e.target.closest('[data-stk]'); if (st) { sticker = sticker === st.dataset.stk ? null : st.dataset.stk; renderStickerPick(); return; }
  if (e.target.closest('#meBtn')) { openMe(); return; }
  if (e.target.closest('#playBtn')) { openReview(); return; }
  if (e.target.closest('#addBtn')) { resetForm(); fillFrom(); openModal('addModal'); return; }
  if (e.target.closest('#thxBtn')) { $('thxMsg').value = ''; $('thxErr').textContent = ''; openModal('thxModal'); return; }
  if (e.target.closest('#sumBtn')) { $('letter').textContent = summary(); $('copied').hidden = true; openModal('sumModal'); return; }
  if (e.target.closest('[data-close]') || e.target.classList.contains('overlay')) closeModal();
});
document.addEventListener('keydown', e => {
  if (!$('review').hidden) { if (e.key === 'Escape') closeReview(); else if (e.key === 'ArrowRight') showSlide(rvI + 1); else if (e.key === 'ArrowLeft') showSlide(rvI - 1); return; }
  if (e.key === 'Escape') closeModal();
});
$('meSave').addEventListener('click', () => {
  const v = $('meSel').value; if (!v) { $('meSel').focus(); return; }
  me = v; try { localStorage.setItem('ba_me', v); } catch (e) {}
  closeModal(); rerender(); toast(`Hi, ${byId(v).name}!`);
  if (meAfter) { const f = meAfter; meAfter = null; f(); }
});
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
  if (!text && !photoFile && !sticker) { $('err').textContent = 'Write a message, add a photo, or pick a sticker.'; return; }
  realToday = ubToday();
  if (preview || !inWindow(p, realToday)) { $('err').textContent = "Greetings for this board are closed right now."; return; }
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
    const ins = await sb.from('greetings').insert({album: ALBUM, to_id: p.id, from_id: fromP.id, message: text || null, photo_path, sticker}).select().single();
    if (ins.error) {
      if (ins.error.code === '23505') throw {msg: `${from} has already posted a greeting for ${p.name}.`};
      if (ins.error.code === '42501') throw {msg: 'Greetings for this board are closed right now.'};
      throw {msg: 'Your greeting was not posted. Check your connection and try again.'};
    }
    newId = String(ins.data.id);
    if (!me) { me = fromP.id; try { localStorage.setItem('ba_me', me); } catch (e2) {} }
    await loadAll();
    sending = false; closeModal(); rerender(); confetti(); toast('Greeting posted');
  } catch (err) {
    $('err').textContent = err && err.msg ? err.msg : 'Your greeting was not posted. Check your connection and try again.';
  } finally { sending = false; btn.disabled = false; btn.textContent = 'Post greeting'; }
});

$('thxForm').addEventListener('submit', async e => {
  e.preventDefault(); if (sending) return;
  const text = $('thxMsg').value.trim(), p = byId(board);
  if (!text) { $('thxErr').textContent = 'Write a short note first.'; return; }
  if (me !== p.id || !thanksOpen(p)) { $('thxErr').textContent = 'Thank-you notes are open for 7 days after your birthday.'; return; }
  const btn = $('thxForm').querySelector('.go'); sending = true; btn.disabled = true; btn.textContent = 'Posting…';
  try {
    const r = await sb.from('thanks').insert({album: ALBUM, person_id: p.id, message: text});
    if (r.error) throw {msg: r.error.code === '23505' ? 'A thank-you note has already been posted for this board.' : r.error.code === '42501' ? 'Thank-you notes are open for 7 days after your birthday.' : 'Your note was not posted. Try again.'};
    await loadAll();
    sending = false; closeModal(); rerender(); confetti(); toast('Thank-you posted');
  } catch (err) { $('thxErr').textContent = err.msg || 'Your note was not posted. Try again.'; }
  finally { sending = false; btn.disabled = false; btn.textContent = 'Post thank-you'; }
});

$('copyBtn').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(summary()); $('copied').textContent = 'Copied'; }
  catch (err) { const r = document.createRange(); r.selectNodeContents($('letter')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); $('copied').textContent = 'Text selected. Copy it manually.'; }
  $('copied').hidden = false;
});
window.addEventListener('hashchange', () => { if (location.hash !== '#album') fromAlbum = false; route(); });

async function loadAll() {
  const [g, r, t] = await Promise.all([
    sb.from('greetings').select('id,to_id,from_id,message,photo_path,sticker,created_at').eq('album', ALBUM).order('created_at'),
    sb.from('reactions').select('greeting_id,reactor_id,emoji').eq('album', ALBUM),
    sb.from('thanks').select('person_id,message,created_at').eq('album', ALBUM)
  ]);
  if (g.error) throw g.error;
  setGreetings(g.data || []);
  setReactions(r.error ? [] : r.data || []);
  setThanks(t.error ? [] : t.data || []);
}

renderStickerPick();
window.__setDay = d => { today = d; preview = true; board = null; fromAlbum = false; route(); };
if (window.PREVIEW_DAY) { today = window.PREVIEW_DAY; preview = true; }
route();
(async () => {
  if (!CFG.supabaseUrl || !CFG.supabaseAnonKey || /YOUR-/.test(CFG.supabaseUrl + CFG.supabaseAnonKey) || !window.supabase) { state = 'setup'; route(); return; }
  try {
    sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey);
    const [pr, hr] = await Promise.all([sb.from('people').select('id,name,month,day'), sb.from('holidays').select('day')]);
    if (pr.error) throw pr.error;
    holidays = new Set(hr.error ? [] : (hr.data || []).map(h => String(h.day).slice(0, 10)));
    setPeople(pr.data || []);
    await loadAll();
    state = 'ok'; route();
    // Live updates: new greetings, reactions and thank-yous appear without reloading
    const live = async () => { try { await loadAll(); rerender(); } catch (e) {} };
    sb.channel('album-live')
      .on('postgres_changes', {event: '*', schema: 'public', table: 'greetings'}, live)
      .on('postgres_changes', {event: '*', schema: 'public', table: 'reactions'}, live)
      .on('postgres_changes', {event: '*', schema: 'public', table: 'thanks'}, live)
      .subscribe();
    // Fallback refresh every minute, and roll over to the next day at midnight
    setInterval(async () => {
      const t = ubToday();
      if (!preview && t !== realToday) { realToday = today = t; if (!fromAlbum) board = null; route(); }
      if ($('review').hidden) live();
    }, 60000);
  } catch (e) { errMsg = String((e && (e.message || e.code)) || e || '').slice(0, 160); console.error('Birthday Album:', e); state = 'error'; route(); }
})();
}
