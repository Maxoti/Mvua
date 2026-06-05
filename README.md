#  Mvua — Weather Intelligence Platform

> **Mvua** (Swahili for *Rain*) is a real-time weather intelligence and alert platform built on the WeatherAI API. It delivers live weather data, hourly and 7-day forecasts, custom threshold alerts with email notifications, and live webhook event streaming — all from a single Next.js application.

**Made in Kenya 🇰🇪 · Powered by WeatherAI**

---

##  Live Demo

> **[https://mvua.vercel.app](https://mvua.vercel.app)**

---


---

##  Features

- **Live Weather** — Real-time conditions including temperature, wind speed, humidity, and UV index
- **Hourly Forecast** — 24-hour breakdown with weather icons and precipitation probability
- **7-Day Forecast** — Daily min/max temperatures, rainfall totals, and wind speeds
- **Tahadhari Alerts** — Create custom threshold alerts (e.g. alert me when wind exceeds 40 km/h)
- **Email Notifications** — Instant email via Resend when alert conditions are met
- **Live Webhook Events** — Receives and displays real-time push alerts from WeatherAI
- **Location Search** — Search any city worldwide
- **Simulate Alerts** — Test webhook pipeline with one click

---

##  Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Weather Data | WeatherAI API (`/v1/current`, `/v1/forecast`, `/v1/hourly`) |
| Email | Resend |
| Deployment | Vercel |

---

##  Project Structure

```
mvua/
├── app/
│   ├── api/
│   │   ├── weather/
│   │   │   └── route.ts        # Fetches live weather data
│   │   ├── alerts/
│   │   │   └── route.ts        # CRUD for alert configurations + email trigger
│   │   ├── webhook/
│   │   │   ├── route.ts        # Receives WeatherAI webhook push events
│   │   │   └── test/
│   │   │       └── route.ts    # Simulates a webhook for demo purposes
│   │   └── test-weather/
│   │       └── route.ts        # API key health check
│   ├── page.tsx                # Main dashboard UI
│   └── layout.tsx
├── lib/
│   ├── weather.ts              # WeatherAI API service layer
│   ├── alerts.ts               # Alert engine (evaluation + storage)
│   └── email.ts                # Resend email notification service
└── .env.local                  # Environment variables (not committed)
```

---

## ⚙️ Setup Instructions

### Prerequisites

- Node.js 18+
- A [WeatherAI](https://weather-ai.co) account (free tier)
- A [Resend](https://resend.com) account (free tier)

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/mvua.git
cd mvua
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the root directory:

```env
WEATHER_AI_API_KEY=wai_your_key_here
RESEND_API_KEY=re_your_key_here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

| Variable | Where to get it |
|---|---|
| `WEATHER_AI_API_KEY` | [weather-ai.co](https://weather-ai.co) → Dashboard → API Keys |
| `RESEND_API_KEY` | [resend.com](https://resend.com) → API Keys |
| `NEXT_PUBLIC_APP_URL` | Your deployment URL (or `http://localhost:3000` locally) |

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Verify API connection

Visit [http://localhost:3000/api/test-weather](http://localhost:3000/api/test-weather) — you should see live Nairobi weather data confirming your API key is working.

---

##  Webhook Setup (WeatherAI Integration)

Mvua supports receiving real-time push alerts directly from WeatherAI's webhook system.

### After deploying to Vercel:

1. Go to [weather-ai.co](https://weather-ai.co) → **Webhooks & Alerts**
2. Enter your webhook URL:
   ```
   https://your-mvua-app.vercel.app/api/webhook
   ```
3. Set coordinates for your location (e.g. Nairobi: `-1.286, 36.817`)
4. Toggle on alert types: Heavy Rain, Storm Alert, High Wind Speed, etc.
5. Click **Save Webhook**

WeatherAI will now POST to your app in real time when conditions are met.

### Test the webhook locally:

```bash
curl -X POST http://localhost:3000/api/webhook/test
```

Or click the **⚡Simulate Alert** button on the dashboard.

---

##  Deployment

### Deploy to Vercel (recommended)

```bash
npm install -g vercel
vercel
```

Set environment variables in Vercel dashboard:
- Settings → Environment Variables
- Add `WEATHER_AI_API_KEY`, `RESEND_API_KEY`, `NEXT_PUBLIC_APP_URL`

Update `NEXT_PUBLIC_APP_URL` to your live Vercel URL after first deploy.

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/weather?location=Nairobi&type=current` | Current weather |
| `GET` | `/api/weather?location=Nairobi&type=forecast` | 7-day forecast |
| `GET` | `/api/weather?location=Nairobi&type=hourly` | Hourly forecast |
| `GET` | `/api/alerts` | List all alerts + trigger status |
| `POST` | `/api/alerts` | Create a new alert |
| `DELETE` | `/api/alerts?id=xxx` | Delete an alert |
| `POST` | `/api/webhook` | Receive WeatherAI webhook events |
| `GET` | `/api/webhook` | List recent webhook events |
| `POST` | `/api/webhook/test` | Simulate a webhook event |
| `GET` | `/api/test-weather` | API key health check |

---

## 📬 Alert Configuration

Alerts are evaluated against live weather data. When a condition is met, an email is sent via Resend.

**Example alert payload:**

```json
{
  "location": "Nairobi",
  "email": "maxwell@example.com",
  "label": "High Wind Warning",
  "condition": {
    "field": "wind_speed",
    "operator": "gt",
    "value": 40
  }
}
```

**Supported fields:** `temperature`, `humidity`, `wind_speed`, `rainfall`

**Supported operators:** `gt` (above), `lt` (below), `gte` (at least), `lte` (at most)

---

##  Architecture Notes

Mvua is intentionally built as a **single Next.js application** deployed on Vercel. This approach was chosen for the following reasons:

- **Speed of delivery** — one codebase, one deployment, one URL
- **No CORS complexity** — frontend and API share the same origin
- **Vercel's edge network** — API routes run as serverless functions, globally distributed
- **Scalability path** — the service layer (`lib/weather.ts`, `lib/alerts.ts`, `lib/email.ts`) is fully decoupled and can be extracted into independent microservices as traffic grows, with Next.js API routes acting as the gateway layer

---

##  Author

**Maxwell Onyango**
Built as part of the WeatherAI Engineering Assessment — June 2026

---

*Mvua — Because weather shouldn't catch you off guard. 🌧️*