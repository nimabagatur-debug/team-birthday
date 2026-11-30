// Team Birthday Album — front end (scrapbook design) with the Supabase backend
{
const CFG = window.ALBUM_CONFIG || {};
const ALBUM = String(CFG.album || '2027');
const START = ALBUM + '-01-01', END = ALBUM + '-12-31';
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const WD_FULL = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MONTH_COLORS = ['#8ab6d6','#b9a3d6','#8fb59a','#e9b949','#e8705f','#f0a35e','#e8705f','#e9b949','#d98a5f','#c27c5a','#8a9bd6','#8ab6d6'];
const MAX = 2 * 1024 * 1024;
const THANKS_DAYS = 7;                 // thank-you notes: from the birthday until 7 days after
const REVIEW_FROM = ALBUM + '-12-01';  // year in review and team awards appear from this date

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

/* ---------- helpers ---------- */
const $ = id => document.getElementById(id);
const app = $('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ubToday = () => new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Ulaanbaatar', year:'numeric', month:'2-digit', day:'2-digit'}).format(new Date());
const ubTime = iso => { try { return new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Ulaanbaatar', hour:'2-digit', minute:'2-digit'}).format(new Date(iso)); } catch (e) { return ''; } };
const dayNum = s => Date.UTC(+s.slice(0,4), +s.slice(5,7)-1, +s.slice(8,10)) / 864e5;
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const pad = n => String(n).padStart(2, '0');
const addDays = (s, n) => new Date(Date.UTC(+s.slice(0,4), +s.slice(5,7)-1, +s.slice(8,10)) + n * 864e5).toISOString().slice(0, 10);
const wdOf = s => new Date(s + 'T00:00:00Z').getUTCDay();
const fmtDate = s => `${MONTHS[+s.slice(5,7)-1]} ${+s.slice(8,10)}`;
const fmtFull = s => `${WD_FULL[wdOf(s)]}, ${fmtDate(s)}`;
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const gradient = h => `linear-gradient(135deg,hsl(${h} 65% 70%),hsl(${(h+40)%360} 60% 58%))`;

// Preview another day (view only): add ?preview=2027-04-20 to the address
const qp = new URLSearchParams(location.search).get('preview');
let realToday = ubToday();
let preview = /^\d{4}-\d{2}-\d{2}$/.test(qp || '');
let today = preview ? qp : realToday;

let holidays = new Set(), people = [], greetings = [], reactions = [], thanks = [], sb = null, state = 'loading', errMsg = '';
let photoFile = null, photoUrl = null, sticker = null, board = null, view = 'home', newId = null, sending = false, lastBalloons = null;
let me = null; try { me = localStorage.getItem('ba_me'); } catch (e) {}

const byName = n => people.find(p => p.name === n);
const byId = id => people.find(p => p.id === id);
const isWork = s => { const d = wdOf(s); return d !== 0 && d !== 6 && !holidays.has(s); };
// Greetings open on the birthday. If it falls on a weekend or public holiday, they open on the
// last working day before it and stay open until the first working day after it.
function setWindows() { for (const p of people) { let o = p.date, c = p.date, i = 0; while (!isWork(o) && i++ < 20) o = addDays(o, -1); i = 0; while (!isWork(c) && i++ < 20) c = addDays(c, 1); p.open = o; p.close = c; } }
const inWindow = (p, d) => d >= p.open && d <= p.close;
const status = p => today < p.open ? 'soon' : today > p.close ? 'done' : 'today';
const byPerson = id => greetings.filter(g => g.to === id).sort((a, b) => a.at < b.at ? 1 : -1); // newest first
const todays = () => people.filter(p => status(p) === 'today');
const daysTo = s => dayNum(s) - dayNum(today);
const av = p => `<span class="av" style="background:${gradient(p.hue ?? 30)}">${esc((p.name || '?')[0])}</span>`;
const reviewOpen = () => preview || today >= REVIEW_FROM;
const thanksOpen = p => !preview && dayNum(realToday) >= dayNum(p.date) && dayNum(realToday) - dayNum(p.date) <= THANKS_DAYS && realToday.slice(0, 4) === ALBUM;
const canPost = p => status(p) === 'today' && !preview && state === 'ok';

function setPeople(rows) {
  people = rows.map(r => ({id: String(r.id), name: String(r.name), m: +r.month, d: +r.day}))
    .filter(p => p.m >= 1 && p.m <= 12 && p.d >= 1 && p.d <= 31)
    .map(p => ({...p, date: `${ALBUM}-${pad(p.m)}-${pad(p.d)}`}))
    .sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.name.localeCompare(b.name));
  people.forEach((p, i) => { p.hue = (i * 37) % 360; });
  setWindows();
  if (me && !byId(me)) me = null;
}
function setGreetings(rows) {
  greetings = rows.map(r => {
    let url = null;
    if (r.photo_path) { const u = sb.storage.from('photos').getPublicUrl(r.photo_path).data.publicUrl; if (/^https:\/\//.test(u)) url = u; }
    return {id: String(r.id), to: String(r.to_id), fromId: String(r.from_id), from: (byId(String(r.from_id)) || {}).name || String(r.from_id), text: String(r.message || '').slice(0, 500), photo: url, sticker: STICKERS[r.sticker] ? r.sticker : null, at: String(r.created_at || '')};
  });
}
const setReactions = rows => { reactions = rows.map(r => ({g: String(r.greeting_id), by: String(r.reactor_id), e: String(r.emoji)})).filter(r => REACTS.some(x => x[0] === r.e)); };
const setThanks = rows => { thanks = rows.map(r => ({p: String(r.person_id), text: String(r.message || '').slice(0, 500), at: String(r.created_at || '')})); };

/* ---------- shared pieces ---------- */
function banner() {
  let t = '';
  if (state === 'setup') t = 'Setup needed: add your Supabase URL and key in config.js.';
  else if (state === 'error') t = 'Greetings could not be loaded. Check your connection and reload the page.' + (errMsg ? ' (' + errMsg + ')' : '');
  else if (preview) t = `Preview of ${today}. Posting is off in preview.`;
  $('banner').textContent = t; $('banner').hidden = !t;
}
function renderMe() {
  const p = byId(me);
  $('meBtn').innerHTML = p ? `${av(p)}<span>${esc(p.name)}</span>` : 'Who are you?';
  $('meBtn').setAttribute('aria-label', p ? `You are ${p.name}. Change` : 'Choose your name');
}
const polaroid = (p, caption) => `<div class="polaroid tape"><div class="photo" style="background:${gradient(p.hue)}">${esc(p.name[0])}</div><div class="caption">${caption}</div></div>`;

const io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold: .08});
function observeReveals() { document.querySelectorAll('.reveal:not(.in)').forEach((el, i) => { el.style.transitionDelay = (i % 3) * 80 + 'ms'; io.observe(el); }); }

/* ---------- HOME ---------- */
function renderHome() {
  view = 'home'; board = null; banner(); renderMe();
  if (state === 'loading') { app.innerHTML = '<p class="loading">Loading the album…</p>'; return; }
  const open = todays(), upcoming = people.filter(p => status(p) === 'soon').slice(0, 4);
  const pastCount = people.filter(p => status(p) === 'done').length;
  let hero;
  if (today < START) {
    const next = upcoming[0], d = dayNum(START) - dayNum(today);
    hero = `<section class="hero reveal">
      <div class="polaroid tape"><div class="photo" style="background:${gradient(10)}">🎂</div><div class="caption">January 1, ${ALBUM}</div></div>
      <div><span class="eyebrow">Opens January 1, ${ALBUM}</span><h1>Birthday Album of Transmission Team</h1>
        <p>From January 1 to December 31, ${ALBUM}, every colleague's birthday gets its own page here. Greetings open on each birthday, and by year end we'll have a full album. ${plural(d, 'day')} to go!</p>
        ${next ? `<div class="hero-actions"><a class="btn btn-ghost" href="#/p/${encodeURIComponent(next.id)}">First up: ${esc(next.name)}</a></div>` : ''}</div></section>`;
  } else if (open.length) {
    const p = open[0], n = byPerson(p.id).length;
    const text = !isWork(p.date) ? `Their birthday is ${fmtFull(p.date)}. It falls on a day off, so greetings are open until ${fmtDate(p.close)}.`
      : `Leave a warm wish! ${plural(n, 'greeting')} so far.`;
    const also = open.slice(1).map(o => `<a href="#/p/${encodeURIComponent(o.id)}">${esc(o.name)}</a>`).join(', ');
    hero = `<section class="hero reveal">${polaroid(p, fmtDate(p.date))}
      <div><span class="eyebrow">🎉 Birthday today</span><h1>${esc(p.name)}</h1><p>${text}</p>
        <div class="hero-actions">${canPost(p) ? `<a class="btn btn-primary" href="#/p/${encodeURIComponent(p.id)}/post">Leave a greeting ✍️</a>` : ''}<a class="btn btn-ghost" href="#/p/${encodeURIComponent(p.id)}">View board</a></div>
        ${also ? `<p class="also">Also today: ${also}</p>` : ''}</div></section>`;
  } else {
    const next = upcoming[0];
    hero = `<section class="hero reveal">
      <div class="polaroid tape"><div class="photo" style="background:${gradient(30)}">🎈</div><div class="caption">${fmtDate(today)}</div></div>
      <div><span class="eyebrow">Today</span><h1>${people.length && !next ? 'Every birthday celebrated' : 'No birthdays today'}</h1>
        <p>${next ? `Next up: <b>${esc(next.name)}</b>. Greetings open ${next.open === today ? 'today' : 'in ' + plural(daysTo(next.open), 'day')}.` : people.length ? `All boards in the ${ALBUM} album are complete. What a year! 💛` : ''}</p>
        ${next ? `<div class="hero-actions"><a class="btn btn-ghost" href="#/p/${encodeURIComponent(next.id)}">See ${esc(next.name)}'s board</a></div>` : ''}</div></section>`;
  }
  const stats = `<div class="stats reveal">
    <div class="stat"><b>${people.length}</b><span>colleagues</span></div>
    <div class="stat"><b>${greetings.length}</b><span>greetings</span></div>
    <div class="stat"><b>${pastCount}</b><span>birthdays celebrated</span></div></div>`;
  const yr = reviewOpen() && greetings.length ? `<section class="yr reveal"><div class="yrHead"><div><h2>Our ${ALBUM} in birthdays</h2><p>${plural(greetings.length, 'greeting')}, ${plural(greetings.filter(g => g.photo).length, 'photo')} and ${plural(reactions.length, 'reaction')} this year.</p></div><button class="btn btn-primary" id="playBtn">▶ Play year in review</button></div>${awardsHtml()}</section>` : '';
  const up = upcoming.length ? `<h2 class="section-title">Coming up</h2><div class="upcoming">${upcoming.map(p => {
    const d = daysTo(p.date);
    return `<a class="up-card reveal" href="#/p/${encodeURIComponent(p.id)}"><div class="avatar" style="background:${gradient(p.hue)}">${esc(p.name[0])}</div><div class="name">${esc(p.name)}</div><div class="when">${fmtDate(p.date)}</div><span class="pill">in ${plural(d, 'day')}</span></a>`;
  }).join('')}</div>` : '';
  const inAlbum = today.slice(0, 4) === ALBUM, curM = +today.slice(5, 7);
  const months = MONTHS.map((mName, mi) => {
    const list = people.filter(p => p.m === mi + 1);
    const items = list.map(p => {
      const s = status(p), n = byPerson(p.id).length;
      const meta = s === 'today' ? 'Open now 🎉' : s === 'done' ? `💌 ${n}` : plural(daysTo(p.date), 'day');
      return `<li class="is-${s}"><a href="#/p/${encodeURIComponent(p.id)}"><span class="date-chip">${p.d}</span><span class="m-name">${esc(p.name)}</span><span class="m-meta">${meta}</span></a></li>`;
    }).join('');
    return `<div class="month reveal${inAlbum && curM === mi + 1 ? ' current' : ''}" style="--mc:${MONTH_COLORS[mi]}"><h3>${mName}<small>${plural(list.length, 'birthday')}</small></h3>${list.length ? `<ul>${items}</ul>` : '<p class="none">No birthdays this month</p>'}</div>`;
  }).join('');
  app.innerHTML = hero + stats + yr + up + `<h2 class="section-title">The ${ALBUM} album</h2><div class="months">${months}</div>`;
  observeReveals();
}

/* ---------- PERSON BOARD ---------- */
function reactRow(g) {
  if (state !== 'ok') return '';
  return `<div class="reacts">${REACTS.map(([k, emo, name]) => {
    const list = reactions.filter(r => r.g === g.id && r.e === k), mine = !!me && list.some(r => r.by === me);
    return `<button class="rx" data-rx="${k}" data-g="${esc(g.id)}" aria-pressed="${mine}" aria-label="${name}${list.length ? ', ' + list.length : ''}">${emo}${list.length ? `<b>${list.length}</b>` : ''}</button>`;
  }).join('')}</div>`;
}
function cardHTML(g) {
  const f = byId(g.fromId) || {name: g.from, hue: 30};
  const badge = g.id === newId ? '<span class="new-badge">New</span>' : '';
  const msg = g.text ? `<p class="msg">${esc(g.text)}</p>` : '';
  const from = `<div class="from">${av(f)}<span><b>${esc(g.from)}</b><small>${esc(ubTime(g.at))}</small></span></div>`;
  if (g.photo) {
    const stk = g.sticker ? `<span class="stkBadge" aria-label="${STICKER_NAMES[g.sticker]} sticker">${STICKERS[g.sticker]}</span>` : '';
    return `<article class="g-card photo polaroid tape reveal">${badge}<div class="photo"><img src="${esc(g.photo)}" alt="Photo from ${esc(g.from)}" loading="lazy"></div>${stk}${msg}${from}${reactRow(g)}</article>`;
  }
  const stk = g.sticker ? `<div class="stkBig" aria-label="${STICKER_NAMES[g.sticker]} sticker">${STICKERS[g.sticker]}</div>` : '';
  const big = !g.sticker && g.text.length < 60;
  return `<article class="g-card text tape reveal${big ? ' big' : ''}">${badge}${stk}${msg}${from}${reactRow(g)}</article>`;
}

function renderPerson(p, toForm) {
  view = 'person'; board = p.id; banner(); renderMe();
  app.innerHTML = `<a class="back" href="#/">← Back to album</a>
    <section class="person-head reveal" id="pHead"></section>
    <div id="thanksBox"></div>
    <h2 class="section-title" id="wallTitle">Greeting wall <span class="count" id="wallCount"></span></h2>
    <div id="wallSec"></div>
    <div id="composeBox"></div>`;
  if (canPost(p)) { $('composeBox').innerHTML = composeHTML(p); setupForm(p); }
  refreshPerson();
  if (status(p) === 'today' && lastBalloons !== p.id + today) { lastBalloons = p.id + today; balloons(); }
  if (toForm && $('compose')) setTimeout(() => $('compose').scrollIntoView({behavior: reduceMotion() ? 'auto' : 'smooth'}), 120);
}

// Updates everything on the board except the form, so live updates never wipe what someone is typing
function refreshPerson() {
  const p = byId(board); if (!p) return;
  const s = status(p), list = byPerson(p.id), z = zodiacOf(p);
  const why = isWork(p.date) ? '' : holidays.has(p.date) ? 'a public holiday' : 'a weekend';
  const statusText = s === 'today' ? `🎉 Greetings open${p.close === today ? ' today' : ' until ' + fmtDate(p.close)}`
    : s === 'done' ? `💌 ${plural(list.length, 'greeting')} · board complete` : `⏳ ${plural(daysTo(p.date), 'day')} to go`;
  const note = why ? `<p class="note">The birthday falls on ${why}, so greetings are open from ${fmtFull(p.open)} to ${fmtFull(p.close)}.</p>` : '';
  let acts = '';
  if (canPost(p)) acts += `<a class="btn btn-primary" href="#compose" data-scroll="compose">Leave a greeting ✍️</a>`;
  if (me === p.id && thanksOpen(p) && state === 'ok' && !thanks.some(x => x.p === p.id)) acts += `<button class="btn btn-primary" id="thxBtn">💌 Say thank you</button>`;
  if (s !== 'soon' && list.length) acts += `<button class="btn btn-ghost" id="sumBtn">Make summary</button>`;
  $('pHead').innerHTML = `${polaroid(p, '🎂 ' + fmtDate(p.date))}
    <div><h1>${esc(p.name)}</h1><div class="person-date">${fmtFull(p.date)}</div>
      <div class="zodiac"><b aria-hidden="true">${z[2]}</b> ${z[3]}: ${z[4]}</div>
      <div><span class="status ${s}">${statusText}</span></div>${note}
      ${acts ? `<div class="actions">${acts}</div>` : ''}</div>`;

  const t = thanks.find(x => x.p === p.id);
  $('thanksBox').innerHTML = t && s !== 'soon' ? `<div class="thanks tape"><h3>💌 A thank-you from ${esc(p.name)}</h3><p>${esc(t.text)}</p><small>${esc(ubTime(t.at))}</small></div>` : '';

  $('wallCount').textContent = list.length;
  let wall;
  if (s === 'soon') wall = `<div class="empty"><div class="big">🎁</div><h3>This birthday hasn't come yet</h3><p>Greetings open on ${fmtFull(p.open)}.</p></div>`;
  else if (!list.length) wall = s === 'today'
    ? `<div class="empty"><div class="big">💌</div><h3>No greetings yet${canPost(p) ? ' — be the first!' : ''}</h3>${canPost(p) ? '<a class="btn btn-primary" href="#compose" data-scroll="compose">Leave a greeting</a>' : ''}</div>`
    : `<div class="empty"><div class="big">🍃</div><h3>No greetings were left on this day</h3></div>`;
  else wall = `<div class="wall">${list.map(cardHTML).join('')}</div>`;
  $('wallSec').innerHTML = wall;
  if ($('from')) fillFrom();
  observeReveals();
}

function composeHTML(p) {
  return `<section class="compose reveal" id="compose">
    <h2 class="section-title">✍️ Leave a greeting for ${esc(p.name)}</h2>
    <form id="form" novalidate>
      <div class="field"><label for="from">Your name</label><select id="from"></select></div>
      <div class="field"><label for="msg">Message</label><textarea id="msg" maxlength="500" placeholder="Write your birthday wish here…"></textarea>
        <div class="hint"><span>Text, a photo, a sticker, or all three</span><span><span id="count">0</span>/500</span></div></div>
      <div class="field"><span class="field-label">Sticker <span class="opt">(optional)</span></span><div class="stickers" id="stickerPick" role="radiogroup" aria-label="Sticker"></div></div>
      <div class="field"><span class="field-label">Photo <span class="opt">(optional)</span></span>
        <div class="upload" id="drop"><label class="btn btn-ghost" for="photo">📷 Choose photo</label><input type="file" id="photo" accept="image/jpeg,image/png,image/webp">
          <div class="preview" id="preview" hidden><img id="pImg" alt="Selected photo"><button type="button" id="pDel" aria-label="Remove photo">✕</button></div>
          <span class="hint">JPG, PNG or WebP, up to 2 MB</span></div></div>
      <div class="warn">⚠️ Posts can't be edited after you publish. One greeting per person.</div>
      <p class="error" id="err" role="alert"></p>
      <button class="btn btn-primary go" type="submit">Post greeting 🎉</button>
    </form></section>`;
}
function fillFrom() {
  const sel = $('from'), keep = sel.value, sent = new Set(byPerson(board).map(g => g.from));
  sel.innerHTML = '<option value="">Choose your name</option>' + people.filter(x => x.id !== board).slice().sort((a, b) => a.name.localeCompare(b.name))
    .map(x => `<option value="${esc(x.name)}" ${sent.has(x.name) ? 'disabled' : ''}>${esc(x.name)}${sent.has(x.name) ? ' (already posted)' : ''}</option>`).join('');
  const mine = byId(me);
  if (keep && !sent.has(keep)) sel.value = keep;
  else if (mine && mine.id !== board && !sent.has(mine.name)) sel.value = mine.name;
}
function renderStickerPick() {
  if (!$('stickerPick')) return;
  $('stickerPick').innerHTML = Object.keys(STICKERS).map(k => `<button type="button" class="stk" role="radio" data-stk="${k}" aria-checked="${sticker === k}" aria-label="${STICKER_NAMES[k]}">${STICKERS[k]}</button>`).join('');
}
function clearPhoto() { photoFile = null; if (photoUrl) URL.revokeObjectURL(photoUrl); photoUrl = null; if ($('photo')) { $('photo').value = ''; $('preview').hidden = true; } }
function takeFile(f) {
  $('err').textContent = ''; if (!f) return;
  if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { $('err').textContent = 'This file type is not supported. Choose a JPG, PNG or WebP photo.'; $('photo').value = ''; return; }
  if (f.size > MAX) { $('err').textContent = `This photo is ${(f.size/1048576).toFixed(1)} MB. The limit is 2 MB, so choose a smaller one.`; $('photo').value = ''; return; }
  if (photoUrl) URL.revokeObjectURL(photoUrl);
  photoFile = f; photoUrl = URL.createObjectURL(f); $('pImg').src = photoUrl; $('preview').hidden = false;
}
function setupForm(p) {
  sticker = null; clearPhoto(); renderStickerPick();
  $('msg').addEventListener('input', () => { $('count').textContent = $('msg').value.length; });
  $('photo').addEventListener('change', e => takeFile(e.target.files[0]));
  $('pDel').addEventListener('click', clearPhoto);
  const drop = $('drop');
  ['dragenter','dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave','drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', e => takeFile(e.dataTransfer.files[0]));
  $('form').addEventListener('submit', async e => {
    e.preventDefault(); if (sending) return;
    const from = $('from').value, text = $('msg').value.trim();
    if (!from) { $('err').textContent = 'Choose your name first.'; return; }
    if (!text && !photoFile && !sticker) { $('err').textContent = 'Write a message, add a photo, or pick a sticker.'; return; }
    realToday = ubToday();
    if (preview || !inWindow(p, realToday)) { $('err').textContent = 'Greetings for this board are closed right now.'; return; }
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
      if (!me) { me = fromP.id; try { localStorage.setItem('ba_me', me); } catch (e2) {} renderMe(); }
      await loadAll();
      $('msg').value = ''; $('count').textContent = '0'; clearPhoto(); sticker = null; renderStickerPick();
      refreshPerson();
      $('wallTitle').scrollIntoView({behavior: reduceMotion() ? 'auto' : 'smooth'});
      confetti(); toast('Your greeting has been posted 🎉');
    } catch (err) {
      $('err').textContent = err && err.msg ? err.msg : 'Your greeting was not posted. Check your connection and try again.';
    } finally { sending = false; btn.disabled = false; btn.textContent = 'Post greeting 🎉'; }
  });
}

