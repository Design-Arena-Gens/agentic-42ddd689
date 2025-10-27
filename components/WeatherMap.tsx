'use client';

import { useEffect, useRef, useState } from 'react';
import { SensorData } from '@/lib/sensorData';

interface WeatherMapProps {
  sensors: SensorData[];
  onLocationClick?: (lat: number, lng: number) => void;
}

export default function WeatherMap({ sensors, onLocationClick }: WeatherMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [L, setL] = useState<any>(null);
  const markersRef = useRef<any[]>([]);
  const circleRef = useRef<any>(null);

  useEffect(() => {
    // Dynamic import of Leaflet to avoid SSR issues
    const loadLeaflet = async () => {
      const leaflet = await import('leaflet');
      // CSS is imported via CDN in layout
      setL(leaflet);

      // Fix default marker icon issue
      delete (leaflet.Icon.Default.prototype as any)._getIconUrl;
      leaflet.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });
    };

    loadLeaflet();
  }, []);

  useEffect(() => {
    if (!L || !mapRef.current || map || sensors.length === 0) return;

    const centerLat = sensors[0].lat;
    const centerLng = sensors[0].lng;

    const newMap = L.map(mapRef.current).setView([centerLat, centerLng], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(newMap);

    // Add coverage circle
    const circle = L.circle([centerLat, centerLng], {
      color: 'blue',
      fillColor: '#3388ff',
      fillOpacity: 0.1,
      radius: 6000, // 6km
    }).addTo(newMap);

    circleRef.current = circle;

    // Handle map clicks
    if (onLocationClick) {
      newMap.on('click', (e: any) => {
        onLocationClick(e.latlng.lat, e.latlng.lng);
      });
    }

    setMap(newMap);

    return () => {
      newMap.remove();
    };
  }, [L, sensors]);

  useEffect(() => {
    if (!map || !L || sensors.length === 0) return;

    // Clear existing markers
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    // Add sensor markers
    sensors.forEach((sensor) => {
      const color = getTemperatureColor(sensor.temperature);

      const customIcon = L.divIcon({
        className: 'custom-sensor-marker',
        html: `<div style="
          background-color: ${color};
          width: 24px;
          height: 24px;
          border-radius: 50%;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
          color: white;
          font-weight: bold;
        ">${Math.round(sensor.temperature)}°</div>`,
        iconSize: [24, 24],
      });

      const marker = L.marker([sensor.lat, sensor.lng], { icon: customIcon })
        .addTo(map)
        .bindPopup(`
          <div style="font-family: sans-serif;">
            <strong>${sensor.name}</strong><br/>
            <strong>Temp:</strong> ${sensor.temperature}°C<br/>
            <strong>Humidity:</strong> ${sensor.humidity}%<br/>
            <strong>Pressure:</strong> ${sensor.pressure} hPa<br/>
            <strong>Wind:</strong> ${sensor.windSpeed} km/h<br/>
            <strong>Rainfall:</strong> ${sensor.rainfall} mm<br/>
          </div>
        `);

      markersRef.current.push(marker);
    });
  }, [map, L, sensors]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapRef} className="w-full h-full rounded-lg shadow-lg" />
      <div className="absolute bottom-4 right-4 bg-white p-3 rounded-lg shadow-lg text-sm z-[1000]">
        <div className="font-bold mb-2">Temperature Scale</div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded" style={{ backgroundColor: '#0000ff' }}></div>
          <span>Cold (&lt;10°C)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded" style={{ backgroundColor: '#00ffff' }}></div>
          <span>Cool (10-20°C)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded" style={{ backgroundColor: '#00ff00' }}></div>
          <span>Mild (20-25°C)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded" style={{ backgroundColor: '#ffff00' }}></div>
          <span>Warm (25-30°C)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded" style={{ backgroundColor: '#ff0000' }}></div>
          <span>Hot (&gt;30°C)</span>
        </div>
      </div>
    </div>
  );
}

function getTemperatureColor(temp: number): string {
  if (temp < 10) return '#0000ff'; // Blue
  if (temp < 20) return '#00ffff'; // Cyan
  if (temp < 25) return '#00ff00'; // Green
  if (temp < 30) return '#ffff00'; // Yellow
  return '#ff0000'; // Red
}
