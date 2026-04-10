'use client';
import { useState } from 'react';
import { AuthProvider, useAuth } from '@/context/AuthContext';

function LoginForm() {
  const { login }          = useAuth();
  const [email, setEmail]  = useState('admin@geetasahitya.com');
  const [pass, setPass]    = useState('admin123');
  const [err, setErr]      = useState('');
  const [busy, setBusy]    = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErr('');
    const r = await login(email, pass);
    if (r.error) { setErr(r.error); setBusy(false); }
  };

  return (
    <div style={{ minHeight:'100vh', background:'linear-gradient(135deg,#1A0A00 0%,#3D1C00 55%,#1A0A00 100%)', display:'flex', alignItems:'center', justifyContent:'center', padding:'20px' }}>
      {/* decorative blobs */}
      <div style={{ position:'fixed', top:'-80px', right:'-80px', width:'360px', height:'360px', borderRadius:'50%', background:'rgba(255,107,0,.06)', pointerEvents:'none' }}/>
      <div style={{ position:'fixed', bottom:'-120px', left:'-80px', width:'440px', height:'440px', borderRadius:'50%', background:'rgba(212,160,23,.04)', pointerEvents:'none' }}/>

      <div style={{ width:'100%', maxWidth:'420px' }}>
        <div style={{ background:'rgba(255,255,255,.04)', border:'1px solid rgba(255,107,0,.2)', borderRadius:'20px', padding:'40px 34px', backdropFilter:'blur(10px)' }}>
          {/* Logo */}
          <div style={{ textAlign:'center', marginBottom:'32px' }}>
            <div style={{ width:'70px', height:'70px', borderRadius:'17px', background:'linear-gradient(135deg,#FF6B00,#CC5500)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 14px', fontSize:'30px', boxShadow:'0 8px 24px rgba(255,107,0,.4)' }}>🕉️</div>
            <h1 style={{ color:'#FF8C38', fontSize:'22px', fontWeight:'900', letterSpacing:'-.3px', margin:0 }}>Geeta Sahitya</h1>
            <p style={{ color:'rgba(196,149,106,.8)', fontSize:'13px', margin:'4px 0 0' }}>Management System</p>
          </div>

          <form onSubmit={submit}>
            <div style={{ marginBottom:'16px' }}>
              <label style={{ display:'block', fontSize:'11px', fontWeight:700, color:'rgba(196,149,106,.9)', textTransform:'uppercase', letterSpacing:'.05em', marginBottom:'5px' }}>Email Address</label>
              <input
                type="email" required value={email} onChange={e=>setEmail(e.target.value)}
                style={{ width:'100%', padding:'10px 14px', border:'1.5px solid rgba(255,107,0,.25)', borderRadius:'8px', background:'rgba(255,255,255,.07)', color:'#fff', fontSize:'14px', fontFamily:'inherit', outline:'none' }}
                onFocus={e=>e.target.style.borderColor='rgba(255,107,0,.6)'}
                onBlur={e=>e.target.style.borderColor='rgba(255,107,0,.25)'}
              />
            </div>
            <div style={{ marginBottom:'22px' }}>
              <label style={{ display:'block', fontSize:'11px', fontWeight:700, color:'rgba(196,149,106,.9)', textTransform:'uppercase', letterSpacing:'.05em', marginBottom:'5px' }}>Password</label>
              <input
                type="password" required value={pass} onChange={e=>setPass(e.target.value)}
                style={{ width:'100%', padding:'10px 14px', border:'1.5px solid rgba(255,107,0,.25)', borderRadius:'8px', background:'rgba(255,255,255,.07)', color:'#fff', fontSize:'14px', fontFamily:'inherit', outline:'none' }}
                onFocus={e=>e.target.style.borderColor='rgba(255,107,0,.6)'}
                onBlur={e=>e.target.style.borderColor='rgba(255,107,0,.25)'}
              />
            </div>

            {err && (
              <div style={{ background:'rgba(220,38,38,.15)', border:'1px solid rgba(220,38,38,.4)', borderRadius:'8px', padding:'10px 14px', marginBottom:'16px', color:'#FCA5A5', fontSize:'13px' }}>
                ⚠️ {err}
              </div>
            )}

            <button type="submit" disabled={busy}
              style={{ width:'100%', padding:'13px 20px', background:'linear-gradient(135deg,#FF6B00,#CC5500)', color:'#fff', border:'none', borderRadius:'9px', fontSize:'15px', fontWeight:'700', cursor:busy?'not-allowed':'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', opacity:busy?.7:1, fontFamily:'inherit', boxShadow:'0 4px 14px rgba(255,107,0,.35)', transition:'all .2s' }}>
              {busy ? <><span className="spinner spinner-white"/> Signing in…</> : '🔑 Sign In'}
            </button>
          </form>

          <div style={{ marginTop:'22px', padding:'13px 16px', background:'rgba(255,107,0,.08)', borderRadius:'10px', border:'1px solid rgba(255,107,0,.15)', textAlign:'center' }}>
            <p style={{ color:'rgba(196,149,106,.7)', fontSize:'11px', fontWeight:700, textTransform:'uppercase', letterSpacing:'.05em', marginBottom:'6px' }}>Default Credentials</p>
            <p style={{ color:'#FFB366', fontSize:'13px', margin:0 }}>admin@geetasahitya.com</p>
            <p style={{ color:'#FFB366', fontSize:'13px', margin:'2px 0 0' }}>admin123</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return <AuthProvider><LoginForm/></AuthProvider>;
}