/* ---------- team awards ---------- */
function awards() {
  const count = fn => { const m = {}; for (const x of fn) m[x] = (m[x] || 0) + 1; return Object.entries(m).filter(([k]) => byId(k)).sort((a, b) => b[1] - a[1] || byId(a[0]).name.localeCompare(byId(b[0]).name))[0]; };
  const firsts = people.map(p => byPerson(p.id).slice(-1)[0]).filter(Boolean).map(g => g.fromId);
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

/* ---------- reactions ---------- */
async function react(gid, key) {
  if (!me) { openMe(() => react(gid, key)); return; }
  if (reactions.some(r => r.g === gid && r.by === me && r.e === key)) { toast('You already reacted with this one'); return; }
  const g = greetings.find(x => x.id === gid); if (!g) return;
  if (g.fromId === me) { toast("You can't react to your own greeting"); return; }
  reactions.push({g: gid, by: me, e: key}); rerender();
  const r = await sb.from('reactions').insert({album: ALBUM, greeting_id: gid, reactor_id: me, emoji: key});
  if (r.error && r.error.code !== '23505') { reactions = reactions.filter(x => !(x.g === gid && x.by === me && x.e === key)); rerender(); toast('Reaction not saved. Try again.'); }
}

/* ---------- dialogs ---------- */
let lastFocus = null, meAfter = null;
function openModal(id) { lastFocus = document.activeElement; $(id).hidden = false; const f = $(id).querySelector('select,textarea,button.go'); if (f) f.focus(); }
function closeModal() { for (const m of document.querySelectorAll('.overlay')) m.hidden = true; if (lastFocus) lastFocus.focus(); }
function openMe(after) {
  meAfter = after || null;
  $('meSel').innerHTML = '<option value="">Choose your name</option>' + people.slice().sort((a, b) => a.name.localeCompare(b.name)).map(x => `<option value="${esc(x.id)}" ${x.id === me ? 'selected' : ''}>${esc(x.name)}</option>`).join('');
  openModal('meModal');
}
function summary() {
  const p = byId(board), list = byPerson(board).slice().reverse();
  let t = `Happy birthday, ${p.name}!\n\nHere are the greetings from your team on ${fmtFull(p.date)}, ${ALBUM}:\n`;
  for (const g of list) t += `\n${g.from}:\n${g.text || (g.photo ? '(sent a photo)' : '(sent a sticker)')}${g.text && g.photo ? ' (with a photo)' : ''}\n`;
  return t + `\nWith warm wishes from all of us.`;
}
let toastTimer;
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2800); }

