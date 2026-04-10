'use client';
import { useEffect, useState } from 'react';
import { Plus, Search, Edit2, Trash2, X, Package, Download } from 'lucide-react';
import * as XLSX from 'xlsx';

const CATS = ['Scripture','Prayer Book','Discourse','Magazine','Calendar','CD/DVD','Poster','Other'];
const LANGS = ['Hindi','English','Sanskrit','Gujarati','Marathi','Bengali','Tamil','Other'];
const EMPTY = { name:'', category:'Scripture', description:'', purchasePrice:'', sellingPrice:'', stock:'', language:'Hindi', author:'' };

export default function ItemsPage() {
  const [items, setItems]         = useState<any[]>([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [cat, setCat]             = useState('');
  const [modal, setModal]         = useState(false);
  const [editing, setEditing]     = useState<any>(null);
  const [form, setForm]           = useState<any>(EMPTY);
  const [saving, setSaving]       = useState(false);
  const [deleting, setDeleting]   = useState<string|null>(null);
  const [error, setError]         = useState('');

  const load = () => {
    setLoading(true);
    fetch('/api/items').then(r=>r.json()).then(d=>{
      if (Array.isArray(d)) setItems(d); else setError(d.error||'Failed');
      setLoading(false);
    });
  };
  useEffect(()=>{ load(); },[]);

  const F = (k:string,v:string) => setForm((f:any)=>({...f,[k]:v}));

  const filtered = items.filter(i=>{
    const q=search.toLowerCase();
    return (!q || i.name.toLowerCase().includes(q)||(i.author||'').toLowerCase().includes(q)||(i.category||'').toLowerCase().includes(q))
        && (!cat || i.category===cat);
  });

  const openAdd  = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit = (item: any) => {
    setEditing(item);
    setForm({ name:item.name, category:item.category, description:item.description||'', purchasePrice:String(item.purchasePrice), sellingPrice:String(item.sellingPrice), stock:String(item.stock), language:item.language||'', author:item.author||'' });
    setModal(true);
  };

  const save = async () => {
    if (!form.name||!form.purchasePrice||!form.sellingPrice){ alert('Name, Purchase Price and Selling Price are required'); return; }
    setSaving(true);
    const r = await fetch(editing?`/api/items/${editing.id}`:'/api/items', {
      method: editing?'PUT':'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify(form),
    });
    if (r.ok){ setModal(false); load(); } else { const e=await r.json(); alert(e.error||'Save failed'); }
    setSaving(false);
  };

  const del = async (id:string) => {
    if(!confirm('Delete this item permanently?')) return;
    setDeleting(id);
    await fetch(`/api/items/${id}`,{method:'DELETE'});
    setDeleting(null); load();
  };

  const exportXLS = () => {
    const ws=XLSX.utils.json_to_sheet(filtered.map(i=>({ Name:i.name,Category:i.category,Language:i.language,Author:i.author,'Purchase Price':i.purchasePrice,'Selling Price':i.sellingPrice,Stock:i.stock,'Issued Qty':i.issuedQty,Description:i.description })));
    const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'Inventory');
    XLSX.writeFile(wb,'geeta-sahitya-inventory.xlsx');
  };

  const margin  = (i:any) => Number(i.sellingPrice)-Number(i.purchasePrice);
  const profit  = (i:any) => margin(i)*Number(i.issuedQty);
  const fMargin = () => { const p=Number(form.purchasePrice),s=Number(form.sellingPrice); if(!p||!s) return null; return { m:s-p, pct:((s-p)/p*100).toFixed(1) }; };

  return (
    <div className="page-in">
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'22px', flexWrap:'wrap', gap:'12px' }}>
        <div>
          <h1 style={{ fontSize:'22px', fontWeight:'800', color:'#1A0A00' }}>📦 Inventory</h1>
          <p style={{ color:'#7A5230', fontSize:'13px', marginTop:'3px' }}>{items.length} items · {items.reduce((s,i)=>s+Number(i.stock),0)} total in stock</p>
        </div>
        <div style={{ display:'flex', gap:'8px' }}>
          <button className="btn-ghost" onClick={exportXLS}><Download size={14}/> Export</button>
          <button className="btn-primary" onClick={openAdd}><Plus size={14}/> Add Item</button>
        </div>
      </div>

      {error && <div className="card info-box-err" style={{ padding:'12px 16px', marginBottom:'16px', color:'#991B1B', fontSize:'13px' }}>⚠️ {error}</div>}

      {/* Filters */}
      <div style={{ display:'flex', gap:'10px', marginBottom:'16px', flexWrap:'wrap' }}>
        <div style={{ position:'relative', flex:1, minWidth:'200px' }}>
          <Search size={14} style={{ position:'absolute', left:'11px', top:'50%', transform:'translateY(-50%)', color:'#C4956A', pointerEvents:'none' }}/>
          <input className="form-input" placeholder="Search name, author, category…" value={search} onChange={e=>setSearch(e.target.value)} style={{ paddingLeft:'34px' }}/>
        </div>
        <select className="form-input" value={cat} onChange={e=>setCat(e.target.value)} style={{ width:'auto', minWidth:'150px' }}>
          <option value="">All Categories</option>
          {CATS.map(c=><option key={c}>{c}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th><th>Name</th><th>Category</th><th>Language</th>
              <th>Buy ₹</th><th>Sell ₹</th><th>Margin</th>
              <th>Stock</th><th>Issued</th><th>Profit</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={11} style={{ textAlign:'center', padding:'48px' }}><div className="spinner" style={{ margin:'0 auto' }}/></td></tr>}
            {!loading && filtered.length===0 && (
              <tr><td colSpan={11} style={{ textAlign:'center', padding:'48px', color:'#C4956A' }}>
                <Package size={34} style={{ margin:'0 auto 10px', opacity:.3, display:'block' }}/>No items found
              </td></tr>
            )}
            {filtered.map((item,idx)=>(
              <tr key={item.id}>
                <td style={{ color:'#C4956A', fontSize:'12px' }}>{idx+1}</td>
                <td style={{ minWidth:'140px' }}>
                  <div style={{ fontWeight:600 }}>{item.name}</div>
                  {item.author && <div style={{ fontSize:'11px', color:'#7A5230' }}>{item.author}</div>}
                </td>
                <td><span className="badge badge-general">{item.category}</span></td>
                <td style={{ fontSize:'13px', color:'#5C3A1E' }}>{item.language||'—'}</td>
                <td style={{ fontWeight:600 }}>₹{Number(item.purchasePrice)}</td>
                <td style={{ fontWeight:600, color:'#1A6B3C' }}>₹{Number(item.sellingPrice)}</td>
                <td><span style={{ fontWeight:700, color:'#FF6B00' }}>₹{margin(item)}</span> <span style={{ fontSize:'11px', color:'#C4956A' }}>({Number(item.purchasePrice)>0?((margin(item)/Number(item.purchasePrice))*100).toFixed(0):0}%)</span></td>
                <td><span style={{ fontWeight:700, color:Number(item.stock)===0?'#DC2626':Number(item.stock)<5?'#D97706':'#1A6B3C' }}>{Number(item.stock)}</span></td>
                <td style={{ color:'#5C3A1E' }}>{Number(item.issuedQty)}</td>
                <td style={{ fontWeight:700, color:profit(item)>=0?'#1A6B3C':'#DC2626' }}>₹{profit(item)}</td>
                <td>
                  <div style={{ display:'flex', gap:'4px' }}>
                    <button className="btn-icon" onClick={()=>openEdit(item)}><Edit2 size={13}/></button>
                    <button className="btn-danger" onClick={()=>del(item.id)} disabled={deleting===item.id} style={{ padding:'6px 8px' }}>
                      {deleting===item.id?<span className="spinner spinner-white"/>:<Trash2 size={13}/>}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modal && (
        <div className="modal-overlay" onClick={()=>setModal(false)}>
          <div className="modal-box" onClick={e=>e.stopPropagation()}>
            <div className="modal-head">
              <h2 style={{ fontSize:'16px', fontWeight:'800', color:'#1A0A00' }}>{editing?'✏️ Edit Item':'➕ Add Item'}</h2>
              <button onClick={()=>setModal(false)} style={{ background:'none', border:'none', cursor:'pointer', color:'#7A5230', display:'flex', padding:'4px', borderRadius:'6px' }}><X size={19}/></button>
            </div>
            <div className="modal-body">
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px' }}>
                <div style={{ gridColumn:'1/-1' }}>
                  <label className="form-label">Item Name *</label>
                  <input className="form-input" value={form.name} onChange={e=>F('name',e.target.value)} placeholder="e.g. Bhagavad Gita (Hindi)"/>
                </div>
                <div>
                  <label className="form-label">Category *</label>
                  <select className="form-input" value={form.category} onChange={e=>F('category',e.target.value)}>
                    {CATS.map(c=><option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="form-label">Language</label>
                  <select className="form-input" value={form.language} onChange={e=>F('language',e.target.value)}>
                    {LANGS.map(l=><option key={l}>{l}</option>)}
                  </select>
                </div>
                <div style={{ gridColumn:'1/-1' }}>
                  <label className="form-label">Author / Publisher</label>
                  <input className="form-input" value={form.author} onChange={e=>F('author',e.target.value)} placeholder="e.g. Vyasa, Tulsidas"/>
                </div>
                <div style={{ gridColumn:'1/-1' }}>
                  <label className="form-label">Description</label>
                  <textarea className="form-input" value={form.description} onChange={e=>F('description',e.target.value)} placeholder="Brief description…"/>
                </div>
                <div>
                  <label className="form-label">Purchase Price ₹ *</label>
                  <input className="form-input" type="number" min="0" value={form.purchasePrice} onChange={e=>F('purchasePrice',e.target.value)} placeholder="0"/>
                </div>
                <div>
                  <label className="form-label">Selling Price ₹ *</label>
                  <input className="form-input" type="number" min="0" value={form.sellingPrice} onChange={e=>F('sellingPrice',e.target.value)} placeholder="0"/>
                </div>
                <div>
                  <label className="form-label">Stock Quantity</label>
                  <input className="form-input" type="number" min="0" value={form.stock} onChange={e=>F('stock',e.target.value)} placeholder="0"/>
                </div>
                {fMargin() && (
                  <div className={`info-box${(fMargin()!.m)>=0?' info-box-green':' info-box-err'}`} style={{ display:'flex', alignItems:'center' }}>
                    <span style={{ fontSize:'13px', fontWeight:700, color:(fMargin()!.m)>=0?'#065F46':'#991B1B' }}>
                      Margin: ₹{fMargin()!.m} ({fMargin()!.pct}%)
                    </span>
                  </div>
                )}
              </div>
            </div>
            <div className="modal-foot">
              <button className="btn-secondary" onClick={()=>setModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={save} disabled={saving}>
                {saving?<><span className="spinner spinner-white"/>Saving…</>:editing?'💾 Update':'✅ Add Item'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
