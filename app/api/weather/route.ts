import { getCurrentWeather, getForecast, getHourlyWeather } from "@/lib/weather";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const location = searchParams.get("location");
  const type = searchParams.get("type") || "current";

  if (!location) {
    return NextResponse.json(
      { error: "Location is required" },
      { status: 400 }
    );
  }

  try {
    let data;

    switch (type) {
      case "forecast":
        data = await getForecast(location);
        break;
      case "hourly":
        data = await getHourlyWeather(location);
        break;
      default:
        data = await getCurrentWeather(location);
    }

    return NextResponse.json({ success: true, data, location, type });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch weather" },
      { status: 500 }
    );
  }
}