import React from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';

const MAPS_API_KEY = 'AIzaSyA-dgoKdKr6PtMmYi4piZFOFuXoJPr_w3A';

const DARK_MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#0f172a' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0f172a' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#94a3b8' }] },
  { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#cbd5e1' }] },
  { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#94a3b8' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#1e293b' }] },
  { featureType: 'poi.park', elementType: 'labels.text.fill', stylers: [{ color: '#475569' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1e293b' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#0f172a' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#64748b' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#334155' }] },
  { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#1e293b' }] },
  { featureType: 'transit', elementType: 'geometry', stylers: [{ color: '#1e293b' }] },
  { featureType: 'transit.station', elementType: 'labels.text.fill', stylers: [{ color: '#94a3b8' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0c1221' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#334155' }] },
];

const ICON_MAP = {
  hospital:    'https://maps.google.com/mapfiles/ms/icons/hospitals.png',
  ambulance:   'https://maps.google.com/mapfiles/ms/icons/cabs.png',
  water:       'https://maps.google.com/mapfiles/ms/icons/blue-dot.png',
  electricity: 'https://maps.google.com/mapfiles/ms/icons/yellow-dot.png',
};

const ALERT_ICON = 'https://maps.google.com/mapfiles/ms/icons/red-dot.png';

const MapContainer = ({ resources = [], alerts = [] }) => {
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: MAPS_API_KEY,
  });

  const [selected, setSelected] = React.useState(null);

  // Calculate a dynamic center from available coordinates
  const validResCoords = resources.filter(r => r.coordinates?.lat && r.coordinates?.lng);
  const center = validResCoords.length > 0
    ? { lat: validResCoords[0].coordinates.lat, lng: validResCoords[0].coordinates.lng }
    : { lat: 20.5937, lng: 78.9629 }; // Default: India

  if (!isLoaded) {
    return (
      <div className="w-full h-full bg-slate-900/80 animate-pulse rounded-2xl flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 border-4 border-sky-500/30 border-t-sky-500 rounded-full animate-spin" />
        <p className="text-slate-500 text-xs font-black uppercase tracking-widest">Loading Geospatial Engine...</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full rounded-2xl overflow-hidden border border-white/5 shadow-2xl">
      <GoogleMap
        mapContainerStyle={{ width: '100%', height: '100%' }}
        center={center}
        zoom={11}
        options={{
          styles: DARK_MAP_STYLE,
          disableDefaultUI: true,
          zoomControl: true,
          fullscreenControl: true,
        }}
      >
        {/* Resource Markers */}
        {resources.map(res =>
          res.coordinates?.lat && res.coordinates?.lng ? (
            <Marker
              key={res._id}
              position={{ lat: res.coordinates.lat, lng: res.coordinates.lng }}
              title={`${res.type.toUpperCase()}: ${res.location}`}
              icon={{ url: ICON_MAP[res.type] || ICON_MAP.water, scaledSize: new window.google.maps.Size(36, 36) }}
              onClick={() => setSelected({ ...res, kind: 'resource' })}
            />
          ) : null
        )}

        {/* Active Alert Markers */}
        {alerts.filter(a => a.status === 'active').map(alert =>
          alert.coordinates?.lat && alert.coordinates?.lng ? (
            <Marker
              key={alert._id}
              position={{ lat: alert.coordinates.lat, lng: alert.coordinates.lng }}
              title={alert.message}
              icon={{ url: ALERT_ICON, scaledSize: new window.google.maps.Size(36, 36) }}
              onClick={() => setSelected({ ...alert, kind: 'alert' })}
            />
          ) : null
        )}

        {/* InfoWindow */}
        {selected && (
          <InfoWindow
            position={
              selected.kind === 'resource'
                ? { lat: selected.coordinates.lat, lng: selected.coordinates.lng }
                : { lat: selected.coordinates.lat, lng: selected.coordinates.lng }
            }
            onCloseClick={() => setSelected(null)}
          >
            <div style={{ background: '#1e293b', padding: '12px', borderRadius: '8px', minWidth: '180px', color: '#f1f5f9' }}>
              {selected.kind === 'resource' ? (
                <>
                  <p style={{ fontWeight: 900, fontSize: '12px', textTransform: 'uppercase', color: '#38bdf8', marginBottom: '6px' }}>
                    {selected.type}
                  </p>
                  <p style={{ fontWeight: 700 }}>{selected.location}</p>
                  <p style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
                    ✅ Available: {selected.available} &nbsp; 🔴 Used: {selected.used}
                  </p>
                </>
              ) : (
                <>
                  <p style={{ fontWeight: 900, fontSize: '12px', textTransform: 'uppercase', color: '#f87171', marginBottom: '6px' }}>
                    ⚠ {selected.severity.toUpperCase()} ALERT
                  </p>
                  <p style={{ fontSize: '12px' }}>{selected.message}</p>
                  <p style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>{selected.location}</p>
                </>
              )}
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </div>
  );
};

export default React.memo(MapContainer);
