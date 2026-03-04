import { useState, useRef, useEffect, useCallback } from 'react'
import Webcam from 'react-webcam'
import axios from 'axios'
import { Video, StopCircle, PlayCircle, Users, Clock, BookOpen, MapPin, User, AlertCircle, CheckCircle2, Zap, Activity, Shield } from 'lucide-react'

// ── Hulk / Gamma palette ──
const HK = {
  primary:  '#39d353',
  secondary:'#a3f7b5',
  glow:     'rgba(57,211,83,0.45)',
  bg:       'rgba(57,211,83,0.07)',
  border:   'rgba(57,211,83,0.28)',
  dark:     'rgba(4,12,6,0.95)',
}

const TIMETABLE_DATA = {
  Monday:    ["Mathematics","Physics","Chemistry","English","Computer Science","Data Structures","Electronics","DBMS"],
  Tuesday:   ["Physics","Computer Science","Mathematics","Machine Learning","Electronics","English","Operating Systems","General"],
  Wednesday: ["Chemistry","Data Structures","Electronics","Mathematics","DBMS","Physics","English","Computer Science"],
  Thursday:  ["Computer Science","Mathematics","Machine Learning","Physics","English","Operating Systems","Chemistry","Data Structures"],
  Friday:    ["Electronics","DBMS","Physics","Computer Science","Mathematics","Chemistry","Machine Learning","General"],
  Saturday:  ["General","English","Data Structures","Electronics","Computer Science","Mathematics","DBMS","Operating Systems"],
}

const TIME_SLOTS = [
  { time:"08:00 – 09:00", start:8*60,     end:9*60,     type:"period", period:1 },
  { time:"09:00 – 09:15", start:9*60,     end:9*60+15,  type:"break" },
  { time:"09:15 – 10:15", start:9*60+15,  end:10*60+15, type:"period", period:2 },
  { time:"10:15 – 11:15", start:10*60+15, end:11*60+15, type:"period", period:3 },
  { time:"11:15 – 12:15", start:11*60+15, end:12*60+15, type:"period", period:4 },
  { time:"12:15 – 01:15", start:12*60+15, end:13*60+15, type:"lunch" },
  { time:"01:15 – 02:15", start:13*60+15, end:14*60+15, type:"period", period:5 },
  { time:"02:15 – 02:30", start:14*60+15, end:14*60+30, type:"break" },
  { time:"02:30 – 03:30", start:14*60+30, end:15*60+30, type:"period", period:6 },
  { time:"03:30 – 04:30", start:15*60+30, end:16*60+30, type:"period", period:7 },
]

const SUBJECT_INFO = {
  "Mathematics":       { color:"#2E6DB4", faculty:"Dr. R. Sharma",  room:"Hall A-101" },
  "Physics":           { color:"#0E7C7B", faculty:"Dr. P. Verma",   room:"Lab P-201" },
  "Chemistry":         { color:"#E07B39", faculty:"Dr. S. Iyer",    room:"Lab C-202" },
  "Computer Science":  { color:"#6B4FA0", faculty:"Prof. A. Rao",   room:"CS Lab-301" },
  "Electronics":       { color:"#2E7D32", faculty:"Dr. V. Nair",    room:"EC Lab-401" },
  "English":           { color:"#C62828", faculty:"Ms. K. Patel",   room:"Room B-105" },
  "Data Structures":   { color:"#7B1FA2", faculty:"Prof. M. Kumar", room:"CS Lab-302" },
  "DBMS":              { color:"#F9A825", faculty:"Dr. T. Reddy",   room:"CS Lab-303" },
  "Operating Systems": { color:"#455A64", faculty:"Prof. D. Singh", room:"CS Lab-304" },
  "Machine Learning":  { color:"#3b9eff", faculty:"Dr. N. Gupta",   room:"AI Lab-501" },
  "General":           { color:"#1E3A5F", faculty:"HOD / Advisor",  room:"Seminar Hall" },
}

const DAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"]
const getNowMinutes  = () => { const n=new Date(); return n.getHours()*60+n.getMinutes() }
const getCurrentDay  = () => DAYS[new Date().getDay()]

