'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Package, BookOpen, IndianRupee, AlertTriangle, ArrowUpRight } from 'lucide-react';

const C = ['#FF6B00','#D4A017','#800020','#1A6B3C','#C4956A','#FF8C38'];

export default function DashboardPage() {
  const [stats, setStats]   = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');

  useEffect(() => {
    fetch('/api/dashboard')
      .then(r => r.json())
      .then(d => { if (d.error) setError(d.error); else setStats(d); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  }, []);

  const fmt = (n: number) => new Intl.NumberFormat('en-IN',{ style:'currency', currency:'INR', maximumFractionDigits:0 }).format(n||0);

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'50vh' }}>
      <div style={{ textAlign:'center' }}><div style={{ fontSize:'42px', marginBottom:'14px' }}>🕉️</div><div className="spinner" style={{ margin:'0 auto' }}/></div>
    </div>
  );

  if (error) return (
    <div className="info-box-err card" style={{ padding:'24px', textAlign:'center' }}>
      <p style={{ color:'#991B1B', fontWeight:'700', marginBottom:'8px' }}>⚠️ Database Error</p>
      <p style={{ color:'#7F1D1D', fontSize:'13px' }}>{error}</p>
      <p style={{ color:'#7F1D1D', fontSize:'12px', marginTop:'8px' }}>Check your .env DB_HOST, DB_USER, DB_PASSWORD, DB_NAME settings.</p>
    </div>
  );

  const s = stats;

  return (
    <div className="page-in">
      {/* ── Heading ── */}
      <div style={{ marginBottom:'24px' }}>
        <h1 style={{ fontSize:'24px', fontWeight:'800', color:'#1A0A00' }}>🕉️ Dashboard</h1>
        <p style={{ color:'#7A5230', fontSize:'13px', marginTop:'3px' }}>Welcome to Geeta Sahitya Management System</p>
      </div>

      {/* ── Stat cards ── */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(190px,1fr))', gap:'14px', marginBottom:'24px' }}>
        {[
          { label:'Total Items',     val:s.totalItems,           icon:Package,      color:'#FF6B00', sub:`${s.totalStock} in stock` },
          { label:'Total Issuances', val:s.totalIssuances,       icon:BookOpen,     color:'#D4A017', sub:`${s.activeIssuances} active` },
          { label:'Total Revenue',   val:fmt(s.totalRevenue),    icon:IndianRupee,  color:'#1A6B3C', sub:'Amount collected' },
          { label:'Total Profit',    val:fmt(s.totalProfit),     icon:TrendingUp,   color:'#800020', sub:'Net earnings' },
        ].map(({ label, val, icon:Icon, color, sub }) => (
          <div key={label} className="stat-card" style={{ borderTop:`3px solid ${color}` }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
              <div>
                <p style={{ fontSize:'11px', fontWeight:'700', color:'#7A5230', textTransform:'uppercase', letterSpacing:'.05em', marginBottom:'8px' }}>{label}</p>
                <p style={{ fontSize:'24px', fontWeight:'800', color:'#1A0A00', lineHeight:1 }}>{val}</p>
                <p style={{ fontSize:'11px', color:'#C4956A', marginTop:'5px' }}>{sub}</p>
              </div>
              <div style={{ width:'42px', height:'42px', borderRadius:'11px', background:`${color}18`, display:'flex', alignItems:'center', justifyContent:'center' }}>
                <Icon size={19} color={color}/>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Charts ── */}
      <div style={{ display:'grid', gridTemplateColumns:'minmax(0,2fr) minmax(0,1fr)', gap:'16px', marginBottom:'20px' }}>
        <div className="card" style={{ padding:'22px', minWidth:0 }}>
          <h2 style={{ fontSize:'14px', fontWeight:'700', color:'#1A0A00', marginBottom:'18px' }}>📊 Monthly Revenue & Issuances</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={s.monthly} margin={{ top:0, right:4, left:0, bottom:0 }}>
              <XAxis dataKey="label" tick={{ fontSize:11, fill:'#7A5230' }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fontSize:11, fill:'#7A5230' }} axisLine={false} tickLine={false} width={40}/>
              <Tooltip contentStyle={{ background:'#fff', border:'1px solid #E8D5B0', borderRadius:'8px', fontSize:'12px' }}/>
              <Bar dataKey="revenue" fill="#FF6B00" radius={[4,4,0,0]} name="Revenue ₹"/>
              <Bar dataKey="count"   fill="#F5ECD8" radius={[4,4,0,0]} name="Issuances"/>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card" style={{ padding:'22px', minWidth:0 }}>
          <h2 style={{ fontSize:'14px', fontWeight:'700', color:'#1A0A00', marginBottom:'14px' }}>📚 By Category</h2>
          {s.categoryData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie data={s.categoryData} cx="50%" cy="50%" innerRadius={38} outerRadius={65} dataKey="value" nameKey="name">
                    {s.categoryData.map((_: any, i: number) => <Cell key={i} fill={C[i%C.length]}/>)}
                  </Pie>
                  <Tooltip contentStyle={{ background:'#fff', border:'1px solid #E8D5B0', borderRadius:'8px', fontSize:'12px' }}/>
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display:'flex', flexWrap:'wrap', gap:'6px', marginTop:'8px' }}>
                {s.categoryData.map((c: any, i: number) => (
                  <div key={i} style={{ display:'flex', alignItems:'center', gap:'4px', fontSize:'11px', color:'#5C3A1E' }}>
                    <div style={{ width:'7px', height:'7px', borderRadius:'50%', background:C[i%C.length], flexShrink:0 }}/>
                    {c.name} ({c.value})
                  </div>
                ))}
              </div>
            </>
          ) : <p style={{ color:'#C4956A', fontSize:'13px' }}>No items yet</p>}
        </div>
      </div>

      {/* ── Bottom row ── */}
      <div style={{ display:'grid', gridTemplateColumns:'minmax(0,1fr) minmax(0,1fr)', gap:'16px' }}>
        {/* Recent issuances */}
        <div className="card" style={{ padding:'22px', minWidth:0 }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'14px' }}>
            <h2 style={{ fontSize:'14px', fontWeight:'700', color:'#1A0A00' }}>📋 Recent Issuances</h2>
            <Link href="/dashboard/issuances" style={{ fontSize:'12px', color:'#FF6B00', textDecoration:'none', fontWeight:'600', display:'flex', alignItems:'center', gap:'3px' }}>
              View all <ArrowUpRight size={11}/>
            </Link>
          </div>
          {s.recentIssuances.length === 0
            ? <p style={{ color:'#C4956A', fontSize:'13px' }}>No issuances yet</p>
            : s.recentIssuances.map((iss: any) => (
              <div key={iss.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'9px 12px', background:'#FFF8F0', borderRadius:'8px', border:'1px solid #F0DEC0', marginBottom:'8px' }}>
                <div style={{ minWidth:0, paddingRight:'8px' }}>
                  <p style={{ fontSize:'13px', fontWeight:'600', color:'#1A0A00', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{iss.issuerName}</p>
                  <p style={{ fontSize:'11px', color:'#7A5230', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{iss.item?.name} × {iss.quantity}</p>
                </div>
                <div style={{ textAlign:'right', flexShrink:0 }}>
                  <p style={{ fontSize:'13px', fontWeight:'700', color:'#FF6B00' }}>₹{iss.paidAmount}</p>
                  <span className={`badge badge-${iss.status}`}>{iss.status}</span>
                </div>
              </div>
            ))}
        </div>

        {/* Right column */}
        <div style={{ display:'flex', flexDirection:'column', gap:'16px', minWidth:0 }}>
          {s.lowStock.length > 0 && (
            <div className="card info-box-warn" style={{ padding:'18px' }}>
              <h3 style={{ fontSize:'13px', fontWeight:'700', color:'#92400E', marginBottom:'10px', display:'flex', alignItems:'center', gap:'5px' }}>
                <AlertTriangle size={14}/> Low Stock ({s.lowStock.length})
              </h3>
              {s.lowStock.slice(0,5).map((it: any) => (
                <div key={it.id} style={{ display:'flex', justifyContent:'space-between', fontSize:'13px', marginBottom:'5px' }}>
                  <span style={{ color:'#5C3A1E', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', paddingRight:'8px' }}>{it.name}</span>
                  <span style={{ fontWeight:'700', color: it.stock===0 ? '#DC2626':'#D97706', flexShrink:0 }}>{it.stock} left</span>
                </div>
              ))}
            </div>
          )}
          <div className="card" style={{ padding:'18px', minWidth:0 }}>
            <h3 style={{ fontSize:'13px', fontWeight:'700', color:'#1A0A00', marginBottom:'10px' }}>🏆 Top Issued Items</h3>
            {s.topItems.length === 0
              ? <p style={{ color:'#C4956A', fontSize:'13px' }}>No data yet</p>
              : s.topItems.map((it: any, i: number) => (
                <div key={i} style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'7px' }}>
                  <div style={{ width:'20px', height:'20px', borderRadius:'50%', background:C[i], display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontSize:'10px', fontWeight:'700', flexShrink:0 }}>{i+1}</div>
                  <span style={{ fontSize:'13px', color:'#1A0A00', flex:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{it.name}</span>
                  <span style={{ fontSize:'13px', fontWeight:'700', color:'#FF6B00', flexShrink:0 }}>{it.qty}</span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
