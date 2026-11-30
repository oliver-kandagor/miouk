// Memotic Calendar, the web front end. No build step and no network: the week is
// drawn from the student's own classes (kept in this browser) and its deadlines,
// and the academic dates come from Memotic's Kenyan calendar (data.js).
//
// A class repeats every week on its weekday; a deadline belongs to one date.
// Times are read and shown in the visitor's own zone (Africa/Nairobi for a
// student in Kenya), and the board marks the current day and hour.

const DAY_MS = 86_400_000;
const START_HOUR = 7;
const END_HOUR = 22;
const ROW_PX = 56;
const STORE = { classes: 'memotic.classes', deadlines: 'memotic.deadlines', theme: 'memotic.theme' };

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Course tints, 1–7, as in the app. */
const TINTS = ['--course-1', '--course-2', '--course-3', '--course-4', '--course-5', '--course-6', '--course-7'];

/* ---------- Dates ---------- */

const atMidnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d, n) => new Date(atMidnight(d).getTime() + n * DAY_MS);
/** 0 = Monday … 6 = Sunday. */
const weekdayOf = (d) => (d.getDay() + 6) % 7;
const mondayOf = (d) => addDays(d, -weekdayOf(d));
const keyOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const minutesOf = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
const clockOf = (minutes) => `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

function monthDay(date) {
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

/** "12 Jan – 16 Jan" or "12 Jan" for a one-day event. */
function rangeOf(event) {
  const start = new Date(`${event.start}T00:00:00`);
  const end = new Date(`${event.end}T00:00:00`);
  return keyOf(start) === keyOf(end) ? monthDay(start) : `${monthDay(start)} – ${monthDay(end)}`;
}

/* ---------- Kept data ---------- */

function seedClasses() {
  return [
    { id: 'c1', name: 'Introduction to Statistics', day: 0, start: '08:00', end: '09:40', room: 'Lab 2' },
    { id: 'c2', name: 'Academic Writing', day: 0, start: '14:00', end: '15:40', room: 'Online' },
    { id: 'c3', name: 'Microeconomics', day: 1, start: '10:00', end: '11:40', room: 'Hall B' },
    { id: 'c4', name: 'Introduction to Statistics', day: 2, start: '08:00', end: '09:40', room: 'Lab 2' },
    { id: 'c5', name: 'Programming Fundamentals', day: 2, start: '16:00', end: '17:40', room: 'Lab 4' },
    { id: 'c6', name: 'Microeconomics', day: 3, start: '13:00', end: '14:40', room: 'Hall B' },
    { id: 'c7', name: 'Programming Fundamentals', day: 4, start: '10:00', end: '11:40', room: 'Lab 4' },
  ];
}

/** Deadlines sit on real dates: the sample ones fall in the week open at first visit. */
function seedDeadlines() {
  const monday = mondayOf(new Date());
  return [
    { id: 'd1', title: 'CAT 2 — descriptive statistics', unit: 'Introduction to Statistics', date: keyOf(addDays(monday, 1)), time: '23:59' },
    { id: 'd2', title: 'Essay two — referencing', unit: 'Academic Writing', date: keyOf(addDays(monday, 3)), time: '20:00' },
    { id: 'd3', title: 'Assignment 3 — loops and lists', unit: 'Programming Fundamentals', date: keyOf(addDays(monday, 6)), time: '23:59' },
  ];
}

// Storage is optional: a page inside a sandboxed frame has no localStorage, and
// the board must still draw (changes then last for the visit only).
function readRaw(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeRaw(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* nothing to keep */
  }
}

function load(key, seed) {
  const raw = readRaw(key);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch {
      /* a broken value falls through to the seed */
    }
  }
  const value = seed();
  save(key, value);
  return value;
}

function save(key, value) {
  writeRaw(key, JSON.stringify(value));
}

const state = {
  classes: load(STORE.classes, seedClasses),
  deadlines: load(STORE.deadlines, seedDeadlines),
  weekStart: mondayOf(new Date()),
  hidden: new Set(),
  picked: null,
  editing: null,
  formDay: 0,
};

/** A class's tint, steady across reloads: its unit's place in the list. */
function tintFor(name) {
  const units = [...new Set(state.classes.map((c) => c.name))].sort();
  const index = units.indexOf(name);
  return TINTS[(index < 0 ? 0 : index) % TINTS.length];
}

const tintOf = (name) => tintFor(name);
const isShown = (name) => !state.hidden.has(name);

/* ---------- Rendering ---------- */

const el = (id) => document.getElementById(id);

function render() {
  renderChips();
  renderGrid();
  renderDetail();
  renderUpcoming();
  renderAcademic();
  renderUnits();
  renderSummary();
}

function renderSummary() {
  const days = weekDates();
  const blocks = weekBlocks();
  const units = new Set(state.classes.map((c) => c.name)).size;
  el('week-summary').textContent = `${monthDay(days[0])} – ${monthDay(days[6])} · ${blocks.length} ${blocks.length === 1 ? 'block' : 'blocks'} · ${units} ${units === 1 ? 'unit' : 'units'}`;
  el('units-summary').textContent = `${units} ${units === 1 ? 'unit' : 'units'} · ${state.classes.length} weekly ${state.classes.length === 1 ? 'class' : 'classes'}`;
}

function weekDates() {
  return Array.from({ length: 7 }, (_, i) => addDays(state.weekStart, i));
}

/** Every block of the week open now: classes on their weekday, deadlines on their date. */
function weekBlocks() {
  const out = [];
  for (const [day, date] of weekDates().entries()) {
    for (const c of state.classes) if (c.day === day && isShown(c.name)) out.push({ kind: 'class', day, date, id: c.id, title: c.name, unit: c.name, start: c.start, end: c.end, room: c.room });
    for (const d of state.deadlines) if (d.date === keyOf(date) && isShown(d.unit)) out.push({ kind: 'task', day, date, id: d.id, title: d.title, unit: d.unit, start: d.time, end: null, room: '' });
  }
  return out;
}

function renderChips() {
  const units = [...new Set(state.classes.map((c) => c.name))].sort();
  const box = el('unit-chips');
  box.replaceChildren(
    ...units.map((name) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip';
      chip.setAttribute('aria-pressed', String(isShown(name)));
      chip.style.color = isShown(name) ? `var(${tintOf(name)})` : '';
      const dot = document.createElement('span');
      dot.className = 'dot';
      chip.append(dot, document.createTextNode(name));
      chip.addEventListener('click', () => {
        if (isShown(name)) state.hidden.add(name);
        else state.hidden.delete(name);
        render();
      });
      return chip;
    }),
  );
}

function renderGrid() {
  const days = weekDates();
  const today = keyOf(new Date());

  // The hour gutter.
  const gutter = el('gutter');
  gutter.replaceChildren(
    ...Array.from({ length: END_HOUR - START_HOUR }, (_, i) => {
      const cell = document.createElement('div');
      cell.textContent = clockOf((START_HOUR + i) * 60);
      return cell;
    }),
  );

  const host = el('days');
  const fragment = document.createDocumentFragment();
  const blocks = weekBlocks();

  for (const [index, date] of days.entries()) {
    const head = document.createElement('div');
    head.className = `day-head${keyOf(date) === today ? ' today' : ''}`;
    head.innerHTML = `<span class="name">${SHORT[index]}</span><span class="num">${date.getDate()}</span>`;
    fragment.append(head);
  }

  for (const [index, date] of days.entries()) {
    const column = document.createElement('div');
    const isToday = keyOf(date) === today;
    column.className = `column${isToday ? ' today-col' : ''}`;
    column.style.height = `${(END_HOUR - START_HOUR) * ROW_PX}px`;
    column.setAttribute('aria-label', `${DAYS[index]} ${date.getDate()}`);

    for (const block of blocks.filter((b) => b.day === index)) {
      // A deadline at 23:59 has no end and sits outside the board: keep it in the last half hour.
      const from = Math.min(Math.max(START_HOUR * 60, minutesOf(block.start)), (END_HOUR - 1) * 60);
      const to = block.end ? Math.min(END_HOUR * 60, minutesOf(block.end)) : from + 40;
      const top = ((from - START_HOUR * 60) / 60) * ROW_PX;
      const height = Math.max(30, ((to - from) / 60) * ROW_PX - 4);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `slot block${block.kind === 'task' ? ' task' : ''}`;
      button.style.top = `${top + 2}px`;
      button.style.height = `${height}px`;
      button.style.setProperty('--block-bg', `color-mix(in oklab, var(${tintOf(block.unit)}) 22%, var(--surface))`);
      button.style.setProperty('--block-text', `color-mix(in oklab, var(${tintOf(block.unit)}) 62%, var(--text))`);
      button.setAttribute('aria-pressed', String(state.picked === block.id));
      // A short block shows its clock only; the full text lives in the detail panel.
      const clock = block.kind === 'task' ? `due ${block.start}` : block.start;
      button.title = `${block.title} · ${clock}`;
      button.innerHTML =
        height < 48
          ? `<span class="time">${clock}</span>`
          : `<span class="unit">${escapeHtml(block.title)}</span><span class="time">${clock}</span>`;
      button.addEventListener('click', () => {
        state.picked = state.picked === block.id ? null : block.id;
        render();
      });
      column.append(button);
    }
    fragment.append(column);
  }

  host.replaceChildren(fragment);

  // The now line, inside today's column only, and only while today is on the board.
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  const todayColumn = host.querySelector('.today-col');
  if (todayColumn && minutes >= START_HOUR * 60 && minutes <= END_HOUR * 60)
    todayColumn.style.setProperty('--now', `${((minutes - START_HOUR * 60) / 60) * ROW_PX}px`);
  else if (todayColumn) todayColumn.classList.remove('today-col');
}

function renderDetail() {
  const box = el('detail');
  const block = weekBlocks().find((b) => b.id === state.picked);
  if (!block) {
    box.innerHTML = '<p class="detail-empty">Nothing picked yet. Choose a class or a deadline in the grid.</p>';
    return;
  }
  const tint = tintOf(block.unit);
  const when = `${DAYS[block.day]} ${block.date.getDate()} ${block.date.toLocaleDateString(undefined, { month: 'long' })}`;
  box.innerHTML = `
    <div class="detail-top">
      <span class="detail-mark" style="background:color-mix(in oklab, var(${tint}) 22%, var(--surface));color:color-mix(in oklab, var(${tint}) 62%, var(--text))">${block.kind === 'class' ? initials(block.title) : '!'}</span>
      <div style="min-width:0">
        <h3>${escapeHtml(block.title)}</h3>
        <p>${when} · ${block.kind === 'class' ? `${block.start}–${block.end}` : `due ${block.start}`}</p>
      </div>
      <span class="tag">${block.kind === 'class' ? 'Class' : 'Due'}</span>
    </div>
    <div class="detail-row">
      <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.7" fill="none"/><path d="M12 7.5V12l3 2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" fill="none"/></svg>
      <span style="min-width:0;flex:1">${block.kind === 'class' ? `Room: ${escapeHtml(block.room) || 'not given'}` : `${escapeHtml(block.unit)} · hand in on SOMAS`}</span>
      ${block.kind === 'class' ? '<button type="button" class="ghost pill" id="edit-picked">Edit</button>' : ''}
    </div>`;
  const edit = el('edit-picked');
  if (edit)
    edit.addEventListener('click', () => {
      const cls = state.classes.find((c) => c.id === block.id);
      if (cls) openSheet(cls);
    });
}

function renderUpcoming() {
  const today = keyOf(new Date());
  const next = (window.ACADEMIC ?? []).filter((e) => e.end >= today).slice(0, 6);
  el('upcoming').replaceChildren(...next.map(academicRow));
  if (next.length === 0) el('upcoming').innerHTML = '<li class="detail-empty">No academic dates left in this calendar.</li>';
}

function renderAcademic() {
  el('academic-list').replaceChildren(...(window.ACADEMIC ?? []).map(academicRow));
}

/** One academic date: the title, then the range and what kind of date it is. */
function academicRow(e) {
  const li = document.createElement('li');
  const what = document.createElement('div');
  what.className = 'what';
  const title = document.createElement('span');
  title.className = 'title';
  title.textContent = e.title;
  if (e.estimated) {
    const mark = document.createElement('em');
    mark.className = 'estimate';
    mark.textContent = 'estimate';
    title.append(' ', mark);
  }
  const meta = document.createElement('span');
  meta.className = 'meta';
  const kind = document.createElement('span');
  kind.className = 'kind';
  kind.textContent = e.kind;
  meta.append(`${rangeOf(e)} · `, kind);
  what.append(title, meta);
  li.append(what);
  return li;
}

function renderUnits() {
  const byUnit = new Map();
  for (const c of state.classes) {
    if (!byUnit.has(c.name)) byUnit.set(c.name, []);
    byUnit.get(c.name).push(c);
  }
  const cards = [...byUnit.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([name, list]) => {
    const card = document.createElement('article');
    card.className = 'unit-card';
    const tint = `var(${tintOf(name)})`;
    card.innerHTML = `
      <div class="row"><h3>${escapeHtml(name)}</h3><span style="color:${tint};font-weight:700;font-size:12px">${initials(name)}</span></div>
      <div class="bar" style="background:${tint}"></div>
      <div class="hours">${list
        .sort((a, b) => a.day - b.day || a.start.localeCompare(b.start))
        .map((c) => `<span>${SHORT[c.day]} ${c.start}–${c.end}${c.room ? ` · ${escapeHtml(c.room)}` : ''}</span>`)
        .join('')}</div>`;
    const row = document.createElement('div');
    row.className = 'row';
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'ghost pill';
    edit.textContent = 'Change';
    edit.addEventListener('click', () => openSheet(list[0]));
    row.append(edit);
    card.append(row);
    return card;
  });
  el('units').replaceChildren(...cards);
  if (cards.length === 0) el('units').innerHTML = '<p class="detail-empty">No classes yet. Add the units you sit each week.</p>';
}

/* ---------- The class sheet ---------- */

function openSheet(cls = null) {
  state.editing = cls;
  state.formDay = cls ? cls.day : 0;
  el('sheet-title').textContent = cls ? 'Change this class' : 'Add a class';
  el('f-name').value = cls ? cls.name : '';
  el('f-start').value = cls ? cls.start : '08:00';
  el('f-end').value = cls ? cls.end : '10:00';
  el('f-room').value = cls ? cls.room : '';
  el('f-delete').hidden = !cls;
  el('f-error').hidden = true;
  renderDayChips();
  el('sheet').showModal();
  el('f-name').focus();
}

function renderDayChips() {
  el('f-days').replaceChildren(
    ...SHORT.map((label, index) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip';
      chip.textContent = label;
      chip.setAttribute('aria-pressed', String(state.formDay === index));
      if (state.formDay === index) chip.style.color = `var(${TINTS[0]})`;
      chip.addEventListener('click', () => {
        state.formDay = index;
        renderDayChips();
      });
      return chip;
    }),
  );
}

function submitSheet(event) {
  event.preventDefault();
  const name = el('f-name').value.trim();
  const start = el('f-start').value;
  const end = el('f-end').value;
  const room = el('f-room').value.trim();
  if (!name) return;
  if (minutesOf(end) <= minutesOf(start)) {
    el('f-error').hidden = false;
    return;
  }
  if (state.editing) Object.assign(state.editing, { name, day: state.formDay, start, end, room });
  else state.classes.push({ id: `c${Date.now().toString(36)}`, name, day: state.formDay, start, end, room });
  save(STORE.classes, state.classes);
  el('sheet').close();
  state.picked = null;
  render();
}

/* ---------- Helpers ---------- */

function initials(name) {
  const words = name.split(/\s+/).filter((w) => /^[a-z]/i.test(w));
  return words.length > 1 ? words.slice(0, 2).map((w) => w[0].toUpperCase()).join('') : name.slice(0, 2);
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

/* ---------- Wiring ---------- */

function selectTab(name) {
  for (const key of ['week', 'academic', 'units']) {
    el(`tab-${key}`).setAttribute('aria-selected', String(key === name));
    el(`panel-${key}`).hidden = key !== name;
  }
}

for (const key of ['week', 'academic', 'units']) el(`tab-${key}`).addEventListener('click', () => selectTab(key));

el('prev-week').addEventListener('click', () => {
  state.weekStart = addDays(state.weekStart, -7);
  state.picked = null;
  render();
});
el('next-week').addEventListener('click', () => {
  state.weekStart = addDays(state.weekStart, 7);
  state.picked = null;
  render();
});
el('this-week').addEventListener('click', () => {
  state.weekStart = mondayOf(new Date());
  state.picked = null;
  render();
});

el('add-class').addEventListener('click', () => openSheet(null));
el('add-class-2').addEventListener('click', () => openSheet(null));
el('f-cancel').addEventListener('click', () => el('sheet').close());
el('class-form').addEventListener('submit', submitSheet);
el('f-delete').addEventListener('click', () => {
  state.classes = state.classes.filter((c) => c !== state.editing);
  save(STORE.classes, state.classes);
  el('sheet').close();
  state.picked = null;
  render();
});

// Theme: the stored choice, else the system's.
const storedTheme = readRaw(STORE.theme);
if (storedTheme === 'light' || storedTheme === 'dark') document.documentElement.dataset.theme = storedTheme;
else document.documentElement.dataset.theme = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
el('theme').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  writeRaw(STORE.theme, next);
});

render();
// Times and the now line move on while the page stays open.
setInterval(renderGrid, 60_000);
