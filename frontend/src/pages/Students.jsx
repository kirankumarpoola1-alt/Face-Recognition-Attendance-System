import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Plus, Search, Camera, Trash2, Edit2, X, Check, Users, Zap, Shield, ChevronRight } from 'lucide-react'

const DEPTS = ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 'Information Technology', 'MBA', 'MCA']
const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year']
const SECTIONS = ['A', 'B', 'C', 'D']
const emptyForm = { student_id: '', name: '', email: '', department: '', year: '', section: '', phone: '' }

const THOR = {
  primary:  '#7ecfff',
  secondary:'#b0c4ff',
  glow:     'rgba(126,207,255,0.45)',
  bg:       'rgba(126,207,255,0.07)',
  border:   'rgba(126,207,255,0.3)',
  dark:     'rgba(14,28,48,0.9)',
}

function LightningBg() {
  return (
    <svg style={{ position:'fixed', inset:0, width:'100%', height:'100%', pointerEvents:'none', zIndex:0, opacity:0.04 }} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="glow-bolt">
          <feGaussianBlur stdDeviation="2" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <polyline points="120,0 80,220 130,220 60,500" fill="none" stroke="#7ecfff" strokeWidth="1.5" filter="url(#glow-bolt)" opacity="0.6"/>
      <polyline points="1300,0 1340,180 1290,180 1370,420" fill="none" stroke="#7ecfff" strokeWidth="1.5" filter="url(#glow-bolt)" opacity="0.5"/>
      <polyline points="400,50 380,130 410,130 375,230" fill="none" stroke="#b0c4ff" strokeWidth="0.8" opacity="0.5"/>
      <polyline points="900,100 920,200 890,200 925,310" fill="none" stroke="#b0c4ff" strokeWidth="0.8" opacity="0.4"/>
      <line x1="0" y1="100" x2="1600" y2="100" stroke="#7ecfff" strokeWidth="0.3" opacity="0.15" strokeDasharray="8 16"/>
      <line x1="0" y1="300" x2="1600" y2="300" stroke="#7ecfff" strokeWidth="0.3" opacity="0.1" strokeDasharray="8 16"/>
      <line x1="0" y1="500" x2="1600" y2="500" stroke="#7ecfff" strokeWidth="0.3" opacity="0.08" strokeDasharray="8 16"/>
    </svg>
  )
}

function StudentAvatar({ name, faceRegistered }) {
  return (
    <div style={{
      width: 42, height: 42, borderRadius: 8, flexShrink: 0,
      background: faceRegistered
        ? `linear-gradient(135deg, ${THOR.bg}, rgba(126,207,255,0.15))`
        : 'rgba(255,255,255,0.03)',
      border: `1px solid ${faceRegistered ? THOR.border : 'rgba(255,255,255,0.08)'}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: faceRegistered ? `0 0 12px ${THOR.glow}` : 'none',
      position: 'relative', overflow: 'hidden',
    }}>
      {faceRegistered && (
        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(135deg, transparent 40%, ${THOR.bg})` }}/>
      )}
      <span style={{
        fontFamily: 'Orbitron, monospace', fontSize: 16, fontWeight: 900,
        color: faceRegistered ? THOR.primary : 'rgba(150,140,120,0.5)',
        textShadow: faceRegistered ? `0 0 10px ${THOR.primary}` : 'none',
        position: 'relative', zIndex: 1,
      }}>
        {name?.charAt(0)?.toUpperCase()}
      </span>
    </div>
  )
}

function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t) }, [])
  const color = type === 'success' ? '#39d353' : '#ff4d6d'
  return (
    <div style={{
      position: 'fixed', bottom: 28, right: 28, zIndex: 2000,
      padding: '13px 22px', borderRadius: 4,
      background: type === 'success' ? 'rgba(57,211,83,0.12)' : 'rgba(255,77,109,0.12)',
      border: `1px solid ${color}50`,
      color, display: 'flex', alignItems: 'center', gap: 10,
      fontFamily: 'Rajdhani, sans-serif', fontSize: 15, fontWeight: 700,
      letterSpacing: '0.06em',
      boxShadow: `0 0 20px ${color}30`,
      backdropFilter: 'blur(12px)',
      clipPath: 'polygon(8px 0%,100% 0%,calc(100% - 8px) 100%,0% 100%)',
      animation: 'slideUp 0.3s ease both',
    }}>
      {type === 'success' ? <Check size={16}/> : <X size={16}/>}
      {msg}
    </div>
  )
}

