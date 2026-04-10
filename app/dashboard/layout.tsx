'use client';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { LayoutDashboard, Package, BookOpen, Users, Upload, LogOut, Menu, X, ChevronRight } from 'lucide-react';

const NAV = [
  { href:'/dashboard',            label:'Dashboard',   icon:LayoutDashboard },
  { href:'/dashboard/items',      label:'Inventory',   icon:Package },
  { href:'/dashboard/issuances',  label:'Issuances',   icon:BookOpen },
  { href:'/dashboard/import',     label:'Import Excel',icon:Upload },
  { href:'/dashboard/users',      label:'Users',       icon:Users },
];

function Shell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router   = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(true);

  useEffect(() => { if (!loading && !user) router.push('/login'); }, [user, loading]);

  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#FFF8F0' }}>
      <div style={{ textAlign:'center' }}>
        <div style={{ fontSize:'48px', marginBottom:'16px' }}>🕉️</div>
        <div className="spinner" style={{ margin:'0 auto' }} />
      </div>
    </div>
  );
  if (!user) return null;

  const W = open ? 240 : 64;

  return (
    <div style={{ display:'flex', minHeight:'100vh' }}>
      {/* ── Sidebar ── */}
      <aside style={{ width:`${W}px`, minHeight:'100vh', background:'#1A0A00', display:'flex', flexDirection:'column', position:'fixed', top:0, left:0, bottom:0, zIndex:40, transition:'width .25s ease', overflow:'hidden', flexShrink:0 }}>
        {/* Logo */}
        <div style={{ padding:'18px 14px', borderBottom:'1px solid rgba(255,107,0,.15)', display:'flex', alignItems:'center', gap:'12px', minHeight:'64px' }}>
          <div style={{ width:'34px', height:'34px', borderRadius:'9px', background:'linear-gradient(135deg,#FF6B00,#CC5500)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'17px', flexShrink:0 }}>🕉️</div>
          {open && (
            <div style={{ overflow:'hidden' }}>
              <div style={{ color:'#FF8C38', fontWeight:'800', fontSize:'14px', whiteSpace:'nowrap' }}>Geeta Sahitya</div>
              <div style={{ color:'#7A5230', fontSize:'11px', whiteSpace:'nowrap' }}>Management System</div>
            </div>
          )}
        </div>

        {/* Nav links */}
        <nav style={{ flex:1, padding:'10px 8px', display:'flex', flexDirection:'column', gap:'2px' }}>
          {NAV.map(({ href, label, icon:Icon }) => (
            <Link key={href} href={href}
              className={`nav-item ${pathname === href ? 'active' : ''}`}
              title={!open ? label : undefined}
              style={{ justifyContent: open ? 'flex-start' : 'center', padding: open ? '9px 13px' : '9px', width:'100%' }}>
              <Icon size={17} style={{ flexShrink:0 }} />
              {open && <span style={{ whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{label}</span>}
            </Link>
          ))}
        </nav>

        {/* User + logout */}
        <div style={{ padding:'10px 8px', borderTop:'1px solid rgba(255,107,0,.12)' }}>
          {open && (
            <div style={{ padding:'9px 12px', background:'rgba(255,107,0,.08)', borderRadius:'8px', marginBottom:'6px', overflow:'hidden' }}>
              <div style={{ color:'#FFB366', fontSize:'13px', fontWeight:'600', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{user.name}</div>
              <div style={{ color:'#7A5230', fontSize:'11px', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{user.email}</div>
            </div>
          )}
          <button onClick={logout} className="nav-item" style={{ color:'#E87070', justifyContent: open ? 'flex-start' : 'center', padding: open ? '9px 13px':'9px' }}>
            <LogOut size={16} style={{ flexShrink:0 }} />
            {open && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* ── Main area ── */}
      <div style={{ flex:1, marginLeft:`${W}px`, transition:'margin-left .25s ease', display:'flex', flexDirection:'column', minHeight:'100vh', maxWidth:`calc(100vw - ${W}px)` }}>
        {/* Top bar */}
        <header style={{ background:'#fff', borderBottom:'1px solid #E8D5B0', padding:'0 22px', height:'60px', display:'flex', alignItems:'center', justifyContent:'space-between', position:'sticky', top:0, zIndex:30, boxShadow:'0 1px 4px rgba(61,28,0,.05)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'14px' }}>
            <button onClick={() => setOpen(!open)} style={{ background:'none', border:'none', cursor:'pointer', padding:'6px', borderRadius:'7px', color:'#5C3A1E', display:'flex', alignItems:'center' }}
              onMouseEnter={e => (e.currentTarget.style.background='#FFF8F0')}
              onMouseLeave={e => (e.currentTarget.style.background='none')}>
              {open ? <X size={19}/> : <Menu size={19}/>}
            </button>
            <div style={{ display:'flex', alignItems:'center', gap:'5px', fontSize:'13px' }}>
              <span style={{ color:'#C4956A' }}>Geeta Sahitya</span>
              <ChevronRight size={13} color="#C4956A"/>
              <span style={{ fontWeight:'700', color:'#1A0A00' }}>{NAV.find(n => n.href === pathname)?.label || 'Dashboard'}</span>
            </div>
          </div>
          <div style={{ padding:'5px 14px', background:'#FFF8F0', border:'1px solid #E8D5B0', borderRadius:'20px', fontSize:'13px', color:'#5C3A1E', fontWeight:'500', whiteSpace:'nowrap' }}>
            👤 {user.name}
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex:1, padding:'26px 26px', overflowX:'hidden' }}>
          {children}
        </main>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <AuthProvider><Shell>{children}</Shell></AuthProvider>;
}
