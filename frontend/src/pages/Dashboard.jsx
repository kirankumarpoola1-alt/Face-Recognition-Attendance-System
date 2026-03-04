import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'
import { Users, Camera, CheckSquare, Database, ArrowRight, Video, TrendingUp, Shield, Zap, Activity } from 'lucide-react'

/* ── Animated counter hook ── */
function useCounter(target, duration = 1200) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    if (!target) return
    let start = 0
    const step = target / (duration / 16)
    const timer = setInterval(() => {
      start += step
      if (start >= target) { setVal(target); clearInterval(timer) }
      else setVal(Math.floor(start))
    }, 16)
    return () => clearInterval(timer)
  }, [target])
  return val
}

/* ── Particle field ── */
function ParticleField() {
  const particles = Array.from({ length: 22 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    size: Math.random() * 3 + 1,
    duration: Math.random() * 14 + 8,
    delay: Math.random() * 10,
    color: i % 3 === 0 ? '#c8a951' : i % 3 === 1 ? '#4fc3f7' : '#c0392b',
  }))
  return (
    <div className="particle-field">
      {particles.map(p => (
        <span key={p.id} style={{
          left: p.left, bottom: 0,
          width: p.size, height: p.size,
          background: p.color,
          boxShadow: `0 0 ${p.size * 3}px ${p.color}`,
          animationDuration: `${p.duration}s`,
          animationDelay: `${p.delay}s`,
          opacity: 0.6,
        }}/>
      ))}
    </div>
  )
}

/* ── HUD corner brackets on the viewport ── */
function HUDCorners() {
  return (
    <>
      <div className="hud-corner hud-corner-tl"/>
      <div className="hud-corner hud-corner-tr"/>
      <div className="hud-corner hud-corner-bl"/>
      <div className="hud-corner hud-corner-br"/>
    </>
  )
}

/* ── Animated arc ring around stat icons ── */
function ArcRing({ color }) {
  return (
    <svg width="54" height="54" style={{ position:'absolute', top:-5, left:-5, pointerEvents:'none' }}>
      <circle cx="27" cy="27" r="24" fill="none" stroke={color} strokeWidth="1"
        strokeDasharray="40 110" strokeOpacity="0.4"
        style={{ animation:'spin-ccw 6s linear infinite', transformOrigin:'27px 27px' }}/>
      <circle cx="27" cy="27" r="24" fill="none" stroke={color} strokeWidth="0.5"
        strokeDasharray="15 135" strokeOpacity="0.25"
        style={{ animation:'spin-slow 10s linear infinite', transformOrigin:'27px 27px' }}/>
    </svg>
  )
}