/* ---------- celebrations ---------- */
const cvs = $('confetti'), ctx = cvs.getContext('2d');
let parts = [], raf = null;
function confetti() {
  if (reduceMotion()) return;
  cvs.width = innerWidth; cvs.height = innerHeight;
  const colors = ['#e8705f','#e9b949','#8fb59a','#8ab6d6','#b9a3d6'];
  for (let i = 0; i < 140; i++) parts.push({x: innerWidth/2 + (Math.random()-.5)*innerWidth*.7, y: -20 - Math.random()*innerHeight*.4, vx: (Math.random()-.5)*3, vy: 2 + Math.random()*2, w: 6 + Math.random()*6, h: 8 + Math.random()*8, r: Math.random()*6, vr: (Math.random()-.5)*.2, c: colors[i % colors.length]});
  if (!raf) tick();
}
function tick() {
  ctx.clearRect(0, 0, cvs.width, cvs.height);
  parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .03; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h); ctx.restore(); });
  parts = parts.filter(p => p.y < cvs.height + 30);
  raf = parts.length ? requestAnimationFrame(tick) : null;
}
// Balloons float up when a birthday board opens
function balloons() {
  if (reduceMotion()) return;
  const box = document.createElement('div'); box.className = 'balloons'; box.setAttribute('aria-hidden', 'true'); document.body.appendChild(box);
  const cols = ['#e8705f','#e9b949','#8ab6d6','#8fb59a','#b9a3d6','#f0a35e'];
  for (let i = 0; i < 14; i++) {
    const c = cols[i % cols.length], x = 3 + Math.random() * 90;
    box.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 70 140" style="left:${x}%"><path d="M35 82q-6 20 4 56" stroke="#999" stroke-width="1.5" fill="none"/><ellipse cx="35" cy="40" rx="28" ry="36" fill="${c}"/><path d="M30 76h10l-5 8z" fill="${c}"/><ellipse cx="25" cy="26" rx="7" ry="11" fill="#fff" opacity=".35"/></svg>`);
    const el = box.lastElementChild, drift = (Math.random() - .5) * 160;
    el.animate([{transform:'translate(0,0) rotate(-4deg)'},{transform:`translate(${drift/2}px,-${innerHeight*.6}px) rotate(5deg)`},{transform:`translate(${drift}px,-${innerHeight+220}px) rotate(-4deg)`}], {duration:5200+Math.random()*2600, delay:Math.random()*1400, easing:'ease-in', fill:'forwards'});
  }
  setTimeout(() => box.remove(), 9800);
}

