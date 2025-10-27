import { NextResponse } from 'next/server';
import { generateSensorNetwork, updateSensorReadings, SensorData } from '@/lib/sensorData';

// In-memory storage (in production, use a database)
let sensorNetwork: SensorData[] = [];
let currentWeatherPattern: 'sunny' | 'cloudy' | 'rainy' | 'stormy' = 'sunny';

// Initialize sensor network (default location: San Francisco)
if (sensorNetwork.length === 0) {
  sensorNetwork = generateSensorNetwork(37.7749, -122.4194, 25);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const pattern = searchParams.get('pattern') as any;

  if (pattern && ['sunny', 'cloudy', 'rainy', 'stormy'].includes(pattern)) {
    currentWeatherPattern = pattern;
  }

  // Update sensor readings with current weather pattern
  sensorNetwork = updateSensorReadings(sensorNetwork, {
    baseTemp: 22,
    baseHumidity: 60,
    basePressure: 1013,
    weatherPattern: currentWeatherPattern,
  });

  return NextResponse.json({
    sensors: sensorNetwork,
    pattern: currentWeatherPattern,
    coverage: {
      centerLat: 37.7749,
      centerLng: -122.4194,
      radiusKm: 6,
    },
  });
}

export async function POST(request: Request) {
  const body = await request.json();

  if (body.centerLat && body.centerLng) {
    sensorNetwork = generateSensorNetwork(body.centerLat, body.centerLng, body.count || 25);
  }

  if (body.pattern) {
    currentWeatherPattern = body.pattern;
  }

  return NextResponse.json({ success: true, sensors: sensorNetwork });
}
