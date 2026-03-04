import { useState, useRef, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Webcam from 'react-webcam'
import axios from 'axios'
import { Camera, RefreshCw, Check, Search, ChevronDown, X, Target, Eye, AlertTriangle, Shield } from 'lucide-react'

// ── Black Widow palette ──
const BW = {
  primary:  '#ff4d6d',
  secondary:'#ff8fa3',
  glow:     'rgba(255,77,109,0.45)',
  bg:       'rgba(255,77,109,0.07)',
  border:   'rgba(255,77,109,0.3)',
  dark:     'rgba(20,6,10,0.92)',
}

function WebBg() {
  return (
    <svg style={{ position:'fixed', inset:0, width:'100%', height:'100%', pointerEvents:'none', zIndex:0, opacity:0.045 }}>
      <defs>
        <radialGradient id="webFade" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ff4d6d" stopOpacity="1"/>
          <stop offset="100%" stopColor="#ff4d6d" stopOpacity="0"/>
        </radialGradient>
      </defs>
      {[80,160,260,380,520].map((r,i) => (
        <circle key={i} cx="728" cy="400" r={r} fill="none" stroke="#ff4d6d" strokeWidth="0.5" opacity={0.8 - i*0.12}/>
      ))}
      {Array.from({length:12},(_,i) => {
        const angle = (i * 30) * Math.PI / 180
        return <line key={i} x1="728" y1="400" x2={728 + Math.cos(angle)*600} y2={400 + Math.sin(angle)*600} stroke="#ff4d6d" strokeWidth="0.4" opacity="0.6"/>
      })}
      <line x1="0" y1="200" x2="1600" y2="200" stroke="#ff4d6d" strokeWidth="0.3" strokeDasharray="6 14" opacity="0.3"/>
      <line x1="0" y1="500" x2="1600" y2="500" stroke="#ff4d6d" strokeWidth="0.3" strokeDasharray="6 14" opacity="0.2"/>
      <line x1="300" y1="0" x2="300" y2="900" stroke="#ff4d6d" strokeWidth="0.3" strokeDasharray="6 14" opacity="0.15"/>
      <line x1="1100" y1="0" x2="1100" y2="900" stroke="#ff4d6d" strokeWidth="0.3" strokeDasharray="6 14" opacity="0.15"/>
    </svg>
  )
}

function TargetReticle({ active }) {
  return (
    <div style={{ position:'absolute', inset:0, pointerEvents:'none', zIndex:2 }}>
      {[
        { top:'12%', left:'10%',  borderTop:`2px solid ${BW.primary}`, borderLeft:`2px solid ${BW.primary}` },
        { top:'12%', right:'10%', borderTop:`2px solid ${BW.primary}`, borderRight:`2px solid ${BW.primary}` },
        { bottom:'12%', left:'10%',  borderBottom:`2px solid ${BW.primary}`, borderLeft:`2px solid ${BW.primary}` },
        { bottom:'12%', right:'10%', borderBottom:`2px solid ${BW.primary}`, borderRight:`2px solid ${BW.primary}` },
      ].map((s,i) => (
        <div key={i} style={{ position:'absolute', width:28, height:28, ...s, boxShadow:`0 0 8px ${BW.glow}` }}/>
      ))}

      <div style={{ position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)', width:60, height:60 }}>
        <div style={{ position:'absolute', top:'50%', left:0, right:0, height:1, background:BW.primary, opacity:0.5, transform:'translateY(-50%)' }}/>
        <div style={{ position:'absolute', left:'50%', top:0, bottom:0, width:1, background:BW.primary, opacity:0.5, transform:'translateX(-50%)' }}/>
        <div style={{ position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)', width:12, height:12, borderRadius:'50%', border:`1.5px solid ${BW.primary}`, boxShadow:`0 0 8px ${BW.glow}` }}/>
      </div>

      {active && (
        <div style={{
          position:'absolute', left:0, right:0, height:2,
          background:`linear-gradient(90deg, transparent, ${BW.primary}, ${BW.secondary}, ${BW.primary}, transparent)`,
          boxShadow:`0 0 10px ${BW.glow}`,
          animation:'scanV 2.5s ease-in-out infinite',
        }}/>
      )}

      {/* Status label — font size increased */}
      <div style={{
        position:'absolute', bottom:14, left:'50%', transform:'translateX(-50%)',
        background:'rgba(0,0,0,0.75)', backdropFilter:'blur(6px)',
        border:`1px solid ${BW.border}`,
        borderRadius:3, padding:'6px 16px',
        clipPath:'polygon(6px 0%,100% 0%,calc(100% - 6px) 100%,0% 100%)',
      }}>
        <span style={{ fontFamily:'Share Tech Mono, monospace', fontSize:12, color:BW.primary, letterSpacing:'0.12em' }}>
          {active ? '● BIOMETRIC SCAN ACTIVE' : '◎ FACE THE CAMERA'}
        </span>
      </div>

      {/* Corner data tags — slightly increased */}
      <div style={{ position:'absolute', top:10, left:10, fontFamily:'Share Tech Mono, monospace', fontSize:10, color:BW.primary, opacity:0.6, letterSpacing:'0.08em' }}>ID:BW-RF</div>
      <div style={{ position:'absolute', top:10, right:10, fontFamily:'Share Tech Mono, monospace', fontSize:10, color:BW.primary, opacity:0.6, letterSpacing:'0.08em', textAlign:'right' }}>MODE:CAPTURE</div>
      <div style={{ position:'absolute', bottom:10, left:10, fontFamily:'Share Tech Mono, monospace', fontSize:10, color:BW.primary, opacity:0.5, letterSpacing:'0.08em' }}>NATASHA.PROTOCOL</div>
    </div>
  )
}

export default function RegisterFace() {
  const location = useLocation()
  const webcamRef = useRef(null)

  const [students, setStudents]         = useState([])
  const [selectedId, setSelectedId]     = useState(location.state?.studentId || '')
  const [selectedName, setSelectedName] = useState(location.state?.name || '')
  const [search, setSearch]             = useState('')
  const [captured, setCaptured]         = useState(null)
  const [status, setStatus]             = useState(null)
  const [loading, setLoading]           = useState(false)
  const [camReady, setCamReady]         = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)

  useEffect(() => { axios.get('/api/students').then(r => setStudents(r.data)) }, [])

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.student_id.toLowerCase().includes(search.toLowerCase())
  )

  const selectStudent = s => {
    setSelectedId(s.student_id); setSelectedName(s.name)
    setSearch(''); setShowDropdown(false)
    setCaptured(null); setStatus(null)
  }

  const capture = () => {
    const img = webcamRef.current?.getScreenshot()
    if (img) { setCaptured(img); setStatus(null) }
  }

  const retake = () => { setCaptured(null); setStatus(null) }

  const register = async () => {
    if (!selectedId || !captured) return
    setLoading(true); setStatus(null)
    try {
      const r = await axios.post('/api/register-face', { student_id: selectedId, image: captured })
      setStatus({ type: 'success', msg: r.data.message })
      setCaptured(null)
    } catch (err) {
      setStatus({ type: 'error', msg: err.response?.data?.error || 'Registration failed' })
    }
    setLoading(false)
  }

  return (
    <>
      <style>{`
        @keyframes scanV    { 0%{top:10%} 50%{top:80%} 100%{top:10%} }
        @keyframes fadeIn   { from{opacity:0} to{opacity:1} }
        @keyframes dropIn   { from{opacity:0;transform:translateY(-8px)} to{opacity:1;transform:none} }
        @keyframes pulse-dot{ 0%,100%{opacity:0.5;transform:scale(0.9)} 50%{opacity:1;transform:scale(1.3)} }
        @keyframes rowSlide { from{opacity:0;transform:translateX(-6px)} to{opacity:1;transform:none} }
        @keyframes captureFlash { 0%{opacity:1} 30%{opacity:0.3} 100%{opacity:0} }
        @keyframes statusIn { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:none} }
        @keyframes hud-line { 0%{width:0;opacity:0} 100%{width:100%;opacity:0.6} }
        @keyframes spin-slow{ from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
      `}</style>

      <WebBg/>

      <div className="page-fade" style={{ padding:'36px 40px 60px', position:'relative', zIndex:1 }}>

        {/* ── PAGE HEADER ── */}
        <div style={{ marginBottom:30 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
            <span style={{ fontFamily:'Share Tech Mono, monospace', fontSize:12, color:BW.primary, letterSpacing:'0.15em', opacity:0.85 }}>◎</span>
            <span style={{ fontFamily:'Share Tech Mono, monospace', fontSize:12, color:BW.primary, letterSpacing:'0.15em', opacity:0.85 }}> STUDENTS BIOMETRIC PROTOCOL</span>
            <div style={{ flex:1, height:1, background:`linear-gradient(90deg,${BW.border},transparent)`, marginLeft:8, animation:'hud-line 1.5s ease forwards' }}/>
          </div>
          <h1 style={{ fontFamily:'Orbitron, monospace', fontSize:30, fontWeight:900, color:'var(--text)', letterSpacing:'0.06em', textShadow:`0 0 28px ${BW.glow}` }}>
            BIOMETRIC REGISTRATION
          </h1>
          <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:7 }}>
            <div style={{ width:8, height:8, borderRadius:'50%', background:BW.primary, animation:'pulse-dot 2s ease-in-out infinite', boxShadow:`0 0 6px ${BW.primary}` }}/>
            <span style={{ fontFamily:'Share Tech Mono, monospace', fontSize:12, color:`${BW.primary}99`, letterSpacing:'0.1em' }}>
              CAPTURE STUDENT FACE · ENABLE AUTO-ATTENDANCE · ENCRYPTED STORAGE
            </span>
          </div>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1.45fr', gap:24, maxWidth:1100 }}>

          {/* ══ LEFT PANEL ══ */}
          <div style={{ display:'flex', flexDirection:'column', gap:18 }}>

            {/* ── Agent Select Card ── */}
            <div style={{
              background:'rgba(10,4,8,0.88)', backdropFilter:'blur(12px)',
              border:`1px solid ${BW.border}40`,
              borderRadius:10, padding:22, position:'relative', overflow:'hidden',
              boxShadow:`0 0 30px rgba(0,0,0,0.6)`,
            }}>
              <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:`linear-gradient(90deg,transparent,${BW.primary},${BW.secondary},${BW.primary},transparent)`, boxShadow:`0 0 10px ${BW.glow}` }}/>
              <div style={{ position:'absolute', top:-30, right:-30, width:100, height:100, background:`radial-gradient(circle,${BW.bg},transparent 70%)`, pointerEvents:'none' }}/>

              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:16 }}>
                <div style={{ width:32, height:32, borderRadius:5, background:BW.bg, border:`1px solid ${BW.border}`, display:'flex', alignItems:'center', justifyContent:'center', boxShadow:`0 0 10px ${BW.glow}` }}>
                  <Target size={15} color={BW.primary} strokeWidth={2}/>
                </div>
                <div>
                  <div style={{ fontFamily:'Orbitron, monospace', fontSize:13, fontWeight:700, color:BW.primary, letterSpacing:'0.1em' }}>SELECT TARGET STUDENT</div>
                  <div style={{ fontFamily:'Share Tech Mono, monospace', fontSize:10, color:`${BW.primary}60`, letterSpacing:'0.08em', marginTop:2 }}>SEARCH SHIELD REGISTRY</div>
                </div>
              </div>

              {/* Search input */}
              <div style={{ position:'relative' }}>
                <Search size={14} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:BW.primary, opacity:0.6, zIndex:2 }}/>
                <input
                  placeholder="Search agent by name or ID..."
                  value={showDropdown ? search : (selectedName || '')}
                  onChange={e => { setSearch(e.target.value); setShowDropdown(true) }}
                  onFocus={() => setShowDropdown(true)}
                  style={{
                    background:'rgba(4,2,4,0.85)', border:`1px solid ${BW.border}50`,
                    borderRadius:5, color:'var(--text)',
                    fontFamily:'Rajdhani, sans-serif', fontSize:14, fontWeight:600,
                    padding:'11px 36px 11px 38px', width:'100%', outline:'none', transition:'all 0.2s',
                  }}
                  onFocus2={e=>{ e.target.style.borderColor=BW.primary; e.target.style.boxShadow=`0 0 0 3px ${BW.glow}` }}
                />
                <ChevronDown size={14} style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', color:BW.primary, opacity:0.5 }}/>
              </div>

              {/* Dropdown */}
              {showDropdown && (
                <div style={{
                  background:'rgba(8,2,6,0.97)', backdropFilter:'blur(12px)',
                  border:`1px solid ${BW.border}50`,
                  borderRadius:6, maxHeight:220, overflowY:'auto', marginTop:8,
                  boxShadow:`0 8px 32px rgba(0,0,0,0.8), 0 0 20px ${BW.glow}30`,
                  animation:'dropIn 0.18s ease both',
                  position:'relative', zIndex:10,
                }}>
                  {filtered.length === 0
                    ? <div style={{ padding:'20px', textAlign:'center', fontFamily:'Share Tech Mono, monospace', fontSize:12, color:`${BW.primary}60`, letterSpacing:'0.1em' }}>NO AGENTS FOUND</div>
                    : filtered.map((s, i) => (
                      <div key={s.id} onClick={() => selectStudent(s)}
                        style={{
                          padding:'12px 14px', cursor:'pointer',
                          display:'flex', justifyContent:'space-between', alignItems:'center',
                          borderBottom:`1px solid ${BW.border}20`,
                          transition:'background 0.15s',
                          animation:`rowSlide 0.25s ease both`, animationDelay:`${i*0.03}s`,
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = BW.bg }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}
                      >
                        <div>
                          <div style={{ fontFamily:'Rajdhani, sans-serif', fontSize:15, fontWeight:700, color:'var(--text)', letterSpacing:'0.04em' }}>{s.name}</div>
                          <div style={{ fontFamily:'Share Tech Mono, monospace', fontSize:11, color:`${BW.primary}60`, marginTop:2, letterSpacing:'0.06em' }}>{s.student_id} · {s.department}</div>
                        </div>
                        {s.face_registered && (
                          <span style={{ fontFamily:'Share Tech Mono, monospace', fontSize:10, color:'#39d353', background:'rgba(57,211,83,0.1)', border:'1px solid rgba(57,211,83,0.3)', padding:'3px 9px', borderRadius:3, letterSpacing:'0.08em', clipPath:'polygon(3px 0%,100% 0%,calc(100% - 3px) 100%,0% 100%)' }}>✓</span>
                        )}
                      </div>
                    ))
                  }
                </div>
              )}

              {/* Selected Agent display */}
              {selectedId && !showDropdown && (
                <div style={{
                  marginTop:14, padding:'15px 17px',
                  background: BW.bg,
                  border:`1px solid ${BW.border}`,
                  borderRadius:7, position:'relative', overflow:'hidden',
                  boxShadow:`inset 0 0 12px ${BW.bg}`,
                }}>
                  <div style={{ position:'absolute', top:0, left:0, bottom:0, width:3, background:BW.primary, boxShadow:`0 0 8px ${BW.glow}` }}/>
                  <div style={{ fontFamily:'Share Tech Mono, monospace', fontSize:10, color:`${BW.primary}70`, letterSpacing:'0.1em', marginBottom:6 }}>TARGET LOCKED</div>
                  <div style={{ fontFamily:'Orbitron, monospace', fontSize:15, fontWeight:700, color:'var(--text)', letterSpacing:'0.06em' }}>{selectedName}</div>
                  <div style={{ fontFamily:'Share Tech Mono, monospace', fontSize:12, color:BW.primary, marginTop:4, letterSpacing:'0.08em' }}>{selectedId}</div>
                </div>
              )}
            </div>

            {/* ── Tactical Tips Card ── */}
            <div style={{
              background:'rgba(10,4,8,0.88)', backdropFilter:'blur(12px)',
              border:`1px solid rgba(255,77,109,0.15)`,
              borderRadius:10, padding:20, position:'relative', overflow:'hidden',
            }}>
              <div style={{ position:'absolute', top:0, left:0, right:0, height:1, background:`linear-gradient(90deg,transparent,${BW.border},transparent)` }}/>

              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:14 }}>
                <Eye size={16} color={BW.primary} strokeWidth={1.5}/>
                <span style={{ fontFamily:'Orbitron, monospace', fontSize:13, fontWeight:700, color:BW.primary, letterSpacing:'0.1em' }}>TACTICAL GUIDELINES</span>
              </div>

              {[
                'Ensure good, even lighting on your face',
                'Look directly at the camera',
                'Remove glasses if possible',
                'Keep a neutral expression',
                'Only one person should be in frame',
                'Avoid blurry photos',
              ].map((tip, i) => (
                <div key={i} style={{ display:'flex', gap:10, marginBottom:10, alignItems:'flex-start', animation:`rowSlide 0.3s ease both`, animationDelay:`${i*0.05}s` }}>
                  <div style={{ width:16, height:16, borderRadius:2, border:`1px solid ${BW.border}`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, marginTop:1, background:BW.bg }}>
                    <Check size={10} color={BW.primary} strokeWidth={2.5}/>
                  </div>
                  <span style={{ fontFamily:'Rajdhani, sans-serif', fontSize:14, fontWeight:600, color:'rgba(220,205,200,0.85)', letterSpacing:'0.02em' }}>{tip}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ══ RIGHT PANEL — Camera ══ */}
          <div style={{
            background:'rgba(10,4,8,0.88)', backdropFilter:'blur(12px)',
            border:`1px solid ${BW.border}40`,
            borderRadius:10, padding:22, position:'relative', overflow:'hidden',
            boxShadow:`0 0 40px rgba(0,0,0,0.6)`,
          }}>
            <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:`linear-gradient(90deg,transparent,${BW.primary},${BW.secondary},${BW.primary},transparent)`, boxShadow:`0 0 10px ${BW.glow}` }}/>

            {/* Header */}
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:18 }}>
              <div style={{ width:32, height:32, borderRadius:5, background:BW.bg, border:`1px solid ${BW.border}`, display:'flex', alignItems:'center', justifyContent:'center', boxShadow:`0 0 10px ${BW.glow}` }}>
                <Camera size={15} color={BW.primary} strokeWidth={2}/>
              </div>
              <div>
                <div style={{ fontFamily:'Orbitron, monospace', fontSize:13, fontWeight:700, color:BW.primary, letterSpacing:'0.1em' }}>BIOMETRIC CAPTURE UNIT</div>
                <div style={{ fontFamily:'Share Tech Mono, monospace', fontSize:10, color:`${BW.primary}60`, letterSpacing:'0.08em', marginTop:2 }}>◎ BLACK WIDOW · COVERT FACE-ID</div>
              </div>
              {/* Live indicator */}
              <div style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:6 }}>
                <div style={{ width:8, height:8, borderRadius:'50%', background: camReady ? '#ff4d6d' : '#3a3530', boxShadow: camReady ? `0 0 8px ${BW.primary}` : 'none', animation: camReady ? 'pulse-dot 1.5s ease-in-out infinite' : 'none' }}/>
                <span style={{ fontFamily:'Share Tech Mono, monospace', fontSize:11, color: camReady ? BW.primary : 'rgba(100,90,80,0.5)', letterSpacing:'0.1em' }}>{camReady ? 'CAM LIVE' : 'OFFLINE'}</span>
              </div>
            </div>

            {/* Camera viewport */}
            <div style={{
              width:'100%', aspectRatio:'4/3', borderRadius:8, overflow:'hidden',
              background:'#020104',
              border:`1px solid ${BW.border}50`,
              position:'relative', marginBottom:18,
              boxShadow:`0 0 20px rgba(0,0,0,0.8), inset 0 0 40px rgba(0,0,0,0.5)`,
            }}>
              {!captured ? (
                <>
                  <Webcam
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    mirrored
                    onUserMedia={() => setCamReady(true)}
                    style={{ width:'100%', height:'100%', objectFit:'cover', filter:'saturate(0.85) contrast(1.05)' }}
                  />
                  <TargetReticle active={camReady && !!selectedId}/>
                </>
              ) : (
                <>
                  <img src={captured} alt="Captured" style={{ width:'100%', height:'100%', objectFit:'cover', transform:'scaleX(-1)', filter:'saturate(0.9)' }}/>
                  <div style={{ position:'absolute', inset:0, border:`2px solid ${BW.primary}`, borderRadius:8, pointerEvents:'none', boxShadow:`inset 0 0 20px ${BW.glow}` }}/>
                  <div style={{ position:'absolute', top:12, left:12, background:'rgba(0,0,0,0.75)', border:`1px solid ${BW.border}`, borderRadius:3, padding:'5px 12px', clipPath:'polygon(5px 0%,100% 0%,calc(100% - 5px) 100%,0% 100%)' }}>
                    <span style={{ fontFamily:'Share Tech Mono, monospace', fontSize:11, color:BW.primary, letterSpacing:'0.1em' }}>◈ IMAGE CAPTURED</span>
                  </div>
                </>
              )}
            </div>

            {/* Status message */}
            {status && (
              <div style={{
                padding:'12px 16px', borderRadius:5, marginBottom:14,
                background: status.type==='success' ? 'rgba(57,211,83,0.1)' : 'rgba(255,77,109,0.1)',
                border:`1px solid ${status.type==='success' ? 'rgba(57,211,83,0.35)' : BW.border}`,
                color: status.type==='success' ? '#39d353' : BW.primary,
                display:'flex', alignItems:'center', gap:8,
                fontFamily:'Rajdhani, sans-serif', fontSize:15, fontWeight:600, letterSpacing:'0.05em',
                animation:'statusIn 0.3s ease both',
                clipPath:'polygon(6px 0%,100% 0%,calc(100% - 6px) 100%,0% 100%)',
              }}>
                {status.type==='success' ? <Check size={16}/> : <AlertTriangle size={16}/>}
                {status.msg}
              </div>
            )}

            {/* Action buttons */}
            <div style={{ display:'flex', gap:12 }}>
              {!captured ? (
                <button onClick={capture} disabled={!camReady || !selectedId}
                  style={{
                    flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:8,
                    padding:'14px', borderRadius:4,
                    border:`1px solid ${!camReady || !selectedId ? 'rgba(100,90,80,0.2)' : BW.border}`,
                    background: !camReady || !selectedId ? 'rgba(30,20,24,0.5)' : BW.bg,
                    color: !camReady || !selectedId ? 'rgba(100,90,80,0.4)' : BW.primary,
                    cursor: !camReady || !selectedId ? 'not-allowed' : 'pointer',
                    fontFamily:'Rajdhani, sans-serif', fontSize:15, fontWeight:700,
                    letterSpacing:'0.1em', textTransform:'uppercase',
                    clipPath:'polygon(8px 0%,100% 0%,calc(100% - 8px) 100%,0% 100%)',
                    boxShadow: !camReady || !selectedId ? 'none' : `0 0 20px ${BW.glow}`,
                    transition:'all 0.2s',
                  }}
                >
                  <Camera size={17} strokeWidth={1.5}/>
                  CAPTURE BIOMETRIC
                </button>
              ) : (
                <>
                  <button onClick={retake}
                    style={{
                      flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:7,
                      padding:'13px', borderRadius:4,
                      border:'1px solid rgba(150,140,120,0.2)',
                      background:'transparent', color:'rgba(150,140,120,0.7)',
                      cursor:'pointer', fontFamily:'Rajdhani, sans-serif',
                      fontSize:14, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase',
                      clipPath:'polygon(6px 0%,100% 0%,calc(100% - 6px) 100%,0% 100%)',
                      transition:'all 0.2s',
                    }}
                    onMouseEnter={e=>{ e.currentTarget.style.borderColor='rgba(150,140,120,0.4)'; e.currentTarget.style.color='var(--text)' }}
                    onMouseLeave={e=>{ e.currentTarget.style.borderColor='rgba(150,140,120,0.2)'; e.currentTarget.style.color='rgba(150,140,120,0.7)' }}
                  >
                    <RefreshCw size={15}/> RETAKE
                  </button>

                  <button onClick={register} disabled={loading}
                    style={{
                      flex:2, display:'flex', alignItems:'center', justifyContent:'center', gap:8,
                      padding:'13px', borderRadius:4,
                      border:`1px solid ${BW.border}`,
                      background: BW.bg,
                      color: BW.primary,
                      cursor: loading ? 'not-allowed' : 'pointer',
                      fontFamily:'Rajdhani, sans-serif', fontSize:15, fontWeight:700,
                      letterSpacing:'0.1em', textTransform:'uppercase',
                      clipPath:'polygon(8px 0%,100% 0%,calc(100% - 8px) 100%,0% 100%)',
                      boxShadow:`0 0 20px ${BW.glow}`,
                      transition:'all 0.2s',
                    }}
                    onMouseEnter={e=>{ if(!loading){ e.currentTarget.style.boxShadow=`0 0 32px ${BW.glow}`; e.currentTarget.style.background='rgba(255,77,109,0.14)' }}}
                    onMouseLeave={e=>{ e.currentTarget.style.boxShadow=`0 0 20px ${BW.glow}`; e.currentTarget.style.background=BW.bg }}
                  >
                    {loading ? (
                      <>
                        <div style={{ width:15, height:15, borderRadius:'50%', border:`2px solid ${BW.primary}40`, borderTop:`2px solid ${BW.primary}`, animation:'spin-slow 0.8s linear infinite' }}/>
                        ENCRYPTING...
                      </>
                    ) : (
                      <><Shield size={16} strokeWidth={1.5}/> REGISTER BIOMETRIC</>
                    )}
                  </button>
                </>
              )}
            </div>

            {/* No student warning */}
            {!selectedId && (
              <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:6, marginTop:12 }}>
                <AlertTriangle size={13} color={`${BW.primary}70`}/>
                <span style={{ fontFamily:'Share Tech Mono, monospace', fontSize:12, color:`${BW.primary}70`, letterSpacing:'0.08em' }}>
                  SELECT TARGET AGENT FIRST
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