function getCurrentPeriod() {
  const mins=getNowMinutes(); const day=getCurrentDay()
  if (!TIMETABLE_DATA[day]) return null
  const slot=TIME_SLOTS.find(s=>s.type==='period'&&mins>=s.start&&mins<s.end)
  if (!slot) return null
  const subject=TIMETABLE_DATA[day][slot.period-1]
  return {...slot, subject, info:SUBJECT_INFO[subject], day}
}
function getSlotStatus() {
  const mins=getNowMinutes()
  const slot=TIME_SLOTS.find(s=>mins>=s.start&&mins<s.end)
  if (!slot) return {type:'outside',label:'Outside college hours (8AM – 4:30PM)'}
  if (slot.type==='break') return {type:'break',label:'☕ Short Break in progress'}
  if (slot.type==='lunch') return {type:'lunch',label:'🍽️ Lunch Break in progress'}
  return {type:'period',slot}
}
function getNextPeriod() {
  const mins=getNowMinutes(); const day=getCurrentDay()
  if (!TIMETABLE_DATA[day]) return null
  const next=TIME_SLOTS.find(s=>s.type==='period'&&s.start>mins)
  if (!next) return null
  const subject=TIMETABLE_DATA[day][next.period-1]
  return {...next, subject, info:SUBJECT_INFO[subject]}
}
function getTimeRemaining(end) {
  const diff=end-getNowMinutes()
  if (diff<=0) return '0 min'
  if (diff>=60) return `${Math.floor(diff/60)}h ${diff%60}m`
  return `${diff} min`
}

function GammaBg() {
  return (
    <svg style={{position:'fixed',inset:0,width:'100%',height:'100%',pointerEvents:'none',zIndex:0,opacity:0.04}}>
      <defs>
        <radialGradient id="gammaCore" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#39d353" stopOpacity="0.8"/>
          <stop offset="100%" stopColor="#39d353" stopOpacity="0"/>
        </radialGradient>
        <filter id="gammaBlur"><feGaussianBlur stdDeviation="3"/></filter>
      </defs>
      {[60,130,220,340,480].map((r,i)=>(
        <circle key={i} cx="200" cy="500" r={r} fill="none" stroke="#39d353" strokeWidth="0.6" opacity={0.7-i*0.1}/>
      ))}
      {Array.from({length:8},(_,i)=>{
        const a=(i*45)*Math.PI/180
        return <line key={i} x1="200" y1="500" x2={200+Math.cos(a)*700} y2={500+Math.sin(a)*700} stroke="#39d353" strokeWidth="0.4" opacity="0.5"/>
      })}
      <line x1="0" y1="150" x2="1600" y2="150" stroke="#39d353" strokeWidth="0.3" strokeDasharray="6 14" opacity="0.25"/>
      <line x1="0" y1="400" x2="1600" y2="400" stroke="#39d353" strokeWidth="0.3" strokeDasharray="6 14" opacity="0.18"/>
      <line x1="500" y1="0" x2="500" y2="900" stroke="#39d353" strokeWidth="0.3" strokeDasharray="6 14" opacity="0.15"/>
      <line x1="1100" y1="0" x2="1100" y2="900" stroke="#39d353" strokeWidth="0.3" strokeDasharray="6 14" opacity="0.12"/>
    </svg>
  )
}

function GammaOverlay({ isRunning, subject }) {
  return (
    <div style={{position:'absolute',inset:0,pointerEvents:'none',zIndex:2}}>
      {[
        {top:'8%',left:'6%',  borderTop:`2px solid ${HK.primary}`,borderLeft:`2px solid ${HK.primary}`},
        {top:'8%',right:'6%', borderTop:`2px solid ${HK.primary}`,borderRight:`2px solid ${HK.primary}`},
        {bottom:'8%',left:'6%',  borderBottom:`2px solid ${HK.primary}`,borderLeft:`2px solid ${HK.primary}`},
        {bottom:'8%',right:'6%', borderBottom:`2px solid ${HK.primary}`,borderRight:`2px solid ${HK.primary}`},
      ].map((s,i)=>(
        <div key={i} style={{position:'absolute',width:26,height:26,...s,boxShadow:`0 0 8px ${HK.glow}`}}/>
      ))}
      {isRunning && (
        <div style={{position:'absolute',left:0,right:0,height:2,background:`linear-gradient(90deg,transparent,${HK.primary},${HK.secondary},${HK.primary},transparent)`,boxShadow:`0 0 10px ${HK.glow}`,animation:'gamScan 2s ease-in-out infinite'}}/>
      )}
      {/* Status label — increased font */}
      <div style={{position:'absolute',bottom:12,left:'50%',transform:'translateX(-50%)',background:'rgba(0,0,0,0.8)',backdropFilter:'blur(6px)',border:`1px solid ${HK.border}`,borderRadius:3,padding:'6px 16px',clipPath:'polygon(6px 0%,100% 0%,calc(100% - 6px) 100%,0% 100%)'}}>
        <span style={{fontFamily:'Share Tech Mono, monospace',fontSize:12,color:HK.primary,letterSpacing:'0.12em'}}>
          {isRunning ? '◈ GAMMA SCAN ACTIVE' : '◉ AWAITING ACTIVATION'}
        </span>
      </div>
      {/* Corner tags — increased */}
      <div style={{position:'absolute',top:8,left:8,fontFamily:'Share Tech Mono, monospace',fontSize:10,color:HK.primary,opacity:0.6,letterSpacing:'0.08em'}}>HULK-LA</div>
      <div style={{position:'absolute',top:8,right:8,fontFamily:'Share Tech Mono, monospace',fontSize:10,color:HK.primary,opacity:0.6,letterSpacing:'0.08em',textAlign:'right'}}>GAMMA-SCAN</div>
    </div>
  )
}

