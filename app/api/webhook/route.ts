import { NextRequest, NextResponse } from "next/server";

// Store received webhooks in memory (visible on dashboard)
export const webhookEvents: any[] = [];

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json();

    const event = {
      id: crypto.randomUUID(),
      receivedAt: new Date().toISOString(),
      type: payload.alert_type ?? payload.type ?? "weather_alert",
      location: payload.location ?? "Unknown",
      message: payload.message ?? payload.description ?? "Weather alert triggered",
      severity: payload.severity ?? "medium",
      data: payload,
    };

    // Keep last 20 events only
    webhookEvents.unshift(event);
    if (webhookEvents.length > 20) webhookEvents.pop();

    console.log(" Webhook received:", event.type, event.location);

    return NextResponse.json({ success: true, received: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Invalid webhook payload" },
      { status: 400 }
    );
  }
}

// GET — so dashboard can poll for new events
export async function GET() {
  return NextResponse.json({
    success: true,
    events: webhookEvents,
    count: webhookEvents.length,
  });
}