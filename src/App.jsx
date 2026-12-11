import { useEffect, useRef, useState } from "react";
import { describeCode, extractCities, getCityWeather } from "./weather.js";

const SUGGESTIONS = [
  "What's the temperature in Tokyo?",
  "Weather in New York",
  "Compare London and Paris",
  "Sydney",
];

const toF = (c) => Math.round((c * 9) / 5 + 32);

function fmt(c, unit) {
  return unit === "C" ? `${Math.round(c)}°C` : `${toF(c)}°F`;
}

function WeatherCard({ w, unit }) {
  const [label, icon] = describeCode(w.code);
  const place = [w.region, w.country].filter(Boolean).join(", ");
  const time = w.localTime?.split("T")[1];
  return (
    <div className="card">
      <div className="card-head">
        <div>
          <div className="city">{w.name}</div>
          <div className="place">
            {place}
            {time && ` · local time ${time}`}
          </div>
        </div>
        <div className="icon">{icon}</div>
      </div>
      <div className="temp">{fmt(w.temp, unit)}</div>
      <div className="cond">{label}</div>
      <div className="stats">
        <span>Feels like {fmt(w.feelsLike, unit)}</span>
        <span>
          H {fmt(w.high, unit)} / L {fmt(w.low, unit)}
        </span>
        <span>💧 {w.humidity}%</span>
        <span>💨 {Math.round(w.wind)} km/h</span>
      </div>
    </div>
  );
}

export default function App() {
  const [messages, setMessages] = useState([
    {
      from: "bot",
      text:
        "Hi! 👋 I'm your weather assistant. Ask me about the temperature in any city in the world — or several at once.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [unit, setUnit] = useState("C");
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const addMessage = (msg) => setMessages((m) => [...m, msg]);

  async function handleSend(text) {
    const query = text.trim();
    if (!query || loading) return;
    setInput("");
    addMessage({ from: "user", text: query });

    if (/^(hi|hello|hey|help)\b/i.test(query)) {
      addMessage({
        from: "bot",
        text:
          'Just type a city name, like "Berlin", or ask "What\'s the temperature in Cairo and Mumbai?"',
      });
      return;
    }

    const cities = extractCities(query);
    if (cities.length === 0) {
      addMessage({ from: "bot", text: "Which city would you like to check?" });
      return;
    }

    setLoading(true);
    try {
      const results = await Promise.all(
        cities.map((c) => getCityWeather(c).catch(() => null))
      );
      const found = results.filter(Boolean);
      const missing = cities.filter((_, i) => !results[i]);

      if (found.length) {
        const summary =
          found.length === 1
            ? `Here's the current weather in ${found[0].name}:`
            : `Here's the current weather in ${found.length} cities:`;
        addMessage({ from: "bot", text: summary, weather: found });
      }
      if (missing.length) {
        addMessage({
          from: "bot",
          text: `Sorry, I couldn't find ${missing
            .map((m) => `"${m}"`)
            .join(", ")}. Check the spelling and try again.`,
        });
      }
    } catch {
      addMessage({
        from: "bot",
        text: "Something went wrong reaching the weather service. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <header>
        <div className="title">
          <span className="logo">🌍</span>
          <div>
            <h1>World Weather Bot</h1>
            <p>Live temperatures for any city</p>
          </div>
        </div>
        <div className="unit-toggle">
          {["C", "F"].map((u) => (
            <button
              key={u}
              className={unit === u ? "active" : ""}
              onClick={() => setUnit(u)}
            >
              °{u}
            </button>
          ))}
        </div>
      </header>

      <main className="chat">
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.from}`}>
            <div className="bubble">
              {m.text}
              {m.weather && (
                <div className="cards">
                  {m.weather.map((w, j) => (
                    <WeatherCard key={j} w={w} unit={unit} />
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="msg bot">
            <div className="bubble typing">
              <span />
              <span />
              <span />
            </div>
          </div>
        )}
        <div ref={endRef} />
      </main>

      <div className="suggestions">
        {SUGGESTIONS.map((s) => (
          <button key={s} onClick={() => handleSend(s)} disabled={loading}>
            {s}
          </button>
        ))}
      </div>

      <form
        className="composer"
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(input);
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about a city… e.g. temperature in Rome"
          autoFocus
        />
        <button type="submit" disabled={loading || !input.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}
