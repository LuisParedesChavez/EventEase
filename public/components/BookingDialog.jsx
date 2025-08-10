// public/components/BookingDialog.jsx
function BookingDialog({ open, event, qty, setQty, type, setType, onBook }) {
  if (!open || !event) return null;

  return (
    <>
      <h2>Book a Ticket</h2>
      <form onSubmit={onBook}>
        <p>
          {event.name} – {fmtDate(event.date)}
        </p>
        <label>
          Number of tickets
          <input
            type="number"
            min="1"
            value={qty}
            onChange={e => setQty(+e.target.value)}
          />
        </label>
        <label>
          Ticket type
          <select value={type} onChange={e => setType(e.target.value)}>
            <option value="Regular">Regular</option>
            <option value="VIP">VIP</option>
          </select>
        </label>
        <button>Book Ticket</button>
      </form>
    </>
  );
}
