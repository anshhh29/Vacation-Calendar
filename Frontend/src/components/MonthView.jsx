import React from 'react'
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
} from 'date-fns'

// Helper to break a month into weeks (Mon–Sun)
function getWeeksOfMonth(year, monthIndex) {
  const first = startOfMonth(new Date(year, monthIndex, 1))
  const last = endOfMonth(first)
  const weeks = []
  let start = startOfWeek(first, { weekStartsOn: 1 }) // Monday start
  while (start <= last) {
    const end = endOfWeek(start, { weekStartsOn: 1 })
    weeks.push({ start, end })
    start = addDays(end, 1)
  }
  return weeks
}

export default function MonthView({ year, holidays }) {
  // Show all 12 months in grid
  const months = Array.from({ length: 12 }).map((_, i) => i)

  // Map holiday dates to Set for quick lookup (normalize to YYYY-MM-DD)
  const safeHolidays = Array.isArray(holidays) ? holidays : []
  const holidaySet = new Set(
    safeHolidays
      .map(h => (h && h.date ? String(h.date) : ''))
      .map(s => (s.includes('T') ? s.slice(0, 10) : s))
  )

  // Local date (YYYY-MM-DD) to avoid UTC shifting
  const toLocalISO = (d) => {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }

  return (
    <div className="grid grid-cols-3 gap-4">
      {months.map(monthIndex => {
        const weeks = getWeeksOfMonth(year, monthIndex)
        return (
          <div key={monthIndex} className="bg-white p-3 rounded shadow">
            <h3 className="font-semibold mb-2">
              {new Date(year, monthIndex, 1).toLocaleString(undefined, {
                month: 'long',
              })}{' '}
              {year}
            </h3>

            <div className="space-y-2">
              {weeks.map((w, wi) => {
                // compute days in this week
                const days = []
                for (let d = 0; d < 7; d++) {
                  const day = new Date(w.start)
                  day.setDate(w.start.getDate() + d)
                  days.push(day)
                }

                // count holidays in this week, but only within the current month
                const holidaysInWeek = days.filter(d => {
                  const iso = toLocalISO(d)
                  return d.getMonth() === monthIndex && holidaySet.has(iso)
                })

                // decide week highlight color
                const weekClass =
                  holidaysInWeek.length === 0
                    ? 'bg-white'
                    : holidaysInWeek.length === 1
                    ? 'bg-green-100'
                    : 'bg-green-600 text-white'

                return (
                  <div
                    key={wi}
                    className={`${weekClass} p-1 rounded flex gap-1`}
                  >
                    {days.map((d, di) => {
                      const iso = toLocalISO(d)
                      const inMonth = d.getMonth() === monthIndex
                      const isHoliday = inMonth && holidaySet.has(iso)

                      return (
                        <div
                          key={di}
                          className={`w-8 h-8 flex items-center justify-center ${
                            isHoliday
                              ? 'bg-yellow-300 rounded-full font-semibold'
                              : ''
                          }`}
                        >
                          {inMonth ? d.getDate() : ''}
                        </div>
                      )
                    })}
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
