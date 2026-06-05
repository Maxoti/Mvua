const BASE_URL = "https://api.weather-ai.co";
const API_KEY = process.env.WEATHER_AI_API_KEY!;

const headers = {
  Authorization: `Bearer ${API_KEY}`,
  "Content-Type": "application/json",
};

export async function getCurrentWeather(location: string) {
  const res = await fetch(`${BASE_URL}/v1/current?location=${encodeURIComponent(location)}`, {
    headers,
    next: { revalidate: 300 }, // cache for 5 minutes
  });

  if (!res.ok) throw new Error(`Weather API error: ${res.status}`);
  return res.json();
}

export async function getForecast(location: string) {
  const res = await fetch(`${BASE_URL}/v1/forecast?location=${encodeURIComponent(location)}`, {
    headers,
    next: { revalidate: 600 },
  });

  if (!res.ok) throw new Error(`Forecast API error: ${res.status}`);
  return res.json();
}

export async function getHourlyWeather(location: string) {
  const res = await fetch(`${BASE_URL}/v1/hourly?location=${encodeURIComponent(location)}`, {
    headers,
    next: { revalidate: 300 },
  });

  if (!res.ok) throw new Error(`Hourly API error: ${res.status}`);
  return res.json();
}