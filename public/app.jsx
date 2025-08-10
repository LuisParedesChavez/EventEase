// public/app.jsx
const { useState, useEffect } = React;

function App() {
  /* auth */
  const [token, setToken]     = useState(localStorage.getItem('token'));
  const [account, setAccount] = useState(null);

  /* messages */
  const [regMsg,   setRegMsg]   = useState('');
  const [loginMsg, setLoginMsg] = useState('');
  const [msg,      setMsg]      = useState('');

  /* data & UI state */
  const [events,   setEvents]   = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loc,      setLoc]      = useState('');
  const [bookOpen, setBookOpen] = useState(false);
  const [bookEvt,  setBookEvt]  = useState(null);
  const [qty,      setQty]      = useState(1);
  const [type,     setType]     = useState('Regular');

  useEffect(() => {
    if (!token) return;
    const payload = JSON.parse(atob(token.split('.')[1]));
    setAccount({ username: payload.username });
  }, [token]);

  const handleRegister = async e => {
    e.preventDefault();
    const u = e.target.user.value.trim();
    const p = e.target.pass.value.trim();
    if (p.length < 6) {
      setRegMsg('Password needs to be longer than 6 digits');
      return;
    }
    const r = await fetchJSON('/users/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: u, password: p })
    });
    setRegMsg(r.message || r.error);
  };

  const handleLogin = async e => {
    e.preventDefault();
    const u = e.target.user.value.trim();
    const p = e.target.pass.value.trim();
    const r = await fetchJSON('/users/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: u, password: p })
    });
    if (r.token) {
      localStorage.setItem('token', r.token);
      setToken(r.token);
      setAccount(r.user);
      setLoginMsg('');
      setMsg('');
    } else {
      setLoginMsg(
        r.error === 'Incorrect password'
          ? 'Invalid password'
          : r.error
      );
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setAccount(null);
    setBookings([]);
    setMsg('');
  };

  const handleSearch = async e => {
    e.preventDefault();
    setMsg('Searching…');
    const r = await fetchJSON(`/events?location=${encodeURIComponent(loc)}`);
    setEvents(r);
    setMsg(r.length ? '' : 'No events');
  };

  const handlePrefill = id => {
    const ev = events.find(e => e.id === id);
    if (!ev) return;
    setBookEvt(ev);
    setQty(1);
    setType('Regular');
    setBookOpen(true);
  };

  const handleBook = async e => {
    e.preventDefault();
    if (!token) return setMsg('Login required');
    const r = await fetchJSON('/tickets/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeader(token) },
      body: JSON.stringify({
        eventID: bookEvt.id,
        ticketType: type,
        quantity: qty
      })
    });
    if (r.bookingID) {
      setMsg('Booked');
      setBookOpen(false);
      loadBookings();
    } else setMsg(r.error);
  };

  const loadBookings = async () => {
    if (!token) return;
    const r = await fetchJSON('/users/me/bookings', {
      headers: authHeader(token)
    });
    setBookings(r.bookings || []);
  };

  useEffect(() => {
    if (token) loadBookings();
  }, [token]);

  return (
    <div id="app">
      <h1>EventEase</h1>

      {!account && (
        <AuthForms
          onRegister={handleRegister}
          onLogin={handleLogin}
          regMsg={regMsg}
          loginMsg={loginMsg}
        />
      )}

      {account && (
        <>
          <p>Logged in as <strong>{account.username}</strong></p>
          <button onClick={handleLogout}>Logout</button>
          <button onClick={loadBookings}>View My Bookings</button>
        </>
      )}

      <h2>Search Events by Location</h2>
      <form onSubmit={handleSearch}>
        <input
          value={loc}
          onChange={e => setLoc(e.target.value)}
          placeholder="Enter city"
        />
        <button>Search</button>
      </form>

      <ul>
        {events.map(ev => (
          <EventRow key={ev.id} ev={ev} onBook={handlePrefill} />
        ))}
      </ul>

      <BookingDialog
        open={bookOpen}
        event={bookEvt}
        qty={qty}
        setQty={setQty}
        type={type}
        setType={setType}
        onBook={handleBook}
      />

      <h2>My Bookings</h2>
      <ul>
        {bookings.map(b => (
          <li key={b.id}>
            {b.eventName} – {b.location} • {fmtDate(b.date)} • {b.ticketType} ×{b.quantity}
          </li>
        ))}
      </ul>

      <h2>Map</h2>
      <LeafletMap events={events} onBook={handlePrefill} />

      {msg && <p>{msg}</p>}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
