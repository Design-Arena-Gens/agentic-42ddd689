import { NextResponse } from 'next/server';
import { predictWeather } from '@/lib/sensorData';

export async function POST(request: Request) {
  const body = await request.json();
  const { sensors, hours = 6 } = body;

  if (!sensors || !Array.isArray(sensors)) {
    return NextResponse.json({ error: 'Invalid sensors data' }, { status: 400 });
  }

  const predictions = predictWeather(sensors, hours);

  return NextResponse.json({
    predictions,
    generatedAt: Date.now(),
    hoursAhead: hours,
  });
}
