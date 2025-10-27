'use client';

import { SensorData } from '@/lib/sensorData';
import { format } from 'date-fns';

interface SensorDashboardProps {
  sensors: SensorData[];
}

export default function SensorDashboard({ sensors }: SensorDashboardProps) {
  if (sensors.length === 0) {
    return <div className="text-gray-500">No sensor data available</div>;
  }

  const avgTemp = sensors.reduce((sum, s) => sum + s.temperature, 0) / sensors.length;
  const avgHumidity = sensors.reduce((sum, s) => sum + s.humidity, 0) / sensors.length;
  const avgPressure = sensors.reduce((sum, s) => sum + s.pressure, 0) / sensors.length;
  const avgWindSpeed = sensors.reduce((sum, s) => sum + s.windSpeed, 0) / sensors.length;
  const totalRainfall = sensors.reduce((sum, s) => sum + s.rainfall, 0);

  const minTemp = Math.min(...sensors.map(s => s.temperature));
  const maxTemp = Math.max(...sensors.map(s => s.temperature));

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Live Sensor Network</h2>
        <div className="text-sm text-gray-500">
          {format(sensors[0].timestamp, 'HH:mm:ss')}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-4 rounded-lg shadow-lg">
          <div className="text-sm opacity-90">Avg Temperature</div>
          <div className="text-3xl font-bold">{avgTemp.toFixed(1)}°C</div>
          <div className="text-xs mt-1">
            Range: {minTemp.toFixed(1)}° - {maxTemp.toFixed(1)}°
          </div>
        </div>

        <div className="bg-gradient-to-br from-cyan-500 to-cyan-600 text-white p-4 rounded-lg shadow-lg">
          <div className="text-sm opacity-90">Avg Humidity</div>
          <div className="text-3xl font-bold">{avgHumidity.toFixed(0)}%</div>
          <div className="text-xs mt-1">Relative humidity</div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-4 rounded-lg shadow-lg">
          <div className="text-sm opacity-90">Avg Pressure</div>
          <div className="text-3xl font-bold">{avgPressure.toFixed(1)}</div>
          <div className="text-xs mt-1">hPa</div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-4 rounded-lg shadow-lg">
          <div className="text-sm opacity-90">Avg Wind Speed</div>
          <div className="text-3xl font-bold">{avgWindSpeed.toFixed(1)}</div>
          <div className="text-xs mt-1">km/h</div>
        </div>

        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white p-4 rounded-lg shadow-lg">
          <div className="text-sm opacity-90">Total Rainfall</div>
          <div className="text-3xl font-bold">{totalRainfall.toFixed(1)}</div>
          <div className="text-xs mt-1">mm across network</div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-3">Active Sensors: {sensors.length}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-64 overflow-y-auto">
          {sensors.slice(0, 12).map((sensor) => (
            <div key={sensor.id} className="border border-gray-200 rounded p-2 text-sm">
              <div className="font-semibold text-blue-600">{sensor.id}</div>
              <div className="flex justify-between mt-1">
                <span className="text-gray-600">Temp:</span>
                <span className="font-medium">{sensor.temperature}°C</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Humidity:</span>
                <span className="font-medium">{sensor.humidity}%</span>
              </div>
            </div>
          ))}
        </div>
        {sensors.length > 12 && (
          <div className="text-center text-sm text-gray-500 mt-2">
            +{sensors.length - 12} more sensors
          </div>
        )}
      </div>
    </div>
  );
}
