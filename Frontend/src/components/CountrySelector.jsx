import React from "react";

export default function CountrySelector({ country, onChange }) {
  // You can expand this list or fetch dynamically from your backend
  const countries = [
    { code: "US", name: "United States" },
    { code: "IN", name: "India" },
    { code: "GB", name: "United Kingdom" },
    { code: "CA", name: "Canada" },
    { code: "DE", name: "Germany" },
    { code: "FR", name: "France" },
  ];

  return (
    <div className="flex flex-col gap-2 w-64">
      <label htmlFor="country" className="text-sm font-semibold text-gray-700">
        Select Country
      </label>
      <select
        id="country"
        value={country}
        onChange={(e) => onChange(e.target.value)}
        className="p-2 border rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
      >
        {countries.map((c) => (
          <option key={c.code} value={c.code}>
            {c.name}
          </option>
        ))}
      </select>
    </div>
  );
}
