import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Rajdhani:wght@400;500;600;700&family=Orbitron:wght@400;600;700;900&display=swap');

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --bg:        #04060a;
  --surface:   #080d14;
  --surface2:  #0d1520;
  --gold:      #e8b600;
  --gold2:     #ffd700;
  --red:       #c0392b;
  --red2:      #e74c3c;
  --blue:      #1a6fff;
  --blue2:     #63d2ff;
  --text:      #eaf0fb;
  --text-muted:#7a8fa8;
  --border:    rgba(232,182,0,0.15);
  --danger:    #e74c3c;
  --success:   #27ae60;
  --glow-gold: rgba(232,182,0,0.4);
}

html, body { height: 100%; }
body {
  background: var(--bg);
  font-family: 'Rajdhani', sans-serif;
  color: var(--text);
  min-height: 100vh;
  overflow-x: hidden;
}

.avengers-bg {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.hex-grid {
  position: absolute;
  inset: 0;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='104'%3E%3Cpath d='M30 2L58 17L58 47L30 62L2 47L2 17Z' fill='none' stroke='rgba(232,182,0,0.06)' stroke-width='1'/%3E%3Cpath d='M30 52L58 67L58 97L30 112L2 97L2 67Z' fill='none' stroke='rgba(232,182,0,0.06)' stroke-width='1'/%3E%3C/svg%3E");
  background-size: 60px 104px;
  animation: hex-drift 30s linear infinite;
}
@keyframes hex-drift { 100% { background-position: 60px 104px; } }

.arc-reactor {
  position: absolute;
  right: -140px; top: 50%;
  transform: translateY(-50%);
  width: 600px; height: 600px;
}
.arc-ring {
  position: absolute;
  border-radius: 50%;
  top: 50%; left: 50%;
  transform: translate(-50%,-50%);
  animation: arc-spin linear infinite;
}
.arc-ring:nth-child(1){ width:200px;height:200px;border:2px solid transparent;border-top-color:rgba(99,210,255,0.7);animation-duration:4s;}
.arc-ring:nth-child(2){ width:290px;height:290px;border:1px solid transparent;border-right-color:rgba(232,182,0,0.6);animation-duration:7s;animation-direction:reverse;}
.arc-ring:nth-child(3){ width:400px;height:400px;border:1px solid transparent;border-bottom-color:rgba(99,210,255,0.35);animation-duration:13s;}
.arc-ring:nth-child(4){ width:540px;height:540px;border:1px solid transparent;border-left-color:rgba(232,182,0,0.2);animation-duration:22s;animation-direction:reverse;}
.arc-core {
  position:absolute;top:50%;left:50%;
  transform:translate(-50%,-50%);
  width:80px;height:80px;border-radius:50%;
  background:radial-gradient(circle,rgba(99,210,255,0.55) 0%,rgba(26,111,255,0.25) 45%,transparent 70%);
  box-shadow:0 0 40px rgba(99,210,255,0.5),0 0 90px rgba(99,210,255,0.2);
  animation:core-pulse 2.5s ease-in-out infinite;
}
@keyframes arc-spin{ to{ transform:translate(-50%,-50%) rotate(360deg);} }
@keyframes core-pulse{
  0%,100%{box-shadow:0 0 40px rgba(99,210,255,0.5),0 0 90px rgba(99,210,255,0.2);transform:translate(-50%,-50%) scale(1);}
  50%    {box-shadow:0 0 65px rgba(99,210,255,0.8),0 0 130px rgba(99,210,255,0.3);transform:translate(-50%,-50%) scale(1.08);}
}

.arc-reactor-left {
  position: absolute;
  left: -160px; top: 50%;
  transform: translateY(-50%);
  width: 500px; height: 500px;
}
.arc-reactor-left .arc-ring:nth-child(1){ width:160px;height:160px;border:2px solid transparent;border-top-color:rgba(232,182,0,0.7);animation-duration:3.5s;}
.arc-reactor-left .arc-ring:nth-child(2){ width:240px;height:240px;border:1px solid transparent;border-right-color:rgba(192,57,43,0.5);animation-duration:6s;animation-direction:reverse;}
.arc-reactor-left .arc-ring:nth-child(3){ width:340px;height:340px;border:1px solid transparent;border-bottom-color:rgba(232,182,0,0.2);animation-duration:11s;}
.arc-reactor-left .arc-ring:nth-child(4){ width:460px;height:460px;border:1px solid transparent;border-left-color:rgba(99,210,255,0.1);animation-duration:20s;animation-direction:reverse;}
.arc-core-gold {
  position:absolute;top:50%;left:50%;
  transform:translate(-50%,-50%);
  width:65px;height:65px;border-radius:50%;
  background:radial-gradient(circle,rgba(232,182,0,0.7) 0%,rgba(232,182,0,0.25) 45%,transparent 70%);
  box-shadow:0 0 35px rgba(232,182,0,0.6),0 0 80px rgba(232,182,0,0.25);
  animation:core-gold 2s ease-in-out infinite;
}
@keyframes core-gold{
  0%,100%{transform:translate(-50%,-50%) scale(1);   box-shadow:0 0 35px rgba(232,182,0,0.6),0 0 80px rgba(232,182,0,0.25);}
  50%    {transform:translate(-50%,-50%) scale(1.12); box-shadow:0 0 55px rgba(232,182,0,1),  0 0 110px rgba(232,182,0,0.4);}
}

.scan-sweep {
  position: absolute; left:0; right:0; height:2px; top:0;
  background: linear-gradient(90deg,transparent,rgba(99,210,255,0.3),rgba(232,182,0,0.5),rgba(99,210,255,0.3),transparent);
  box-shadow: 0 0 18px rgba(232,182,0,0.3),0 0 36px rgba(99,210,255,0.15);
  animation: scan-sweep 7s linear infinite;
}
@keyframes scan-sweep {
  0%  { top:-2px; opacity:0; }
  5%  { opacity:1; }
  95% { opacity:1; }
  100%{ top:100%; opacity:0; }
}

.danger-bar { position:absolute;left:0;right:0;height:3px; background:linear-gradient(90deg,transparent,var(--gold),var(--red2),var(--gold),transparent); animation:danger-pulse 3s ease-in-out infinite; }
.danger-bar.top    { top:0; }
.danger-bar.bottom { bottom:0; }
@keyframes danger-pulse { 0%,100%{opacity:0.6;} 50%{opacity:1;box-shadow:0 0 20px var(--gold);} }

.particle {
  position: absolute;
  border-radius: 50%;
  animation: float-up linear infinite;
}
@keyframes float-up{
  0%  {transform:translateY(110vh) rotate(0deg);opacity:0;}
  8%  {opacity:1;}
  92% {opacity:1;}
  100%{transform:translateY(-80px) rotate(720deg);opacity:0;}
}

.lightning {
  position:absolute; width:1.5px;
  background:linear-gradient(180deg,transparent 0%,rgba(232,182,0,0.85) 30%,rgba(232,182,0,0.55) 65%,transparent 100%);
  transform-origin:top center;
  animation:lightning-zap linear infinite;
  border-radius:1px; filter:blur(0.4px);
}
@keyframes lightning-zap{
  0%,100%{opacity:0;transform:scaleY(0) skewX(0deg);}
  4%      {opacity:1;transform:scaleY(1) skewX(-5deg);}
  7%      {opacity:0.8;transform:scaleY(1) skewX(4deg);}
  10%     {opacity:0;transform:scaleY(0);}
}

.energy-overlay {
  position:absolute;inset:0;
  background:
    radial-gradient(ellipse 55% 80% at 0% 50%,  rgba(192,57,43,0.07) 0%,transparent 65%),
    radial-gradient(ellipse 55% 40% at 100% 20%, rgba(99,210,255,0.06) 0%,transparent 60%),
    radial-gradient(ellipse 40% 55% at 50% 100%, rgba(232,182,0,0.04) 0%,transparent 60%);
}

.login-page {
  position:relative;z-index:1;
  min-height:100vh;
  display:flex;align-items:center;justify-content:center;
  padding:40px 20px;
}

.page-header {
  text-align:center;margin-bottom:28px;
  animation:fade-down 0.8s ease both;
}
@keyframes fade-down{from{opacity:0;transform:translateY(-28px);}to{opacity:1;transform:translateY(0);}}

.shield-wrap {
  display:inline-flex;justify-content:center;
  margin-bottom:14px;
}
.shield-svg {
  width:68px;height:68px;
  filter:drop-shadow(0 0 14px rgba(232,182,0,0.65)) drop-shadow(0 0 30px rgba(232,182,0,0.25));
  animation:shield-glow 3s ease-in-out infinite;
}
@keyframes shield-glow{
  0%,100%{filter:drop-shadow(0 0 14px rgba(232,182,0,0.65)) drop-shadow(0 0 30px rgba(232,182,0,0.25));}
  50%    {filter:drop-shadow(0 0 24px rgba(232,182,0,1))    drop-shadow(0 0 50px rgba(232,182,0,0.5));}
}

.page-title {
  font-family:'Bebas Neue',sans-serif;
  font-size:46px;letter-spacing:6px;
  background:linear-gradient(135deg,#ffd700,#e8b600,#ff6b35);
  -webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;
  line-height:1;margin-bottom:5px;
}
.page-sub {
  font-family:'Orbitron',sans-serif;
  font-size:10px;letter-spacing:4px;color:var(--text-muted);text-transform:uppercase;
}

.login-card {
  width:100%;max-width:560px;
  background:linear-gradient(145deg,rgba(13,21,32,0.96),rgba(8,13,20,0.98));
  border:1px solid rgba(232,182,0,0.18);
  border-radius:4px;
  position:relative;overflow:hidden;
  animation:card-rise 0.9s cubic-bezier(0.16,1,0.3,1) 0.15s both;
  box-shadow:0 0 0 1px rgba(232,182,0,0.06),0 24px 70px rgba(0,0,0,0.65),0 0 80px rgba(232,182,0,0.04);
}
@keyframes card-rise{from{opacity:0;transform:translateY(50px) scale(0.96);}to{opacity:1;transform:none;}}

.card-scan {
  position:absolute;left:0;right:0;height:1px;top:0;pointer-events:none;
  background:linear-gradient(90deg,transparent,rgba(232,182,0,0.45),transparent);
  animation:card-scan-move 5s ease-in-out infinite;
}
@keyframes card-scan-move{
  0%  {top:0;opacity:0;}
  8%  {opacity:1;}
  92% {opacity:1;}
  100%{top:100%;opacity:0;}
}

.card-slash {
  position:absolute;top:0;left:0;right:0;height:3px;
  background:linear-gradient(90deg,transparent,var(--gold),var(--red2),var(--gold),transparent);
  animation:slash 3s ease-in-out infinite;
}
@keyframes slash{0%,100%{opacity:0.65;}50%{opacity:1;box-shadow:0 0 18px var(--gold);}}

.corner-mark {
  position:absolute;width:18px;height:18px;
}
.corner-mark.tl{top:8px; left:8px; border-top:2px solid var(--gold);  border-left:2px solid var(--gold);}
.corner-mark.tr{top:8px; right:8px;border-top:2px solid var(--gold);  border-right:2px solid var(--gold);}
.corner-mark.bl{bottom:8px;left:8px; border-bottom:2px solid var(--gold2);border-left:2px solid var(--gold2);}
.corner-mark.br{bottom:8px;right:8px;border-bottom:2px solid var(--gold2);border-right:2px solid var(--gold2);}

.card-inner{padding:40px 44px 44px;}

.form-heading{margin-bottom:28px;animation:fade-up 0.7s ease 0.4s both;}
@keyframes fade-up{from{opacity:0;transform:translateY(18px);}to{opacity:1;transform:none;}}

.form-heading h2 {
  font-family:'Bebas Neue',sans-serif;
  font-size:30px;letter-spacing:4px;color:var(--text);margin-bottom:5px;
}
.form-heading h2 span {
  background:linear-gradient(90deg,var(--gold),var(--gold2));
  -webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;
}
.form-heading p{font-size:14px;color:var(--text-muted);letter-spacing:0.4px;}

.login-form{display:flex;flex-direction:column;gap:18px;}

.field-group{display:flex;flex-direction:column;gap:7px;animation:fade-up 0.6s ease both;}
.login-form .field-group:nth-child(2){animation-delay:0.45s;}
.login-form .field-group:nth-child(3){animation-delay:0.5s;}
.login-form .field-group:nth-child(4){animation-delay:0.55s;}
.login-form .field-group:nth-child(5){animation-delay:0.6s;}

.field-label {
  font-family:'Orbitron',sans-serif;
  font-size:9px;font-weight:600;letter-spacing:2.5px;text-transform:uppercase;
  color:var(--gold);opacity:0.85;
}

.field-wrap{position:relative;}

.field-icon {
  position:absolute;left:13px;top:50%;transform:translateY(-50%);
  font-size:14px;opacity:0.5;pointer-events:none;z-index:1;
}

.field-input {
  width:100%;
  padding:13px 16px 13px 42px;
  background:rgba(255,255,255,0.025);
  border:1px solid rgba(232,182,0,0.14);
  border-radius:3px;
  color:var(--text);
  font-family:'Rajdhani',sans-serif;
  font-size:15px;font-weight:500;letter-spacing:0.4px;
  outline:none;
  transition:all 0.3s ease;
}
.field-input::placeholder{color:var(--text-muted);opacity:0.45;font-weight:400;}
.field-input:focus{
  background:rgba(232,182,0,0.04);
  border-color:var(--gold);
  box-shadow:0 0 0 3px rgba(232,182,0,0.08),0 0 20px rgba(232,182,0,0.08);
}
.field-input:focus ~ .field-underline{opacity:1;}

.field-underline {
  position:absolute;bottom:0;left:10%;right:10%;height:1px;
  background:linear-gradient(90deg,transparent,var(--gold),transparent);
  opacity:0;transition:opacity 0.3s;pointer-events:none;
  border-radius:1px;
}

.eye-btn {
  position:absolute;right:12px;top:50%;transform:translateY(-50%);
  background:none;border:none;cursor:pointer;
  color:var(--text-muted);font-size:15px;padding:4px;
  transition:color 0.2s;z-index:2;
}
.eye-btn:hover{color:var(--gold);}

.divider{display:flex;align-items:center;gap:12px;margin:2px 0;}
.divider::before,.divider::after{content:'';flex:1;height:1px;background:linear-gradient(90deg,transparent,rgba(232,182,0,0.2),transparent);}
.divider span{font-family:'Orbitron',sans-serif;font-size:9px;letter-spacing:2px;color:var(--text-muted);text-transform:uppercase;white-space:nowrap;}

.forgot-row{display:flex;justify-content:flex-end;margin-top:-6px;}
.forgot-link{
  font-family:'Orbitron',sans-serif;font-size:9px;letter-spacing:1.5px;text-transform:uppercase;
  color:var(--text-muted);text-decoration:none;transition:color 0.2s;
  padding:2px 0;border-bottom:1px solid transparent;
}
.forgot-link:hover{color:var(--gold);border-bottom-color:rgba(232,182,0,0.4);}

.error-msg {
  background:rgba(192,57,43,0.1);border:1px solid rgba(192,57,43,0.3);
  border-left:3px solid var(--red2);border-radius:3px;
  padding:11px 14px;font-size:13px;color:#ff7070;
  display:flex;align-items:center;gap:8px;
  animation:shake 0.4s ease;
}
@keyframes shake{0%,100%{transform:translateX(0);}25%{transform:translateX(-6px);}75%{transform:translateX(6px);}}

.success-msg {
  background:rgba(39,174,96,0.1);border:1px solid rgba(39,174,96,0.3);
  border-left:3px solid #27ae60;border-radius:3px;
  padding:11px 14px;font-size:13px;color:#2ecc71;
  display:flex;align-items:center;gap:8px;
  animation:pulse-in 0.5s ease;
}
@keyframes pulse-in{from{transform:scale(0.95);opacity:0;}to{transform:scale(1);opacity:1;}}

.submit-btn {
  position:relative;width:100%;padding:15px;margin-top:4px;
  background:linear-gradient(135deg,#b8860b,#e8b600,#ffd700);
  border:none;border-radius:3px;
  font-family:'Bebas Neue',sans-serif;font-size:18px;letter-spacing:4px;color:#04060a;
  cursor:pointer;overflow:hidden;
  transition:all 0.3s ease;
  animation:fade-up 0.6s ease 0.75s both;
  box-shadow:0 4px 24px rgba(232,182,0,0.3);
}
.submit-btn::before{
  content:'';position:absolute;inset:0;
  background:linear-gradient(90deg,transparent,rgba(255,255,255,0.3),transparent);
  transform:translateX(-100%);transition:transform 0.5s ease;
}
.submit-btn:hover::before{transform:translateX(100%);}
.submit-btn:hover{box-shadow:0 6px 36px rgba(232,182,0,0.55),0 0 60px rgba(232,182,0,0.18);transform:translateY(-2px);}
.submit-btn:active{transform:none;box-shadow:0 2px 12px rgba(232,182,0,0.25);}
.submit-btn:disabled{opacity:0.6;cursor:not-allowed;transform:none;box-shadow:none;}

.btn-spinner{
  display:inline-block;width:15px;height:15px;
  border:2px solid rgba(4,6,10,0.35);border-top-color:#04060a;
  border-radius:50%;animation:spin 0.7s linear infinite;
  vertical-align:middle;margin-right:8px;
}
@keyframes spin{to{transform:rotate(360deg);}}

.form-footer{
  margin-top:6px;text-align:center;
  font-size:14px;color:var(--text-muted);letter-spacing:0.3px;
  animation:fade-up 0.6s ease 0.82s both;
}
.form-footer a{color:var(--gold);text-decoration:none;font-weight:600;transition:color 0.2s;}
.form-footer a:hover{color:var(--gold2);text-decoration:underline;}

.security-badge{
  display:flex;align-items:center;justify-content:center;gap:8px;
  margin-top:22px;padding-top:18px;
  border-top:1px solid rgba(232,182,0,0.08);
  font-family:'Orbitron',sans-serif;font-size:9px;letter-spacing:2px;
  color:var(--text-muted);text-transform:uppercase;
  animation:fade-up 0.6s ease 0.88s both;
}
.security-dot{width:5px;height:5px;border-radius:50%;background:var(--gold);animation:pulse-dot 2s infinite;}
@keyframes pulse-dot{0%,100%{opacity:1;}50%{opacity:0.25;}}

.live-ticker {
  width:100%;overflow:hidden;
  border-top:1px solid rgba(232,182,0,0.08);
  background:rgba(0,0,0,0.25);padding:5px 0;
}
.ticker-inner{
  display:inline-block;white-space:nowrap;
  font-family:'Orbitron',sans-serif;font-size:8px;letter-spacing:2px;
  color:rgba(232,182,0,0.38);text-transform:uppercase;
  animation:ticker-roll 22s linear infinite;
}
@keyframes ticker-roll{from{transform:translateX(100%);}to{transform:translateX(-100%);}}

@media(max-width:600px){
  .card-inner{padding:28px 22px 32px;}
  .page-title{font-size:36px;}
}
`;

const PARTICLES_DATA = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  left:     `${Math.random() * 100}%`,
  size:     `${Math.random() * 4 + 2}px`,
  duration: `${Math.random() * 12 + 8}s`,
  delay:    `-${Math.random() * 12}s`,
  color:    i % 4 === 0 ? "rgba(232,182,0,0.65)"
          : i % 4 === 1 ? "rgba(99,210,255,0.5)"
          : i % 4 === 2 ? "rgba(192,57,43,0.5)"
          :                "rgba(255,255,255,0.35)",
}));

const LIGHTNINGS = Array.from({ length: 8 }, (_, i) => ({
  id: i,
  left:  `${4 + i * 12}%`,
  h:     `${Math.random() * 140 + 60}px`,
  top:   `${Math.random() * 65}%`,
  dur:   `${Math.random() * 5 + 3}s`,
  delay: `${Math.random() * 9}s`,
}));

export default function Login() {
  const { login } = useAuth()           // ✅ use AuthContext
  const navigate  = useNavigate()       // ✅ use React Router

  const [form, setForm]       = useState({ email: "", password: "" });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [success, setSuccess] = useState("");
  const [clock,   setClock]   = useState("");

  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString("en-IN", { hour12: false }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      await login(form.email, form.password)  // ✅ uses AuthContext.login()
      setSuccess("Login successful!")
      navigate("/dashboard")                  // ✅ React Router navigate
    } catch (err) {
      setError(err?.response?.data?.error || err.message || "Login failed")
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{STYLES}</style>

      <div className="avengers-bg">
        <div className="hex-grid" />
        <div className="energy-overlay" />
        <div className="scan-sweep" />
        <div className="danger-bar top" />
        <div className="danger-bar bottom" />

        <div className="arc-reactor">
          {[1,2,3,4].map(n => <div key={n} className="arc-ring" />)}
          <div className="arc-core" />
        </div>

        <div className="arc-reactor-left">
          {[1,2,3,4].map(n => <div key={n} className="arc-ring" />)}
          <div className="arc-core-gold" />
        </div>

        {PARTICLES_DATA.map(p => (
          <div key={p.id} className="particle" style={{
            left: p.left, width: p.size, height: p.size,
            background: p.color,
            boxShadow: `0 0 6px ${p.color}`,
            animationDuration: p.duration,
            animationDelay: p.delay,
          }} />
        ))}

        {LIGHTNINGS.map(l => (
          <div key={l.id} className="lightning" style={{
            left: l.left, height: l.h, top: l.top,
            animationDuration: l.dur,
            animationDelay: l.delay,
          }} />
        ))}
      </div>

      <div className="login-page">
        <div style={{ width: "100%", maxWidth: 560 }}>

          <div className="page-header">
            <div className="shield-wrap">
              <svg className="shield-svg" viewBox="0 0 100 110" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M50 5L95 22L95 58C95 80 72 98 50 105C28 98 5 80 5 58L5 22Z"
                  fill="url(#sg1)" stroke="rgba(232,182,0,0.55)" strokeWidth="1.5"/>
                <path d="M50 14L86 29L86 57C86 76 68 91 50 97C32 91 14 76 14 57L14 29Z"
                  fill="url(#sg2)"/>
                <circle cx="50" cy="57" r="19" fill="none" stroke="rgba(232,182,0,0.75)" strokeWidth="1.8"/>
                <path d="M50 39L50 75M33 57L67 57" stroke="rgba(232,182,0,0.9)" strokeWidth="2.5" strokeLinecap="round"/>
                <defs>
                  <linearGradient id="sg1" x1="5" y1="5" x2="95" y2="105" gradientUnits="userSpaceOnUse">
                    <stop offset="0%"   stopColor="#c0392b"/>
                    <stop offset="50%"  stopColor="#1a1a2e"/>
                    <stop offset="100%" stopColor="#1a6fff"/>
                  </linearGradient>
                  <linearGradient id="sg2" x1="14" y1="14" x2="86" y2="97" gradientUnits="userSpaceOnUse">
                    <stop offset="0%"   stopColor="rgba(192,57,43,0.28)"/>
                    <stop offset="100%" stopColor="rgba(26,111,255,0.28)"/>
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <div className="page-title">FACEATTEND</div>
            <div className="page-sub">S.H.I.E.L.D. Faculty Command Portal</div>
          </div>

          <div className="login-card">
            <div className="card-slash" />
            <div className="card-scan" />
            <div className="corner-mark tl" /><div className="corner-mark tr" />
            <div className="corner-mark bl" /><div className="corner-mark br" />

            <div className="card-inner">
              <div className="form-heading">
                <h2>WELCOME <span>BACK</span></h2>
                <p>Sign in to your attendance dashboard</p>
              </div>

              <form className="login-form" onSubmit={handleSubmit} noValidate>
                {error   && <div className="error-msg">⚠ &nbsp;{error}</div>}
                {success && <div className="success-msg">{success}</div>}

                <div className="field-group">
                  <label className="field-label">Email Address</label>
                  <div className="field-wrap">
                    <span className="field-icon">✉</span>
                    <input className="field-input" type="email" name="email"
                      placeholder="faculty@college.edu"
                      value={form.email} onChange={handleChange}
                      required autoComplete="email" />
                    <div className="field-underline" />
                  </div>
                </div>

                <div className="divider"><span>Security Credentials</span></div>

                <div className="field-group">
                  <label className="field-label">Password</label>
                  <div className="field-wrap">
                    <span className="field-icon">🔒</span>
                    <input
                      className="field-input"
                      type={showPwd ? "text" : "password"}
                      name="password"
                      placeholder="Min. 8 characters"
                      value={form.password} onChange={handleChange}
                      required autoComplete="current-password"
                      style={{ paddingRight: 42 }} />
                    <div className="field-underline" />
                    <button type="button" className="eye-btn"
                      onClick={() => setShowPwd(!showPwd)}>
                      {showPwd ? "🙈" : "👁"}
                    </button>
                  </div>
                </div>

                <div className="forgot-row">
                  <a href="/forgot-password" className="forgot-link">Forgot password?</a>
                </div>

                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading && <span className="btn-spinner" />}
                  {loading ? "ASSEMBLING..." : "ACCESS MISSION CONTROL"}
                </button>

                <div className="form-footer">
                  New commander?&nbsp;
                  <a href="/signup">Join The Initiative →</a>
                </div>
              </form>

              <div className="security-badge">
                <div className="security-dot" />
                S.H.I.E.L.D. Level 7 Encrypted
                <div className="security-dot" />
              </div>
            </div>

            <div className="live-ticker">
              <div className="ticker-inner">
                ⚡ S.H.I.E.L.D. LEVEL 7 CLEARANCE REQUIRED &nbsp;·&nbsp;
                FACIAL RECOGNITION ACTIVE &nbsp;·&nbsp;
                ALL ACCESS ATTEMPTS LOGGED &nbsp;·&nbsp;
                SYSTEM TIME: {clock} &nbsp;·&nbsp;
                AVENGERS INITIATIVE — FACULTY COMMAND PORTAL &nbsp;·&nbsp;
                BIOMETRIC VERIFICATION ENABLED &nbsp;·&nbsp;
                REAL-TIME THREAT MONITORING ONLINE &nbsp;&nbsp;&nbsp;
              </div>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}