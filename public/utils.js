// public/utils.js

/* small fetch helper that never hits the browser cache
   and safely handles empty 204 / 304 responses             */
window.fetchJSON = (url, opts = {}) =>
  fetch(url, { cache: 'no-store', ...opts })
    .then(r => (r.status === 204 || r.status === 304 ? {} : r.json()));

window.authHeader = t => (t ? { Authorization: `Bearer ${t}` } : {});

window.fmtDate = d =>
  d.length === 6
    ? `20${d.slice(0, 2)}-${d.slice(2, 4).padStart(2, '0')}-${d
        .slice(4)
        .padStart(2, '0')}`
    : d;