function StudentModal({ modal, form, setForm, onSubmit, onClose, loading }) {
  const f = field => ({ value: form[field], onChange: e => setForm({ ...form, [field]: e.target.value }) })
  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,0.88)',
      backdropFilter: 'blur(10px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000, padding: 20,
      animation: 'fadeIn 0.2s ease both',
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        background: 'rgba(8,16,30,0.97)',
        border: `1px solid ${THOR.border}`,
        borderRadius: 10, padding: 32, width: '100%', maxWidth: 540,
        boxShadow: `0 0 60px ${THOR.glow}, 0 24px 80px rgba(0,0,0,0.8)`,
        position: 'relative', overflow: 'hidden',
        animation: 'modalIn 0.25s cubic-bezier(.34,1.56,.64,1) both',
      }}>
        <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:`linear-gradient(90deg, transparent, ${THOR.primary}, ${THOR.secondary}, ${THOR.primary}, transparent)`, boxShadow:`0 0 12px ${THOR.primary}` }}/>
        <div style={{ position:'absolute', top:-20, right:-20, width:150, height:150, background:`radial-gradient(circle, ${THOR.bg} 0%, transparent 70%)`, pointerEvents:'none' }}/>

        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ width:34, height:34, borderRadius:6, background:THOR.bg, border:`1px solid ${THOR.border}`, display:'flex', alignItems:'center', justifyContent:'center', boxShadow:`0 0 12px ${THOR.glow}` }}>
              <Zap size={17} color={THOR.primary} strokeWidth={2}/>
            </div>
            <div>
              <div style={{ fontFamily:'Orbitron, monospace', fontSize:15, fontWeight:700, color:THOR.primary, letterSpacing:'0.1em' }}>
                {modal === 'add' ? 'ENLIST NEW RECRUIT' : 'MODIFY AGENT DATA'}
              </div>
              <div style={{ fontFamily:'Share Tech Mono, monospace', fontSize:11, color:'rgba(126,207,255,0.5)', letterSpacing:'0.1em', marginTop:3 }}>
                THOR · ASGARDIAN REGISTRY
              </div>
            </div>
          </div>
          <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color:'rgba(150,140,120,0.5)', padding:4, borderRadius:4, transition:'color 0.2s' }}
            onMouseEnter={e=>e.currentTarget.style.color='#ff4d6d'}
            onMouseLeave={e=>e.currentTarget.style.color='rgba(150,140,120,0.5)'}>
            <X size={20}/>
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14, marginBottom:14 }}>
            {[
              { label:'AGENT ID', field:'student_id', placeholder:'CS2024001', required:true, disabled:modal==='edit' },
              { label:'FULL NAME', field:'name', placeholder:'Thor Odinson', required:true },
            ].map(({ label, field, placeholder, required, disabled }) => (
              <div key={field}>
                <div style={{ fontFamily:'Share Tech Mono, monospace', fontSize:11, color:THOR.primary, letterSpacing:'0.12em', marginBottom:7, opacity:0.85 }}>
                  {label} {required && <span style={{color:'#ff4d6d'}}>*</span>}
                </div>
                <input placeholder={placeholder} {...f(field)} required={required} disabled={disabled}
                  style={{ background:'rgba(4,6,10,0.8)', border:`1px solid ${THOR.border}50`, borderRadius:5, color:'var(--text)', fontFamily:'Rajdhani, sans-serif', fontSize:14, fontWeight:600, padding:'11px 13px', width:'100%', outline:'none', transition:'all 0.2s', opacity: disabled ? 0.5 : 1 }}
                  onFocus={e=>{ e.target.style.borderColor=THOR.primary; e.target.style.boxShadow=`0 0 0 3px ${THOR.glow}` }}
                  onBlur={e=>{ e.target.style.borderColor=`${THOR.border}50`; e.target.style.boxShadow='none' }}
                />
              </div>
            ))}
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:14, marginBottom:14 }}>
            {[
              { label:'DEPARTMENT', field:'department', options:DEPTS },
              { label:'YEAR', field:'year', options:YEARS },
              { label:'SECTION', field:'section', options:SECTIONS },
            ].map(({ label, field, options }) => (
              <div key={field}>
                <div style={{ fontFamily:'Share Tech Mono, monospace', fontSize:11, color:THOR.primary, letterSpacing:'0.12em', marginBottom:7, opacity:0.85 }}>
                  {label}
                </div>
                <select {...f(field)}
                  style={{ background:'rgba(4,6,10,0.9)', border:`1px solid ${THOR.border}50`, borderRadius:5, color:'var(--text)', fontFamily:'Rajdhani, sans-serif', fontSize:14, fontWeight:600, padding:'11px 13px', width:'100%', outline:'none', transition:'all 0.2s' }}
                  onFocus={e=>{ e.target.style.borderColor=THOR.primary; e.target.style.boxShadow=`0 0 0 3px ${THOR.glow}` }}
                  onBlur={e=>{ e.target.style.borderColor=`${THOR.border}50`; e.target.style.boxShadow='none' }}
                >
                  <option value="">Select...</option>
                  {options.map(o => <option key={o} style={{ background:'#0a1020' }}>{o}</option>)}
                </select>
              </div>
            ))}
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14, marginBottom:26 }}>
            {[
              { label:'PHONE', field:'phone', placeholder:'+91 9876543210', type:'text' },
              { label:'EMAIL', field:'email', placeholder:'agent@shield.com', type:'email' },
            ].map(({ label, field, placeholder, type }) => (
              <div key={field}>
                <div style={{ fontFamily:'Share Tech Mono, monospace', fontSize:11, color:THOR.primary, letterSpacing:'0.12em', marginBottom:7, opacity:0.85 }}>
                  {label}
                </div>
                <input type={type} placeholder={placeholder} {...f(field)}
                  style={{ background:'rgba(4,6,10,0.8)', border:`1px solid ${THOR.border}50`, borderRadius:5, color:'var(--text)', fontFamily:'Rajdhani, sans-serif', fontSize:14, fontWeight:600, padding:'11px 13px', width:'100%', outline:'none', transition:'all 0.2s' }}
                  onFocus={e=>{ e.target.style.borderColor=THOR.primary; e.target.style.boxShadow=`0 0 0 3px ${THOR.glow}` }}
                  onBlur={e=>{ e.target.style.borderColor=`${THOR.border}50`; e.target.style.boxShadow='none' }}
                />
              </div>
            ))}
          </div>

          <div style={{ display:'flex', gap:12, justifyContent:'flex-end' }}>
            <button type="button" onClick={onClose}
              style={{ padding:'10px 22px', borderRadius:4, border:'1px solid rgba(150,140,120,0.2)', background:'transparent', color:'rgba(150,140,120,0.7)', cursor:'pointer', fontFamily:'Rajdhani, sans-serif', fontSize:14, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', clipPath:'polygon(6px 0%,100% 0%,calc(100% - 6px) 100%,0% 100%)' }}>
              ABORT
            </button>
            <button type="submit" disabled={loading}
              style={{ padding:'10px 24px', borderRadius:4, border:`1px solid ${THOR.border}`, background:THOR.bg, color:THOR.primary, cursor:'pointer', fontFamily:'Rajdhani, sans-serif', fontSize:14, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', clipPath:'polygon(6px 0%,100% 0%,calc(100% - 6px) 100%,0% 100%)', boxShadow:`0 0 16px ${THOR.glow}`, transition:'all 0.2s', display:'flex', alignItems:'center', gap:7 }}>
              <Zap size={15}/>
              {loading ? 'TRANSMITTING...' : modal === 'add' ? 'ENLIST RECRUIT' : 'UPDATE RECORD'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Students() {
  const [students, setStudents] = useState([])
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [editId, setEditId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)
  const [hoveredRow, setHoveredRow] = useState(null)
  const navigate = useNavigate()

  const showToast = (msg, type = 'success') => setToast({ msg, type })
  const load = async () => { const r = await axios.get('/api/students'); setStudents(r.data) }
  useEffect(() => { load() }, [])

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.student_id.toLowerCase().includes(search.toLowerCase()) ||
    s.department.toLowerCase().includes(search.toLowerCase())
  )

  const openAdd = () => { setForm(emptyForm); setModal('add') }
  const openEdit = s => {
    setForm({ student_id: s.student_id, name: s.name, email: s.email||'', department: s.department||'', year: s.year||'', section: s.section||'', phone: s.phone||'' })
    setEditId(s.id); setModal('edit')
  }

  const handleSubmit = async e => {
    e.preventDefault(); setLoading(true)
    try {
      if (modal === 'add') { await axios.post('/api/students', form); showToast('Recruit enlisted successfully!') }
      else { await axios.put(`/api/students/${editId}`, form); showToast('Agent record updated!') }
      setModal(null); load()
    } catch (err) { showToast(err.response?.data?.error || 'Transmission failed', 'error') }
    setLoading(false)
  }

  const handleDelete = async (id, name) => {
    if (!confirm(`Remove ${name} from the registry? Face data will also be purged.`)) return
    await axios.delete(`/api/students/${id}`)
    showToast('Agent removed from registry'); load()
  }

  return (
    <>
      <style>{`
        @keyframes fadeIn    { from{opacity:0} to{opacity:1} }
        @keyframes slideUp   { from{transform:translateY(16px);opacity:0} to{transform:none;opacity:1} }
        @keyframes modalIn   { from{opacity:0;transform:scale(0.94) translateY(12px)} to{opacity:1;transform:none} }
        @keyframes rowEnter  { from{opacity:0;transform:translateX(-10px)} to{opacity:1;transform:none} }
        @keyframes lightning { 0%,100%{opacity:0.04} 50%{opacity:0.09} }
        @keyframes scanH     { from{background-position:-200% center} to{background-position:200% center} }
        @keyframes pulse-dot { 0%,100%{opacity:0.5;transform:scale(0.9)} 50%{opacity:1;transform:scale(1.3)} }
      `}</style>

      <LightningBg />
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <div className="page-fade" style={{ padding: '36px 40px 60px', position: 'relative', zIndex: 1 }}>

        {/* PAGE HEADER */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:32 }}>
          <div>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
              <span style={{ fontFamily:'Share Tech Mono, monospace', fontSize:12, color:THOR.primary, letterSpacing:'0.15em', opacity:0.85 }}>REGISTRY</span>
              <div style={{ flex:1, height:1, background:`linear-gradient(90deg, ${THOR.border}, transparent)`, marginLeft:8 }}/>
            </div>
            <h1 style={{ fontFamily:'Orbitron, monospace', fontSize:30, fontWeight:900, color:'var(--text)', letterSpacing:'0.06em', textShadow:`0 0 30px ${THOR.glow}` }}>
              STUDENT REGISTRY
            </h1>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:7 }}>
              <div style={{ width:8, height:8, borderRadius:'50%', background:THOR.primary, animation:'pulse-dot 2s ease-in-out infinite', boxShadow:`0 0 6px ${THOR.primary}` }}/>
              <span style={{ fontFamily:'Share Tech Mono, monospace', fontSize:12, color:'rgba(126,207,255,0.7)', letterSpacing:'0.1em' }}>
                {students.length} STUDENTS ENLISTED · DATABASE SECURED
              </span>
            </div>
          </div>

          <button onClick={openAdd}
            style={{
              display:'flex', alignItems:'center', gap:8,
              padding:'12px 24px', borderRadius:4,
              border:`1px solid ${THOR.border}`,
              background: THOR.bg,
              color: THOR.primary,
              cursor:'pointer', fontFamily:'Rajdhani, sans-serif',
              fontSize:14, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase',
              clipPath:'polygon(8px 0%,100% 0%,calc(100% - 8px) 100%,0% 100%)',
              boxShadow:`0 0 20px ${THOR.glow}`,
              transition:'all 0.2s',
            }}
            onMouseEnter={e=>{ e.currentTarget.style.boxShadow=`0 0 32px ${THOR.glow}`; e.currentTarget.style.background='rgba(126,207,255,0.14)' }}
            onMouseLeave={e=>{ e.currentTarget.style.boxShadow=`0 0 20px ${THOR.glow}`; e.currentTarget.style.background=THOR.bg }}
          >
            <Zap size={16} strokeWidth={2}/>
            ENLIST RECRUIT
          </button>
        </div>

        {/* SEARCH BAR */}
        <div style={{ position:'relative', marginBottom:22, maxWidth:460 }}>
          <Search size={15} style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', color:THOR.primary, opacity:0.6 }}/>
          <input
            placeholder="Search by name, ID, or department..."
            value={search} onChange={e => setSearch(e.target.value)}
            style={{
              background:'rgba(4,6,10,0.85)', border:`1px solid ${THOR.border}50`,
              borderRadius:5, color:'var(--text)',
              fontFamily:'Rajdhani, sans-serif', fontSize:14, fontWeight:500,
              padding:'11px 14px 11px 42px', width:'100%', outline:'none',
              transition:'all 0.2s',
            }}
            onFocus={e=>{ e.target.style.borderColor=THOR.primary; e.target.style.boxShadow=`0 0 0 3px ${THOR.glow}` }}
            onBlur={e=>{ e.target.style.borderColor=`${THOR.border}50`; e.target.style.boxShadow='none' }}
          />
        </div>

        {/* TABLE */}
        <div style={{
          background:'rgba(8,16,28,0.85)', backdropFilter:'blur(12px)',
          border:`1px solid ${THOR.border}40`,
          borderRadius:10, overflow:'hidden',
          boxShadow:`0 0 40px rgba(0,0,0,0.6), inset 0 1px 0 ${THOR.border}40`,
          position:'relative',
        }}>
          <div style={{ position:'absolute', top:0, left:0, right:0, height:1, background:`linear-gradient(90deg, transparent, ${THOR.primary}, ${THOR.secondary}, ${THOR.primary}, transparent)` }}/>

          {filtered.length === 0 ? (
            <div style={{ textAlign:'center', padding:'64px 20px' }}>
              <div style={{ width:68, height:68, borderRadius:'50%', border:`1px solid ${THOR.border}`, display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 18px', boxShadow:`0 0 20px ${THOR.glow}` }}>
                <Users size={28} color={THOR.primary} strokeWidth={1.5} style={{ opacity:0.5 }}/>
              </div>
              <p style={{ fontFamily:'Orbitron, monospace', fontSize:15, color:THOR.primary, letterSpacing:'0.1em', opacity:0.7 }}>
                {search ? 'NO AGENTS MATCH QUERY' : 'REGISTRY EMPTY'}
              </p>
              <p style={{ fontFamily:'Share Tech Mono, monospace', fontSize:12, color:'rgba(126,207,255,0.4)', marginTop:7, letterSpacing:'0.08em' }}>
                {search ? 'TRY DIFFERENT SEARCH PARAMETERS' : 'ENLIST YOUR FIRST RECRUIT TO BEGIN'}
              </p>
              {!search && (
                <button onClick={openAdd} style={{ marginTop:18, padding:'10px 22px', borderRadius:4, border:`1px solid ${THOR.border}`, background:THOR.bg, color:THOR.primary, cursor:'pointer', fontFamily:'Rajdhani, sans-serif', fontSize:14, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', clipPath:'polygon(6px 0%,100% 0%,calc(100% - 6px) 100%,0% 100%)', display:'inline-flex', alignItems:'center', gap:7 }}>
                  <Zap size={15}/> ENLIST FIRST RECRUIT
                </button>
              )}
            </div>
          ) : (
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead>
                <tr style={{ background:'rgba(126,207,255,0.04)' }}>
                  {['AGENT', 'DIVISION', 'RANK / UNIT', 'CONTACT', 'BIOMETRIC', 'COMMANDS'].map(h => (
                    <th key={h} style={{ padding:'14px 16px', textAlign:'left', fontFamily:'Share Tech Mono, monospace', fontSize:11, color:THOR.primary, letterSpacing:'0.12em', borderBottom:`1px solid ${THOR.border}30`, fontWeight:700, opacity:0.9 }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, i) => (
                  <tr key={s.id}
                    onMouseEnter={() => setHoveredRow(s.id)}
                    onMouseLeave={() => setHoveredRow(null)}
                    style={{
                      background: hoveredRow === s.id ? `rgba(126,207,255,0.04)` : 'transparent',
                      transition:'background 0.15s',
                      animation:`rowEnter 0.35s ease both`,
                      animationDelay: `${i * 0.04}s`,
                      borderBottom:`1px solid ${THOR.border}15`,
                      position:'relative',
                    }}
                  >
                    <td style={{ padding:'14px 16px' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                        <StudentAvatar name={s.name} faceRegistered={s.face_registered}/>
                        <div>
                          <div style={{ fontFamily:'Rajdhani, sans-serif', fontSize:16, fontWeight:700, color: hoveredRow===s.id ? THOR.primary : 'var(--text)', letterSpacing:'0.04em', transition:'color 0.15s' }}>
                            {s.name}
                          </div>
                          <div style={{ fontFamily:'Share Tech Mono, monospace', fontSize:11, color:'rgba(126,207,255,0.5)', letterSpacing:'0.06em', marginTop:2 }}>
                            {s.student_id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding:'14px 16px', fontFamily:'Rajdhani, sans-serif', fontSize:14, color:'rgba(200,190,170,0.85)', fontWeight:600 }}>
                      {s.department || '—'}
                    </td>
                    <td style={{ padding:'14px 16px', fontFamily:'Share Tech Mono, monospace', fontSize:12, color:'rgba(200,190,170,0.75)' }}>
                      {s.year ? `${s.year} / Sec ${s.section}` : '—'}
                    </td>
                    <td style={{ padding:'14px 16px', fontFamily:'Share Tech Mono, monospace', fontSize:12, color:'rgba(200,190,170,0.75)' }}>
                      {s.phone || s.email || '—'}
                    </td>
                    <td style={{ padding:'14px 16px' }}>
                      {s.face_registered ? (
                        <span style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'4px 11px', borderRadius:3, background:'rgba(57,211,83,0.1)', border:'1px solid rgba(57,211,83,0.3)', color:'#39d353', fontFamily:'Share Tech Mono, monospace', fontSize:11, letterSpacing:'0.08em', clipPath:'polygon(4px 0%,100% 0%,calc(100% - 4px) 100%,0% 100%)' }}>
                          <Check size={11}/> VERIFIED
                        </span>
                      ) : (
                        <span style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'4px 11px', borderRadius:3, background:'rgba(255,77,109,0.1)', border:'1px solid rgba(255,77,109,0.3)', color:'#ff4d6d', fontFamily:'Share Tech Mono, monospace', fontSize:11, letterSpacing:'0.08em', clipPath:'polygon(4px 0%,100% 0%,calc(100% - 4px) 100%,0% 100%)' }}>
                          <X size={11}/> PENDING
                        </span>
                      )}
                    </td>
                    <td style={{ padding:'14px 16px' }}>
                      <div style={{ display:'flex', gap:6 }}>
                        <button onClick={() => openEdit(s)} title="Edit"
                          style={{ width:34, height:34, borderRadius:4, border:'1px solid rgba(150,140,120,0.2)', background:'transparent', color:'rgba(150,140,120,0.6)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', transition:'all 0.15s' }}
                          onMouseEnter={e=>{ e.currentTarget.style.borderColor=THOR.border; e.currentTarget.style.color=THOR.primary; e.currentTarget.style.boxShadow=`0 0 8px ${THOR.glow}` }}
                          onMouseLeave={e=>{ e.currentTarget.style.borderColor='rgba(150,140,120,0.2)'; e.currentTarget.style.color='rgba(150,140,120,0.6)'; e.currentTarget.style.boxShadow='none' }}
                        ><Edit2 size={14}/></button>
                        <button onClick={() => navigate('/register-face', { state: { studentId: s.student_id, name: s.name } })} title="Register Face"
                          style={{ width:34, height:34, borderRadius:4, border:`1px solid rgba(126,207,255,0.2)`, background:'rgba(126,207,255,0.05)', color:THOR.primary, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', transition:'all 0.15s' }}
                          onMouseEnter={e=>{ e.currentTarget.style.borderColor=THOR.primary; e.currentTarget.style.boxShadow=`0 0 10px ${THOR.glow}` }}
                          onMouseLeave={e=>{ e.currentTarget.style.borderColor='rgba(126,207,255,0.2)'; e.currentTarget.style.boxShadow='none' }}
                        ><Camera size={14}/></button>
                        <button onClick={() => handleDelete(s.id, s.name)} title="Delete"
                          style={{ width:34, height:34, borderRadius:4, border:'1px solid rgba(255,77,109,0.2)', background:'rgba(255,77,109,0.05)', color:'rgba(255,77,109,0.7)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', transition:'all 0.15s' }}
                          onMouseEnter={e=>{ e.currentTarget.style.borderColor='rgba(255,77,109,0.5)'; e.currentTarget.style.color='#ff4d6d'; e.currentTarget.style.boxShadow='0 0 10px rgba(255,77,109,0.3)' }}
                          onMouseLeave={e=>{ e.currentTarget.style.borderColor='rgba(255,77,109,0.2)'; e.currentTarget.style.color='rgba(255,77,109,0.7)'; e.currentTarget.style.boxShadow='none' }}
                        ><Trash2 size={14}/></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {filtered.length > 0 && (
          <div style={{ marginTop:12, display:'flex', alignItems:'center', gap:8 }}>
            <div style={{ height:1, width:20, background:THOR.border }}/>
            <span style={{ fontFamily:'Share Tech Mono, monospace', fontSize:11, color:'rgba(126,207,255,0.45)', letterSpacing:'0.1em' }}>
              {filtered.length} OF {students.length} AGENTS DISPLAYED
            </span>
          </div>
        )}
      </div>

      {modal && (
        <StudentModal
          modal={modal} form={form} setForm={setForm}
          onSubmit={handleSubmit} onClose={() => setModal(null)} loading={loading}
        />
      )}
    </>
  )
}