import React, { useState } from "react";
import Calendar from "./components/Calendar";
import CountrySelector from "./components/CountrySelector";

export default function App() {
  const [country, setCountry] = useState("US");
  const [year, setYear] = useState(new Date().getFullYear());
  const [view, setView] = useState("month"); // "month" | "quarter"

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-center mb-4">
        Vacation Calendar
      </h1>

      <div className="flex flex-wrap gap-6 justify-center items-center">
        <CountrySelector country={country} onChange={setCountry} />

        {/* Year Selector */}
        <div className="flex flex-col gap-2 w-32">
          <label
            htmlFor="year"
            className="text-sm font-semibold text-gray-700"
          >
            Select Year
          </label>
          <input
            type="number"
            id="year"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="p-2 border rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        {/* View Selector */}
        <div className="flex flex-col gap-2 w-40">
          <label className="text-sm font-semibold text-gray-700">
            Select View
          </label>
          <select
            value={view}
            onChange={(e) => setView(e.target.value)}
            className="p-2 border rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <option value="month">Monthly</option>
            <option value="quarter">Quarterly</option>
          </select>
        </div>
      </div>

      <Calendar country={country} year={year} view={view} />
    </div>
  );
}
