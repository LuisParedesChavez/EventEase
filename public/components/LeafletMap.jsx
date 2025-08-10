// public/components/LeafletMap.jsx
function LeafletMap({ events, onBook }) {
  const mapRef = React.useRef(null);

  React.useEffect(() => {
    if (!mapRef.current) {
      mapRef.current = L.map('map').setView([51.5, -0.1], 5);
      L.tileLayer(
        'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        { attribution: '&copy; OpenStreetMap' }
      ).addTo(mapRef.current);
      mapRef.current._layerGroup = L.layerGroup().addTo(mapRef.current);
    }

    const layer = mapRef.current._layerGroup;
    layer.clearLayers();

    events.forEach(ev => {
      if (!ev.lat || !ev.lon) return;
      L.marker([ev.lat, ev.lon]).addTo(layer).bindPopup(
        `<strong>${ev.name}</strong><br>${fmtDate(ev.date)}<br>
         <button onclick="window.prefill(${ev.id})">Book</button>`
      );
    });

    window.prefill = onBook;
  }, [events, onBook]);

  return <div id="map"></div>;
}
