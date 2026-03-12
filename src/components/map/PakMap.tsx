// src/components/map/PakMap.tsx — Main Leaflet map component
import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, GeoJSON, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useMapStore, CITIES, PAKISTAN_CENTER, PAKISTAN_ZOOM } from '@/store/mapStore';
import { PAKISTAN_GEOJSON } from '@/data/pakistan-provinces';

// Fix Leaflet default icon issue with bundlers
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

L.Icon.Default.mergeOptions({
    iconUrl,
    iconRetinaUrl,
    shadowUrl,
});

// ─── City marker icon ───
function createCityIcon(isSelected: boolean) {
    return L.divIcon({
        className: 'city-marker',
        html: `
      <div style="
        width: ${isSelected ? '18px' : '12px'};
        height: ${isSelected ? '18px' : '12px'};
        background: ${isSelected ? '#00e676' : '#00c853'};
        border: 2px solid ${isSelected ? '#fff' : 'rgba(255,255,255,0.6)'};
        border-radius: 50%;
        box-shadow: 0 0 ${isSelected ? '16px' : '8px'} ${isSelected ? '#00e676' : '#00c853'}80;
        transition: all 0.3s ease;
      "></div>
    `,
        iconSize: [isSelected ? 18 : 12, isSelected ? 18 : 12],
        iconAnchor: [isSelected ? 9 : 6, isSelected ? 9 : 6],
    });
}

// ─── Province style ───
function provinceStyle(): L.PathOptions {
    return {
        fillColor: '#00c853',
        fillOpacity: 0.05,
        color: '#00c853',
        weight: 1.5,
        opacity: 0.4,
        dashArray: '4 4',
    };
}

// ─── Map view controller ───
function MapController() {
    const map = useMap();
    const center = useMapStore((s) => s.center);
    const zoom = useMapStore((s) => s.zoom);
    const prevCenter = useRef(center);
    const prevZoom = useRef(zoom);

    useEffect(() => {
        if (center !== prevCenter.current || zoom !== prevZoom.current) {
            map.flyTo(center, zoom, { duration: 1.2 });
            prevCenter.current = center;
            prevZoom.current = zoom;
        }
    }, [center, zoom, map]);

    return null;
}

export default function PakMap() {
    const selectedCity = useMapStore((s) => s.selectedCity);
    const selectCity = useMapStore((s) => s.selectCity);

    return (
        <MapContainer
            center={PAKISTAN_CENTER}
            zoom={PAKISTAN_ZOOM}
            className="w-full h-full"
            zoomControl={true}
            attributionControl={true}
            minZoom={4}
            maxZoom={18}
            maxBounds={[[15, 50], [45, 85]]}
        >
            {/* Dark map tiles — CartoDB dark_all */}
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                maxZoom={20}
            />

            {/* Pakistan province boundaries */}
            <GeoJSON
                data={PAKISTAN_GEOJSON}
                style={provinceStyle}
                onEachFeature={(feature, layer) => {
                    if (feature.properties?.name) {
                        layer.bindTooltip(feature.properties.name, {
                            permanent: false,
                            direction: 'center',
                            className: 'province-tooltip',
                        });
                    }
                }}
            />

            {/* City markers */}
            {CITIES.map((city) => (
                <Marker
                    key={city.id}
                    position={[city.lat, city.lon]}
                    icon={createCityIcon(selectedCity?.id === city.id)}
                    eventHandlers={{
                        click: () => selectCity(city),
                    }}
                >
                    <Popup>
                        <div style={{ color: '#e2e8f0', fontFamily: 'Inter, sans-serif' }}>
                            <strong style={{ fontSize: '14px' }}>{city.name}</strong>
                            <br />
                            <span style={{ color: '#94a3b8', fontSize: '12px' }}>
                                {city.province} · {city.lat.toFixed(2)}°N, {city.lon.toFixed(2)}°E
                            </span>
                        </div>
                    </Popup>
                </Marker>
            ))}

            {/* View controller for flyTo animations */}
            <MapController />
        </MapContainer>
    );
}
