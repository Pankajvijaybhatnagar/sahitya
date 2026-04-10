'use client';
import { useRef, useState } from 'react';
import { Upload, FileSpreadsheet, Download, X, CheckCircle, AlertTriangle } from 'lucide-react';
import * as XLSX from 'xlsx';

const ITEM_COLS = ['Name','Category','Language','Author','Purchase Price','Selling Price','Stock','Description'];
const ISS_COLS  = ['Item Name','Issuer Name','Phone','Email','Address','ID Type','ID Number','Quantity','Total Amount','Paid Amount','Discount','Issue Date','Notes'];

export default function ImportPage() {
  const [type, setType]       = useState<'items'|'issuances'>('items');
  const [file, setFile]       = useState<File|null>(null);
  const [preview, setPreview] = useState<any[]>([]);
  const [cols, setCols]       = useState<string[]>([]);
  const [uploading, setUp]    = useState(false);
  const [result, setResult]   = useState<any>(null);
  const ref = useRef<HTMLInputElement>(null);

  const pick = (f: File) => {
    setFile(f); setResult(null);
    const r = new FileReader();
    r.onload = e => {
      const wb = XLSX.read(e.target?.result,{type:'array'});
      const rows: any[] = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
      setCols(rows[0]?Object.keys(rows[0]):[]);
      setPreview(rows.slice(0,5));
    };
    r.readAsArrayBuffer(f);
  };

  const upload = async () => {
    if(!file) return;
    setUp(true);
    const fd = new FormData(); fd.append('file',file); fd.append('type',type);
    const r = await fetch('/api/upload',{method:'POST',body:fd});
    setResult(await r.json());
    setUp(false);
    if((await r.clone().json()).success){ setFile(null); setPreview([]); setCols([]); if(ref.current) ref.current.value=''; }
  };

  const dlTemplate = (t:'items'|'issuances') => {
    const sample = t==='items'
      ? [{ Name:'Bhagavad Gita Hindi', Category:'Scripture', Language:'Hindi', Author:'Vyasa', 'Purchase Price':80, 'Selling Price':120, Stock:50, Description:'Sacred text' }]
      : [{ 'Item Name':'Bhagavad Gita Hindi','Issuer Name':'Ramesh Kumar', Phone:'9876543210', Email:'ramesh@example.com', Address:'Hisar, Haryana','ID Type':'Aadhar','ID Number':'XXXX-1234', Quantity:1,'Total Amount':120,'Paid Amount':120, Discount:0,'Issue Date':new Date().toLocaleDateString('en-IN'), Notes:'' }];
    const ws=XLSX.utils.json_to_sheet(sample);
    const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,t==='items'?'Items':'Issuances');
    XLSX.writeFile(wb,`template-${t}.xlsx`);
  };

  return (
    <div className="page-in" style={{ maxWidth:'860px' }}>
      <div style={{ marginBottom:'24px' }}>
        <h1 style={{ fontSize:'22px', fontWeight:'800', color:'#1A0A00' }}>📥 Import from Excel</h1>
        <p style={{ color:'#7A5230', fontSize:'13px', marginTop:'3px' }}>Bulk import items or issuances from .xlsx / .csv</p>
      </div>

      {/* Type picker */}
      <div className="card" style={{ padding:'20px', marginBottom:'16px' }}>
        <p style={{ fontSize:'12px', fontWeight:'700', color:'#7A5230', textTransform:'uppercase', letterSpacing:'.05em', marginBottom:'12px' }}>Import Type</p>
        <div style={{ display:'flex', gap:'12px' }}>
          {(['items','issuances'] as const).map(t=>(
            <div key={t} onClick={()=>setType(t)} style={{ flex:1, padding:'16px', borderRadius:'10px', cursor:'pointer', border:`2px solid ${type===t?'#FF6B00':'#E8D5B0'}`, background:type===t?'#FFF8F0':'#fff', transition:'all .18s' }}>
              <div style={{ fontSize:'24px', marginBottom:'6px' }}>{t==='items'?'📦':'📋'}</div>
              <div style={{ fontWeight:'700', color:type===t?'#FF6B00':'#1A0A00', textTransform:'capitalize' }}>{t}</div>
              <div style={{ fontSize:'12px', color:'#7A5230', marginTop:'2px' }}>{t==='items'?'Bulk add inventory':'Bulk add issuance records'}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Template + columns */}
      <div className="card info-box-warn" style={{ padding:'18px', marginBottom:'16px' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:'12px', marginBottom:'12px' }}>
          <div>
            <p style={{ fontWeight:'700', color:'#92400E', fontSize:'13px' }}>📥 Download Sample Template</p>
            <p style={{ color:'#78350F', fontSize:'12px', marginTop:'2px' }}>Use this template so your data imports correctly.</p>
          </div>
          <div style={{ display:'flex', gap:'8px' }}>
            <button className="btn-ghost" onClick={()=>dlTemplate('items')} style={{ fontSize:'12px' }}><Download size={13}/> Items</button>
            <button className="btn-ghost" onClick={()=>dlTemplate('issuances')} style={{ fontSize:'12px' }}><Download size={13}/> Issuances</button>
          </div>
        </div>
        <p style={{ fontSize:'11px', fontWeight:'700', color:'#92400E', textTransform:'uppercase', letterSpacing:'.05em', marginBottom:'6px' }}>Required columns for "{type}":</p>
        <div style={{ display:'flex', flexWrap:'wrap', gap:'5px' }}>
          {(type==='items'?ITEM_COLS:ISS_COLS).map(c=>(
            <span key={c} style={{ padding:'2px 9px', background:'#fff', border:'1px solid #FDE68A', borderRadius:'12px', fontSize:'11px', color:'#92400E', fontWeight:500 }}>{c}</span>
          ))}
        </div>
      </div>

      {/* Drop zone */}
      <div className="card" style={{ padding:'20px', marginBottom:'16px' }}>
        <input ref={ref} type="file" accept=".xlsx,.xls,.csv" style={{ display:'none' }} onChange={e=>e.target.files?.[0]&&pick(e.target.files[0])}/>
        <div onClick={()=>ref.current?.click()} onDrop={e=>{e.preventDefault();e.dataTransfer.files[0]&&pick(e.dataTransfer.files[0]);}} onDragOver={e=>e.preventDefault()}
          style={{ border:`2px dashed ${file?'#FF6B00':'#E8D5B0'}`, borderRadius:'10px', padding:'36px 20px', textAlign:'center', cursor:'pointer', background:file?'#FFF8F0':'#fff', transition:'all .18s' }}>
          {file ? (
            <>
              <FileSpreadsheet size={38} style={{ color:'#FF6B00', margin:'0 auto 10px' }}/>
              <p style={{ fontWeight:'700', color:'#1A0A00', fontSize:'15px' }}>{file.name}</p>
              <p style={{ color:'#7A5230', fontSize:'12px', marginTop:'4px' }}>{preview.length} rows · Click to change</p>
            </>
          ) : (
            <>
              <Upload size={36} style={{ color:'#C4956A', margin:'0 auto 10px', opacity:.5 }}/>
              <p style={{ fontWeight:'600', color:'#1A0A00' }}>Drop your Excel file here</p>
              <p style={{ color:'#7A5230', fontSize:'12px', marginTop:'4px' }}>.xlsx · .xls · .csv</p>
              <button className="btn-secondary" style={{ marginTop:'12px', fontSize:'12px' }}>Browse File</button>
            </>
          )}
        </div>
      </div>

      {/* Preview */}
      {preview.length>0 && (
        <div className="card" style={{ padding:'20px', marginBottom:'16px' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'12px' }}>
            <p style={{ fontWeight:'700', color:'#1A0A00', fontSize:'14px' }}>Preview (first {preview.length} rows)</p>
            <button onClick={()=>{setFile(null);setPreview([]);setCols([]);setResult(null);if(ref.current)ref.current.value='';}} style={{ background:'none',border:'none',cursor:'pointer',color:'#7A5230',display:'flex' }}><X size={17}/></button>
          </div>
          <div className="table-wrap" style={{ maxHeight:'260px', overflowY:'auto' }}>
            <table>
              <thead><tr>{cols.map(c=><th key={c}>{c}</th>)}</tr></thead>
              <tbody>{preview.map((row,i)=><tr key={i}>{cols.map(c=><td key={c} style={{ fontSize:'12px' }}>{String(row[c]??'')}</td>)}</tr>)}</tbody>
            </table>
          </div>
          <div style={{ marginTop:'14px', display:'flex', justifyContent:'flex-end' }}>
            <button className="btn-primary" onClick={upload} disabled={uploading}>
              {uploading?<><span className="spinner spinner-white"/>Importing…</>:`📥 Import ${type}`}
            </button>
          </div>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className={`card ${result.success?'info-box-green':'info-box-err'}`} style={{ padding:'18px' }}>
          <div style={{ display:'flex', gap:'10px', alignItems:'flex-start' }}>
            {result.success?<CheckCircle size={18} color="#065F46"/>:<AlertTriangle size={18} color="#991B1B"/>}
            <div style={{ flex:1 }}>
              <p style={{ fontWeight:'700', color:result.success?'#065F46':'#991B1B', fontSize:'14px' }}>
                {result.success?'✅ Import Successful':'❌ Import Failed'}
              </p>
              {result.success && <p style={{ color:'#047857', fontSize:'13px', marginTop:'3px' }}>{result.imported}/{result.total} rows imported</p>}
              {result.errors?.length>0 && (
                <div style={{ marginTop:'8px' }}>
                  <p style={{ fontWeight:'600', color:'#991B1B', fontSize:'12px', marginBottom:'4px' }}>Errors ({result.errors.length}):</p>
                  {result.errors.slice(0,5).map((e:string,i:number)=><p key={i} style={{ fontSize:'12px', color:'#7F1D1D', marginBottom:'2px' }}>• {e}</p>)}
                  {result.errors.length>5 && <p style={{ fontSize:'12px', color:'#7F1D1D' }}>…and {result.errors.length-5} more</p>}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
