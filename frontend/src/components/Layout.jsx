import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useEffect, useState } from 'react'
import {
  LayoutDashboard, Users, Camera, Video, ClipboardList,
  BarChart3, LogOut, Scan, CalendarDays, Shield
} from 'lucide-react'

const navItems = [
  {
    path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', code: 'DB', // ✅ fixed: was '/'
    hero: 'IRON MAN', badge: '⚙',
    color: '#e8c84a', color2: '#c0392b',
    glow: 'rgba(232,200,74,0.5)', bg: 'rgba(232,200,74,0.1)', border: 'rgba(232,200,74,0.5)',
  },
  {
    path: '/students', icon: Users, label: 'Students', code: 'ST',
    hero: 'THOR', badge: '⚡',
    color: '#7ecfff', color2: '#b0c4ff',
    glow: 'rgba(126,207,255,0.5)', bg: 'rgba(126,207,255,0.09)', border: 'rgba(126,207,255,0.5)',
  },
  {
    path: '/register-face', icon: Camera, label: 'Register Face', code: 'RF',
    hero: 'BLACK WIDOW', badge: '◎',
    color: '#ff4d6d', color2: '#ff8fa3',
    glow: 'rgba(255,77,109,0.5)', bg: 'rgba(255,77,109,0.09)', border: 'rgba(255,77,109,0.5)',
  },
  {
    path: '/live', icon: Video, label: 'Live Attendance', code: 'LA',
    hero: 'HULK', badge: '◈',
    color: '#39d353', color2: '#a3f7b5',
    glow: 'rgba(57,211,83,0.5)', bg: 'rgba(57,211,83,0.09)', border: 'rgba(57,211,83,0.5)',
  },
  {
    path: '/logs', icon: ClipboardList, label: 'Attendance Log', code: 'AL',
    hero: 'CAP. AMERICA', badge: '★',
    color: '#4f8ef7', color2: '#a8c8f8',
    glow: 'rgba(79,142,247,0.5)', bg: 'rgba(79,142,247,0.09)', border: 'rgba(79,142,247,0.5)',
  },
  {
    path: '/analytics', icon: BarChart3, label: 'Analytics', code: 'AN',
    hero: 'BLACK PANTHER', badge: '◆',
    color: '#c77dff', color2: '#e0aaff',
    glow: 'rgba(199,125,255,0.5)', bg: 'rgba(199,125,255,0.09)', border: 'rgba(199,125,255,0.5)',
  },
  {
    path: '/timetable', icon: CalendarDays, label: 'Timetable', code: 'TT',
    hero: 'HAWKEYE', badge: '◎',
    color: '#f4a23a', color2: '#ffd580',
    glow: 'rgba(244,162,58,0.5)', bg: 'rgba(244,162,58,0.09)', border: 'rgba(244,162,58,0.5)',
  },
]

/* ── Hero Tooltip ── */
function HeroTooltip({ hero, color, glow, badge, visible }) {
  return (
    <div style={{
      position: 'absolute',
      bottom: 'calc(100% + 10px)',
      left: '50%',
      transform: `translateX(-50%) translateY(${visible ? 0 : 6}px) scale(${visible ? 1 : 0.88})`,
      opacity: visible ? 1 : 0,
      transition: 'all 0.2s cubic-bezier(.34,1.56,.64,1)',
      pointerEvents: 'none',
      zIndex: 9999,
      background: 'rgba(4,5,8,0.97)',
      border: `1px solid ${color}60`,
      borderRadius: 5,
      padding: '5px 12px',
      whiteSpace: 'nowrap',
      boxShadow: `0 0 20px ${glow}, 0 8px 24px rgba(0,0,0,0.9)`,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ fontSize: 12 }}>{badge}</span>
        <span style={{ fontFamily: 'Orbitron, monospace', fontSize: 9, color, letterSpacing: '0.15em', fontWeight: 700 }}>{hero}</span>
      </div>
      <div style={{
        position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)',
        width: 0, height: 0,
        borderLeft: '5px solid transparent', borderRight: '5px solid transparent',
        borderTop: `5px solid ${color}60`,
      }} />
    </div>
  )
}

