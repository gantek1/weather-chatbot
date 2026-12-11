// Free, keyless APIs from Open-Meteo (https://open-meteo.com)
const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";

const WEATHER_CODES = {
  0: ["Clear sky", "☀️"],
  1: ["Mainly clear", "🌤️"],
  2: ["Partly cloudy", "⛅"],
  3: ["Overcast", "☁️"],
  45: ["Fog", "🌫️"],
  48: ["Rime fog", "🌫️"],
  51: ["Light drizzle", "🌦️"],
  53: ["Drizzle", "🌦️"],
  55: ["Heavy drizzle", "🌧️"],
  56: ["Freezing drizzle", "🌧️"],
  57: ["Freezing drizzle", "🌧️"],
  61: ["Light rain", "🌦️"],
  63: ["Rain", "🌧️"],
  65: ["Heavy rain", "🌧️"],
  66: ["Freezing rain", "🌧️"],
  67: ["Freezing rain", "🌧️"],
  71: ["Light snow", "🌨️"],
  73: ["Snow", "🌨️"],
  75: ["Heavy snow", "❄️"],
  77: ["Snow grains", "❄️"],
  80: ["Rain showers", "🌦️"],
  81: ["Rain showers", "🌧️"],
  82: ["Violent rain showers", "⛈️"],
  85: ["Snow showers", "🌨️"],
  86: ["Heavy snow showers", "❄️"],
  95: ["Thunderstorm", "⛈️"],
  96: ["Thunderstorm with hail", "⛈️"],
  99: ["Thunderstorm with hail", "⛈️"],
};

export function describeCode(code) {
  return WEATHER_CODES[code] ?? ["Unknown", "🌡️"];
}

async function geocode(city) {
  const url = `${GEO_URL}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Geocoding service unavailable");
  const data = await res.json();
  return data.results?.[0] ?? null;
}

export async function getCityWeather(city) {
  const place = await geocode(city);
  if (!place) return null;

  const params = new URLSearchParams({
    latitude: place.latitude,
    longitude: place.longitude,
    current:
      "temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day",
    daily: "temperature_2m_max,temperature_2m_min",
    forecast_days: "1",
    timezone: "auto",
  });
  const res = await fetch(`${WEATHER_URL}?${params}`);
  if (!res.ok) throw new Error("Weather service unavailable");
  const data = await res.json();
  const c = data.current;

  return {
    name: place.name,
    region: place.admin1,
    country: place.country,
    temp: c.temperature_2m,
    feelsLike: c.apparent_temperature,
    humidity: c.relative_humidity_2m,
    wind: c.wind_speed_10m,
    code: c.weather_code,
    high: data.daily.temperature_2m_max[0],
    low: data.daily.temperature_2m_min[0],
    localTime: c.time,
  };
}

// Pull city names out of free-form chat text, e.g.
// "What's the temperature in Paris?"  -> ["Paris"]
// "compare Tokyo and New York"        -> ["Tokyo", "New York"]
export function extractCities(text) {
  let t = text.trim().replace(/[?!.]+$/g, "");

  const match = t.match(/\b(?:in|at|for|of)\s+(.+)$/i);
  if (match) {
    t = match[1];
  } else {
    const filler =
      /^(what('?s| is)|how('?s| is)|tell me|show me|give me|get|check|compare|weather|temperature|temp|the|hot|cold|it|is)\b\s*/i;
    while (filler.test(t)) t = t.replace(filler, "");
  }

  t = t.replace(/\b(right now|now|today|currently|please)\b/gi, "");

  return t
    .split(/\s*(?:,|;|&|\band\b|\bvs\.?|\bversus\b)\s*/i)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 5);
}
