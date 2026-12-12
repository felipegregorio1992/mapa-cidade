'use client';

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { TouristSpot } from '@/types';
import { categoryColors, categoryLabels } from '@/data/spots';
import { useStore } from '@/store/useStore';
import { Navigation, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import 'leaflet/dist/leaflet.css';

// Fix default marker icon
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// SVG paths para cada categoria (Lucide-compatible paths)
const categoryIconPaths: Record<string, string> = {
  // Waves
  praia: '<path stroke="white" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><path stroke="white" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M2 12c.6.5 1.2 1 2.5 1C7 13 7 11 9.5 11s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/>',
  // Palette
  cultural: '<circle cx="13.5" cy="6.5" r=".5" fill="white"/><circle cx="17.5" cy="10.5" r=".5" fill="white"/><circle cx="8.5" cy="7.5" r=".5" fill="white"/><circle cx="6.5" cy="12.5" r=".5" fill="white"/><path stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
  // Landmark
  historico: '<path stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M3 22h18M6 18V11M10 18V11M14 18V11M18 18V11M4 11l8-7 8 7M12 2v2"/>',
  // TreePine
  ecologico: '<path stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" d="m17 14 3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14l-1.9-2.1a1 1 0 0 1 .7-1.7h1.3L5.4 7.6A1 1 0 0 1 6.3 6H8l-1.6-1.8a1 1 0 0 1 .7-1.7h9.8a1 1 0 0 1 .7 1.7L16 6h1.7a1 1 0 0 1 .9 1.6L16.6 10.2h1.3a1 1 0 0 1 .7 1.7z"/><path stroke="white" stroke-width="2" stroke-linecap="round" fill="none" d="M12 22V17"/>',
  // UtensilsCrossed
  gastronomico: '<path stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" d="m16 2-2.3 2.3a3 3 0 0 0 0 4.2l1.8 1.8a3 3 0 0 0 4.2 0L22 8M15 15 3.3 3.3"/><path stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" d="m9 9-6 13"/><path stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" d="m22 22-6-13"/>',
  // Church
  religioso: '<path stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" d="m18 7 4 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9l4-2"/><path stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M14 22v-4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v4"/><path stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M18 22V5l-6-3-6 3v17"/><path stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M12 7v5"/><path stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M10 9h4"/>',
  // Dumbbell
  esportivo: '<path stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M14.4 14.4 9.6 9.6"/><path stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M18.657 21.485a2 2 0 1 1-2.829-2.828l-1.767 1.768a2 2 0 1 1-2.829-2.829l6.364-6.364a2 2 0 1 1 2.829 2.829l-1.768 1.767a2 2 0 1 1 2.828 2.829z"/><path stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" d="m2.5 21.5 1.414-1.414"/><path stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M5.343 19.657 7.17 17.83 6.172 15 8 13.172l2.828 2.828-1.828 1.828 2.828 2.829-1.767 1.767a2 2 0 1 1-2.828-2.829z"/><path stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" d="m7.5 2.5-1.414 1.414"/><path stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" d="m4.672 4.343 1.828-1.828 2.829 2.829-1.829 1.828 2.829 2.828-1.828 1.829L4.672 7.172 2.843 9l-.343-2.829z"/>',
  // GraduationCap
  educacional: '<path stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M22 10v6M2 10l10-5 10 5-10 5z"/><path stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M6 12v5c3 3 9 3 12 0v-5"/>',
  // CalendarDays
  eventos: '<rect x="3" y="4" width="18" height="18" rx="2" stroke="white" stroke-width="2" fill="none"/><path stroke="white" stroke-width="2" stroke-linecap="round" fill="none" d="M16 2v4M8 2v4M3 10h18"/><path stroke="white" stroke-width="1.5" stroke-linecap="round" fill="none" d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01"/>',
};

function createCategoryIcon(category: string) {
  const color = categoryColors[category] || '#0f766e';
  const iconPath = categoryIconPaths[category] || '';

  // Pin center is at (20, 19) in the 40×48 SVG.
  // Icon is 24×24 scaled to 16×16 (scale = 16/24 = 0.6667).
  // To center it: translate to (20 - 8, 19 - 8) = (12, 11).
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="48" viewBox="0 0 40 48">
    <defs>
      <filter id="sh" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="rgba(0,0,0,0.3)"/>
      </filter>
    </defs>
    <path d="M20 2 C10.6 2 3 9.6 3 19 C3 30.5 20 46 20 46 C20 46 37 30.5 37 19 C37 9.6 29.4 2 20 2 Z"
      fill="${color}" filter="url(#sh)"/>
    <circle cx="20" cy="19" r="12" fill="rgba(255,255,255,0.18)"/>
    <g transform="translate(12,11) scale(0.6667)">
      <svg width="24" height="24" viewBox="0 0 24 24">${iconPath}</svg>
    </g>
  </svg>`;

  return L.divIcon({
    className: '',
    html: svg,
    iconSize: [40, 48],
    iconAnchor: [20, 48],
    popupAnchor: [0, -50],
  });
}

function UserLocationMarker() {
  const { userLocation, setUserLocation } = useStore();
  const map = useMap();

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc = { lat: position.coords.latitude, lng: position.coords.longitude };
          setUserLocation(loc);
        },
        () => {
          setUserLocation({ lat: -22.9190, lng: -42.8200 });
        }
      );
    }
  }, [map, setUserLocation]);

  if (!userLocation) return null;

  const userIcon = L.divIcon({
    className: 'user-marker',
    html: `<div style="
      width: 16px;
      height: 16px;
      background: #3b82f6;
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.3), 0 2px 8px rgba(0,0,0,0.2);
    "></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });

  return (
    <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
      <Popup>
        <div className="text-center">
          <p className="font-medium text-sm">Sua localização</p>
        </div>
      </Popup>
    </Marker>
  );
}

interface MapViewProps {
  spots: TouristSpot[];
  height?: string;
  center?: [number, number];
  zoom?: number;
}

export default function MapView({
  spots,
  height = '500px',
  center = [-22.9190, -42.8200],
  zoom = 12,
}: MapViewProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        className="bg-gray-100 rounded-2xl flex items-center justify-center animate-pulse-soft"
        style={{ height }}
      >
        <div className="text-center text-gray-400">
          <Navigation className="w-8 h-8 mx-auto mb-2" />
          <p className="text-sm">Carregando mapa...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl overflow-hidden shadow-lg border border-gray-200" style={{ height }}>
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <UserLocationMarker />
        {spots.map((spot) => (
          <Marker
            key={spot.id || (spot as unknown as { _id: string })._id}
            position={[spot.latitude, spot.longitude]}
            icon={createCategoryIcon(spot.category)}
          >
            <Popup>
              <div className="min-w-[200px]">
                <h3 className="font-semibold text-sm text-gray-900">{spot.name}</h3>
                <p className="text-xs text-gray-500 mt-1">
                  {categoryLabels[spot.category]} • ⭐ {spot.rating}
                </p>
                <p className="text-xs text-gray-400 mt-1 line-clamp-2">{spot.description}</p>
                <div className="mt-2 flex gap-2">
                  <Link
                    href={`/local/${spot.id || (spot as unknown as { _id: string })._id}`}
                    className="text-xs text-teal-600 hover:text-teal-800 font-medium flex items-center gap-1"
                  >
                    <ExternalLink className="w-3 h-3" />
                    Ver detalhes
                  </Link>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${spot.latitude},${spot.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
                  >
                    <Navigation className="w-3 h-3" />
                    Rota
                  </a>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
