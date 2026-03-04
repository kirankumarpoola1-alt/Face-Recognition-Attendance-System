import { useState, useEffect } from 'react'
import axios from 'axios'
import {
  Search, Filter, Trash2, Download, Shield, Star,
  ChevronUp, ChevronDown, UserX, Bell, CheckCircle, XCircle
} from 'lucide-react'

// ── Captain America / Vibranium palette ──
const CA = {
  primary:   '#4f8ef7',
  secondary: '#a8c8f8',
  red:       '#c0392b',
  silver:    '#b0bec5',
  glow:      'rgba(79,142,247,0.45)',
  bg:        'rgba(79,142,247,0.07)',
  border:    'rgba(79,142,247,0.28)',
  dark:      'rgba(4,8,20,0.95)',
  absent:    '#e74c3c',
  absentBg:  'rgba(231,76,60,0.08)',
  absentGlow:'rgba(231,76,60,0.4)',
  absentBorder:'rgba(231,76,60,0.3)',
}

/* ── Shield SVG background ── */
function ShieldBg() {
  return (
    <svg style={{ position:'fixed', inset:0, width:'100%', height:'100%', pointerEvents:'none', zIndex:0, opacity:0.045 }}>
      <defs>
        <radialGradient id="shieldGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#4f8ef7" stopOpacity="0.8"/>
          <stop offset="100%" stopColor="#4f8ef7" stopOpacity="0"/>
        </radialGradient>
      </defs>
      {[50,110,180,260,360].map((r,i)=>(
        <circle key={i} cx="1300" cy="200" r={r} fill="none" stroke="#4f8ef7" strokeWidth="0.8" opacity={0.8-i*0.13}/>
      ))}
      <polygon points="1300,155 1310,185 1345,185 1318,205 1328,235 1300,218 1272,235 1282,205 1255,185 1290,185"
        fill="none" stroke="#4f8ef7" strokeWidth="0.8" opacity="0.6"/>
      <line x1="0" y1="120" x2="1600" y2="120" stroke="#4f8ef7" strokeWidth="0.3" strokeDasharray="8 16" opacity="0.25"/>
      <line x1="0" y1="350" x2="1600" y2="350" stroke="#4f8ef7" strokeWidth="0.3" strokeDasharray="8 16" opacity="0.18"/>
      <line x1="0" y1="600" x2="1600" y2="600" stroke="#4f8ef7" strokeWidth="0.3" strokeDasharray="8 16" opacity="0.12"/>
      <line x1="250" y1="0" x2="250" y2="900" stroke="#c0392b" strokeWidth="0.3" strokeDasharray="5 12" opacity="0.12"/>
      <line x1="900" y1="0" x2="900" y2="900" stroke="#4f8ef7" strokeWidth="0.3" strokeDasharray="5 12" opacity="0.1"/>
    </svg>
  )
}

/* ── Shield avatar ── */
function ShieldAvatar({ name, absent }) {
  const color = absent ? CA.absent : CA.primary
  const glow  = absent ? CA.absentGlow : CA.glow
  return (
    <div style={{
      width:36, height:36, borderRadius:'50%', flexShrink:0,
      background:`linear-gradient(135deg, ${absent?CA.absentBg:CA.bg}, rgba(79,142,247,0.15))`,
      border:`1px solid ${absent?CA.absentBorder:CA.border}`,
      display:'flex', alignItems:'center', justifyContent:'center',
      boxShadow:`0 0 10px ${glow}`, position:'relative',
    }}>
      <div style={{ position:'absolute', inset:-1, borderRadius:'50%', border:`1px solid ${CA.red}30` }}/>
      <span style={{ fontFamily:'Orbitron, monospace', fontSize:13, fontWeight:900, color, textShadow:`0 0 8px ${color}` }}>
        {name?.charAt(0)?.toUpperCase()}
      </span>
    </div>
  )
}

/* ── HUD Input ── */
function HudInput({ label, value, onChange, type='text', placeholder, color }) {
  const c = color || CA.primary
  return (
    <div>
      {label && <div style={{ fontFamily:'Share Tech Mono, monospace', fontSize:9, color:c, letterSpacing:'0.12em', marginBottom:6, opacity:0.7 }}>{label}</div>}
      <input type={type} placeholder={placeholder} value={value} onChange={onChange}
        style={{ background:'rgba(4,6,18,0.85)', border:`1px solid rgba(79,142,247,0.11)`, borderRadius:5, color:'var(--text)', fontFamily:'Rajdhani, sans-serif', fontSize:13, fontWeight:600, padding:'9px 12px', width:'100%', outline:'none', transition:'all 0.2s' }}
        onFocus={e=>{ e.target.style.borderColor=c; e.target.style.boxShadow=`0 0 0 3px ${c}30` }}
        onBlur={e=>{ e.target.style.borderColor='rgba(79,142,247,0.11)'; e.target.style.boxShadow='none' }}
      />
    </div>
  )
}

