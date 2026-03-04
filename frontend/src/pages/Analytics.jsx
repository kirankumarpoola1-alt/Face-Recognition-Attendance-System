import { useState, useEffect } from 'react'
import axios from 'axios'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend
} from 'recharts'
import { TrendingUp, Users, Clock, BookOpen } from 'lucide-react'

const COLORS = ['#3b9eff', '#22d3a5', '#a78bfa', '#fbbf24', '#f472b6', '#34d399']

export default function Analytics() {
  const [records, setRecords] = useState([])
  const [students, setStudents] = useState([])
  const [stats, setStats] = useState({})

  useEffect(() => {
    axios.get('/api/attendance').then(r => setRecords(r.data))
    axios.get('/api/students').then(r => setStudents(r.data))
    axios.get('/api/attendance/stats').then(r => setStats(r.data))
  }, [])

  // By department
  const byDept = records.reduce((acc, r) => {
    const d = r.department || 'Unknown'
    acc[d] = (acc[d] || 0) + 1
    return acc
  }, {})
  const deptData = Object.entries(byDept).map(([name, value]) => ({ name, value }))

  // By subject
  const bySubject = records.reduce((acc, r) => {
    acc[r.subject] = (acc[r.subject] || 0) + 1
    return acc
  }, {})
  const subjectData = Object.entries(bySubject).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, count]) => ({ name, count }))

  // By date (last 10 days)
  const byDate = records.reduce((acc, r) => {
    acc[r.date] = (acc[r.date] || 0) + 1
    return acc
  }, {})
  const dateData = Object.entries(byDate).sort().slice(-10).map(([date, count]) => ({
    date: new Date(date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
    count
  }))

  // By hour
  const byHour = records.reduce((acc, r) => {
    const h = parseInt(r.time_in?.split(':')[0] || 0)
    acc[h] = (acc[h] || 0) + 1
    return acc
  }, {})
  const hourData = Object.entries(byHour).map(([h, c]) => ({ hour: `${h}:00`, count: c }))

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null
    return (
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px' }}>
        <p style={{ color: 'var(--text)', fontWeight: 600, marginBottom: 4, fontSize: 13 }}>{label}</p>
        {payload.map(p => (
          <p key={p.name} style={{ color: p.color, fontSize: 13 }}>{p.name}: {p.value}</p>
        ))}
      </div>
    )
  }

  const chartProps = {
    background: 'transparent',
    style: { fontFamily: 'DM Sans' }
  }

  return (
    <div className="page-fade" style={{ padding: '40px' }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 800, color: 'var(--text)' }}>Analytics</h1>
        <p style={{ color: 'var(--text2)', marginTop: 4 }}>Insights & reports for your attendance data</p>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 20, marginBottom: 28 }}>
        {[
          { label: 'Total Students', val: stats.total_students || 0, icon: Users, color: 'var(--accent)' },
          { label: 'Face Registered', val: stats.registered_faces || 0, icon: Users, color: '#a78bfa' },
          { label: "Today's Count", val: stats.today_attendance || 0, icon: Clock, color: 'var(--green)' },
          { label: 'Total Records', val: stats.total_records || 0, icon: BookOpen, color: 'var(--yellow)' },
        ].map(({ label, val, icon: Icon, color }) => (
          <div key={label} className="card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: color + '18',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon size={20} color={color} />
            </div>
            <div>
              <div style={{ fontFamily: 'Syne', fontSize: 24, fontWeight: 800, color: 'var(--text)' }}>{val}</div>
              <div style={{ fontSize: 12, color: 'var(--text3)' }}>{label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 24, marginBottom: 24 }}>
        {/* Daily trend */}
        <div className="card">
          <h3 style={{ fontFamily: 'Syne', fontSize: 16, fontWeight: 700, color: 'var(--text)', marginBottom: 20 }}>
            Daily Attendance Trend
          </h3>
          {dateData.length === 0
            ? <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text3)', fontSize: 13 }}>No data yet</div>
            : <ResponsiveContainer width="100%" height={220}>
              <LineChart data={dateData} {...chartProps}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" stroke="var(--text3)" tick={{ fontSize: 11 }} />
                <YAxis stroke="var(--text3)" tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="count" name="Students" stroke="var(--accent)" strokeWidth={2.5} dot={{ fill: 'var(--accent)', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          }
        </div>

        {/* By department pie */}
        <div className="card">
          <h3 style={{ fontFamily: 'Syne', fontSize: 16, fontWeight: 700, color: 'var(--text)', marginBottom: 20 }}>
            By Department
          </h3>
          {deptData.length === 0
            ? <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text3)', fontSize: 13 }}>No data yet</div>
            : <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={deptData} cx="50%" cy="50%" outerRadius={80} dataKey="value" nameKey="name" label={({ name, percent }) => `${name.split(' ')[0]} ${(percent*100).toFixed(0)}%`} labelLine={false} fontSize={10}>
                  {deptData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          }
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* By subject */}
        <div className="card">
          <h3 style={{ fontFamily: 'Syne', fontSize: 16, fontWeight: 700, color: 'var(--text)', marginBottom: 20 }}>
            Top Subjects
          </h3>
          {subjectData.length === 0
            ? <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text3)', fontSize: 13 }}>No data yet</div>
            : <ResponsiveContainer width="100%" height={200}>
              <BarChart data={subjectData} {...chartProps}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="var(--text3)" tick={{ fontSize: 10 }} />
                <YAxis stroke="var(--text3)" tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Records" fill="var(--green)" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          }
        </div>

        {/* By hour */}
        <div className="card">
          <h3 style={{ fontFamily: 'Syne', fontSize: 16, fontWeight: 700, color: 'var(--text)', marginBottom: 20 }}>
            Peak Hours
          </h3>
          {hourData.length === 0
            ? <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text3)', fontSize: 13 }}>No data yet</div>
            : <ResponsiveContainer width="100%" height={200}>
              <BarChart data={hourData} {...chartProps}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="hour" stroke="var(--text3)" tick={{ fontSize: 11 }} />
                <YAxis stroke="var(--text3)" tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Count" fill="#a78bfa" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          }
        </div>
      </div>
    </div>
  )
}
