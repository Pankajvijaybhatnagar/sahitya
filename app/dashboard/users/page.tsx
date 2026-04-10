'use client';
import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, X, Shield } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const EMPTY = { name:'', email:'', password:'', role:'admin' };

export default function UsersPage() {
  const { user:me }           = useAuth();
  const [users, setUsers]     = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal]     = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm]       = useState<any>(EMPTY);
  const [saving, setSaving]   = useState(false);
  const [deleting, setDeleting] = useState<string|null>(null);

  const load = () => fetch('/api/users').then(r=>r.json()).then(d=>{ setUsers(Array.isArray(d)?d:[]); setLoading(false); });
  useEffect(()=>{ load(); },[]);

  const F = (k:string,v:string) => setForm((f:any)=>({...f,[k]:v}));

  const save = async () => {
    if(!form.name||!form.email||(!editing&&!form.password)){ alert('Name, Email and Password required'); return; }
    setSaving(true);
    const body={...form}; if(editing&&!form.password) delete body.password;
    const r=await fetch(editing?`/api/users/${editing.id}`:'/api/users',{method:editing?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    if(r.ok){ setModal(false); load(); } else { const e=await r.json(); alert(e.error||'Failed'); }
    setSaving(false);
  };

  const del = async (id:string) => {
    if(!confirm('Delete this user? They cannot log in anymore.')) return;
    setDeleting(id);
    const r=await fetch(`/api/users/${id}`,{method:'DELETE'});
    if(!r.ok){ const e=await r.json(); alert(e.error||'Failed'); }
    setDeleting(null); load();
  };

  const fd = (d:string) => new Date(d).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});

  return (
    <div className="page-in">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'24px', flexWrap:'wrap', gap:'12px' }}>
        <div>
          <h1 style={{ fontSize:'22px', fontWeight:'800', color:'#1A0A00' }}>👥 Users</h1>
          <p style={{ color:'#7A5230', fontSize:'13px', marginTop:'3px' }}>{users.length} admin users</p>
        </div>
        <button className="btn-primary" onClick={()=>{ setEditing(null); setForm(EMPTY); setModal(true); }}><Plus size={14}/> Add User</button>
      </div>

      {loading
        ? <div style={{ display:'flex', justifyContent:'center', padding:'60px' }}><div className="spinner"/></div>
        : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))', gap:'14px' }}>
            {users.map(u=>(
              <div key={u.id} className="card" style={{ padding:'18px', position:'relative' }}>
                {u.id===me?.id && <span style={{ position:'absolute', top:'12px', right:'12px', background:'#FFF3E0', color:'#FF6B00', fontSize:'10px', fontWeight:700, padding:'2px 8px', borderRadius:'10px', border:'1px solid #FFD9A0' }}>YOU</span>}
                <div style={{ display:'flex', alignItems:'center', gap:'12px', marginBottom:'14px' }}>
                  <div style={{ width:'44px', height:'44px', borderRadius:'11px', background:'linear-gradient(135deg,#FF6B00,#CC5500)', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:'800', fontSize:'18px', flexShrink:0 }}>
                    {u.name.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ overflow:'hidden' }}>
                    <p style={{ fontWeight:700, color:'#1A0A00', fontSize:'14px', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{u.name}</p>
                    <p style={{ color:'#7A5230', fontSize:'12px', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{u.email}</p>
                  </div>
                </div>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', paddingTop:'12px', borderTop:'1px solid #F0DEC0' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:'5px' }}>
                    <Shield size={12} color="#FF6B00"/>
                    <span style={{ fontSize:'12px', fontWeight:600, color:'#FF6B00', textTransform:'capitalize' }}>{u.role}</span>
                    <span style={{ fontSize:'11px', color:'#C4956A', marginLeft:'4px' }}>· {fd(u.createdAt)}</span>
                  </div>
                  <div style={{ display:'flex', gap:'5px' }}>
                    <button className="btn-icon" onClick={()=>{ setEditing(u); setForm({name:u.name,email:u.email,role:u.role,password:''}); setModal(true); }}><Edit2 size={13}/></button>
                    {u.id!==me?.id && <button className="btn-danger" onClick={()=>del(u.id)} disabled={deleting===u.id} style={{ padding:'6px 8px' }}>{deleting===u.id?<span className="spinner spinner-white"/>:<Trash2 size={13}/>}</button>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      {modal && (
        <div className="modal-overlay" onClick={()=>setModal(false)}>
          <div className="modal-box modal-sm" onClick={e=>e.stopPropagation()}>
            <div className="modal-head">
              <h2 style={{ fontSize:'16px', fontWeight:'800', color:'#1A0A00' }}>{editing?'✏️ Edit User':'➕ Add User'}</h2>
              <button onClick={()=>setModal(false)} style={{ background:'none',border:'none',cursor:'pointer',color:'#7A5230',display:'flex',padding:'4px',borderRadius:'6px' }}><X size={19}/></button>
            </div>
            <div className="modal-body" style={{ display:'flex', flexDirection:'column', gap:'13px' }}>
              <div><label className="form-label">Full Name *</label><input className="form-input" value={form.name} onChange={e=>F('name',e.target.value)} placeholder="Admin Name"/></div>
              <div><label className="form-label">Email *</label><input className="form-input" type="email" value={form.email} onChange={e=>F('email',e.target.value)} placeholder="admin@geetasahitya.com"/></div>
              <div><label className="form-label">{editing?'New Password (blank = keep current)':'Password *'}</label><input className="form-input" type="password" value={form.password} onChange={e=>F('password',e.target.value)} placeholder="Min 6 characters"/></div>
              <div>
                <label className="form-label">Role</label>
                <select className="form-input" value={form.role} onChange={e=>F('role',e.target.value)}>
                  <option value="admin">Admin</option>
                  <option value="manager">Manager</option>
                </select>
              </div>
            </div>
            <div className="modal-foot">
              <button className="btn-secondary" onClick={()=>setModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={save} disabled={saving}>
                {saving?<><span className="spinner spinner-white"/>Saving…</>:editing?'💾 Update':'✅ Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
