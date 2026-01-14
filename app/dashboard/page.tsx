"use client";

import { useEffect, useState } from "react";

/* ================= TYPES ================= */

type Event = {
  event?: string;
  severity?: string;
  location?: string;
  persons?: number;
  timestamp?: string;
  image?: string;
  source?: string;
};

/* ================= PAGE ================= */

export default function Dashboard() {
  const [events, setEvents] = useState<Event[]>([]);
  const [connected, setConnected] = useState(false);

  const criticalCount = events.filter(
    (e) => e.severity === "CRITICAL"
  ).length;

  /* ========== LOAD + WEBSOCKET ========== */
  useEffect(() => {
    fetch("http://127.0.0.1:8000/events")
      .then((res) => res.json())
      .then((data) => setEvents(data.reverse()))
      .catch(() => {});

    const ws = new WebSocket("ws://127.0.0.1:8000/ws");

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onerror = () => setConnected(false);

    ws.onmessage = (msg) => {
      const e = JSON.parse(msg.data);
      setEvents((prev) => [e, ...prev]);
    };

    return () => ws.close();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900">

      {/* ================= NAVBAR ================= */}
      <header className="sticky top-0 z-50 bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-xl font-semibold">
            Safety Monitoring Dashboard
          </h1>

          <span
            className={`text-sm font-medium ${
              connected ? "text-green-600" : "text-red-600"
            }`}
          >
            ● {connected ? "LIVE" : "OFFLINE"}
          </span>
        </div>
      </header>

      {/* ================= MAIN ================= */}
      <main className="max-w-7xl mx-auto p-6 space-y-6">

        {/* ===== KPIs ===== */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPI title="Total Events" value={events.length} />
          <KPI title="Critical Alerts" value={criticalCount} danger />
          <KPI title="Active Location" value="ICU-1" />
          <KPI
            title="System Status"
            value={connected ? "Online" : "Offline"}
          />
        </div>

        {/* ===== EVENT LIST ===== */}
        <div className="space-y-4">
          {events.map((e, i) => (
            <div
              key={i}
              className="
                bg-white border rounded-lg shadow-sm
                grid grid-cols-[120px_1fr_420px]
                overflow-hidden
              "
            >
              {/* TIME */}
              <div className="p-4 text-sm text-gray-600 border-r">
                {e.timestamp
                  ? new Date(e.timestamp).toLocaleTimeString()
                  : "—"}
              </div>

              {/* EVENT INFO */}
              <div className="p-4 space-y-1">
                <p className="font-semibold">
                  {e.event || "Unknown Event"}
                </p>

                <p className="text-sm text-gray-500">
                  Location: {e.location || "—"}
                </p>

                <SeverityBadge severity={e.severity} />
              </div>

              {/* CAMERA */}
              <div className="h-[220px] bg-black flex items-center justify-center">
                {e.image ? (
                  <img
                    src={`http://127.0.0.1:8000/${e.image}`}
                    className="w-full h-full object-cover"
                    alt="snapshot"
                  />
                ) : (
                  <span className="text-gray-400">
                    No Camera
                  </span>
                )}
              </div>
            </div>
          ))}

          {events.length === 0 && (
            <div className="bg-white border rounded-lg p-6 text-center text-gray-500">
              No events recorded
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

/* ================= COMPONENTS ================= */

function KPI({
  title,
  value,
  danger = false,
}: {
  title: string;
  value: string | number;
  danger?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border p-4 shadow-sm ${
        danger
          ? "border-red-200 bg-red-50"
          : "border-gray-200 bg-white"
      }`}
    >
      <p className="text-sm text-gray-500">{title}</p>
      <p
        className={`text-2xl font-semibold ${
          danger ? "text-red-600" : "text-gray-900"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function SeverityBadge({
  severity,
}: {
  severity?: string;
}) {
  if (severity === "CRITICAL") {
    return (
      <span className="inline-block px-2 py-1 text-xs rounded bg-red-100 text-red-700 font-semibold">
        CRITICAL
      </span>
    );
  }

  if (severity === "WARNING") {
    return (
      <span className="inline-block px-2 py-1 text-xs rounded bg-yellow-100 text-yellow-700 font-semibold">
        WARNING
      </span>
    );
  }

  return (
    <span className="inline-block px-2 py-1 text-xs rounded bg-green-100 text-green-700 font-semibold">
      INFO
    </span>
  );
}