/* ── Tab Button ── */
function TabBtn({ active, onClick, icon: Icon, label, count, color, glow }) {
  return (
    <button onClick={onClick} style={{
      display:'flex', alignItems:'center', gap:8,
      padding:'10px 22px', borderRadius:4,
      border: active ? `1px solid ${color}60` : '1px solid rgba(100,120,160,0.15)',
      background: active ? `${color}12` : 'transparent',
      color: active ? color : 'rgba(140,155,185,0.5)',
      cursor:'pointer', fontFamily:'Rajdhani, sans-serif',
      fontSize:13, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase',
      clipPath:'polygon(7px 0%,100% 0%,calc(100% - 7px) 100%,0% 100%)',
      boxShadow: active ? `0 0 18px ${glow}` : 'none',
      transition:'all 0.2s',
    }}>
      <Icon size={14} strokeWidth={active?2:1.5}/>
      {label}
      {count !== undefined && (
        <span style={{
          padding:'1px 7px', borderRadius:10,
          background: active ? `${color}20` : 'rgba(100,120,160,0.1)',
          border:`1px solid ${active?color+'40':'rgba(100,120,160,0.15)'}`,
          fontFamily:'Share Tech Mono, monospace', fontSize:9,
          color: active ? color : 'rgba(140,155,185,0.4)',
        }}>{count}</span>
      )}
    </button>
  )
}

/* ── Toast Notification ── */
function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return ()=>clearTimeout(t) }, [])
  const color = type==='success' ? '#22c55e' : CA.absent
  return (
    <div style={{
      position:'fixed', bottom:30, right:30, zIndex:9999,
      background:'rgba(4,8,20,0.97)', border:`1px solid ${color}50`,
      borderRadius:6, padding:'12px 20px', display:'flex', alignItems:'center', gap:10,
      boxShadow:`0 0 24px ${color}30`, animation:'slideUp 0.3s ease',
      fontFamily:'Rajdhani, sans-serif', fontSize:13, fontWeight:600, color:'var(--text)',
    }}>
      {type==='success' ? <CheckCircle size={15} color={color}/> : <XCircle size={15} color={color}/>}
      {msg}
    </div>
  )
}

