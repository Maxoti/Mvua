"use client";

import { useState, useEffect } from "react";
import { Cloud, Wind, Droplets, Thermometer, Bell, Trash2, RefreshCw } from "lucide-react";

type HourlyData = {
  time: string;
  temperature: number;
  humidity: number;
  wind_speed: number;
  precipitation_probability: number;
  condition_code: string;
  icon: string;
  feels_like: number;
};

type DailyData = {
  date: string;
  temp_min: number;
  temp_max: number;
  precipitation_sum: number;
  precipitation_probability: number;
  wind_max: number;
  icon: string;
};

type WeatherData = {
  location: { lat: number; lon: number; timezone: string };
  current: {
    temperature: number;
    wind_speed: number;
    condition_code: string;
    icon: string;
  };
  hourly: HourlyData[];
  daily: DailyData[];
};

type AlertForm = {
  location: string;
  email: string;
  label: string;
  field: string;
  operator: string;
  value: string;
};

function WebhookEvents() {
  const [events, setEvents] = useState<any[]>([]);
  const [testing, setTesting] = useState(false);

  const fetchEvents = async () => {
    const res = await fetch("/api/webhook");
    const json = await res.json();
    if (json.success) setEvents(json.events);
  };

  const simulateWebhook = async () => {
    setTesting(true);
    await fetch("/api/webhook/test", { method: "POST" });
    await fetchEvents();
    setTesting(false);
  };

  useEffect(() => {
    fetchEvents();
    const interval = setInterval(fetchEvents, 10000); // poll every 10s
    return () => clearInterval(interval);
  }, []);

  const severityColor: Record<string, string> = {
    high: "text-red-300 bg-red-500/20 border-red-400/30",
    medium: "text-yellow-300 bg-yellow-500/20 border-yellow-400/30",
    low: "text-green-300 bg-green-500/20 border-green-400/30",
  };

  return (
    <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          <h2 className="text-sm font-medium text-blue-300">Live Webhook Events</h2>
        </div>
        <button
          onClick={simulateWebhook}
          disabled={testing}
          className="text-xs bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 px-3 py-1.5 rounded-lg transition"
        >
          {testing ? "Sending..." : " Simulate Alert"}
        </button>
      </div>

      {events.length === 0 ? (
        <div className="text-center py-6">
          <p className="text-sm text-blue-300/60">No webhook events yet.</p>
          <p className="text-xs text-blue-300/40 mt-1">
            Register your deployed URL in WeatherAI dashboard to receive live alerts.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {events.map((e) => (
            <div
              key={e.id}
              className={`p-3 rounded-xl border text-sm ${severityColor[e.severity] ?? severityColor.medium}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">{e.type.replace(/_/g, " ").toUpperCase()}</span>
                <span className="text-xs opacity-70">
                  {new Date(e.receivedAt).toLocaleTimeString("en-KE")}
                </span>
              </div>
              <p className="text-xs mt-1 opacity-80">{e.message}</p>
              <p className="text-xs opacity-60">{e.location}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


export default function MvuaDashboard() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState("Nairobi");
  const [searchInput, setSearchInput] = useState("Nairobi");
  const [showAlertForm, setShowAlertForm] = useState(false);
  const [alertForm, setAlertForm] = useState<AlertForm>({
    location: "Nairobi",
    email: "",
    label: "",
    field: "temperature",
    operator: "gt",
    value: "",
  });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchWeather = async (loc: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/weather?location=${encodeURIComponent(loc)}&type=current`);
      const json = await res.json();
      if (json.success) setWeather(json.data);
    } finally {
      setLoading(false);
    }
  };

  const fetchAlerts = async () => {
    const res = await fetch("/api/alerts");
    const json = await res.json();
    if (json.success) setAlerts(json.alerts);
  };

  useEffect(() => {
    fetchWeather(location);
    fetchAlerts();
  }, [location]);

  const handleSearch = () => {
    setLocation(searchInput);
    setAlertForm((f) => ({ ...f, location: searchInput }));
  };

  const handleCreateAlert = async () => {
    if (!alertForm.email || !alertForm.label || !alertForm.value) {
      showToast("Please fill in all fields");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          location: alertForm.location,
          email: alertForm.email,
          label: alertForm.label,
          condition: {
            field: alertForm.field,
            operator: alertForm.operator,
            value: Number(alertForm.value),
          },
        }),
      });
      const json = await res.json();
      if (json.success) {
        showToast("✅ Tahadhari imehifadhiwa! Alert saved!");
        setShowAlertForm(false);
        fetchAlerts();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAlert = async (id: string) => {
    await fetch(`/api/alerts?id=${id}`, { method: "DELETE" });
    fetchAlerts();
    showToast("Alert deleted");
  };

  const current = weather?.current;
  const hourly = weather?.hourly?.slice(0, 8) ?? [];
  const daily = weather?.daily ?? [];

  const getConditionLabel = (code: string) => {
    const map: Record<string, string> = {
      "0": "Clear", "1": "Mainly Clear", "2": "Partly Cloudy",
      "3": "Overcast", "51": "Light Drizzle", "53": "Drizzle",
      "61": "Rain", "80": "Showers",
    };
    return map[code] ?? "Cloudy";
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-blue-950 to-slate-900 text-white p-4 md:p-8">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 bg-emerald-500 text-white px-4 py-2 rounded-xl shadow-lg z-50 text-sm font-medium">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center">
            <Cloud className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Mvua</h1>
            <p className="text-xs text-blue-300">Hali ya Hewa • Weather Intelligence</p>
          </div>
        </div>
        <button
          onClick={() => fetchWeather(location)}
          className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Search */}
      <div className="flex gap-2 mb-8">
        <input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          placeholder="Search location e.g. Mombasa, Kisumu..."
          className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-sm placeholder-white/40 focus:outline-none focus:border-blue-400"
        />
        <button
          onClick={handleSearch}
          className="bg-blue-500 hover:bg-blue-600 px-4 py-2 rounded-xl text-sm font-medium transition"
        >
          Tafuta
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full" />
        </div>
      ) : (
        <>
          {/* Current Weather Card */}
          {current && (
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6 mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-300 text-sm mb-1">{location}</p>
                  <div className="flex items-end gap-2">
                    <span className="text-6xl font-thin">{Math.round(current.temperature)}°</span>
                    <span className="text-xl text-blue-300 mb-2">C</span>
                  </div>
                  <p className="text-blue-200">{getConditionLabel(current.condition_code)}</p>
                </div>
                <img src={current.icon} alt="weather" className="w-20 h-20 opacity-90" />
              </div>
              <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-white/10">
                <div className="flex items-center gap-2 text-sm">
                  <Wind className="w-4 h-4 text-blue-300" />
                  <span className="text-blue-300">Wind</span>
                  <span className="ml-auto font-medium">{current.wind_speed} km/h</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Thermometer className="w-4 h-4 text-orange-300" />
                  <span className="text-blue-300">Temp</span>
                  <span className="ml-auto font-medium">{Math.round(current.temperature)}°C</span>
                </div>
              </div>
            </div>
          )}

          {/* Hourly Forecast */}
          {hourly.length > 0 && (
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6 mb-6">
              <h2 className="text-sm font-medium text-blue-300 mb-4">Hourly Forecast</h2>
              <div className="flex gap-3 overflow-x-auto pb-2">
                {hourly.map((h) => (
                  <div key={h.time} className="flex flex-col items-center gap-2 min-w-15">
                    <span className="text-xs text-blue-300">
                      {new Date(h.time).getHours()}:00
                    </span>
                    <img src={h.icon} alt="" className="w-8 h-8" />
                    <span className="text-sm font-medium">{Math.round(h.temperature)}°</span>
                    <div className="flex items-center gap-1">
                      <Droplets className="w-3 h-3 text-blue-300" />
                      <span className="text-xs text-blue-300">{h.precipitation_probability}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7-Day Forecast */}
          {daily.length > 0 && (
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6 mb-6">
              <h2 className="text-sm font-medium text-blue-300 mb-4">7-Day Forecast</h2>
              <div className="space-y-3">
                {daily.map((d) => (
                  <div key={d.date} className="flex items-center gap-4">
                    <span className="text-sm text-blue-200 w-24">
                      {new Date(d.date).toLocaleDateString("en-KE", { weekday: "short", month: "short", day: "numeric" })}
                    </span>
                    <img src={d.icon} alt="" className="w-7 h-7" />
                    <div className="flex items-center gap-1 text-xs text-blue-300 flex-1">
                      <Droplets className="w-3 h-3" />
                      {d.precipitation_probability}%
                    </div>
                    <div className="flex gap-2 text-sm">
                      <span className="text-blue-300">{Math.round(d.temp_min)}°</span>
                      <span className="font-medium">{Math.round(d.temp_max)}°</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Alerts Section */}
          <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-yellow-300" />
                <h2 className="text-sm font-medium text-blue-300">Tahadhari • Alerts</h2>
              </div>
              <button
                onClick={() => setShowAlertForm(!showAlertForm)}
                className="text-xs bg-blue-500 hover:bg-blue-600 px-3 py-1.5 rounded-lg transition"
              >
                + New Alert
              </button>
            </div>

            {/* Alert Form */}
            {showAlertForm && (
              <div className="bg-white/5 border border-white/10 rounded-xl p-4 mb-4 space-y-3">
                <input
                  placeholder="Alert label e.g. Heavy Rain Warning"
                  value={alertForm.label}
                  onChange={(e) => setAlertForm((f) => ({ ...f, label: e.target.value }))}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm placeholder-white/40 focus:outline-none focus:border-blue-400"
                />
                <input
                  placeholder="Your email"
                  type="email"
                  value={alertForm.email}
                  onChange={(e) => setAlertForm((f) => ({ ...f, email: e.target.value }))}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm placeholder-white/40 focus:outline-none focus:border-blue-400"
                />
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={alertForm.field}
                    onChange={(e) => setAlertForm((f) => ({ ...f, field: e.target.value }))}
                    className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
                  >
                    <option value="temperature">Temperature</option>
                    <option value="wind_speed">Wind Speed</option>
                    <option value="humidity">Humidity</option>
                    <option value="rainfall">Rainfall</option>
                  </select>
                  <select
                    value={alertForm.operator}
                    onChange={(e) => setAlertForm((f) => ({ ...f, operator: e.target.value }))}
                    className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
                  >
                    <option value="gt">Above &gt;</option>
                    <option value="lt">Below &lt;</option>
                    <option value="gte">At least ≥</option>
                    <option value="lte">At most ≤</option>
                  </select>
                  <input
                    placeholder="Value"
                    type="number"
                    value={alertForm.value}
                    onChange={(e) => setAlertForm((f) => ({ ...f, value: e.target.value }))}
                    className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm placeholder-white/40 focus:outline-none focus:border-blue-400"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleCreateAlert}
                    disabled={saving}
                    className="flex-1 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 py-2 rounded-lg text-sm font-medium transition"
                  >
                    {saving ? "Saving..." : "Save Alert"}
                  </button>
                  <button
                    onClick={() => setShowAlertForm(false)}
                    className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-sm transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Alert List */}
            {alerts.length === 0 ? (
              <p className="text-sm text-blue-300/60 text-center py-4">No alerts set. Create one above.</p>
            ) : (
              <div className="space-y-2">
                {alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`flex items-center justify-between p-3 rounded-xl border ${
                      alert.triggered
                        ? "bg-red-500/20 border-red-400/40"
                        : "bg-white/5 border-white/10"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-medium">{alert.label}</p>
                      <p className="text-xs text-blue-300">{alert.description} • {alert.location}</p>
                      {alert.triggered && (
                        <span className="text-xs text-red-300 font-medium">⚠️ Currently triggered!</span>
                      )}
                    </div>
                    <button
                      onClick={() => handleDeleteAlert(alert.id)}
                      className="p-1.5 rounded-lg hover:bg-red-500/20 transition"
                    >
                      <Trash2 className="w-4 h-4 text-red-300" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
      {/* Webhook Events */}
<WebhookEvents />

      {/* Footer */}
      <p className="text-center text-xs text-blue-400/50 mt-4">
        Mvua • Powered by WeatherAI • Made in Kenya 🇰🇪
      </p>
    </div>
  );
}