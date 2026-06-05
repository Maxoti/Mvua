import { NextResponse } from "next/server";

export async function POST() {
  // Simulate WeatherAI sending a webhook to our endpoint
  const testPayload = {
    alert_type: "heavy_rain",
    location: "Nairobi, Kenya",
    message: "Heavy rainfall expected. Precipitation above 10mm/hr.",
    severity: "high",
    temperature: 18,
    wind_speed: 14,
    timestamp: new Date().toISOString(),
  };

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/webhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(testPayload),
  });

  const data = await res.json();
  return NextResponse.json({ success: true, simulated: testPayload, result: data });
}