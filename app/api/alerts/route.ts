import { NextRequest, NextResponse } from "next/server";
import {
  Alert,
  saveAlert,
  getAlerts,
  deleteAlert,
  evaluateAlert,
  describeAlert,
} from "@/lib/alerts";
import { getCurrentWeather } from "@/lib/weather";
import { sendAlertEmail } from "@/lib/email";
import { randomUUID } from "crypto";

const unitMap: Record<string, string> = {
  temperature: "°C",
  humidity: "%",
  wind_speed: " km/h",
  rainfall: "mm",
};

export async function GET() {
  try {
    const alerts = getAlerts();
    console.log("🔔Evaluating", alerts.length, "alerts");

    const alertsWithStatus = await Promise.all(
      alerts.map(async (alert) => {
        try {
          const weather = await getCurrentWeather(alert.location);
          const weatherData = weather?.data ?? weather;
          const triggered = evaluateAlert(alert, weatherData);
          const description = describeAlert(alert);

          console.log(" Alert triggered?", triggered, "| field:", alert.condition.field, "| value:", weatherData?.[alert.condition.field] ?? weatherData?.current?.[alert.condition.field]);

          if (triggered) {
           const currentValue =
  weatherData?.current?.[alert.condition.field] ??
  weatherData?.[alert.condition.field] ?? 0;

            console.log(" Sending email to:", alert.email);

            try {
              const emailResult = await sendAlertEmail({
                to: alert.email,
                alertLabel: alert.label,
                location: alert.location,
                description,
                currentValue,
                unit: unitMap[alert.condition.field] ?? "",
              });
              console.log(" Email sent!", emailResult);
            } catch (emailErr) {
              console.error(" Email send failed:", emailErr);
            }
          }

          return { ...alert, triggered, description };
        } catch (err) {
          console.error(" Alert evaluation error:", err);
          return { ...alert, triggered: false, description: describeAlert(alert) };
        }
      })
    );

    return NextResponse.json({ success: true, alerts: alertsWithStatus });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch alerts" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { location, email, condition, label } = body;

    if (!location || !email || !condition || !label) {
      return NextResponse.json(
        { error: "location, email, condition and label are required" },
        { status: 400 }
      );
    }

    const alert: Alert = {
      id: randomUUID(),
      location,
      email,
      condition,
      label,
      active: true,
      createdAt: new Date().toISOString(),
    };

    saveAlert(alert);

    return NextResponse.json({
      success: true,
      alert: { ...alert, description: describeAlert(alert) },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to create alert" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Alert ID is required" },
        { status: 400 }
      );
    }

    deleteAlert(id);
    return NextResponse.json({ success: true, message: "Alert deleted" });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to delete alert" },
      { status: 500 }
    );
  }
}