'use client';
import { useEffect, useState } from 'react';
import { Plus, Search, Printer, Trash2, X, Download, CheckCircle } from 'lucide-react';
import Receipt from '@/components/Receipt';
import * as XLSX from 'xlsx';

const ID_TYPES = ['Aadhar','PAN','Voter ID','Passport','Driving License','Other'];
const EMPTY    = { issuerName:'', issuerPhone:'', issuerEmail:'', issuerAddress:'', issuerIdType:'Aadhar', issuerIdNo:'', itemId:'', quantity:'1', discountAmount:'0', paidAmount:'', notes:'', returnDate:'' };

export default function IssuancesPage() {
  const [list, setList]         = useState<any[]>([]);
  const [items, setItems]       = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [statusF, setStatusF]   = useState('');
  const [modal, setModal]       = useState(false);
  const [form, setForm]         = useState<any>(EMPTY);
  const [saving, setSaving]     = useState(false);
  const [receipt, setReceipt]   = useState<any>(null);
  const [deleting, setDeleting] = useState<string|null>(null);

  const load = async () => {
    setLoading(true);
    const [a,b] = await Promise.all([fetch('/api/issuances').then(r=>r.json()), fetch('/api/items').then(r=>r.json())]);
    setList(Array.isArray(a)?a:[]); setItems(Array.isArray(b)?b:[]); setLoading(false);
  };
  useEffect(()=>{ load(); },[]);

  const F = (k:string,v:string) => setForm((f:any)=>({...f,[k]:v}));
  const selItem = items.find(i=>i.id===form.itemId);
  const total   = () => selItem ? Number(selItem.sellingPrice)*Number(form.quantity||1) : 0;
  const net     = () => total()-Number(form.discountAmount||0);

  const filtered = list.filter(i=>{
    const q=search.toLowerCase();
    return (!q || i.issuerName.toLowerCase().includes(q)||i.receiptNo.toLowerCase().includes(q)||(i.item?.name||'').toLowerCase().includes(q))
        && (!statusF || i.status===statusF);
  });

  const save = async () => {
    if(!form.issuerName||!form.issuerPhone||!form.issuerAddress||!form.itemId){ alert('Fill Name, Phone, Address and select Item'); return; }
    setSaving(true);
    const paid = form.paidAmount ? Number(form.paidAmount) : net();
    const r = await fetch('/api/issuances',{ method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({...form, totalAmount:total(), paidAmount:paid }) });
    if(r.ok){ const d=await r.json(); setModal(false); await load(); setReceipt(d); }
    else { const e=await r.json(); alert(e.error||'Failed'); }
    setSaving(false);
  };

  const markReturn = async (id:string) => {
    if(!confirm('Mark as returned? Stock will be restored.')) return;
    await fetch(`/api/issuances/${id}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:'returned'})});
    load();
  };

  const del = async (id:string) => {
    if(!confirm('Delete this issuance? Stock will be restored.')) return;
    setDeleting(id);
    await fetch(`/api/issuances/${id}`,{method:'DELETE'});
    setDeleting(null); load();
  };

  const exportXLS = () => {
    const ws=XLSX.utils.json_to_sheet(filtered.map(i=>({'Receipt No':i.receiptNo,'Name':i.issuerName,'Phone':i.issuerPhone,'Email':i.issuerEmail||'','Address':i.issuerAddress,'ID Type':i.issuerIdType,'ID No':i.issuerIdNo,'Item':i.item?.name||'','Qty':i.quantity,'Total':i.totalAmount,'Discount':i.discountAmount,'Paid':i.paidAmount,'Status':i.status,'Date':new Date(i.issuedDate).toLocaleDateString('en-IN')})));
    const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'Issuances');
    XLSX.writeFile(wb,'geeta-sahitya-issuances.xlsx');
  };

  const fd  = (d:string) => new Date(d).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});
  const ov  = (i:any)   => i.status==='issued' && i.returnDate && new Date(i.returnDate)<new Date();

  return (
    <div className="page-in">
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'22px', flexWrap:'wrap', gap:'12px' }}>
        <div>
          <h1 style={{ fontSize:'22px', fontWeight:'800', color:'#1A0A00' }}>📋 Issuances</h1>
          <p style={{ color:'#7A5230', fontSize:'13px', marginTop:'3px' }}>
            {list.length} total · {list.filter(i=>i.status==='issued').length} active · {list.filter(i=>i.status==='returned').length} returned
          </p>
        </div>
        <div style={{ display:'flex', gap:'8px', flexWrap:'wrap' }}>
          <button className="btn-ghost" onClick={exportXLS}><Download size={14}/> Export</button>
          <button className="btn-primary" onClick={()=>{ setForm(EMPTY); setModal(true); }}><Plus size={14}/> New Issuance</button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display:'flex', gap:'10px', marginBottom:'16px', flexWrap:'wrap' }}>
        <div style={{ position:'relative', flex:1, minWidth:'200px' }}>
          <Search size={14} style={{ position:'absolute', left:'11px', top:'50%', transform:'translateY(-50%)', color:'#C4956A', pointerEvents:'none' }}/>
          <input className="form-input" placeholder="Search name, receipt, item…" value={search} onChange={e=>setSearch(e.target.value)} style={{ paddingLeft:'34px' }}/>
        </div>
        <select className="form-input" value={statusF} onChange={e=>setStatusF(e.target.value)} style={{ width:'auto', minWidth:'140px' }}>
          <option value="">All Status</option>
          <option value="issued">Issued</option>
          <option value="returned">Returned</option>
        </select>
      </div>

      {/* Table */}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Receipt No</th><th>Recipient</th><th>Contact</th><th>Item</th>
              <th>Qty</th><th>Total</th><th>Paid</th><th>Balance</th>
              <th>Status</th><th>Issued</th><th>Return By</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={12} style={{ textAlign:'center', padding:'48px' }}><div className="spinner" style={{ margin:'0 auto' }}/></td></tr>}
            {!loading && filtered.length===0 && <tr><td colSpan={12} style={{ textAlign:'center', padding:'48px', color:'#C4956A' }}>No issuances found</td></tr>}
            {filtered.map(iss=>{
              const bal = Number(iss.totalAmount)-Number(iss.discountAmount)-Number(iss.paidAmount);
              const over = ov(iss);
              return (
                <tr key={iss.id}>
                  <td style={{ fontWeight:700, color:'#FF6B00', fontSize:'12px', whiteSpace:'nowrap' }}>{iss.receiptNo}</td>
                  <td style={{ minWidth:'130px' }}>
                    <div style={{ fontWeight:600, fontSize:'13px' }}>{iss.issuerName}</div>
                    <div style={{ fontSize:'11px', color:'#7A5230' }}>{iss.issuerIdType}: {iss.issuerIdNo||'—'}</div>
                  </td>
                  <td style={{ minWidth:'110px' }}>
                    <div style={{ fontSize:'12px' }}>{iss.issuerPhone}</div>
                    {iss.issuerEmail && <div style={{ fontSize:'11px', color:'#7A5230' }}>{iss.issuerEmail}</div>}
                  </td>
                  <td style={{ minWidth:'130px' }}>
                    <div style={{ fontSize:'13px', fontWeight:500 }}>{iss.item?.name||'—'}</div>
                    <div style={{ fontSize:'11px', color:'#7A5230' }}>{iss.item?.category}</div>
                  </td>
                  <td style={{ fontWeight:700, textAlign:'center' }}>{iss.quantity}</td>
                  <td style={{ fontWeight:600 }}>₹{Number(iss.totalAmount)}</td>
                  <td style={{ fontWeight:700, color:'#1A6B3C' }}>₹{Number(iss.paidAmount)}</td>
                  <td style={{ fontWeight:700, color:bal>0?'#DC2626':'#1A6B3C' }}>{bal>0?`₹${bal}`:'✓'}</td>
                  <td><span className={`badge badge-${over?'overdue':iss.status}`}>{over?'⚠ Overdue':iss.status}</span></td>
                  <td style={{ fontSize:'12px', whiteSpace:'nowrap' }}>{fd(iss.issuedDate)}</td>
                  <td style={{ fontSize:'12px', whiteSpace:'nowrap', color:over?'#DC2626':undefined, fontWeight:over?700:400 }}>{iss.returnDate?fd(iss.returnDate):'—'}</td>
                  <td>
                    <div style={{ display:'flex', gap:'4px' }}>
                      <button className="btn-icon" title="Print Receipt" onClick={()=>setReceipt(iss)}><Printer size={13}/></button>
                      {iss.status==='issued' && <button className="btn-icon" title="Mark Returned" onClick={()=>markReturn(iss.id)} style={{ color:'#1A6B3C', borderColor:'#A7F3D0' }}><CheckCircle size={13}/></button>}
                      <button className="btn-danger" onClick={()=>del(iss.id)} disabled={deleting===iss.id} style={{ padding:'6px 8px' }}>
                        {deleting===iss.id?<span className="spinner spinner-white"/>:<Trash2 size={13}/>}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* New Issuance Modal */}
      {modal && (
        <div className="modal-overlay" onClick={()=>setModal(false)}>
          <div className="modal-box modal-lg" onClick={e=>e.stopPropagation()}>
            <div className="modal-head">
              <h2 style={{ fontSize:'16px', fontWeight:'800', color:'#1A0A00' }}>📋 New Issuance</h2>
              <button onClick={()=>setModal(false)} style={{ background:'none', border:'none', cursor:'pointer', color:'#7A5230', display:'flex', padding:'4px', borderRadius:'6px' }}><X size={19}/></button>
            </div>
            <div className="modal-body">

              {/* Recipient */}
              <p className="sec-label">👤 Recipient Information</p>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'13px', marginBottom:'20px' }}>
                <div>
                  <label className="form-label">Full Name *</label>
                  <input className="form-input" value={form.issuerName} onChange={e=>F('issuerName',e.target.value)} placeholder="Ramesh Kumar"/>
                </div>
                <div>
                  <label className="form-label">Phone *</label>
                  <input className="form-input" value={form.issuerPhone} onChange={e=>F('issuerPhone',e.target.value)} placeholder="9876543210"/>
                </div>
                <div>
                  <label className="form-label">Email</label>
                  <input className="form-input" type="email" value={form.issuerEmail} onChange={e=>F('issuerEmail',e.target.value)} placeholder="name@example.com"/>
                </div>
                <div>
                  <label className="form-label">Full Address *</label>
                  <input className="form-input" value={form.issuerAddress} onChange={e=>F('issuerAddress',e.target.value)} placeholder="City, State, PIN"/>
                </div>
                <div>
                  <label className="form-label">ID Proof Type</label>
                  <select className="form-input" value={form.issuerIdType} onChange={e=>F('issuerIdType',e.target.value)}>
                    {ID_TYPES.map(t=><option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="form-label">ID Number</label>
                  <input className="form-input" value={form.issuerIdNo} onChange={e=>F('issuerIdNo',e.target.value)} placeholder="XXXX-XXXX-XXXX"/>
                </div>
              </div>

              {/* Item */}
              <p className="sec-label">📚 Item Details</p>
              <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:'13px', marginBottom:'12px' }}>
                <div>
                  <label className="form-label">Select Item *</label>
                  <select className="form-input" value={form.itemId} onChange={e=>F('itemId',e.target.value)}>
                    <option value="">— Choose an item —</option>
                    {items.filter(i=>Number(i.stock)>0).map(i=><option key={i.id} value={i.id}>{i.name} (Stock: {i.stock}) — ₹{i.sellingPrice}</option>)}
                  </select>
                </div>
                <div>
                  <label className="form-label">Quantity *</label>
                  <input className="form-input" type="number" min="1" max={selItem?.stock||999} value={form.quantity} onChange={e=>F('quantity',e.target.value)}/>
                </div>
              </div>
              {selItem && (
                <div className="info-box" style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'10px', marginBottom:'20px' }}>
                  {[['Unit Price',`₹${selItem.sellingPrice}`,'#1A0A00'],['Subtotal',`₹${total()}`,'#FF6B00'],['In Stock',String(selItem.stock),'#1A6B3C'],['Language',selItem.language||'—','#5C3A1E']].map(([l,v,c])=>(
                    <div key={l}>
                      <p style={{ fontSize:'10px', color:'#7A5230', fontWeight:600, textTransform:'uppercase', marginBottom:'2px' }}>{l}</p>
                      <p style={{ fontSize:'15px', fontWeight:700, color:c }}>{v}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Payment */}
              <p className="sec-label">💳 Payment</p>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'13px', marginBottom:'13px' }}>
                <div>
                  <label className="form-label">Discount ₹</label>
                  <input className="form-input" type="number" min="0" value={form.discountAmount} onChange={e=>F('discountAmount',e.target.value)}/>
                </div>
                <div>
                  <label className="form-label">Paid Amount ₹</label>
                  <input className="form-input" type="number" min="0" value={form.paidAmount} onChange={e=>F('paidAmount',e.target.value)} placeholder={String(net())}/>
                </div>
                <div>
                  <label className="form-label">Return Date</label>
                  <input className="form-input" type="date" value={form.returnDate} onChange={e=>F('returnDate',e.target.value)}/>
                </div>
              </div>
              <div>
                <label className="form-label">Notes / Remarks</label>
                <textarea className="form-input" value={form.notes} onChange={e=>F('notes',e.target.value)} placeholder="Any special notes…"/>
              </div>
              {selItem && (
                <div className="info-box-green" style={{ marginTop:'12px', padding:'10px 14px', borderRadius:'8px', border:'1px solid #A7F3D0', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <span style={{ fontSize:'13px', color:'#065F46', fontWeight:600 }}>Net Payable</span>
                  <span style={{ fontSize:'18px', fontWeight:800, color:'#065F46' }}>₹{net()}</span>
                </div>
              )}
            </div>
            <div className="modal-foot">
              <button className="btn-secondary" onClick={()=>setModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={save} disabled={saving}>
                {saving?<><span className="spinner spinner-white"/>Creating…</>:'✅ Issue & Print Receipt'}
              </button>
            </div>
          </div>
        </div>
      )}

      {receipt && <Receipt issuance={receipt} onClose={()=>setReceipt(null)}/>}
    </div>
  );
}