/* ── Single Nav Button ── */
function NavButton({ item }) {
  const [hovered, setHovered] = useState(false)
  const { path, icon: Icon, label, hero, badge, color, color2, glow, bg, border } = item

  return (
    <NavLink to={path} style={{ textDecoration: 'none', flexShrink: 0, position: 'relative' }}>
      {({ isActive }) => (
        <div
          style={{ position: 'relative' }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          <HeroTooltip hero={hero} color={color} glow={glow} badge={badge} visible={hovered && !isActive} />

          <button style={{
            display: 'flex', alignItems: 'center', gap: 7,
            padding: '7px 12px', borderRadius: 4,
            border: isActive ? `1px solid ${border}` : hovered ? `1px solid ${color}35` : '1px solid transparent',
            background: isActive ? bg : hovered ? `${bg}` : 'transparent',
            cursor: 'pointer',
            fontFamily: 'Rajdhani, sans-serif',
            fontSize: 12, fontWeight: 700,
            letterSpacing: '0.07em', textTransform: 'uppercase',
            transition: 'all 0.2s',
            position: 'relative', overflow: 'hidden',
            whiteSpace: 'nowrap',
            clipPath: 'polygon(7px 0%, 100% 0%, calc(100% - 7px) 100%, 0% 100%)',
            color: isActive ? color : hovered ? color : 'rgba(160,150,130,0.6)',
            boxShadow: isActive
              ? `0 0 18px ${glow}, inset 0 0 10px ${bg}`
              : hovered ? `0 0 10px ${glow}50` : 'none',
          }}>
            {/* Hero symbol */}
            <span style={{
              fontFamily: 'Share Tech Mono, monospace',
              fontSize: 9, lineHeight: 1, letterSpacing: '0.05em',
              color: isActive ? color : hovered ? `${color}80` : 'rgba(120,110,90,0.4)',
            }}>{badge}</span>

            {/* Icon */}
            <Icon
              size={13}
              strokeWidth={isActive ? 2 : 1.5}
              style={{ filter: isActive ? `drop-shadow(0 0 5px ${color})` : hovered ? `drop-shadow(0 0 3px ${color}80)` : 'none' }}
            />

            {/* Shimmer label */}
            <span style={{
              background: isActive || hovered
                ? `linear-gradient(90deg, ${color}, ${color2}, ${color})`
                : 'none',
              backgroundSize: '200% auto',
              WebkitBackgroundClip: isActive || hovered ? 'text' : 'unset',
              WebkitTextFillColor: isActive || hovered ? 'transparent' : 'inherit',
              animation: isActive ? 'hero-shimmer 3s linear infinite' : 'none',
            }}>{label}</span>

            {/* Active underline bar */}
            {isActive && (
              <div style={{
                position: 'absolute', bottom: 0, left: '8%', right: '8%', height: 2, borderRadius: 1,
                background: `linear-gradient(90deg, transparent, ${color}, ${color2}, ${color}, transparent)`,
                boxShadow: `0 0 10px ${color}`,
              }} />
            )}

            {/* Hover left edge flash */}
            {hovered && !isActive && (
              <div style={{
                position: 'absolute', left: 0, top: '15%', bottom: '15%', width: 2, borderRadius: 1,
                background: color, boxShadow: `0 0 8px ${color}`,
              }} />
            )}
          </button>
        </div>
      )}
    </NavLink>
  )
}

function HexGrid() {
  return (
    <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.05, pointerEvents: 'none', zIndex: 0 }}>
      <defs>
        <pattern id="hexnav" x="0" y="0" width="56" height="48" patternUnits="userSpaceOnUse">
          <polygon points="28,2 52,14 52,34 28,46 4,34 4,14" fill="none" stroke="#c8a951" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#hexnav)" />
    </svg>
  )
}

