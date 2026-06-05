import { NextResponse } from "next/server";

export async function GET() {
  const apiKey = process.env.WEATHER_AI_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "WEATHER_AI_API_KEY is not set in .env.local" },
      { status: 500 }
    );
  }

  try {
    const res = await fetch("https://api.weather-ai.co/v1/current?location=Nairobi", {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
    });

    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(
        { error: "API key rejected", details: data },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "API key is working!",
      sample: data,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Could not reach weather-ai.co", details: error.message },
      { status: 500 }
    );
  }
}