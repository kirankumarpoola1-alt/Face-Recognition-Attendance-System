import { useState } from 'react'
import { Clock, User, MapPin, BookOpen } from 'lucide-react'

const TIMETABLE_DATA = {
  Monday:    ["Mathematics","Physics","Chemistry","English","Computer Science","Data Structures","Electronics","DBMS"],
  Tuesday:   ["Physics","Computer Science","Mathematics","Machine Learning","Electronics","English","Operating Systems","General"],
  Wednesday: ["Chemistry","Data Structures","Electronics","Mathematics","DBMS","Physics","English","Computer Science"],
  Thursday:  ["Computer Science","Mathematics","Machine Learning","Physics","English","Operating Systems","Chemistry","Data Structures"],
  Friday:    ["Electronics","DBMS","Physics","Computer Science","Mathematics","Chemistry","Machine Learning","General"],
  Saturday:  ["General","English","Data Structures","Electronics","Computer Science","Mathematics","DBMS","Operating Systems"],
}

const TIME_SLOTS = [
  { time: "08:00 – 09:00", type: "period" },
  { time: "09:00 – 09:15", type: "break", label: "☕ Short Break" },
  { time: "09:15 – 10:15", type: "period" },
  { time: "10:15 – 11:15", type: "period" },
  { time: "11:15 – 12:15", type: "period" },
  { time: "12:15 – 01:15", type: "lunch", label: "🍽️ Lunch Break" },
  { time: "01:15 – 02:15", type: "period" },
  { time: "02:15 – 02:30", type: "break", label: "☕ Short Break" },
  { time: "02:30 – 03:30", type: "period" },
  { time: "03:30 – 04:30", type: "period" },
]

const SUBJECT_INFO = {
  "Mathematics":        { color: "#2E6DB4", light: "rgba(46,109,180,0.12)",  faculty: "Dr. R. Sharma",   room: "Hall A-101"    },
  "Physics":            { color: "#0E7C7B", light: "rgba(14,124,123,0.12)",  faculty: "Dr. P. Verma",    room: "Lab P-201"     },
  "Chemistry":          { color: "#E07B39", light: "rgba(224,123,57,0.12)",  faculty: "Dr. S. Iyer",     room: "Lab C-202"     },
  "Computer Science":   { color: "#6B4FA0", light: "rgba(107,79,160,0.12)", faculty: "Prof. A. Rao",    room: "CS Lab-301"    },
  "Electronics":        { color: "#2E7D32", light: "rgba(46,125,50,0.12)",   faculty: "Dr. V. Nair",     room: "EC Lab-401"    },
  "English":            { color: "#C62828", light: "rgba(198,40,40,0.12)",   faculty: "Ms. K. Patel",    room: "Room B-105"    },
  "Data Structures":    { color: "#7B1FA2", light: "rgba(123,31,162,0.12)", faculty: "Prof. M. Kumar",  room: "CS Lab-302"    },
  "DBMS":               { color: "#F9A825", light: "rgba(249,168,37,0.12)",  faculty: "Dr. T. Reddy",    room: "CS Lab-303"    },
  "Operating Systems":  { color: "#455A64", light: "rgba(69,90,100,0.12)",  faculty: "Prof. D. Singh",  room: "CS Lab-304"    },
  "Machine Learning":   { color: "#1A2A4A", light: "rgba(26,42,74,0.12)",   faculty: "Dr. N. Gupta",    room: "AI Lab-501"    },
  "General":            { color: "#1E3A5F", light: "rgba(30,58,95,0.12)",   faculty: "HOD / Advisor",   room: "Seminar Hall"  },
}

const DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"]

