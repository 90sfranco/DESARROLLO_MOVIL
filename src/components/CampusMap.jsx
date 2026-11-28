import { useEffect, useMemo } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';

const DEFAULT_CENTER = [3.4516, -76.532];
const DEFAULT_ZOOM = 15;

function createCategoryIcon(categoria) {
  const key = categoria === 'Obstáculo'
    ? 'obstaculo'
    : categoria === 'Infraestructura'
      ? 'infraestructura'
      : 'otro';
  const letter = categoria ? categoria[0].toUpperCase() : 'R';

  return L.divIcon({
    className: '',
    html: `<div class="campus-pin campus-pin--${key}"><span>${letter}</span></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -26],
  });
}

const userLocationIcon = L.divIcon({
  className: '',
  html: '<div class="campus-pin campus-pin--user"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
  popupAnchor: [0, -10],
});

function MapViewportController({ userCoords }) {
  const map = useMap();

  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 150);
    return () => clearTimeout(timer);
  }, [map]);

  useEffect(() => {
    if (!userCoords) return;
    map.setView([userCoords.latitud, userCoords.longitud], 17, { animate: true });
  }, [map, userCoords]);

  return null;
}

function formatDate(isoString) {
  if (!isoString) return 'Sin fecha';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Sin fecha';
  return date.toLocaleString('es-CO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function CampusMap({ reportes, userCoords, weather }) {
  const iconsByCategory = useMemo(() => ({
    'Obstáculo': createCategoryIcon('Obstáculo'),
    Infraestructura: createCategoryIcon('Infraestructura'),
    Otro: createCategoryIcon('Otro'),
  }), []);

  return (
    <div className="map-frame">
      <MapContainer center={DEFAULT_CENTER} zoom={DEFAULT_ZOOM} scrollWheelZoom>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapViewportController userCoords={userCoords} />

        {userCoords && (
          <Marker
            position={[userCoords.latitud, userCoords.longitud]}
            icon={userLocationIcon}
          >
            <Popup>
              <div className="popup-content">
                <span className="popup-badge">Ubicación actual</span>
                <div className="popup-meta">
                  <span>Lat: {userCoords.latitud.toFixed(5)}</span>
                  <span>Lon: {userCoords.longitud.toFixed(5)}</span>
                  {weather && (
                    <>
                      <span>Temperatura: {weather.temperatura_c} °C</span>
                      <span>Humedad: {weather.humedad_pct} %</span>
                      <span>Elevación: {Math.round(weather.elevation)} m</span>
                    </>
                  )}
                </div>
              </div>
            </Popup>
          </Marker>
        )}

        {reportes.map((item) => (
          <Marker
            key={item.id}
            position={[item.latitud, item.longitud]}
            icon={iconsByCategory[item.categoria] || iconsByCategory.Otro}
          >
            <Popup>
              <div className="popup-content">
                <span className="popup-badge">{item.categoria}</span>
                <p className="popup-desc">{item.descripcion}</p>
                <div className="popup-meta">
                  <span>Fecha: {formatDate(item.created_at)}</span>
                  <span>Temperatura: {item.temperatura_c} °C</span>
                  <span>Humedad: {item.humedad_pct} % · Elevación: {Math.round(item.elevation)} m</span>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
