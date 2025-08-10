// public/components/EventRow.jsx
const { useState, useEffect } = React;

function EventRow({ ev, onBook }) {
  const [stock, setStock] = useState({ Regular: null, VIP: null });

  useEffect(() => {
    fetchJSON(`/tickets/${ev.id}`)
      .then(data => {
        const reg = data.find(t => t.ticketType.toLowerCase() === 'regular');
        const vip = data.find(t => t.ticketType.toLowerCase() === 'vip');
        setStock({
          Regular: reg ? reg.availability : 0,
          VIP: vip ? vip.availability : 0
        });
      })
      .catch(() => setStock({ Regular: 0, VIP: 0 }));
  }, [ev.id]);

  return (
    <li>
      <strong>{ev.name}</strong> – {ev.location} • {fmtDate(ev.date)}
      {stock.Regular !== null && stock.VIP !== null && (
        <span>
          {' '}
          (Available: {stock.VIP} VIP / {stock.Regular} Regular)
        </span>
      )}
      <button onClick={() => onBook(ev.id)}>Book</button>
    </li>
  );
}
