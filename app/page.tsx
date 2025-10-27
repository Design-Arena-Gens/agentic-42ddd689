'use client';

import { useState, useEffect } from 'react';
import WeatherMap from '@/components/WeatherMap';
import SensorDashboard from '@/components/SensorDashboard';
import WeatherPredictionComponent from '@/components/WeatherPrediction';
import { SensorData, WeatherPrediction } from '@/lib/sensorData';

export default function Home() {
  const [sensors, setSensors] = useState<SensorData[]>([]);
  const [predictions, setPredictions] = useState<WeatherPrediction[]>([]);
  const [weatherPattern, setWeatherPattern] = useState<'sunny' | 'cloudy' | 'rainy' | 'stormy'>('sunny');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'map' | 'forecast'>('dashboard');
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchSensorData = async (pattern?: string) => {
    try {
      const url = pattern ? `/api/sensors?pattern=${pattern}` : '/api/sensors';
      const response = await fetch(url);
      const data = await response.json();
      setSensors(data.sensors);
      setWeatherPattern(data.pattern);
      return data.sensors;
    } catch (error) {
      console.error('Error fetching sensor data:', error);
    }
  };

  const fetchPredictions = async (sensorData: SensorData[]) => {
    try {
      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sensors: sensorData, hours: 6 }),
      });
      const data = await response.json();
      setPredictions(data.predictions);
    } catch (error) {
      console.error('Error fetching predictions:', error);
    }
  };

  const handleWeatherPatternChange = async (pattern: 'sunny' | 'cloudy' | 'rainy' | 'stormy') => {
    setWeatherPattern(pattern);
    const sensorData = await fetchSensorData(pattern);
    if (sensorData) {
      await fetchPredictions(sensorData);
    }
  };

  const handleLocationClick = async (lat: number, lng: number) => {
    try {
      const response = await fetch('/api/interpolate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lat, lng, sensors }),
      });
      const data = await response.json();

      if (data.data) {
        alert(`Weather at selected location:\nTemp: ${data.data.temperature}°C\nHumidity: ${data.data.humidity}%\nPressure: ${data.data.pressure} hPa\nWind: ${data.data.windSpeed} km/h\nRainfall: ${data.data.rainfall} mm`);
      }
    } catch (error) {
      console.error('Error interpolating weather data:', error);
    }
  };

  useEffect(() => {
    const initialize = async () => {
      setLoading(true);
      const sensorData = await fetchSensorData();
      if (sensorData) {
        await fetchPredictions(sensorData);
      }
      setLoading(false);
    };

    initialize();
  }, []);

  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(async () => {
      const sensorData = await fetchSensorData(weatherPattern);
      if (sensorData) {
        await fetchPredictions(sensorData);
      }
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, [autoRefresh, weatherPattern]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-2xl font-bold text-blue-600">Loading IoT Weather System...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto p-4 md:p-6 max-w-7xl">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800">
                IoT Weather Prediction System
              </h1>
              <p className="text-gray-600 mt-2">
                Hyperlocal weather monitoring with 25 IoT sensors across 5-6km range
              </p>
            </div>

            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                  className="w-4 h-4"
                />
                <span className="text-sm">Auto-refresh</span>
              </label>
            </div>
          </div>

          {/* Weather Pattern Controls */}
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={() => handleWeatherPatternChange('sunny')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                weatherPattern === 'sunny'
                  ? 'bg-yellow-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              ☀️ Sunny
            </button>
            <button
              onClick={() => handleWeatherPatternChange('cloudy')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                weatherPattern === 'cloudy'
                  ? 'bg-gray-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              ☁️ Cloudy
            </button>
            <button
              onClick={() => handleWeatherPatternChange('rainy')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                weatherPattern === 'rainy'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              🌧️ Rainy
            </button>
            <button
              onClick={() => handleWeatherPatternChange('stormy')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                weatherPattern === 'stormy'
                  ? 'bg-purple-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              ⛈️ Stormy
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow-lg mb-6">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex-1 px-6 py-4 font-medium transition-colors ${
                activeTab === 'dashboard'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              📊 Dashboard
            </button>
            <button
              onClick={() => setActiveTab('map')}
              className={`flex-1 px-6 py-4 font-medium transition-colors ${
                activeTab === 'map'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              🗺️ Map View
            </button>
            <button
              onClick={() => setActiveTab('forecast')}
              className={`flex-1 px-6 py-4 font-medium transition-colors ${
                activeTab === 'forecast'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              🔮 Forecast
            </button>
          </div>

          <div className="p-6">
            {activeTab === 'dashboard' && <SensorDashboard sensors={sensors} />}

            {activeTab === 'map' && (
              <div>
                <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800">
                    💡 Click anywhere on the map to get interpolated weather data for that location
                  </p>
                </div>
                <div className="h-[600px]">
                  <WeatherMap sensors={sensors} onLocationClick={handleLocationClick} />
                </div>
              </div>
            )}

            {activeTab === 'forecast' && <WeatherPredictionComponent predictions={predictions} />}
          </div>
        </div>

        {/* Footer Info */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold mb-3">System Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="font-medium text-gray-700">Coverage Area:</span>
              <span className="ml-2 text-gray-600">5-6 km radius</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Active Sensors:</span>
              <span className="ml-2 text-gray-600">{sensors.length} IoT devices</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Update Frequency:</span>
              <span className="ml-2 text-gray-600">Real-time (5s)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
