import { AnyARecord } from "dns";

export type AlertCondition = {
  field: "temperature" | "humidity" | "wind_speed" | "rainfall";
  operator: "gt" | "lt" | "gte" | "lte";
  value: number;
};

export type Alert = {
  id: string;
  location: string;
  email: string;
  condition: AlertCondition;
  label: string;
  active: boolean;
  createdAt: string;
};

// Evaluate if current weather triggers an alert
export function evaluateAlert(alert: Alert, weatherData: any): boolean {
  // Handle nested structure from WeatherAI API
  const current = weatherData?.current ?? weatherData;

  const fieldMap: Record<string, number> = {
    temperature: current?.temperature ?? current?.temp,
    humidity: current?.humidity,
    wind_speed: current?.wind_speed ?? current?.wind,
    rainfall: current?.rainfall ?? current?.precipitation ?? 0,
  };

  const currentValue = fieldMap[alert.condition.field];
  
  console.log(` Checking ${alert.condition.field}: ${currentValue} ${alert.condition.operator} ${alert.condition.value}`);
  
  if (currentValue === undefined || currentValue === null) return false;

  switch (alert.condition.operator) {
    case "gt":  return currentValue > alert.condition.value;
    case "lt":  return currentValue < alert.condition.value;
    case "gte": return currentValue >= alert.condition.value;
    case "lte": return currentValue <= alert.condition.value;
    default:    return false;
  }
}

// Human readable summary of an alert condition
export function describeAlert(alert: Alert): string {
  const fieldLabels: Record<string, string> = {
    temperature: "Temperature",
    humidity: "Humidity",
    wind_speed: "Wind Speed",
    rainfall: "Rainfall",
  };

  const operatorLabels: Record<string, string> = {
    gt:  "rises above",
    lt:  "drops below",
    gte: "reaches",
    lte: "falls to",
  };

  const units: Record<string, string> = {
    temperature: "°C",
    humidity: "%",
    wind_speed: "km/h",
    rainfall: "mm",
  };

  return `${fieldLabels[alert.condition.field]} ${operatorLabels[alert.condition.operator]} ${alert.condition.value}${units[alert.condition.field]}`;
}

// Simple in-memory store (works for demo, replace with DB later)
let alertStore: Alert[] = [];

export function saveAlert(alert: Alert): void {
  alertStore.push(alert);
}

export function getAlerts(): Alert[] {
  return alertStore;
}

export function deleteAlert(id: string): void {
  alertStore = alertStore.filter((a) => a.id !== id);
}