/* ── Stat Card ── */
function StatCard({ label, value, icon: Icon, color, glow, delay }) {
  const count = useCounter(value)
  return (
    <div className="card" style={{
      animationDelay: `${delay}s`,
      transition:'all 0.3s',
    }}
      onMouseEnter={e => { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow=`0 0 28px ${glow}, 0 8px 32px rgba(0,0,0,0.6)`; }}
      onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow=''; }}
    >
      {/* Top-right code tag */}
      <div style={{
        position:'absolute', top:10, right:14,
        fontFamily:'Share Tech Mono', fontSize:10,  /* was 9 */
        color, opacity:0.5,                          /* was 0.35 */
        letterSpacing:'0.1em',
      }}>
        SYS-{String(Math.floor(Math.random()*900)+100)}
      </div>

      {/* Icon with arc ring */}
      <div style={{ position:'relative', width:44, height:44, marginBottom:18 }}>
        <ArcRing color={color}/>
        <div style={{
          width:44, height:44, borderRadius:10,
          background:`linear-gradient(135deg, ${color}18, ${color}08)`,
          border:`1px solid ${color}30`,
          display:'flex', alignItems:'center', justifyContent:'center',
          boxShadow:`0 0 14px ${glow}`,
        }}>
          <Icon size={22} color={color} strokeWidth={1.5}/>  {/* was size 20 */}
        </div>
      </div>

      {/* Value */}
      <div style={{
        fontFamily:'Orbitron', fontSize:42, fontWeight:900,  /* was 36 */
        color, letterSpacing:'-0.02em',
        textShadow:`0 0 24px ${glow}`,
        lineHeight:1, marginBottom:8,
      }}>
        {count.toLocaleString()}
      </div>

      {/* Label */}
      <div style={{
        fontFamily:'Share Tech Mono', fontSize:12,  /* was 10 */
        color:'var(--text2)', letterSpacing:'0.14em', textTransform:'uppercase',
        opacity:0.9,                                 /* added for brightness */
      }}>
        {label}
      </div>

      {/* Bottom bar */}
      <div style={{ position:'absolute', bottom:0, left:0, right:0, height:2, borderRadius:'0 0 12px 12px', overflow:'hidden' }}>
        <div style={{
          height:'100%', width:'60%',
          background:`linear-gradient(90deg, transparent, ${color}, transparent)`,
          animation:'bar-slide 3s ease-in-out infinite',
        }}/>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { admin } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState({ total_students:0, registered_faces:0, today_attendance:0, total_records:0 })
  const [recentAtt, setRecentAtt] = useState([])
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    axios.get('/api/attendance/stats').then(r => setStats(r.data)).catch(()=>{})
    axios.get('/api/attendance').then(r => setRecentAtt(r.data.slice(0,5))).catch(()=>{})
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const cards = [
    { label:'Total Students',     value:stats.total_students,    icon:Users,       color:'#4fc3f7', glow:'rgba(79,195,247,0.3)' },
    { label:'Faces Registered',   value:stats.registered_faces,  icon:Camera,      color:'#a78bfa', glow:'rgba(167,139,250,0.3)' },
    { label:"Today's Attendance", value:stats.today_attendance,  icon:CheckSquare, color:'#22d3a5', glow:'rgba(34,211,165,0.3)' },
    { label:'Total Records',      value:stats.total_records,     icon:Database,    color:'#c8a951', glow:'rgba(200,169,81,0.3)' },
  ]

  const quickActions = [
    { label:'Register New Student', desc:'Add student & capture face',  path:'/students', icon:Users,       color:'#4fc3f7' },
    { label:'Start Live Attendance',desc:'Mark attendance via camera',  path:'/live',     icon:Video,       color:'#22d3a5' },
    { label:'View Analytics',       desc:'Charts & department reports', path:'/analytics',icon:TrendingUp,  color:'#a78bfa' },
  ]

  const hour = time.getHours()
  const greeting = hour < 12 ? 'GOOD MORNING' : hour < 17 ? 'GOOD AFTERNOON' : 'GOOD EVENING'
  const pad = n => String(n).padStart(2,'0')
  const timeStr = `${pad(hour)}:${pad(time.getMinutes())}:${pad(time.getSeconds())}`

  return (
    <>
      <style>{`
        @keyframes spin-slow  { from{transform:rotate(0deg)}   to{transform:rotate(360deg)} }
        @keyframes spin-ccw   { from{transform:rotate(0deg)}   to{transform:rotate(-360deg)} }
        @keyframes bar-slide  { 0%{margin-left:-60%} 100%{margin-left:100%} }
        @keyframes row-enter  { from{opacity:0;transform:translateX(-12px)} to{opacity:1;transform:none} }
        @keyframes pulse-dot  { 0%,100%{opacity:0.5;transform:scale(0.9)} 50%{opacity:1;transform:scale(1.3);box-shadow:0 0 8px currentColor} }
        @keyframes hud-line   { 0%{width:0;opacity:0} 60%{opacity:1} 100%{width:100%;opacity:0.6} }
        @keyframes flicker    { 0%,100%{opacity:1} 92%{opacity:1} 93%{opacity:0.3} 94%{opacity:1} 96%{opacity:0.5} 97%{opacity:1} }
        @keyframes energy-bar { from{width:0} to{width:var(--target-w)} }
      `}</style>

      <ParticleField/>
      <HUDCorners/>
      <div className="global-scanline"/>

      <div className="page-fade" style={{ padding:'36px 40px 60px', position:'relative' }}>

        {/* ── HEADER ── */}
        <div style={{ marginBottom:36, position:'relative' }}>
          {/* HUD top line */}
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
            <div style={{ width:3, height:14, background:'var(--red2)', boxShadow:'0 0 8px var(--red2)' }}/>
            <span style={{
              fontFamily:'Share Tech Mono', fontSize:12,  /* was 10 */
              color:'var(--gold)', letterSpacing:'0.15em', opacity:0.85,  /* was 0.7 */
            }}>
              {time.toLocaleDateString('en-US',{ weekday:'long', year:'numeric', month:'long', day:'numeric' }).toUpperCase()}
            </span>
            <div style={{ flex:1, height:1, background:'linear-gradient(90deg, rgba(200,169,81,0.3), transparent)', animation:'hud-line 2s ease forwards' }}/>
            <span style={{
              fontFamily:'Share Tech Mono', fontSize:16,  /* was 13 */
              color:'var(--gold)', letterSpacing:'0.1em',
              textShadow:'0 0 10px rgba(200,169,81,0.4)',
              animation:'flicker 15s ease-in-out infinite',
            }}>
              {timeStr}
            </span>
          </div>

          {/* Greeting */}
          <h1 style={{
            fontFamily:'Orbitron', fontSize:32, fontWeight:900,  /* was 28 */
            color:'var(--text)', letterSpacing:'0.04em',
            textShadow:'0 0 30px rgba(200,169,81,0.15)',
            lineHeight:1.1, marginBottom:4,
          }}>
            {greeting},{' '}
            <span style={{ color:'var(--gold2)', textShadow:'0 0 24px rgba(200,169,81,0.5)' }}>
              {admin?.name?.split(' ')[0]?.toUpperCase() || 'AGENT'}
            </span>
            {' '}
            <span style={{ fontSize:26 }}>👋</span>  {/* was 22 */}
          </h1>

          {/* Status row */}
          <div style={{ display:'flex', alignItems:'center', gap:16, marginTop:10 }}>
            <div style={{ display:'flex', alignItems:'center', gap:7 }}>
              <div style={{ width:8, height:8, borderRadius:'50%', background:'#22c55e', animation:'pulse-dot 2s ease-in-out infinite', color:'#22c55e' }}/>  {/* was 7px */}
              <span style={{ fontFamily:'Share Tech Mono', fontSize:12, color:'#22c55e', letterSpacing:'0.1em' }}>SYSTEMS ONLINE</span>  {/* was 10 */}
            </div>
            <div style={{ width:1, height:14, background:'var(--border)' }}/>
            <span style={{ fontFamily:'Share Tech Mono', fontSize:12, color:'var(--text2)', letterSpacing:'0.08em' }}>  {/* was 10 */}
              {(admin?.college || '').toUpperCase()}
            </span>
            <div style={{ width:1, height:14, background:'var(--border)' }}/>
            <div style={{ display:'flex', alignItems:'center', gap:6 }}>
              <Shield size={13} color="var(--gold)" strokeWidth={1.5}/>  {/* was 11 */}
              <span style={{ fontFamily:'Share Tech Mono', fontSize:12, color:'var(--gold)', letterSpacing:'0.08em', opacity:0.85 }}>SHIELD CLEARANCE</span>  {/* was 10, opacity 0.7 */}
            </div>
          </div>
        </div>

        {/* ── STAT CARDS ── */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:18, marginBottom:28 }}>
          {cards.map((c,i) => <StatCard key={c.label} {...c} delay={i*0.08}/>)}
        </div>

        {/* ── SYSTEM HEALTH BAR ── */}
        <div className="card" style={{ marginBottom:24, padding:'18px 24px' }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
              <Activity size={16} color="var(--gold)" strokeWidth={1.5}/>  {/* was 14 */}
              <span style={{ fontFamily:'Share Tech Mono', fontSize:12, color:'var(--gold)', letterSpacing:'0.12em' }}>SYSTEM HEALTH MONITOR</span>  {/* was 10 */}
            </div>
            <span style={{ fontFamily:'Share Tech Mono', fontSize:12, color:'#22d3a5', letterSpacing:'0.1em' }}>ALL NOMINAL</span>  {/* was 10 */}
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16 }}>
            {[
              { label:'Face Recognition', val:100, color:'#4fc3f7' },
              { label:'Attendance Sync',  val:100, color:'#22d3a5' },
              { label:'Database Status',  val:98,  color:'#c8a951' },
              { label:'Network Link',     val:98,  color:'#a78bfa' },
            ].map(({ label, val, color }) => (
              <div key={label}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                  <span style={{
                    fontFamily:'Share Tech Mono', fontSize:11,  /* was 9 */
                    color:'var(--text2)', letterSpacing:'0.08em',
                    opacity:0.9,
                  }}>{label.toUpperCase()}</span>
                  <span style={{
                    fontFamily:'Orbitron', fontSize:11, color, fontWeight:700,  /* was 9 */
                  }}>{val}%</span>
                </div>
                <div style={{ height:4, background:'rgba(255,255,255,0.06)', borderRadius:2, overflow:'hidden' }}>  {/* was height 3 */}
                  <div style={{
                    height:'100%', width:`${val}%`, borderRadius:2,
                    background:`linear-gradient(90deg, ${color}88, ${color})`,
                    boxShadow:`0 0 6px ${color}`,
                    animation:'energy-bar 1.5s ease-out both',
                    '--target-w': `${val}%`,
                  }}/>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── LOWER GRID ── */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:22 }}>

          {/* Quick Actions */}
          <div className="card">
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:20 }}>
              <Zap size={17} color="var(--gold)" strokeWidth={1.5}/>  {/* was 15 */}
              <h2 style={{
                fontFamily:'Orbitron', fontSize:16, fontWeight:700,  /* was 14 */
                color:'var(--text)', letterSpacing:'0.08em',
              }}>
                QUICK ACTIONS
              </h2>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {quickActions.map(({ label, desc, path, icon: Icon, color }, i) => (
                <div key={label}
                  onClick={() => navigate(path)}
                  style={{
                    display:'flex', alignItems:'center', gap:14, padding:'14px 16px',
                    background:'rgba(4,6,10,0.6)', borderRadius:8, cursor:'pointer',
                    border:'1px solid var(--border)', transition:'all 0.2s',
                    backdropFilter:'blur(4px)',
                    animation:`row-enter 0.4s ease both`, animationDelay:`${i*0.1}s`,
                    position:'relative', overflow:'hidden',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = color+'55'
                    e.currentTarget.style.background = `${color}08`
                    e.currentTarget.style.transform = 'translateX(4px)'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = 'var(--border)'
                    e.currentTarget.style.background = 'rgba(4,6,10,0.6)'
                    e.currentTarget.style.transform = ''
                  }}
                >
                  {/* Left accent */}
                  <div style={{ position:'absolute', left:0, top:0, bottom:0, width:2, background:color, boxShadow:`0 0 8px ${color}`, borderRadius:'4px 0 0 4px' }}/>
                  <div style={{ width:40, height:40, borderRadius:8, background:`${color}14`, border:`1px solid ${color}30`,  /* was 38px */
                    display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                    <Icon size={19} color={color} strokeWidth={1.5}/>  {/* was 17 */}
                  </div>
                  <div style={{ flex:1 }}>
                    <div style={{
                      fontFamily:'Rajdhani', fontSize:16, fontWeight:700,  /* was 14 */
                      color:'var(--text)', letterSpacing:'0.06em',
                    }}>{label}</div>
                    <div style={{
                      fontFamily:'Share Tech Mono', fontSize:11,  /* was 10 */
                      color:'var(--text2)', marginTop:3, letterSpacing:'0.05em',
                      opacity:0.9,
                    }}>{desc}</div>
                  </div>
                  <ArrowRight size={16} color={color} strokeWidth={1.5} style={{ opacity:0.7 }}/>  {/* was 14, opacity 0.6 */}
                </div>
              ))}
            </div>
          </div>

          {/* Recent Attendance */}
          <div className="card">
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
              <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                <div style={{ width:8, height:8, borderRadius:'50%', background:'#22d3a5', animation:'pulse-dot 2s ease-in-out infinite', color:'#22d3a5' }}/>  {/* was 7px */}
                <h2 style={{
                  fontFamily:'Orbitron', fontSize:16, fontWeight:700,  /* was 14 */
                  color:'var(--text)', letterSpacing:'0.08em',
                }}>
                  RECENT ATTENDANCE
                </h2>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/logs')}>VIEW ALL</button>
            </div>

            {recentAtt.length === 0 ? (
              <div style={{ textAlign:'center', padding:'36px 20px', color:'var(--text3)' }}>
                <div style={{ width:60, height:60, borderRadius:'50%', border:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 14px' }}>  {/* was 56px */}
                  <CheckSquare size={26} color="var(--text3)" strokeWidth={1}/>  {/* was 24 */}
                </div>
                <p style={{ fontFamily:'Share Tech Mono', fontSize:13, letterSpacing:'0.1em', color:'var(--text2)' }}>NO RECORDS FOUND</p>  {/* was 11 */}
                <p style={{ fontFamily:'Share Tech Mono', fontSize:11, marginTop:5, letterSpacing:'0.08em' }}>INITIATE LIVE ATTENDANCE TO LOG DATA</p>  {/* was 9 */}
              </div>
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                {recentAtt.map((r, i) => (
                  <div key={r.id} style={{
                    display:'flex', alignItems:'center', gap:12,
                    padding:'12px 14px',  /* was 10px 12px */
                    background:'rgba(4,6,10,0.5)',
                    borderRadius:8, border:'1px solid var(--border)',
                    animation:`row-enter 0.4s ease both`, animationDelay:`${i*0.07}s`,
                  }}>
                    <div style={{
                      width:38, height:38, borderRadius:8,  /* was 34px */
                      background:'linear-gradient(135deg,rgba(34,211,165,0.15),rgba(34,211,165,0.05))',
                      border:'1px solid rgba(34,211,165,0.25)',
                      display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
                    }}>
                      <span style={{ fontFamily:'Orbitron', fontSize:14, fontWeight:900, color:'#22d3a5' }}>  {/* was 12 */}
                        {r.student_name?.charAt(0)?.toUpperCase()}
                      </span>
                    </div>
                    <div style={{ flex:1 }}>
                      <div style={{
                        fontFamily:'Rajdhani', fontSize:16, fontWeight:700,  /* was 14, weight 600 */
                        color:'var(--text)', letterSpacing:'0.04em',
                      }}>{r.student_name}</div>
                      <div style={{
                        fontFamily:'Share Tech Mono', fontSize:11,  /* was 9 */
                        color:'var(--text2)', marginTop:3, letterSpacing:'0.06em',
                        opacity:0.9,
                      }}>
                        {r.subject} · {r.student_id}
                      </div>
                    </div>
                    <div style={{ textAlign:'right' }}>
                      <div style={{
                        fontFamily:'Share Tech Mono', fontSize:13,  /* was 11 */
                        color:'#22d3a5', letterSpacing:'0.06em', fontWeight:700,
                      }}>{r.time_in}</div>
                      <div style={{
                        fontFamily:'Share Tech Mono', fontSize:10,  /* was 9 */
                        color:'var(--text3)', marginTop:3,
                      }}>{r.date}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}