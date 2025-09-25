import React, { useEffect, useState } from "react";
import MonthView from "./MonthView";
import QuarterView from "./QuarterView";

export default function Calendar({ country, year, view }) {
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchHolidays() {
      try {
        setLoading(true);
        setError("");
        const res = await fetch(
          `${
            import.meta.env.VITE_API_BASE || "http://localhost:5000"
          }/api/holidays?year=${year}&country=${country}`
        );
        if (!res.ok) {
          const text = await res.text();
          throw new Error(`API ${res.status} ${res.statusText}: ${text}`);
        }
        const data = await res.json();
        const normalized = Array.isArray(data)
          ? data
          : Array.isArray(data?.holidays)
          ? data.holidays
          : Array.isArray(data?.data)
          ? data.data
          : [];
        setHolidays(normalized);
      } catch (err) {
        console.error("Error fetching holidays:", err);
        setError(err?.message || "Failed to load holidays");
      } finally {
        setLoading(false);
      }
    }
    fetchHolidays();
  }, [country, year]);

  if (loading) {
    return (
      <div className="flex justify-center items-center p-6 text-lg text-blue-600">
        Loading holidays...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-red-600">
        Failed to load holidays: {error}
      </div>
    );
  }

  const noHolidays = !Array.isArray(holidays) || holidays.length === 0;
  const content = view === "month"
    ? <MonthView year={year} holidays={holidays} />
    : <QuarterView year={year} holidays={holidays} />;

  return (
    <div className="space-y-3">
      {noHolidays && (
        <div className="p-3 rounded bg-yellow-50 text-yellow-800 border border-yellow-200">
          No holidays available for {country} in {year}. Showing calendar without highlights.
        </div>
      )}
      {content}
    </div>
  );
}