export default function Timetable() {
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' })
  const [activeDay, setActiveDay] = useState(DAYS.includes(today) ? today : "Monday")
  const [viewMode, setViewMode] = useState('day') // 'day' | 'week'
  const [hoveredCell, setHoveredCell] = useState(null)

  const daySchedule = TIMETABLE_DATA[activeDay]
  let periodIdx = 0

  return (
    <div className="page-fade" style={{ padding: '40px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 800, color: 'var(--text)' }}>Class Timetable</h1>
          <p style={{ color: 'var(--text2)', marginTop: 4 }}>Engineering College — Mon to Sat · 8:00 AM – 4:30 PM · 1-Hour Periods</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className={`btn ${viewMode === 'day' ? 'btn-primary' : 'btn-ghost'} btn-sm`}
            onClick={() => setViewMode('day')}>Day View</button>
          <button className={`btn ${viewMode === 'week' ? 'btn-primary' : 'btn-ghost'} btn-sm`}
            onClick={() => setViewMode('week')}>Week View</button>
        </div>
      </div>

      {/* Day tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {DAYS.map(day => {
          const isToday = day === today
          const isActive = day === activeDay
          return (
            <button key={day} onClick={() => setActiveDay(day)} style={{
              padding: '10px 20px', borderRadius: 10, border: 'none', cursor: 'pointer',
              fontFamily: 'Syne', fontWeight: 600, fontSize: 13, transition: 'all 0.2s',
              background: isActive ? 'var(--accent)' : isToday ? 'rgba(59,158,255,0.12)' : 'var(--surface)',
              color: isActive ? '#fff' : isToday ? 'var(--accent)' : 'var(--text2)',
              boxShadow: isActive ? '0 0 16px var(--accent-glow)' : 'none',
              outline: isToday && !isActive ? '1px solid var(--accent)' : 'none',
            }}>
              {day.slice(0, 3).toUpperCase()}
              {isToday && <span style={{ marginLeft: 6, fontSize: 9, background: 'var(--green)', color: '#fff', padding: '1px 5px', borderRadius: 4 }}>TODAY</span>}
            </button>
          )
        })}
      </div>

      {/* DAY VIEW */}
      {viewMode === 'day' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {TIME_SLOTS.map((slot, si) => {
            if (slot.type !== 'period') {
              return (
                <div key={si} style={{
                  display: 'flex', alignItems: 'center', gap: 16,
                  padding: '10px 20px', borderRadius: 10,
                  background: slot.type === 'lunch' ? 'rgba(176,190,197,0.15)' : 'rgba(207,216,220,0.1)',
                  border: '1px dashed rgba(255,255,255,0.1)'
                }}>
                  <span style={{ fontSize: 13, color: 'var(--text3)', width: 120, flexShrink: 0 }}>{slot.time}</span>
                  <span style={{ fontSize: 13, color: 'var(--text3)', fontWeight: 500 }}>{slot.label}</span>
                </div>
              )
            }

            const subject = daySchedule[periodIdx]
            const pNum = periodIdx + 1
            periodIdx++
            const info = SUBJECT_INFO[subject]

            return (
              <div key={si}
                onMouseEnter={() => setHoveredCell(si)}
                onMouseLeave={() => setHoveredCell(null)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 0,
                  borderRadius: 14, overflow: 'hidden',
                  border: `1px solid ${hoveredCell === si ? info.color + '66' : 'var(--border)'}`,
                  transition: 'all 0.2s',
                  transform: hoveredCell === si ? 'translateX(4px)' : 'none',
                  boxShadow: hoveredCell === si ? `0 4px 20px ${info.color}33` : 'none',
                }}>
                {/* Period number strip */}
                <div style={{
                  width: 52, flexShrink: 0, alignSelf: 'stretch',
                  background: info.color, display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center', gap: 2
                }}>
                  <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.7)', letterSpacing: '0.1em' }}>P</span>
                  <span style={{ fontFamily: 'Syne', fontSize: 20, fontWeight: 800, color: '#fff' }}>{pNum}</span>
                </div>

                {/* Time */}
                <div style={{
                  width: 130, flexShrink: 0, padding: '18px 16px',
                  background: info.light, display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center', gap: 4, alignSelf: 'stretch'
                }}>
                  <Clock size={13} color={info.color} />
                  <span style={{ fontSize: 12, fontWeight: 600, color: info.color, textAlign: 'center', lineHeight: 1.4 }}>{slot.time}</span>
                </div>

                {/* Subject name */}
                <div style={{
                  flex: 1, padding: '18px 24px',
                  background: 'var(--surface)', alignSelf: 'stretch',
                  display: 'flex', alignItems: 'center', borderLeft: `3px solid ${info.color}`,
                }}>
                  <div>
                    <div style={{ fontFamily: 'Syne', fontSize: 16, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>
                      {subject}
                    </div>
                    <div style={{ display: 'flex', gap: 16 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text3)' }}>
                        <User size={11} /> {info.faculty}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text3)' }}>
                        <MapPin size={11} /> {info.room}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Subject color tag */}
                <div style={{
                  width: 100, flexShrink: 0, alignSelf: 'stretch',
                  background: info.light, display: 'flex', alignItems: 'center',
                  justifyContent: 'center', padding: '0 12px'
                }}>
                  <span style={{
                    fontSize: 10, fontWeight: 700, letterSpacing: '0.08em',
                    color: info.color, textTransform: 'uppercase', textAlign: 'center'
                  }}>
                    {subject.split(' ').map(w => w[0]).join('')}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* WEEK VIEW */}
      {viewMode === 'week' && (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 3, minWidth: 900 }}>
            <thead>
              <tr>
                <th style={{
                  background: 'var(--surface2)', color: 'var(--text3)', fontSize: 11,
                  fontWeight: 700, letterSpacing: '0.08em', padding: '12px 14px',
                  borderRadius: 8, textAlign: 'center', width: 130
                }}>TIME</th>
                {DAYS.map(d => (
                  <th key={d} style={{
                    background: d === activeDay ? 'var(--accent)' : d === today ? 'rgba(59,158,255,0.15)' : 'var(--surface2)',
                    color: d === activeDay ? '#fff' : d === today ? 'var(--accent)' : 'var(--text3)',
                    fontSize: 12, fontWeight: 700, letterSpacing: '0.06em',
                    padding: '12px 8px', borderRadius: 8, textAlign: 'center', cursor: 'pointer'
                  }} onClick={() => { setActiveDay(d); setViewMode('day') }}>
                    {d.slice(0,3).toUpperCase()}
                    {d === today && <div style={{ fontSize: 9, color: 'var(--green)', marginTop: 2 }}>TODAY</div>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(() => {
                const periodCounters = { Monday:0,Tuesday:0,Wednesday:0,Thursday:0,Friday:0,Saturday:0 }
                return TIME_SLOTS.map((slot, si) => {
                  if (slot.type !== 'period') {
                    return (
                      <tr key={si}>
                        <td style={{ textAlign: 'center', fontSize: 11, color: 'var(--text3)', padding: '6px 8px',
                          background: 'var(--bg)', borderRadius: 6 }}>{slot.time}</td>
                        {DAYS.map(d => (
                          <td key={d} style={{
                            textAlign: 'center', fontSize: 11,
                            color: slot.type === 'lunch' ? '#1A237E' : 'var(--text3)',
                            background: slot.type === 'lunch' ? 'rgba(176,190,197,0.15)' : 'rgba(207,216,220,0.07)',
                            padding: '6px 4px', borderRadius: 6
                          }}>{slot.label}</td>
                        ))}
                      </tr>
                    )
                  }

                  const row = DAYS.map(d => {
                    const idx = periodCounters[d]
                    const sub = TIMETABLE_DATA[d][idx]
                    periodCounters[d]++
                    return sub
                  })

                  return (
                    <tr key={si}>
                      <td style={{
                        textAlign: 'center', fontSize: 11, color: 'var(--text2)', fontWeight: 600,
                        padding: '8px', background: 'var(--surface)', borderRadius: 6
                      }}>{slot.time}</td>
                      {row.map((sub, di) => {
                        const info = SUBJECT_INFO[sub]
                        const isCurrentDay = DAYS[di] === activeDay
                        return (
                          <td key={di} onClick={() => { setActiveDay(DAYS[di]); setViewMode('day') }}
                            style={{
                              padding: '6px 4px', borderRadius: 8, cursor: 'pointer',
                              background: isCurrentDay ? info.color + 'dd' : info.color + '22',
                              border: isCurrentDay ? `1px solid ${info.color}` : '1px solid transparent',
                              textAlign: 'center', transition: 'all 0.15s'
                            }}>
                            <div style={{ fontSize: 10, fontWeight: 700, color: isCurrentDay ? '#fff' : info.color, lineHeight: 1.3 }}>
                              {sub.split(' ').map(w => w[0]).join('')}
                            </div>
                            <div style={{ fontSize: 9, color: isCurrentDay ? 'rgba(255,255,255,0.75)' : 'var(--text3)', marginTop: 2 }}>
                              {sub.length > 12 ? sub.slice(0,11)+'…' : sub}
                            </div>
                          </td>
                        )
                      })}
                    </tr>
                  )
                })
              })()}
            </tbody>
          </table>
        </div>
      )}

      {/* Subject Legend */}
      <div className="card" style={{ marginTop: 28 }}>
        <h3 style={{ fontFamily: 'Syne', fontSize: 15, fontWeight: 700, color: 'var(--text)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <BookOpen size={16} color="var(--accent)" /> Subject Legend
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 10 }}>
          {Object.entries(SUBJECT_INFO).map(([sub, info]) => (
            <div key={sub} style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px',
              background: info.light, borderRadius: 10, border: `1px solid ${info.color}33`
            }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: info.color, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{sub}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>
                  {info.faculty} · {info.room}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}