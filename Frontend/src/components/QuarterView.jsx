import React from 'react'
import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays } from 'date-fns'

export default function QuarterView({ year, holidays }) {
  // 4 quarters, each with 3 months
  const quarters = [
    [0, 1, 2],   // Jan–Mar
    [3, 4, 5],   // Apr–Jun
    [6, 7, 8],   // Jul–Sep
    [9, 10, 11], // Oct–Dec
  ]

  const safeHolidays = Array.isArray(holidays) ? holidays : []
  const holidaySet = new Set(
    safeHolidays
      .map(h => (h && h.date ? String(h.date) : ''))
      .map(s => (s.includes('T') ? s.slice(0, 10) : s))
  )

  const toLocalISO = (d) => {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }

  // Helper to break a month into weeks (Mon–Sun)
  function getWeeksOfMonth(year, monthIndex) {
    const first = startOfMonth(new Date(year, monthIndex, 1))
    const last = endOfMonth(first)
    const weeks = []
    let start = startOfWeek(first, { weekStartsOn: 1 })
    while (start <= last) {
      const end = endOfWeek(start, { weekStartsOn: 1 })
      weeks.push({ start, end })
      start = addDays(end, 1)
    }
    return weeks
  }

  return (
    <div className="space-y-4">
      {quarters.map((q, qi) => (
        <div key={qi} className="bg-white p-4 rounded shadow">
          <h2 className="font-semibold mb-2">
            Quarter {qi + 1} - {year}
          </h2>

          <div className="grid grid-cols-3 gap-3">
            {q.map(monthIndex => (
              <div key={monthIndex} className="p-2 border rounded">
                <h3 className="text-sm font-medium">
                  {new Date(year, monthIndex, 1).toLocaleString(undefined, {
                    month: 'long',
                  })}
                </h3>

                <div className="mt-2 space-y-2">
                  {getWeeksOfMonth(year, monthIndex).map((w, wi) => {
                    const days = []
                    for (let d = 0; d < 7; d++) {
                      const day = new Date(w.start)
                      day.setDate(w.start.getDate() + d)
                      days.push(day)
                    }

                    const holidaysInWeek = days.filter(d => {
                      const iso = toLocalISO(d)
                      return d.getMonth() === monthIndex && holidaySet.has(iso)
                    })

                    const weekClass =
                      holidaysInWeek.length === 0
                        ? 'bg-white'
                        : holidaysInWeek.length === 1
                        ? 'bg-green-100'
                        : 'bg-green-600 text-white'

                    return (
                      <div key={wi} className={`${weekClass} p-1 rounded flex gap-1`}>
                        {days.map((d, di) => {
                          const iso = toLocalISO(d)
                          const inMonth = d.getMonth() === monthIndex
                          const isHoliday = inMonth && holidaySet.has(iso)

                          return (
                            <div
                              key={di}
                              className={`w-8 h-8 flex items-center justify-center ${
                                isHoliday ? 'bg-yellow-300 rounded-full font-semibold' : ''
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
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