/* ---------- year in review slideshow ---------- */
let rvSlides = [], rvI = 0, rvTimer = null, rvPaused = false;
const RV_MS = 6500;
function buildSlides() {
  const s = [];
  s.push(`<div class="slide center"><div><div class="date">Transmission Team</div><div class="big">Our ${ALBUM}<br>in birthdays</div><div class="stats2"><div><strong>${people.length}</strong>birthdays</div><div><strong>${greetings.length}</strong>greetings</div><div><strong>${greetings.filter(g => g.photo).length}</strong>photos</div><div><strong>${reactions.length}</strong>reactions</div></div></div></div>`);
  for (const p of people) {
    const list = byPerson(p.id).slice().reverse(); if (!list.length) continue;
    const quotes = list.filter(g => g.text).slice(0, 3).map(g => `<div class="q">${esc(g.text.length > 140 ? g.text.slice(0, 137) + '…' : g.text)}<b>${esc(g.from)}</b></div>`).join('');
    const pics = list.filter(g => g.photo).slice(0, 3).map(g => `<img src="${esc(g.photo)}" alt="">`).join('');
    const t = thanks.find(x => x.p === p.id);
    s.push(`<div class="slide"><div class="slidePol">${polaroid(p, fmtDate(p.date))}</div><div><div class="date">${fmtDate(p.date)}</div><h2>${esc(p.name)}</h2><p class="cnt">${plural(list.length, 'greeting')}</p>${quotes}${pics ? `<div class="photos">${pics}</div>` : ''}${t ? `<div class="q">💌 ${esc(t.text.length > 120 ? t.text.slice(0, 117) + '…' : t.text)}<b>${esc(p.name)}</b></div>` : ''}</div></div>`);
  }
  s.push(`<div class="slide center"><div><div class="big" style="font-size:clamp(40px,7vw,72px)">Team awards</div><div style="margin-top:24px;text-align:start">${awardsHtml()}</div></div></div>`);
  s.push(`<div class="slide center"><div><div class="big">Thank you, team!</div><p class="cnt" style="font-size:20px;margin-top:16px">See you in the ${+ALBUM + 1} album 🎂</p></div></div>`);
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

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const sc = e.target.closest('[data-scroll]'); if (sc) { e.preventDefault(); const t = $(sc.dataset.scroll); if (t) t.scrollIntoView({behavior: reduceMotion() ? 'auto' : 'smooth'}); return; }
  const rx = e.target.closest('[data-rx]'); if (rx) { if (state === 'ok') react(rx.dataset.g, rx.dataset.rx); return; }
  const st = e.target.closest('[data-stk]'); if (st) { sticker = sticker === st.dataset.stk ? null : st.dataset.stk; renderStickerPick(); return; }
  if (e.target.closest('#meBtn')) { openMe(); return; }
  if (e.target.closest('#playBtn')) { openReview(); return; }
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

/* ---------- routing: #/  (home)   #/p/<id>  (board)   #/p/<id>/post  (board + form) ---------- */
function route() {
  const m = location.hash.match(/^#\/p\/([^/]+)(\/post)?/);
  const p = m && byId(decodeURIComponent(m[1]));
  if (p && state !== 'loading') renderPerson(p, !!m[2]); else renderHome();
  scrollTo(0, 0);
}
const rerender = () => { if (view === 'person' && byId(board)) refreshPerson(); else renderHome(); };
window.addEventListener('hashchange', route);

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
    const live = async () => { try { await loadAll(); if ($('review').hidden) rerender(); } catch (e) {} };
    sb.channel('album-live')
      .on('postgres_changes', {event: '*', schema: 'public', table: 'greetings'}, live)
      .on('postgres_changes', {event: '*', schema: 'public', table: 'reactions'}, live)
      .on('postgres_changes', {event: '*', schema: 'public', table: 'thanks'}, live)
      .subscribe();
    // Fallback refresh every minute, and roll over to the next day at midnight
    setInterval(() => {
      const t = ubToday();
      if (!preview && t !== realToday) { realToday = today = t; route(); return; }
      live();
    }, 60000);
  } catch (e) { errMsg = String((e && (e.message || e.code)) || e || '').slice(0, 160); console.error('Birthday Album:', e); state = 'error'; route(); }
})();
}