export default function Layout() {
  const { admin, logout } = useAuth()
  const navigate = useNavigate()
  const [time, setTime] = useState(new Date())
  const [glitch, setGlitch] = useState(false)

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    const i = setInterval(() => {
      setGlitch(true)
      setTimeout(() => setGlitch(false), 180)
    }, 9000)
    return () => clearInterval(i)
  }, [])

  const handleLogout = () => { logout(); navigate('/login') }
  const pad = n => String(n).padStart(2, '0')
  const timeStr = `${pad(time.getHours())}:${pad(time.getMinutes())}:${pad(time.getSeconds())}`

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;700;900&family=Rajdhani:wght@300;400;500;600;700&family=Share+Tech+Mono&display=swap');

        @keyframes scanline {
          0%  { top: -4px; opacity: 0; }
          5%  { opacity: 0.5; }
          95% { opacity: 0.5; }
          100%{ top: 100%; opacity: 0; }
        }
        @keyframes arc-reactor {
          0%,100% { box-shadow: 0 0 12px 2px rgba(232,200,74,0.6), inset 0 0 10px rgba(232,200,74,0.3); }
          50%     { box-shadow: 0 0 26px 6px rgba(232,200,74,0.8), inset 0 0 18px rgba(232,200,74,0.5); }
        }
        @keyframes spin-slow { from { transform: rotate(0deg); }  to { transform: rotate(360deg); } }
        @keyframes flicker   { 0%,100%{opacity:1} 92%{opacity:1} 93%{opacity:0.3} 94%{opacity:1} 96%{opacity:0.5} 97%{opacity:1} }
        @keyframes bootIn    { from { opacity:0; transform:translateY(-6px); } to { opacity:1; transform:none; } }
        @keyframes dot-pulse { 0%,100%{opacity:0.5;transform:scale(0.9)} 50%{opacity:1;transform:scale(1.35)} }
        @keyframes corner-blink { 0%,100%{opacity:0.3} 50%{opacity:1} }
        @keyframes ticker    { from { transform: translateX(0); }  to { transform: translateX(-50%); } }
        @keyframes hero-shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
        @keyframes stripe-glow  { 0%,100%{opacity:0.75} 50%{opacity:1} }

        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: #070a10; }
        ::-webkit-scrollbar-thumb { background: rgba(200,169,81,0.3); border-radius: 2px; }
        ::-webkit-scrollbar-thumb:hover { background: #c8a951; }

        nav::-webkit-scrollbar { display: none; }
        nav { scrollbar-width: none; -ms-overflow-style: none; }

        .logout-btn {
          display: flex; align-items: center; gap: 6px;
          padding: 7px 14px; border-radius: 3px;
          border: 1px solid rgba(192,57,43,0.4);
          background: rgba(192,57,43,0.08);
          color: #d07060; cursor: pointer;
          font-family: 'Rajdhani', sans-serif;
          font-size: 12px; font-weight: 700;
          letter-spacing: 0.12em; text-transform: uppercase;
          transition: all 0.18s;
          clip-path: polygon(6px 0%,100% 0%,calc(100% - 6px) 100%,0% 100%);
          white-space: nowrap;
          flex-shrink: 0;
        }
        .logout-btn:hover {
          background: rgba(192,57,43,0.22); color: #ff6050;
          border-color: rgba(231,76,60,0.65);
          box-shadow: 0 0 16px rgba(192,57,43,0.4);
        }
      `}</style>

      <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', background: 'var(--bg)', position: 'relative' }}>
        <HexGrid />

        {/* ══ TOP NAVBAR ══ */}
        <header style={{
          height: 68,
          background: 'linear-gradient(180deg, rgba(8,11,16,0.99) 0%, rgba(4,6,10,0.97) 100%)',
          borderBottom: '1px solid rgba(200,169,81,0.14)',
          display: 'flex', alignItems: 'center',
          padding: '0 16px', gap: 6,
          flexShrink: 0, position: 'relative', zIndex: 100, overflow: 'visible',
          boxShadow: '0 4px 40px rgba(0,0,0,0.9)',
          animation: 'bootIn 0.5s ease-out both',
        }}>

          {/* Scanline */}
          <div style={{ position: 'absolute', left: 0, right: 0, height: 2, top: 0, overflow: 'hidden', zIndex: 2, pointerEvents: 'none', animation: 'scanline 5s linear infinite' }}>
            <div style={{ height: '100%', background: 'linear-gradient(90deg,transparent 0%,#c8a951 40%,#e8c84a 50%,#c8a951 60%,transparent 100%)', opacity: 0.55 }} />
          </div>

          {/* Corner brackets */}
          {[
            { top: 4, left: 4,   borderTop: '1.5px solid #c8a951', borderLeft: '1.5px solid #c8a951' },
            { top: 4, right: 4,  borderTop: '1.5px solid #c8a951', borderRight: '1.5px solid #c8a951' },
            { bottom: 4, left: 4,  borderBottom: '1.5px solid #c8a951', borderLeft: '1.5px solid #c8a951' },
            { bottom: 4, right: 4, borderBottom: '1.5px solid #c8a951', borderRight: '1.5px solid #c8a951', animation: 'corner-blink 2.5s ease-in-out infinite' },
          ].map((s, i) => (
            <div key={i} style={{ position: 'absolute', width: 10, height: 10, ...s }} />
          ))}

          {/* ── LOGO ── */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginRight: 14, flexShrink: 0 }}>
            <div style={{ position: 'relative', width: 42, height: 42, flexShrink: 0 }}>
              <div style={{
                position: 'absolute', inset: -4, borderRadius: '50%',
                border: '1px solid rgba(232,200,74,0.35)',
                animation: 'spin-slow 10s linear infinite',
              }}>
                {[0, 90, 180, 270].map(deg => (
                  <div key={deg} style={{
                    position: 'absolute', width: 5, height: 5, borderRadius: '50%',
                    background: '#e8c84a', top: '50%', left: '50%',
                    transform: `rotate(${deg}deg) translateX(21px) translate(-50%,-50%)`,
                    boxShadow: '0 0 6px #e8c84a',
                  }} />
                ))}
              </div>
              <div style={{
                width: '100%', height: '100%', borderRadius: '50%',
                background: 'radial-gradient(circle at 35% 35%, #ffe066 0%, #c8a951 40%, #3a2800 100%)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                animation: 'arc-reactor 2.5s ease-in-out infinite',
                border: '1px solid rgba(232,200,74,0.5)',
              }}>
                <Scan size={18} color="#ffe8a0" strokeWidth={1.5} />
              </div>
            </div>

            <div>
              <div style={{
                fontFamily: 'Orbitron, monospace', fontWeight: 900, fontSize: 14,
                color: '#e8c84a', letterSpacing: '0.18em',
                textShadow: '0 0 20px rgba(232,200,74,0.6)',
                animation: glitch ? 'none' : 'flicker 18s ease-in-out infinite',
              }}>FACEATTEND</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 1 }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', animation: 'dot-pulse 2s ease-in-out infinite' }} />
                <span style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: 8, color: '#22c55e', letterSpacing: '0.1em' }}>AVENGERS SYSTEM · ONLINE</span>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div style={{ width: 1, height: 38, background: 'linear-gradient(180deg,transparent,#c8a951,transparent)', marginRight: 8, flexShrink: 0 }} />

          {/* ══ NAV BUTTONS ══ */}
          <nav style={{
            display: 'flex', alignItems: 'center', gap: 2,
            flex: 1, minWidth: 0,
            overflowX: 'auto', overflowY: 'visible',
          }}>
            {navItems.map(item => <NavButton key={item.path} item={item} />)}
          </nav>

          {/* ── RIGHT PANEL ── */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0, marginLeft: 10 }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{
                fontFamily: 'Share Tech Mono, monospace', fontSize: 16, color: '#e8c84a',
                letterSpacing: '0.1em', textShadow: '0 0 12px rgba(232,200,74,0.5)',
                animation: 'flicker 14s ease-in-out infinite',
              }}>{timeStr}</div>
              <div style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: 9, color: 'rgba(200,169,81,0.5)', letterSpacing: '0.08em', textAlign: 'right' }}>
                {time.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase()}
              </div>
            </div>

            <div style={{ width: 1, height: 36, background: 'linear-gradient(180deg,transparent,rgba(200,169,81,0.25),transparent)' }} />

            <div style={{ position: 'relative' }}>
              <div style={{
                width: 34, height: 34, borderRadius: '50%',
                background: 'linear-gradient(135deg,rgba(14,20,32,1),rgba(200,169,81,0.15))',
                border: '1px solid rgba(200,169,81,0.4)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 0 12px rgba(200,169,81,0.2)',
              }}>
                <Shield size={15} color="#e8c84a" strokeWidth={1.5} />
              </div>
              <div style={{
                position: 'absolute', bottom: -1, right: -1,
                width: 8, height: 8, borderRadius: '50%',
                background: '#22c55e', border: '1.5px solid #04060a',
                animation: 'dot-pulse 2s ease-in-out infinite',
              }} />
            </div>

            <div>
              <div style={{ fontFamily: 'Orbitron, monospace', fontSize: 11, fontWeight: 700, color: '#e8e0cc', letterSpacing: '0.1em' }}>
                {(admin?.name || 'AGENT').toUpperCase()}
              </div>
              <div style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: 9, color: 'rgba(200,169,81,0.6)', letterSpacing: '0.08em' }}>
                {(admin?.college || 'SHIELD').toUpperCase()}
              </div>
            </div>

            <button className="logout-btn" onClick={handleLogout}>
              <LogOut size={13} /> LOGOUT
            </button>
          </div>
        </header>

        {/* ══ AVENGERS COLOR STRIPE ══ */}
        <div style={{ height: 3, flexShrink: 0, display: 'flex' }}>
          {navItems.map(({ hero, color, glow }) => (
            <div key={hero} style={{
              flex: 1, background: color,
              boxShadow: `0 0 10px ${glow}`,
              animation: 'stripe-glow 3s ease-in-out infinite',
              animationDelay: navItems.findIndex(n => n.hero === hero) * 0.4 + 's',
            }} />
          ))}
        </div>

        {/* ══ TICKER BAR ══ */}
        <div style={{
          height: 22, flexShrink: 0,
          background: 'rgba(4,6,10,0.95)',
          borderBottom: '1px solid rgba(200,169,81,0.07)',
          display: 'flex', alignItems: 'center', overflow: 'hidden',
        }}>
          <div style={{
            padding: '0 12px', borderRight: '1px solid rgba(200,169,81,0.15)',
            flexShrink: 0, display: 'flex', alignItems: 'center', gap: 5,
            background: 'rgba(200,169,81,0.05)',
          }}>
            <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#e74c3c', animation: 'dot-pulse 1.5s ease-in-out infinite' }} />
            <span style={{ fontFamily: 'Orbitron, monospace', fontSize: 7, color: '#e8c84a', letterSpacing: '0.15em' }}>LIVE</span>
          </div>
          <div style={{ flex: 1, overflow: 'hidden', maskImage: 'linear-gradient(90deg,transparent,black 4%,black 96%,transparent)' }}>
            <div style={{ display: 'flex', gap: 64, animation: 'ticker 28s linear infinite', whiteSpace: 'nowrap' }}>
              {Array(3).fill([
                '⚙ IRON MAN · STARK BIOMETRIC ENGINE v4.2',
                '⚡ THOR · ASGARDIAN LIGHTNING GRID ONLINE',
                '◎ BLACK WIDOW · COVERT FACE-ID PROTOCOL ACTIVE',
                '◈ HULK · GAMMA-POWERED LIVE SCAN READY',
                '★ CAP. AMERICA · VIBRANIUM LOG SECURED',
                '◆ BLACK PANTHER · WAKANDA ANALYTICS ENGINE',
                '◎ HAWKEYE · PRECISION TIMETABLE LOCKED',
              ]).flat().map((txt, i) => (
                <span key={i} style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: 9, letterSpacing: '0.08em', color: 'rgba(90,85,70,0.9)', flexShrink: 0 }}>{txt}</span>
              ))}
            </div>
          </div>
        </div>

        {/* ══ MAIN CONTENT ══ */}
        <main style={{ flex: 1, overflow: 'auto', background: 'var(--bg)', position: 'relative' }}>
          <div style={{ position: 'fixed', bottom: '8%', right: '4%', width: 500, height: 500, pointerEvents: 'none', zIndex: 0, background: 'radial-gradient(circle, rgba(200,169,81,0.03) 0%, transparent 70%)' }} />
          <div style={{ position: 'fixed', top: '15%', left: '2%', width: 350, height: 350, pointerEvents: 'none', zIndex: 0, background: 'radial-gradient(circle, rgba(192,57,43,0.03) 0%, transparent 70%)' }} />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <Outlet />
          </div>
        </main>
      </div>
    </>
  )
}