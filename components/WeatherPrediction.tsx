'use client';

import { WeatherPrediction } from '@/lib/sensorData';
import { format } from 'date-fns';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface WeatherPredictionProps {
  predictions: WeatherPrediction[];
}

export default function WeatherPredictionComponent({ predictions }: WeatherPredictionProps) {
  if (predictions.length === 0) {
    return <div className="text-gray-500">No predictions available</div>;
  }

  const chartData = predictions.map((pred) => ({
    time: format(pred.timestamp, 'HH:mm'),
    temperature: pred.temperature,
    humidity: pred.humidity,
    rainfall: pred.rainfall,
    windSpeed: pred.windSpeed,
  }));

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Weather Forecast (Next {predictions.length} Hours)</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {predictions.map((pred, index) => (
          <div key={index} className="bg-white p-4 rounded-lg shadow-lg border-l-4 border-blue-500">
            <div className="flex justify-between items-start mb-2">
              <div>
                <div className="text-sm text-gray-500">
                  {format(pred.timestamp, 'MMM dd, HH:mm')}
                </div>
                <div className="text-xl font-bold text-blue-600">{pred.condition}</div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold">{pred.temperature}°C</div>
                <div className="text-xs text-gray-500">Confidence: {pred.confidence}%</div>
              </div>
            </div>

            <div className="space-y-1 text-sm mt-3">
              <div className="flex justify-between">
                <span className="text-gray-600">💧 Humidity:</span>
                <span className="font-medium">{pred.humidity}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">🌡️ Pressure:</span>
                <span className="font-medium">{pred.pressure} hPa</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">💨 Wind:</span>
                <span className="font-medium">{pred.windSpeed} km/h</span>
              </div>
              {pred.rainfall > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">🌧️ Rainfall:</span>
                  <span className="font-medium">{pred.rainfall} mm</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h3 className="text-lg font-semibold mb-4">Temperature & Humidity Trends</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Legend />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="temperature"
              stroke="#3b82f6"
              strokeWidth={2}
              name="Temperature (°C)"
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="humidity"
              stroke="#06b6d4"
              strokeWidth={2}
              name="Humidity (%)"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h3 className="text-lg font-semibold mb-4">Rainfall & Wind Forecast</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Legend />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="rainfall"
              stroke="#10b981"
              strokeWidth={2}
              name="Rainfall (mm)"
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="windSpeed"
              stroke="#8b5cf6"
              strokeWidth={2}
              name="Wind Speed (km/h)"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
