// public/script.js

/* global L */
const $ = id => document.getElementById(id);

/* auth state */
const auth = {
  token: localStorage.getItem('token') || null,
  set(t) {
    this.token = t;
    t ? localStorage.setItem('token', t) : localStorage.removeItem('token');
  }
};

/* element refs */
const ui = {
  regForm: $('registerForm'),
  regMsg:  $('regStatus'),
  logForm: $('loginForm'),
  logMsg:  $('loginStatus'),
  outBtn:  $('logoutBtn'),
  srchForm:$('searchForm'),
  list:    $('eventsList'),
  bookForm:$('bookingForm'),
  bookMsg: $('bookingStatus'),
  mineBtn: $('viewMyBookingsBtn'),
  mineList:$('myBookingsList')
};

let map, layer;

/* helpers */
function toggleAuth(on) {
  ui.outBtn.classList.toggle('hidden', !on);
  ui.mineBtn.classList.toggle('hidden', !on);
  ui.bookForm.classList.add('hidden');
  if (!on) {
    ui.logMsg.textContent = 'Logged out';
    ui.list.innerHTML = '';
    ui.mineList.innerHTML = '';
  }
}
toggleAuth(!!auth.token);

const json = r => r.json();
const hdr  = tok => ({
  headers: {
    'Content-Type': 'application/json',
    ...(tok ? { Authorization: `Bearer ${auth.token}` } : {})
  }
});
const req  = (m, body, tok) => ({ ...hdr(tok), method: m, body: JSON.stringify(body) });

const pad2 = n => n.padStart(2, '0');
const formatDate = d =>
  d.length === 6
    ? `20${d.slice(0, 2)}-${pad2(d.slice(2, 4))}-${pad2(d.slice(4))}`
    : d;

/* register */
ui.regForm.onsubmit = async e => {
  e.preventDefault();
  const u = $('regUsername').value.trim();
  const p = $('regPassword').value.trim();
  const r = await fetch('/users/register', req('POST', { username: u, password: p })).then(json);
  ui.regMsg.textContent = r.message || r.error;
  if (r.message) {
    $('loginUsername').value = u;
    $('loginPassword').value = p;
  }
};

/* login */
ui.logForm.onsubmit = async e => {
  e.preventDefault();
  const u = $('loginUsername').value.trim();
  const p = $('loginPassword').value.trim();
  const r = await fetch('/users/login', req('POST', { username: u, password: p })).then(json);
  if (r.token) {
    auth.set(r.token);
    ui.logMsg.textContent = `Hi, ${r.user.username}`;
    toggleAuth(true);
  } else ui.logMsg.textContent = r.error;
};

ui.outBtn.onclick = () => {
  auth.set(null);
  toggleAuth(false);
};

/* search */
ui.srchForm.onsubmit = async e => {
  e.preventDefault();
  ui.list.textContent = 'Loading…';
  try {
    const city = $('location').value.trim();
    const ev   = await fetch(`/events?location=${encodeURIComponent(city)}`).then(json);
    render(ev);
    draw(ev);
  } catch {
    ui.list.textContent = 'Search failed';
  }
};

/* list rendering – no inline ticket selector */
function render(ev) {
  if (!ev.length) return (ui.list.textContent = 'No events');
  ui.list.innerHTML = ev
    .map(
      e => `
      <li><strong>${e.name}</strong> – ${e.location} • ${formatDate(e.date)}
          <button onclick="prefill(${e.id})">Book</button>
      </li>`
    )
    .join('');
}

/* map markers keep their own selector */
function draw(ev) {
  if (!map) {
    map = L.map('map').setView([51.5, -0.1], 5);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);
    layer = L.layerGroup().addTo(map);
  }
  layer.clearLayers();
  ev.forEach(e => {
    if (!e.lat || !e.lon) return;
    L.marker([e.lat, e.lon])
      .addTo(layer)
      .bindPopup(`
        <strong>${e.name}</strong><br>${formatDate(e.date)}<br>
        Qty <input id="q${e.id}" type="number" value="1" min="1">
        <select id="t${e.id}">
          <option>Regular</option><option>VIP</option>
        </select><br>
        <button onclick="prefill(${e.id},
          document.getElementById('t${e.id}').value,
          +document.getElementById('q${e.id}').value)">Book</button>
      `);
  });
}

/* open booking form */
function prefill(id, type = 'Regular', qty = 1) {
  $('eventID').value   = id;
  $('ticketType').value = type;
  $('quantity').value   = qty;
  ui.bookForm.classList.remove('hidden');
  ui.bookMsg.textContent = '';
}

ui.bookForm.onsubmit = async e => {
  e.preventDefault();
  if (!auth.token) return (ui.bookMsg.textContent = 'Login required');

  const body = {
    eventID: +$('eventID').value,
    ticketType: $('ticketType').value,
    quantity: +$('quantity').value
  };
  const r = await fetch('/tickets/book', req('POST', body, true)).then(json);
  if (r.bookingID) {
    ui.bookMsg.textContent = 'Booked';
    loadMyBookings();
  } else ui.bookMsg.textContent = r.error;
};

/* load bookings */
async function loadMyBookings() {
  if (!auth.token) return;
  ui.mineList.textContent = 'Loading…';
  const r = await fetch('/users/me/bookings', hdr(true)).then(json);
  ui.mineList.innerHTML = r.bookings?.length
    ? r.bookings
        .map(
          b =>
            `<li>${b.eventName} – ${b.location} • ${formatDate(b.date)} • ${b.ticketType} ×${b.quantity}</li>`
        )
        .join('')
    : 'No bookings';
}
ui.mineBtn.onclick = loadMyBookings;

/* make prefill global for popup handlers */
window.prefill = prefill;
