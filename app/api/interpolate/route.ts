import { NextResponse } from 'next/server';
import { interpolateWeatherAtPoint } from '@/lib/sensorData';

export async function POST(request: Request) {
  const body = await request.json();
  const { lat, lng, sensors } = body;

  if (!lat || !lng || !sensors || !Array.isArray(sensors)) {
    return NextResponse.json({ error: 'Invalid request data' }, { status: 400 });
  }

  const interpolated = interpolateWeatherAtPoint(lat, lng, sensors);

  return NextResponse.json({
    data: interpolated,
    generatedAt: Date.now(),
  });
}