/* ════════════════════════════════════════
   ATTENDANCE LOG TAB
════════════════════════════════════════ */
function AttendanceTab({ records, load }) {
  const [filters,  setFilters]  = useState({ date:'', subject:'', department:'' })
  const [search,   setSearch]   = useState('')
  const [hovered,  setHovered]  = useState(null)
  const [sortCol,  setSortCol]  = useState('date')
  const [sortDir,  setSortDir]  = useState('desc')

  const filtered = records.filter(r =>
    r.student_name?.toLowerCase().includes(search.toLowerCase()) ||
    r.student_id?.toLowerCase().includes(search.toLowerCase())
  ).filter(r =>
    (!filters.date       || r.date === filters.date) &&
    (!filters.subject    || r.subject?.toLowerCase().includes(filters.subject.toLowerCase())) &&
    (!filters.department || r.department?.toLowerCase().includes(filters.department.toLowerCase()))
  )

  const sorted = [...filtered].sort((a,b) => {
    let va = a[sortCol] || '', vb = b[sortCol] || ''
    if (sortCol==='date') { va = new Date(a.date); vb = new Date(b.date) }
    if (va < vb) return sortDir==='asc' ? -1 : 1
    if (va > vb) return sortDir==='asc' ? 1 : -1
    return 0
  })

  const toggleSort = col => {
    if (sortCol===col) setSortDir(d=>d==='asc'?'desc':'asc')
    else { setSortCol(col); setSortDir('asc') }
  }

  const handleDelete = async id => {
    if (!confirm('Purge this record from the log?')) return
    await axios.delete(`/api/attendance/${id}`)
    load()
  }

  const exportCSV = () => {
    const rows = [['Student ID','Name','Date','Time','Subject','Department']]
    sorted.forEach(r => rows.push([r.student_id, r.student_name, r.date, r.time_in, r.subject, r.department]))
    const csv = rows.map(r => r.join(',')).join('\n')
    const a = document.createElement('a')
    a.href = 'data:text/csv,' + encodeURIComponent(csv)
    a.download = `vibranium_log_${filters.date || 'all'}.csv`
    a.click()
  }

  const SortIcon = ({ col }) => (
    <span style={{ marginLeft:4, opacity:sortCol===col?1:0.3 }}>
      {sortCol===col && sortDir==='asc' ? <ChevronUp size={10}/> : <ChevronDown size={10}/>}
    </span>
  )

  const hasFilters = filters.date || filters.subject || filters.department

  return (
    <>
      {/* Filter Panel */}
      <div style={{ background:'rgba(4,8,20,0.88)', backdropFilter:'blur(12px)', border:`1px solid ${CA.border}40`, borderRadius:10, padding:20, marginBottom:20, position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:`linear-gradient(90deg,transparent,${CA.primary},${CA.secondary},${CA.primary},transparent)`, boxShadow:`0 0 10px ${CA.glow}` }}/>
        <div style={{ display:'flex', gap:14, alignItems:'flex-end', flexWrap:'wrap' }}>
          <div style={{ position:'relative', flex:2, minWidth:200 }}>
            <Search size={13} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:CA.primary, opacity:0.5, zIndex:2 }}/>
            <input placeholder="Search by name or ID..."
              value={search} onChange={e=>setSearch(e.target.value)}
              style={{ background:'rgba(4,6,18,0.85)', border:`1px solid ${CA.border}40`, borderRadius:5, color:'var(--text)', fontFamily:'Rajdhani, sans-serif', fontSize:13, fontWeight:600, padding:'9px 12px 9px 36px', width:'100%', outline:'none', transition:'all 0.2s' }}
              onFocus={e=>{ e.target.style.borderColor=CA.primary; e.target.style.boxShadow=`0 0 0 3px ${CA.glow}` }}
              onBlur={e=>{ e.target.style.borderColor=`${CA.border}40`; e.target.style.boxShadow='none' }}
            />
          </div>
          <HudInput label="DATE" type="date" value={filters.date} onChange={e=>setFilters({...filters,date:e.target.value})}/>
          <HudInput label="SUBJECT" placeholder="Any subject" value={filters.subject} onChange={e=>setFilters({...filters,subject:e.target.value})}/>
          <HudInput label="DEPARTMENT" placeholder="Any dept" value={filters.department} onChange={e=>setFilters({...filters,department:e.target.value})}/>
          <button onClick={()=>setFilters({date:'',subject:'',department:''})}
            style={{ display:'flex', alignItems:'center', gap:6, padding:'9px 16px', borderRadius:4, border:`1px solid ${hasFilters?CA.red+'60':'rgba(100,110,140,0.2)'}`, background:hasFilters?`rgba(192,57,43,0.08)`:'transparent', color:hasFilters?CA.red:'rgba(100,110,140,0.5)', cursor:'pointer', fontFamily:'Rajdhani, sans-serif', fontSize:12, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', clipPath:'polygon(5px 0%,100% 0%,calc(100% - 5px) 100%,0% 100%)', transition:'all 0.2s', whiteSpace:'nowrap' }}>
            <Filter size={12}/> CLEAR
          </button>
          <button onClick={exportCSV}
            style={{ display:'flex', alignItems:'center', gap:6, padding:'9px 16px', borderRadius:4, border:`1px solid ${CA.border}`, background:CA.bg, color:CA.primary, cursor:'pointer', fontFamily:'Rajdhani, sans-serif', fontSize:12, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', clipPath:'polygon(5px 0%,100% 0%,calc(100% - 5px) 100%,0% 100%)', transition:'all 0.2s', whiteSpace:'nowrap' }}
            onMouseEnter={e=>{ e.currentTarget.style.background='rgba(79,142,247,0.14)' }}
            onMouseLeave={e=>{ e.currentTarget.style.background=CA.bg }}>
            <Download size={12}/> EXPORT
          </button>
        </div>
        {hasFilters && (
          <div style={{ display:'flex', gap:8, marginTop:12, flexWrap:'wrap' }}>
            {Object.entries(filters).filter(([,v])=>v).map(([k,v])=>(
              <div key={k} style={{ display:'flex', alignItems:'center', gap:6, padding:'3px 10px', background:`rgba(79,142,247,0.1)`, border:`1px solid ${CA.border}`, borderRadius:3, clipPath:'polygon(4px 0%,100% 0%,calc(100% - 4px) 100%,0% 100%)' }}>
                <span style={{ fontFamily:'Share Tech Mono, monospace', fontSize:9, color:CA.primary, letterSpacing:'0.08em' }}>{k.toUpperCase()}: {v}</span>
                <button onClick={()=>setFilters({...filters,[k]:''})} style={{ background:'none', border:'none', cursor:'pointer', color:CA.primary, padding:0, lineHeight:1, opacity:0.6 }}>×</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Table */}
      <div style={{ background:'rgba(4,8,20,0.88)', backdropFilter:'blur(12px)', border:`1px solid ${CA.border}40`, borderRadius:10, overflow:'hidden', boxShadow:`0 0 40px rgba(0,0,0,0.6), inset 0 1px 0 ${CA.border}30`, position:'relative' }}>
        <div style={{ position:'absolute', top:0, left:0, right:0, height:1, background:`linear-gradient(90deg,transparent,${CA.primary},${CA.secondary},${CA.primary},transparent)` }}/>
        {sorted.length === 0 ? (
          <div style={{ textAlign:'center', padding:'64px 20px' }}>
            <div style={{ width:64, height:64, borderRadius:'50%', border:`1px solid ${CA.border}`, display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 18px', boxShadow:`0 0 20px ${CA.glow}`, position:'relative' }}>
              <div style={{ position:'absolute', inset:4, borderRadius:'50%', border:`1px solid ${CA.red}40` }}/>
              <div style={{ position:'absolute', inset:12, borderRadius:'50%', background:CA.bg }}/>
              <Star size={18} color={CA.primary} strokeWidth={1.5} style={{ opacity:0.5, position:'relative', zIndex:1 }}/>
            </div>
            <p style={{ fontFamily:'Orbitron, monospace', fontSize:13, color:CA.primary, letterSpacing:'0.1em', opacity:0.6 }}>NO RECORDS IN THE LOG</p>
            <p style={{ fontFamily:'Share Tech Mono, monospace', fontSize:10, color:`${CA.primary}30`, marginTop:6, letterSpacing:'0.08em' }}>
              {hasFilters ? 'ADJUST FILTERS TO FIND RECORDS' : 'RUN A LIVE SESSION TO LOG ATTENDANCE'}
            </p>
          </div>
        ) : (
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ background:`rgba(79,142,247,0.05)` }}>
                {[
                  { label:'#',        col:null },
                  { label:'AGENT',    col:'student_name' },
                  { label:'DIVISION', col:'department' },
                  { label:'SUBJECT',  col:'subject' },
                  { label:'DATE',     col:'date' },
                  { label:'TIME',     col:'time_in' },
                  { label:'ACTION',   col:null },
                ].map(({ label, col }) => (
                  <th key={label}
                    onClick={col ? ()=>toggleSort(col) : undefined}
                    style={{ padding:'11px 14px', textAlign:'left', fontFamily:'Share Tech Mono, monospace', fontSize:9, color:sortCol===col?CA.primary:`${CA.primary}70`, letterSpacing:'0.12em', borderBottom:`1px solid ${CA.border}25`, fontWeight:600, cursor:col?'pointer':'default', userSelect:'none', transition:'color 0.15s', whiteSpace:'nowrap' }}>
                    {label}{col && <SortIcon col={col}/>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((r, i) => (
                <tr key={r.id}
                  onMouseEnter={()=>setHovered(r.id)}
                  onMouseLeave={()=>setHovered(null)}
                  style={{ background:hovered===r.id?`rgba(79,142,247,0.04)`:'transparent', transition:'background 0.15s', borderBottom:`1px solid ${CA.border}12`, animation:'rowIn 0.35s ease both', animationDelay:`${i*0.03}s` }}>
                  <td style={{ padding:'12px 14px', fontFamily:'Share Tech Mono, monospace', fontSize:10, color:`${CA.primary}35` }}>{String(i+1).padStart(3,'0')}</td>
                  <td style={{ padding:'12px 14px' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <ShieldAvatar name={r.student_name}/>
                      <div>
                        <div style={{ fontFamily:'Rajdhani, sans-serif', fontSize:14, fontWeight:700, color:hovered===r.id?CA.primary:'var(--text)', letterSpacing:'0.04em', transition:'color 0.15s' }}>{r.student_name}</div>
                        <div style={{ fontFamily:'Share Tech Mono, monospace', fontSize:9, color:`${CA.primary}40`, marginTop:1 }}>{r.student_id}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding:'12px 14px', fontFamily:'Rajdhani, sans-serif', fontSize:13, color:'rgba(180,190,210,0.65)', fontWeight:500 }}>{r.department || '—'}</td>
                  <td style={{ padding:'12px 14px' }}>
                    <span style={{ display:'inline-flex', alignItems:'center', padding:'3px 10px', borderRadius:3, background:CA.bg, border:`1px solid ${CA.border}`, color:CA.primary, fontFamily:'Share Tech Mono, monospace', fontSize:10, clipPath:'polygon(4px 0%,100% 0%,calc(100% - 4px) 100%,0% 100%)' }}>{r.subject}</span>
                  </td>
                  <td style={{ padding:'12px 14px', fontFamily:'Share Tech Mono, monospace', fontSize:11, color:'rgba(160,175,210,0.7)' }}>{new Date(r.date).toLocaleDateString('en-IN')}</td>
                  <td style={{ padding:'12px 14px', fontFamily:'Orbitron, monospace', fontSize:12, fontWeight:700, color:CA.primary, textShadow:`0 0 8px ${CA.glow}` }}>{r.time_in}</td>
                  <td style={{ padding:'12px 14px' }}>
                    <button onClick={()=>handleDelete(r.id)}
                      style={{ width:32, height:32, borderRadius:4, border:`1px solid rgba(192,57,43,0.2)`, background:'rgba(192,57,43,0.05)', color:'rgba(192,57,43,0.5)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', transition:'all 0.15s' }}
                      onMouseEnter={e=>{ e.currentTarget.style.borderColor='rgba(192,57,43,0.5)'; e.currentTarget.style.color=CA.red; e.currentTarget.style.boxShadow='0 0 10px rgba(192,57,43,0.3)' }}
                      onMouseLeave={e=>{ e.currentTarget.style.borderColor='rgba(192,57,43,0.2)'; e.currentTarget.style.color='rgba(192,57,43,0.5)'; e.currentTarget.style.boxShadow='none' }}>
                      <Trash2 size={13}/>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {sorted.length > 0 && (
        <div style={{ marginTop:12, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <div style={{ height:1, width:20, background:CA.border }}/>
            <span style={{ fontFamily:'Share Tech Mono, monospace', fontSize:9, color:`${CA.primary}35`, letterSpacing:'0.1em' }}>{sorted.length} OF {records.length} RECORDS DISPLAYED</span>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:6 }}>
            <Shield size={10} color={`${CA.primary}40`} strokeWidth={1.5}/>
            <span style={{ fontFamily:'Share Tech Mono, monospace', fontSize:9, color:`${CA.primary}30`, letterSpacing:'0.08em' }}>VIBRANIUM SECURED · CAP. AMERICA PROTOCOL</span>
          </div>
        </div>
      )}
    </>
  )
}

/* ════════════════════════════════════════
   ABSENTEES TAB
════════════════════════════════════════ */
function AbsenteesTab({ allRecords }) {
  const [date,       setDate]       = useState(new Date().toISOString().split('T')[0])
  const [department, setDepartment] = useState('')
  const [subject,    setSubject]    = useState('')
  const [search,     setSearch]     = useState('')
  const [allStudents,setAllStudents]= useState([])
  const [hovered,    setHovered]    = useState(null)
  const [toast,      setToast]      = useState(null)
  const [notified,   setNotified]   = useState(new Set())
  const [notifyAll,  setNotifyAll]  = useState(false)

  // Load all students once
  useEffect(() => {
    axios.get('/api/students')
      .then(r => setAllStudents(r.data))
      .catch(() => {})
  }, [])

  // Present student IDs for selected date + filters
  const presentIds = new Set(
    allRecords
      .filter(r => r.date === date)
      .filter(r => !subject    || r.subject?.toLowerCase().includes(subject.toLowerCase()))
      .filter(r => !department || r.department?.toLowerCase().includes(department.toLowerCase()))
      .map(r => r.student_id)
  )

  // Absentees = all students NOT in present list
  const absentees = allStudents
    .filter(s => !presentIds.has(s.student_id || s.id || String(s._id)))
    .filter(s => !department || s.department?.toLowerCase().includes(department.toLowerCase()))
    .filter(s =>
      !search ||
      s.name?.toLowerCase().includes(search.toLowerCase()) ||
      (s.student_id || s.id)?.toString().toLowerCase().includes(search.toLowerCase())
    )

  const exportAbsenteesCSV = () => {
    const rows = [['Student ID','Name','Department','Email','Date']]
    absentees.forEach(s => rows.push([
      s.student_id || s.id, s.name, s.department, s.email || '—', date
    ]))
    const csv = rows.map(r => r.join(',')).join('\n')
    const a = document.createElement('a')
    a.href = 'data:text/csv,' + encodeURIComponent(csv)
    a.download = `absentees_${date}.csv`
    a.click()
    setToast({ msg: `Exported ${absentees.length} absentees`, type:'success' })
  }

  const handleNotify = (student) => {
    // In a real app: axios.post('/api/notify', { student_id: student.id, date })
    setNotified(prev => new Set([...prev, student.student_id || student.id]))
    setToast({ msg: `Alert sent to ${student.name}`, type:'success' })
  }

  const handleNotifyAll = () => {
    const ids = absentees.map(s => s.student_id || s.id)
    setNotified(prev => new Set([...prev, ...ids]))
    setNotifyAll(true)
    setToast({ msg: `Alerts sent to ${absentees.length} absentees`, type:'success' })
    setTimeout(() => setNotifyAll(false), 2000)
  }

  const hasFilters = department || subject

  return (
    <>
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={()=>setToast(null)}/>}

      {/* Filter Panel */}
      <div style={{ background:'rgba(4,8,20,0.88)', backdropFilter:'blur(12px)', border:`1px solid ${CA.absentBorder}`, borderRadius:10, padding:20, marginBottom:20, position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:`linear-gradient(90deg,transparent,${CA.absent},#ff8fa3,${CA.absent},transparent)`, boxShadow:`0 0 10px ${CA.absentGlow}` }}/>

        <div style={{ display:'flex', gap:14, alignItems:'flex-end', flexWrap:'wrap' }}>
          {/* Search */}
          <div style={{ position:'relative', flex:2, minWidth:200 }}>
            <Search size={13} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:CA.absent, opacity:0.5, zIndex:2 }}/>
            <input placeholder="Search absentee by name or ID..."
              value={search} onChange={e=>setSearch(e.target.value)}
              style={{ background:'rgba(4,6,18,0.85)', border:`1px solid ${CA.absentBorder}`, borderRadius:5, color:'var(--text)', fontFamily:'Rajdhani, sans-serif', fontSize:13, fontWeight:600, padding:'9px 12px 9px 36px', width:'100%', outline:'none', transition:'all 0.2s' }}
              onFocus={e=>{ e.target.style.borderColor=CA.absent; e.target.style.boxShadow=`0 0 0 3px ${CA.absentGlow}30` }}
              onBlur={e=>{ e.target.style.borderColor=CA.absentBorder; e.target.style.boxShadow='none' }}
            />
          </div>

          <HudInput label="DATE" type="date" value={date}
            onChange={e=>{ setDate(e.target.value); setNotified(new Set()) }}
            color={CA.absent}/>

          <HudInput label="SUBJECT" placeholder="Any subject" value={subject}
            onChange={e=>setSubject(e.target.value)} color={CA.absent}/>

          <HudInput label="DEPARTMENT" placeholder="Any dept" value={department}
            onChange={e=>setDepartment(e.target.value)} color={CA.absent}/>

          {/* Clear */}
          <button onClick={()=>{ setDepartment(''); setSubject('') }}
            style={{ display:'flex', alignItems:'center', gap:6, padding:'9px 16px', borderRadius:4, border:`1px solid ${hasFilters?CA.red+'60':'rgba(100,110,140,0.2)'}`, background:hasFilters?`rgba(192,57,43,0.08)`:'transparent', color:hasFilters?CA.red:'rgba(100,110,140,0.5)', cursor:'pointer', fontFamily:'Rajdhani, sans-serif', fontSize:12, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', clipPath:'polygon(5px 0%,100% 0%,calc(100% - 5px) 100%,0% 100%)', transition:'all 0.2s', whiteSpace:'nowrap' }}>
            <Filter size={12}/> CLEAR
          </button>

          {/* Export */}
          <button onClick={exportAbsenteesCSV} disabled={absentees.length===0}
            style={{ display:'flex', alignItems:'center', gap:6, padding:'9px 16px', borderRadius:4, border:`1px solid ${CA.absentBorder}`, background:CA.absentBg, color:absentees.length===0?'rgba(231,76,60,0.3)':CA.absent, cursor:absentees.length===0?'not-allowed':'pointer', fontFamily:'Rajdhani, sans-serif', fontSize:12, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', clipPath:'polygon(5px 0%,100% 0%,calc(100% - 5px) 100%,0% 100%)', transition:'all 0.2s', whiteSpace:'nowrap' }}
            onMouseEnter={e=>{ if(absentees.length) e.currentTarget.style.background='rgba(231,76,60,0.15)' }}
            onMouseLeave={e=>{ e.currentTarget.style.background=CA.absentBg }}>
            <Download size={12}/> EXPORT
          </button>

          {/* Notify All */}
          <button onClick={handleNotifyAll} disabled={absentees.length===0}
            style={{ display:'flex', alignItems:'center', gap:6, padding:'9px 16px', borderRadius:4, border:`1px solid ${absentees.length===0?'rgba(255,165,0,0.2)':'rgba(255,165,0,0.4)'}`, background:'rgba(255,165,0,0.07)', color:absentees.length===0?'rgba(255,165,0,0.3)':'#f4a23a', cursor:absentees.length===0?'not-allowed':'pointer', fontFamily:'Rajdhani, sans-serif', fontSize:12, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', clipPath:'polygon(5px 0%,100% 0%,calc(100% - 5px) 100%,0% 100%)', transition:'all 0.2s', whiteSpace:'nowrap' }}
            onMouseEnter={e=>{ if(absentees.length) e.currentTarget.style.background='rgba(255,165,0,0.15)' }}
            onMouseLeave={e=>{ e.currentTarget.style.background='rgba(255,165,0,0.07)' }}>
            <Bell size={12}/> {notifyAll ? 'SENT!' : 'NOTIFY ALL'}
          </button>
        </div>
      </div>

      {/* Stats bar */}
      <div style={{ display:'flex', gap:12, marginBottom:20, flexWrap:'wrap' }}>
        {[
          { label:'TOTAL STUDENTS', value: allStudents.length, color: CA.primary, glow: CA.glow },
          { label:'PRESENT TODAY',  value: presentIds.size,    color: '#22c55e',  glow: 'rgba(34,197,94,0.4)' },
          { label:'ABSENTEES',      value: absentees.length,   color: CA.absent,  glow: CA.absentGlow },
          { label:'ATTENDANCE %',   value: allStudents.length
            ? `${Math.round((presentIds.size/allStudents.length)*100)}%`
            : '—',
            color:'#f4a23a', glow:'rgba(244,162,58,0.4)'
          },
        ].map(({ label, value, color, glow }) => (
          <div key={label} style={{ flex:1, minWidth:130, background:'rgba(4,8,20,0.88)', border:`1px solid ${color}25`, borderRadius:8, padding:'14px 18px', position:'relative', overflow:'hidden', boxShadow:`0 0 20px ${glow}15` }}>
            <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:`linear-gradient(90deg,transparent,${color},transparent)` }}/>
            <div style={{ fontFamily:'Orbitron, monospace', fontSize:22, fontWeight:900, color, textShadow:`0 0 16px ${glow}`, lineHeight:1 }}>{value}</div>
            <div style={{ fontFamily:'Share Tech Mono, monospace', fontSize:9, color:`${color}60`, letterSpacing:'0.12em', marginTop:6 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Absentees Table */}
      <div style={{ background:'rgba(4,8,20,0.88)', backdropFilter:'blur(12px)', border:`1px solid ${CA.absentBorder}`, borderRadius:10, overflow:'hidden', boxShadow:`0 0 40px rgba(0,0,0,0.6)`, position:'relative' }}>
        <div style={{ position:'absolute', top:0, left:0, right:0, height:1, background:`linear-gradient(90deg,transparent,${CA.absent},#ff8fa3,${CA.absent},transparent)` }}/>

        {absentees.length === 0 ? (
          <div style={{ textAlign:'center', padding:'64px 20px' }}>
            <div style={{ width:64, height:64, borderRadius:'50%', border:`1px solid ${CA.absentBorder}`, display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 18px', boxShadow:`0 0 20px ${CA.absentGlow}30`, position:'relative' }}>
              <div style={{ position:'absolute', inset:4, borderRadius:'50%', border:`1px solid ${CA.absent}20` }}/>
              <UserX size={22} color={CA.absent} strokeWidth={1.5} style={{ opacity:0.5 }}/>
            </div>
            {allStudents.length === 0 ? (
              <>
                <p style={{ fontFamily:'Orbitron, monospace', fontSize:13, color:CA.absent, letterSpacing:'0.1em', opacity:0.6 }}>NO STUDENTS REGISTERED</p>
                <p style={{ fontFamily:'Share Tech Mono, monospace', fontSize:10, color:`${CA.absent}30`, marginTop:6, letterSpacing:'0.08em' }}>REGISTER STUDENTS FIRST</p>
              </>
            ) : (
              <>
                <p style={{ fontFamily:'Orbitron, monospace', fontSize:13, color:'#22c55e', letterSpacing:'0.1em', opacity:0.8 }}>ALL AGENTS PRESENT</p>
                <p style={{ fontFamily:'Share Tech Mono, monospace', fontSize:10, color:'rgba(34,197,94,0.3)', marginTop:6, letterSpacing:'0.08em' }}>100% ATTENDANCE · {date}</p>
              </>
            )}
          </div>
        ) : (
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ background:`rgba(231,76,60,0.04)` }}>
                {['#','ABSENT AGENT','DIVISION','ROLL / ID','STATUS','ALERT'].map(label => (
                  <th key={label} style={{ padding:'11px 14px', textAlign:'left', fontFamily:'Share Tech Mono, monospace', fontSize:9, color:`${CA.absent}70`, letterSpacing:'0.12em', borderBottom:`1px solid ${CA.absentBorder}25`, fontWeight:600, whiteSpace:'nowrap' }}>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {absentees.map((s, i) => {
                const sid = s.student_id || s.id || String(s._id)
                const isNotified = notified.has(sid)
                return (
                  <tr key={sid}
                    onMouseEnter={()=>setHovered(sid)}
                    onMouseLeave={()=>setHovered(null)}
                    style={{ background:hovered===sid?`rgba(231,76,60,0.04)`:'transparent', transition:'background 0.15s', borderBottom:`1px solid ${CA.absentBorder}15`, animation:'rowIn 0.35s ease both', animationDelay:`${i*0.03}s` }}>

                    {/* # */}
                    <td style={{ padding:'12px 14px', fontFamily:'Share Tech Mono, monospace', fontSize:10, color:`${CA.absent}30` }}>{String(i+1).padStart(3,'0')}</td>

                    {/* Agent */}
                    <td style={{ padding:'12px 14px' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                        <ShieldAvatar name={s.name} absent/>
                        <div>
                          <div style={{ fontFamily:'Rajdhani, sans-serif', fontSize:14, fontWeight:700, color:hovered===sid?CA.absent:'var(--text)', letterSpacing:'0.04em', transition:'color 0.15s' }}>{s.name}</div>
                          <div style={{ fontFamily:'Share Tech Mono, monospace', fontSize:9, color:`${CA.absent}40`, marginTop:1 }}>{s.email || '—'}</div>
                        </div>
                      </div>
                    </td>

                    {/* Division */}
                    <td style={{ padding:'12px 14px', fontFamily:'Rajdhani, sans-serif', fontSize:13, color:'rgba(180,190,210,0.65)', fontWeight:500 }}>{s.department || '—'}</td>

                    {/* Roll */}
                    <td style={{ padding:'12px 14px' }}>
                      <span style={{ display:'inline-flex', padding:'3px 10px', borderRadius:3, background:CA.absentBg, border:`1px solid ${CA.absentBorder}`, color:CA.absent, fontFamily:'Share Tech Mono, monospace', fontSize:10, letterSpacing:'0.08em', clipPath:'polygon(4px 0%,100% 0%,calc(100% - 4px) 100%,0% 100%)' }}>{sid}</span>
                    </td>

                    {/* Status */}
                    <td style={{ padding:'12px 14px' }}>
                      <span style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'3px 10px', borderRadius:3, background:'rgba(231,76,60,0.08)', border:`1px solid rgba(231,76,60,0.25)`, color:CA.absent, fontFamily:'Share Tech Mono, monospace', fontSize:9, letterSpacing:'0.08em', clipPath:'polygon(4px 0%,100% 0%,calc(100% - 4px) 100%,0% 100%)' }}>
                        <div style={{ width:5, height:5, borderRadius:'50%', background:CA.absent, animation:'pulse-dot 2s ease-in-out infinite' }}/>
                        ABSENT
                      </span>
                    </td>

                    {/* Alert button */}
                    <td style={{ padding:'12px 14px' }}>
                      <button onClick={()=>handleNotify(s)}
                        style={{ display:'flex', alignItems:'center', gap:5, padding:'5px 12px', borderRadius:3, border:`1px solid ${isNotified?'rgba(34,197,94,0.4)':'rgba(244,162,58,0.35)'}`, background:isNotified?'rgba(34,197,94,0.08)':'rgba(244,162,58,0.07)', color:isNotified?'#22c55e':'#f4a23a', cursor:'pointer', fontFamily:'Rajdhani, sans-serif', fontSize:11, fontWeight:700, letterSpacing:'0.08em', textTransform:'uppercase', clipPath:'polygon(4px 0%,100% 0%,calc(100% - 4px) 100%,0% 100%)', transition:'all 0.2s', whiteSpace:'nowrap' }}>
                        {isNotified ? <CheckCircle size={11}/> : <Bell size={11}/>}
                        {isNotified ? 'SENT' : 'ALERT'}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {absentees.length > 0 && (
        <div style={{ marginTop:12, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <div style={{ height:1, width:20, background:CA.absentBorder }}/>
            <span style={{ fontFamily:'Share Tech Mono, monospace', fontSize:9, color:`${CA.absent}40`, letterSpacing:'0.1em' }}>{absentees.length} ABSENT · {notified.size} ALERTED</span>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:6 }}>
            <UserX size={10} color={`${CA.absent}40`} strokeWidth={1.5}/>
            <span style={{ fontFamily:'Share Tech Mono, monospace', fontSize:9, color:`${CA.absent}30`, letterSpacing:'0.08em' }}>ABSENTEE PROTOCOL · CAP. AMERICA DIVISION</span>
          </div>
        </div>
      )}
    </>
  )
}

/* ════════════════════════════════════════
   MAIN EXPORT
════════════════════════════════════════ */
export default function AttendanceLog() {
  const [tab,     setTab]     = useState('log')
  const [records, setRecords] = useState([])

  const load = async () => {
    const r = await axios.get('/api/attendance')
    setRecords(r.data)
  }

  useEffect(() => { load() }, [])

  return (
    <>
      <style>{`
        @keyframes hud-line  { 0%{width:0;opacity:0} 100%{width:100%;opacity:0.6} }
        @keyframes pulse-dot { 0%,100%{opacity:0.5;transform:scale(0.9)} 50%{opacity:1;transform:scale(1.3)} }
        @keyframes rowIn     { from{opacity:0;transform:translateX(-8px)} to{opacity:1;transform:none} }
        @keyframes fadeIn    { from{opacity:0} to{opacity:1} }
        @keyframes slideUp   { from{transform:translateY(16px);opacity:0} to{transform:none;opacity:1} }
      `}</style>

      <ShieldBg/>

      <div className="page-fade" style={{ padding:'36px 40px 60px', position:'relative', zIndex:1 }}>

        {/* ── PAGE HEADER ── */}
        <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:28 }}>
          <div>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
              <span style={{ fontFamily:'Share Tech Mono, monospace', fontSize:10, color:CA.primary, letterSpacing:'0.15em', opacity:0.75 }}>★</span>
              <span style={{ fontFamily:'Share Tech Mono, monospace', fontSize:10, color:CA.primary, letterSpacing:'0.15em', opacity:0.75 }}> Students · Attendance LOG SYSTEM</span>
              <div style={{ height:1, background:`linear-gradient(90deg,${CA.border},transparent)`, marginLeft:8, animation:'hud-line 1.5s ease forwards', width:120 }}/>
            </div>
            <h1 style={{ fontFamily:'Orbitron, monospace', fontSize:26, fontWeight:900, color:'var(--text)', letterSpacing:'0.06em', textShadow:`0 0 28px ${CA.glow}` }}>
              {tab === 'log' ? 'ATTENDANCE LOG' : 'ABSENTEES'}
            </h1>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:6 }}>
              <div style={{ width:6, height:6, borderRadius:'50%', background: tab==='log'?CA.primary:CA.absent, animation:'pulse-dot 2s ease-in-out infinite', boxShadow:`0 0 6px ${tab==='log'?CA.primary:CA.absent}` }}/>
              <span style={{ fontFamily:'Share Tech Mono, monospace', fontSize:10, color:`${tab==='log'?CA.primary:CA.absent}70`, letterSpacing:'0.1em' }}>
                {tab==='log' ? `${records.length} RECORDS SECURED · VIBRANIUM ENCRYPTED` : 'ABSENT AGENT TRACKING · ALERT PROTOCOL READY'}
              </span>
            </div>
          </div>
        </div>

        {/* ── TABS ── */}
        <div style={{ display:'flex', gap:6, marginBottom:24, borderBottom:`1px solid rgba(79,142,247,0.1)`, paddingBottom:16 }}>
          <TabBtn
            active={tab==='log'}
            onClick={()=>setTab('log')}
            icon={Shield}
            label="Attendance Log"
            count={records.length}
            color={CA.primary}
            glow={CA.glow}
          />
          <TabBtn
            active={tab==='absent'}
            onClick={()=>setTab('absent')}
            icon={UserX}
            label="Absentees"
            color={CA.absent}
            glow={CA.absentGlow}
          />
        </div>

        {/* ── TAB CONTENT ── */}
        {tab === 'log'
          ? <AttendanceTab records={records} load={load}/>
          : <AbsenteesTab  allRecords={records}/>
        }
      </div>
    </>
  )
}