export default function LiveAttendance() {
  const webcamRef   = useRef(null)
  const intervalRef = useRef(null)

  const [currentPeriod,  setCurrentPeriod]  = useState(getCurrentPeriod)
  const [slotStatus,     setSlotStatus]     = useState(getSlotStatus)
  const [nextPeriod,     setNextPeriod]     = useState(getNextPeriod)
  const [currentTime,    setCurrentTime]    = useState(new Date())
  const [isRunning,      setIsRunning]      = useState(false)
  const [marked,         setMarked]         = useState([])
  const [results,        setResults]        = useState([])
  const [processing,     setProcessing]     = useState(false)
  const [camReady,       setCamReady]       = useState(false)
  const [frameCount,     setFrameCount]     = useState(0)
  const [manualOverride, setManualOverride] = useState(false)
  const [manualSubject,  setManualSubject]  = useState('')

  useEffect(() => {
    const sec = setInterval(() => setCurrentTime(new Date()), 1000)
    const min = setInterval(() => { setCurrentPeriod(getCurrentPeriod()); setSlotStatus(getSlotStatus()); setNextPeriod(getNextPeriod()) }, 30000)
    return () => { clearInterval(sec); clearInterval(min) }
  }, [])

  const activeSubject = manualOverride ? manualSubject : currentPeriod?.subject
  const subjectInfo   = activeSubject ? SUBJECT_INFO[activeSubject] : null
  const day           = getCurrentDay()
  const isSunday      = day === 'Sunday'

  const processFrame = useCallback(async () => {
    if (!webcamRef.current || processing || !activeSubject) return
    const img = webcamRef.current.getScreenshot()
    if (!img) return
    setProcessing(true); setFrameCount(c => c+1)
    try {
      const r = await axios.post('/api/recognize', { image: img, subject: activeSubject })
      const res = r.data.results || []
      setResults(res)
      const newMarked = res.filter(r => r.status === 'marked')
      if (newMarked.length > 0) {
        setMarked(prev => {
          const existIds = prev.map(p => p.student_id)
          const added = newMarked.filter(n => !existIds.includes(n.student_id))
          return added.length > 0 ? [...added.map(n => ({...n, time: new Date().toLocaleTimeString('en-IN')})), ...prev] : prev
        })
      }
    } catch {}
    setProcessing(false)
  }, [activeSubject, processing])

  const start = () => {
    if (!camReady) return
    setIsRunning(true); setResults([]); setFrameCount(0); setMarked([])
    intervalRef.current = setInterval(processFrame, 2000)
  }
  const stop = () => { setIsRunning(false); clearInterval(intervalRef.current); setResults([]) }
  useEffect(() => () => clearInterval(intervalRef.current), [])
  useEffect(() => { if (isRunning) { clearInterval(intervalRef.current); intervalRef.current = setInterval(processFrame, 2000) } }, [activeSubject])

  return (
    <>
      <style>{`
        @keyframes gamScan   { 0%{top:8%} 50%{top:85%} 100%{top:8%} }
        @keyframes pulseGlow { 0%,100%{opacity:1;box-shadow:0 0 6px #39d353} 50%{opacity:0.4;box-shadow:0 0 2px #39d353} }
        @keyframes rowIn     { from{opacity:0;transform:translateX(-8px)} to{opacity:1;transform:none} }
        @keyframes hud-line  { 0%{width:0;opacity:0} 100%{width:100%;opacity:0.6} }
        @keyframes pulse-dot { 0%,100%{opacity:0.5;transform:scale(0.9)} 50%{opacity:1;transform:scale(1.3)} }
        @keyframes spin-slow { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes fadeIn    { from{opacity:0} to{opacity:1} }
        @keyframes smash-in  { from{opacity:0;transform:scale(0.92) translateY(10px)} to{opacity:1;transform:none} }
      `}</style>

      <GammaBg/>

      <div className="page-fade" style={{padding:'36px 40px 60px',position:'relative',zIndex:1}}>

        {/* ── HEADER ── */}
        <div style={{marginBottom:28}}>
          <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:8}}>
            <span style={{fontFamily:'Share Tech Mono, monospace',fontSize:12,color:HK.primary,letterSpacing:'0.15em',opacity:0.85}}>◈</span>
            <span style={{fontFamily:'Share Tech Mono, monospace',fontSize:12,color:HK.primary,letterSpacing:'0.15em',opacity:0.85}}>STUDENT · FACE RECOGNITION ENGINE</span>
            <div style={{flex:1,height:1,background:`linear-gradient(90deg,${HK.border},transparent)`,marginLeft:8,animation:'hud-line 1.5s ease forwards'}}/>
          </div>
          <h1 style={{fontFamily:'Orbitron, monospace',fontSize:30,fontWeight:900,color:'var(--text)',letterSpacing:'0.06em',textShadow:`0 0 28px ${HK.glow}`}}>
            LIVE ATTENDANCE
          </h1>
          <div style={{display:'flex',alignItems:'center',gap:8,marginTop:7}}>
            <div style={{width:8,height:8,borderRadius:'50%',background:HK.primary,animation:'pulse-dot 2s ease-in-out infinite',boxShadow:`0 0 6px ${HK.primary}`}}/>
            <span style={{fontFamily:'Share Tech Mono, monospace',fontSize:12,color:`${HK.primary}99`,letterSpacing:'0.1em'}}>
              {day.toUpperCase()} · {currentTime.toLocaleDateString('en-US',{day:'numeric',month:'long',year:'numeric'}).toUpperCase()}
            </span>
          </div>
        </div>

        {/* ── SUNDAY ── */}
        {isSunday && (
          <div style={{background:HK.dark,border:`1px solid ${HK.border}`,borderRadius:10,padding:36,textAlign:'center',marginBottom:24,boxShadow:`0 0 30px rgba(0,0,0,0.6)`}}>
            <div style={{fontSize:36,marginBottom:12}}>🏖️</div>
            <div style={{fontFamily:'Orbitron, monospace',fontSize:18,fontWeight:700,color:HK.primary,letterSpacing:'0.08em'}}>SUNDAY — NO GAMMA OPERATIONS</div>
            <div style={{fontFamily:'Share Tech Mono, monospace',fontSize:12,color:`${HK.primary}60`,marginTop:8,letterSpacing:'0.1em'}}>SYSTEM RESUMES MONDAY 08:00</div>
          </div>
        )}

        {/* ── CURRENT PERIOD BANNER ── */}
        {!isSunday && currentPeriod && !manualOverride && (
          <div style={{marginBottom:18,borderRadius:10,overflow:'hidden',border:`1px solid ${HK.border}`,boxShadow:`0 0 28px ${HK.glow}30`,animation:'smash-in 0.4s ease both'}}>
            <div style={{background:`linear-gradient(135deg,${HK.bg},rgba(57,211,83,0.12))`,padding:'11px 22px',display:'flex',alignItems:'center',gap:10,borderBottom:`1px solid ${HK.border}`}}>
              <div style={{width:9,height:9,borderRadius:'50%',background:HK.primary,animation:'pulseGlow 1s ease-in-out infinite'}}/>
              <span style={{fontFamily:'Share Tech Mono, monospace',fontSize:12,color:HK.primary,letterSpacing:'0.12em'}}>ACTIVE PERIOD {currentPeriod.period}</span>
              <div style={{marginLeft:'auto',display:'flex',alignItems:'center',gap:6}}>
                <Activity size={13} color={HK.primary} strokeWidth={1.5}/>
                <span style={{fontFamily:'Share Tech Mono, monospace',fontSize:12,color:`${HK.primary}90`,letterSpacing:'0.08em'}}>ENDS IN {getTimeRemaining(currentPeriod.end).toUpperCase()}</span>
              </div>
            </div>
            <div style={{background:'rgba(4,10,6,0.88)',padding:'18px 22px',display:'flex',alignItems:'center',gap:20,backdropFilter:'blur(8px)'}}>
              <div style={{flex:1}}>
                {/* Subject name — bright white, larger */}
                <div style={{fontFamily:'Orbitron, monospace',fontSize:22,fontWeight:800,color:'#ffffff',letterSpacing:'0.04em',marginBottom:10,textShadow:`0 0 16px ${HK.glow}`}}>{currentPeriod.subject}</div>
                <div style={{display:'flex',gap:18,flexWrap:'wrap'}}>
                  {[
                    {icon:<User size={13} color={HK.primary}/>, text:currentPeriod.info.faculty},
                    {icon:<MapPin size={13} color={HK.primary}/>, text:currentPeriod.info.room},
                    {icon:<Clock size={13} color={HK.primary}/>, text:currentPeriod.time},
                  ].map((item,i)=>(
                    <span key={i} style={{display:'flex',alignItems:'center',gap:6,fontFamily:'Rajdhani, sans-serif',fontSize:14,color:'rgba(210,230,215,0.85)',fontWeight:600}}>{item.icon}{item.text}</span>
                  ))}
                </div>
              </div>
              <div style={{textAlign:'right'}}>
                <div style={{fontFamily:'Orbitron, monospace',fontSize:28,fontWeight:900,color:HK.primary,textShadow:`0 0 20px ${HK.glow}`}}>
                  {currentTime.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}
                </div>
                <div style={{fontFamily:'Share Tech Mono, monospace',fontSize:11,color:`${HK.primary}60`,letterSpacing:'0.08em',marginTop:3}}>CURRENT TIME</div>
              </div>
            </div>
          </div>
        )}

        {/* ── BREAK/OUTSIDE ── */}
        {!isSunday && !currentPeriod && !manualOverride && (
          <div style={{background:'rgba(4,10,6,0.85)',border:`1px solid ${HK.border}40`,borderRadius:10,padding:'18px 22px',marginBottom:18,display:'flex',alignItems:'center',gap:14,backdropFilter:'blur(8px)'}}>
            <AlertCircle size={22} color={HK.primary} strokeWidth={1.5}/>
            <div style={{flex:1}}>
              <div style={{fontFamily:'Rajdhani, sans-serif',fontSize:16,fontWeight:700,color:'#ffffff',letterSpacing:'0.04em'}}>{slotStatus.label}</div>
              {nextPeriod && <div style={{fontFamily:'Share Tech Mono, monospace',fontSize:11,color:`${HK.primary}70`,marginTop:5,letterSpacing:'0.06em'}}>
                NEXT: {nextPeriod.subject.toUpperCase()} AT {nextPeriod.time.split('–')[0].trim()} · {nextPeriod.info.faculty.toUpperCase()}
              </div>}
            </div>
            <div style={{fontFamily:'Orbitron, monospace',fontSize:24,fontWeight:900,color:HK.primary,textShadow:`0 0 14px ${HK.glow}`}}>
              {currentTime.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}
            </div>
          </div>
        )}

        {/* ── TODAY'S SCHEDULE ── */}
        {!isSunday && (
          <div style={{background:'rgba(4,10,6,0.85)',border:`1px solid ${HK.border}30`,borderRadius:10,padding:'18px 22px',marginBottom:20,backdropFilter:'blur(8px)'}}>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:14}}>
              <div style={{display:'flex',alignItems:'center',gap:8}}>
                <BookOpen size={15} color={HK.primary} strokeWidth={1.5}/>
                {/* Day name — bright white */}
                <span style={{fontFamily:'Orbitron, monospace',fontSize:13,fontWeight:700,color:'#ffffff',letterSpacing:'0.1em'}}>TODAY — {day.toUpperCase()}</span>
              </div>
              <label style={{display:'flex',alignItems:'center',gap:8,cursor:'pointer'}}>
                <div style={{position:'relative',width:36,height:20}}>
                  <input type="checkbox" checked={manualOverride} onChange={e=>{setManualOverride(e.target.checked);if(!e.target.checked)setManualSubject('')}} style={{opacity:0,position:'absolute',inset:0,cursor:'pointer',zIndex:2}}/>
                  <div style={{position:'absolute',inset:0,borderRadius:10,background:manualOverride?HK.bg:'rgba(30,40,32,0.8)',border:`1px solid ${manualOverride?HK.border:'rgba(80,90,82,0.3)'}`,transition:'all 0.2s'}}/>
                  <div style={{position:'absolute',top:2,left:manualOverride?18:2,width:16,height:16,borderRadius:'50%',background:manualOverride?HK.primary:'rgba(100,110,102,0.5)',transition:'all 0.2s',boxShadow:manualOverride?`0 0 6px ${HK.primary}`:'none'}}/>
                </div>
                <span style={{fontFamily:'Share Tech Mono, monospace',fontSize:11,color:manualOverride?HK.primary:'rgba(130,150,135,0.8)',letterSpacing:'0.08em'}}>MANUAL OVERRIDE</span>
              </label>
            </div>

            {manualOverride && (
              <div style={{marginBottom:14}}>
                <select value={manualSubject} onChange={e=>setManualSubject(e.target.value)}
                  style={{background:'rgba(4,8,5,0.9)',border:`1px solid ${HK.border}`,borderRadius:5,color:'var(--text)',fontFamily:'Rajdhani, sans-serif',fontSize:14,fontWeight:600,padding:'10px 14px',maxWidth:340,outline:'none'}}>
                  <option value="">Select subject manually...</option>
                  {Object.keys(SUBJECT_INFO).map(s=><option key={s} style={{background:'#040a06'}}>{s}</option>)}
                </select>
              </div>
            )}

            <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
              {TIME_SLOTS.filter(s=>s.type==='period').map(slot=>{
                const sub = TIMETABLE_DATA[day]?.[slot.period-1]
                if (!sub) return null
                const mins = getNowMinutes()
                const isCurrent = mins>=slot.start&&mins<slot.end
                const isPast    = mins>=slot.end
                return (
                  <div key={slot.period} onClick={()=>{if(manualOverride)setManualSubject(sub)}}
                    style={{
                      padding:'9px 13px',borderRadius:7,cursor:manualOverride?'pointer':'default',
                      background:isCurrent?HK.bg:isPast?'rgba(10,16,11,0.6)':'rgba(10,18,11,0.5)',
                      border:`1px solid ${isCurrent?HK.border:isPast?'rgba(50,60,52,0.3)':'rgba(57,211,83,0.1)'}`,
                      opacity:1,transition:'all 0.2s',
                      boxShadow:isCurrent?`0 0 12px ${HK.glow}`:'none',
                      outline:manualOverride&&manualSubject===sub?`2px solid ${HK.primary}`:'none',
                    }}>
                    {/* Period/time label */}
                    <div style={{fontFamily:'Share Tech Mono, monospace',fontSize:10,color:isCurrent?HK.primary:'rgba(180,215,195,0.95)',letterSpacing:'0.06em',marginBottom:4}}>P{slot.period} · {slot.time.split('–')[0].trim()}</div>
                    {/* Subject name — always bright white, dimmed only for past */}
                    <div style={{fontFamily:'Rajdhani, sans-serif',fontSize:13,fontWeight:700,color:isPast?'rgba(160,160,160,0.5)':'#ffffff',fontWeight:800}}>{sub.length>14?sub.slice(0,13)+'…':sub}</div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* ── MAIN GRID ── */}
        <div style={{display:'grid',gridTemplateColumns:'1.5fr 1fr',gap:22}}>

          {/* CAMERA PANEL */}
          <div style={{display:'flex',flexDirection:'column',gap:14}}>
            {/* Control bar */}
            <div style={{background:'rgba(4,10,6,0.88)',border:`1px solid ${HK.border}40`,borderRadius:10,padding:'17px 20px',backdropFilter:'blur(10px)',position:'relative',overflow:'hidden'}}>
              <div style={{position:'absolute',top:0,left:0,right:0,height:2,background:`linear-gradient(90deg,transparent,${HK.primary},${HK.secondary},${HK.primary},transparent)`,boxShadow:`0 0 10px ${HK.glow}`}}/>
              <div style={{display:'flex',gap:14,alignItems:'center'}}>
                <div style={{flex:1}}>
                  {activeSubject ? (
                    <div style={{display:'flex',alignItems:'center',gap:10}}>
                      <div style={{width:11,height:11,borderRadius:'50%',background:subjectInfo?.color||HK.primary,boxShadow:`0 0 8px ${subjectInfo?.color||HK.primary}`,flexShrink:0}}/>
                      <div>
                        {/* Active subject — bright white */}
                        <div style={{fontFamily:'Orbitron, monospace',fontSize:15,fontWeight:700,color:'#ffffff',letterSpacing:'0.06em'}}>{activeSubject}</div>
                        <div style={{fontFamily:'Share Tech Mono, monospace',fontSize:11,color:`${HK.primary}70`,marginTop:3,letterSpacing:'0.06em'}}>
                          {manualOverride?'◈ MANUAL OVERRIDE':`PERIOD ${currentPeriod?.period} · ${currentPeriod?.time}`}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div style={{fontFamily:'Share Tech Mono, monospace',fontSize:12,color:`${HK.primary}50`,letterSpacing:'0.08em'}}>
                      {isSunday?'NO CLASS TODAY':'NO ACTIVE PERIOD — ENABLE MANUAL OVERRIDE'}
                    </div>
                  )}
                </div>
                {!isRunning ? (
                  <button onClick={start} disabled={!camReady||!activeSubject}
                    style={{display:'flex',alignItems:'center',gap:8,padding:'11px 22px',borderRadius:4,border:`1px solid ${!camReady||!activeSubject?'rgba(60,70,62,0.3)':HK.border}`,background:!camReady||!activeSubject?'rgba(10,16,11,0.5)':HK.bg,color:!camReady||!activeSubject?'rgba(80,100,85,0.4)':HK.primary,cursor:!camReady||!activeSubject?'not-allowed':'pointer',fontFamily:'Rajdhani, sans-serif',fontSize:14,fontWeight:700,letterSpacing:'0.1em',textTransform:'uppercase',clipPath:'polygon(7px 0%,100% 0%,calc(100% - 7px) 100%,0% 100%)',boxShadow:!camReady||!activeSubject?'none':`0 0 16px ${HK.glow}`,whiteSpace:'nowrap',transition:'all 0.2s'}}>
                    <PlayCircle size={16} strokeWidth={1.5}/> SMASH START
                  </button>
                ) : (
                  <button onClick={stop}
                    style={{display:'flex',alignItems:'center',gap:8,padding:'11px 22px',borderRadius:4,border:'1px solid rgba(255,77,109,0.4)',background:'rgba(255,77,109,0.1)',color:'#ff4d6d',cursor:'pointer',fontFamily:'Rajdhani, sans-serif',fontSize:14,fontWeight:700,letterSpacing:'0.1em',textTransform:'uppercase',clipPath:'polygon(7px 0%,100% 0%,calc(100% - 7px) 100%,0% 100%)',whiteSpace:'nowrap'}}>
                    <StopCircle size={16} strokeWidth={1.5}/> HALT
                  </button>
                )}
              </div>
              {isRunning && (
                <div style={{display:'flex',gap:18,marginTop:12,paddingTop:12,borderTop:`1px solid ${HK.border}30`}}>
                  <div style={{display:'flex',alignItems:'center',gap:6}}>
                    <div style={{width:8,height:8,borderRadius:'50%',background:'#ff4d6d',animation:'pulseGlow 1s ease-in-out infinite'}}/>
                    <span style={{fontFamily:'Share Tech Mono, monospace',fontSize:11,color:'#ff4d6d',letterSpacing:'0.1em'}}>GAMMA LIVE</span>
                  </div>
                  <span style={{fontFamily:'Share Tech Mono, monospace',fontSize:11,color:`${HK.primary}60`,letterSpacing:'0.08em'}}>FRAME #{frameCount}</span>
                  <span style={{fontFamily:'Share Tech Mono, monospace',fontSize:11,color:`${HK.primary}60`,letterSpacing:'0.08em'}}>TARGET: {activeSubject?.toUpperCase()}</span>
                </div>
              )}
            </div>

            {/* Camera view */}
            <div style={{borderRadius:10,overflow:'hidden',border:`1px solid ${isRunning?HK.border:`${HK.border}40`}`,position:'relative',background:'#010503',aspectRatio:'4/3',boxShadow:isRunning?`0 0 28px ${HK.glow}`:undefined,transition:'all 0.3s'}}>
              <Webcam ref={webcamRef} screenshotFormat="image/jpeg" mirrored onUserMedia={()=>setCamReady(true)} style={{width:'100%',height:'100%',objectFit:'cover',filter:'saturate(0.9) contrast(1.05)'}}/>
              <GammaOverlay isRunning={isRunning} subject={activeSubject}/>

              {/* Recognition result overlays */}
              {isRunning && results.map((r,i)=>{
                const color = r.status==='marked'?HK.primary:r.status==='already_marked'?'#4fc3f7':'#ff4d6d'
                return (
                  <div key={i} style={{position:'absolute',bottom:`${14+i*46}px`,left:14,background:'rgba(0,0,0,0.85)',border:`1px solid ${color}50`,borderRadius:4,padding:'6px 14px',display:'flex',alignItems:'center',gap:8,clipPath:'polygon(5px 0%,100% 0%,calc(100% - 5px) 100%,0% 100%)',backdropFilter:'blur(6px)'}}>
                    <div style={{width:8,height:8,borderRadius:'50%',background:color,boxShadow:`0 0 5px ${color}`}}/>
                    {/* Name in result overlay — white */}
                    <span style={{fontFamily:'Rajdhani, sans-serif',fontSize:14,fontWeight:700,color:'#ffffff',letterSpacing:'0.04em'}}>{r.name}</span>
                    <span style={{fontFamily:'Share Tech Mono, monospace',fontSize:10,color:'rgba(255,255,255,0.5)',letterSpacing:'0.06em'}}>
                      {r.status==='marked'?'✓ MARKED':r.status==='already_marked'?'↩ LOGGED':'? UNKNOWN'}
                    </span>
                    {r.confidence>0 && <span style={{fontFamily:'Share Tech Mono, monospace',fontSize:10,color:'rgba(255,255,255,0.35)'}}>{r.confidence}%</span>}
                  </div>
                )
              })}

              {/* Idle overlay */}
              {!isRunning && camReady && (
                <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',background:'rgba(0,5,2,0.55)',pointerEvents:'none'}}>
                  <div style={{textAlign:'center'}}>
                    <div style={{width:64,height:64,borderRadius:'50%',border:`1.5px solid ${HK.border}`,display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 14px',boxShadow:`0 0 20px ${HK.glow}`}}>
                      <Video size={26} color={HK.primary} strokeWidth={1.5} style={{opacity:0.6}}/>
                    </div>
                    <p style={{fontFamily:'Share Tech Mono, monospace',fontSize:12,color:`${HK.primary}90`,letterSpacing:'0.1em'}}>
                      {activeSubject?'PRESS SMASH START':'NO ACTIVE PERIOD'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* MARKED LIST */}
          <div style={{background:'rgba(4,10,6,0.88)',border:`1px solid ${HK.border}40`,borderRadius:10,padding:20,backdropFilter:'blur(10px)',position:'relative',overflow:'hidden',display:'flex',flexDirection:'column'}}>
            <div style={{position:'absolute',top:0,left:0,right:0,height:2,background:`linear-gradient(90deg,transparent,${HK.primary},${HK.secondary},${HK.primary},transparent)`,boxShadow:`0 0 10px ${HK.glow}`}}/>

            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:18}}>
              <div style={{display:'flex',alignItems:'center',gap:8}}>
                <Users size={16} color={HK.primary} strokeWidth={1.5}/>
                <span style={{fontFamily:'Orbitron, monospace',fontSize:14,fontWeight:700,color:'#ffffff',letterSpacing:'0.1em'}}>MARKED TODAY</span>
              </div>
              <div style={{display:'flex',alignItems:'center',gap:6,padding:'4px 13px',background:HK.bg,border:`1px solid ${HK.border}`,borderRadius:3,clipPath:'polygon(4px 0%,100% 0%,calc(100% - 4px) 100%,0% 100%)'}}>
                <Users size={12} color={HK.primary}/>
                <span style={{fontFamily:'Orbitron, monospace',fontSize:13,color:HK.primary,fontWeight:700}}>{marked.length}</span>
              </div>
            </div>

            {marked.length === 0 ? (
              <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'30px 20px',textAlign:'center'}}>
                <div style={{width:60,height:60,borderRadius:'50%',border:`1px solid ${HK.border}`,display:'flex',alignItems:'center',justifyContent:'center',marginBottom:16,boxShadow:`0 0 16px ${HK.glow}`}}>
                  <Clock size={24} color={HK.primary} strokeWidth={1} style={{opacity:0.4}}/>
                </div>
                <p style={{fontFamily:'Share Tech Mono, monospace',fontSize:12,color:`${HK.primary}60`,letterSpacing:'0.1em'}}>NO TARGETS MARKED</p>
                <p style={{fontFamily:'Share Tech Mono, monospace',fontSize:10,color:`${HK.primary}40`,marginTop:7,letterSpacing:'0.06em',lineHeight:1.6}}>INITIATE GAMMA SCAN · AGENTS APPEAR ON RECOGNITION</p>
              </div>
            ) : (
              <div style={{display:'flex',flexDirection:'column',gap:8,maxHeight:460,overflowY:'auto'}}>
                {marked.map((m,i)=>(
                  <div key={i} style={{display:'flex',alignItems:'center',gap:12,padding:'12px 14px',background:HK.bg,borderRadius:8,border:`1px solid ${HK.border}`,animation:'rowIn 0.3s ease both',animationDelay:`${i*0.04}s`,position:'relative',overflow:'hidden'}}>
                    <div style={{position:'absolute',left:0,top:0,bottom:0,width:2,background:HK.primary,boxShadow:`0 0 8px ${HK.glow}`}}/>
                    <div style={{width:38,height:38,borderRadius:7,background:`rgba(57,211,83,0.12)`,border:`1px solid ${HK.border}`,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,boxShadow:`0 0 8px ${HK.glow}`}}>
                      <span style={{fontFamily:'Orbitron, monospace',fontSize:15,fontWeight:900,color:HK.primary}}>{m.name.charAt(0).toUpperCase()}</span>
                    </div>
                    <div style={{flex:1}}>
                      {/* Student name in marked list — bright white */}
                      <div style={{fontFamily:'Rajdhani, sans-serif',fontSize:16,fontWeight:700,color:'#ffffff',letterSpacing:'0.04em'}}>{m.name}</div>
                      <div style={{fontFamily:'Share Tech Mono, monospace',fontSize:11,color:`${HK.primary}60`,marginTop:2,letterSpacing:'0.06em'}}>{m.student_id}</div>
                    </div>
                    <div style={{textAlign:'right'}}>
                      <div style={{display:'flex',alignItems:'center',gap:4,fontFamily:'Share Tech Mono, monospace',fontSize:11,color:HK.primary,letterSpacing:'0.06em'}}>
                        <CheckCircle2 size={12}/> PRESENT
                      </div>
                      <div style={{fontFamily:'Share Tech Mono, monospace',fontSize:10,color:`${HK.primary}50`,marginTop:3}}>{m.time}</div>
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