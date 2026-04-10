'use client';
import { X, Printer, FileText, Download } from 'lucide-react';

interface Props { issuance: any; onClose: () => void; }

const INR = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

const DT = (d?: string) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) : '—';

/* ── Build the receipt HTML string (shared by print + PDF) ─────── */
function receiptHTML(iss: any): string {
  const bal = (iss.totalAmount || 0) - (iss.discountAmount || 0) - (iss.paidAmount || 0);
  return `
<div style="font-family:'Segoe UI',Arial,sans-serif;max-width:700px;margin:0 auto;padding:36px;background:#fff;color:#1A0A00;">
  <!-- HEADER -->
  <div style="text-align:center;border-bottom:3px solid #FF6B00;padding-bottom:22px;margin-bottom:22px;">
    <div style="font-size:44px;line-height:1;margin-bottom:8px;">🕉️</div>
    <h1 style="margin:0;font-size:28px;font-weight:900;color:#1A0A00;letter-spacing:-.5px;">Geeta Sahitya</h1>
    <p style="margin:5px 0 0;font-size:13px;color:#7A5230;">Spiritual Literature Distribution Centre</p>
    <p style="margin:4px 0 0;font-size:10px;color:#C4956A;text-transform:uppercase;letter-spacing:.1em;">— Issuance Receipt —</p>
  </div>

  <!-- RECEIPT NO & DATE -->
  <table style="width:100%;border-collapse:collapse;background:#FFF8F0;border:1px solid #F0DEC0;border-radius:8px;padding:0;margin-bottom:22px;">
    <tr>
      <td style="padding:14px 18px;">
        <div style="font-size:10px;color:#7A5230;font-weight:700;text-transform:uppercase;letter-spacing:.07em;">Receipt No.</div>
        <div style="font-size:22px;font-weight:900;color:#FF6B00;margin-top:3px;letter-spacing:-.3px;">${iss.receiptNo || '—'}</div>
      </td>
      <td style="padding:14px 18px;text-align:right;">
        <div style="font-size:10px;color:#7A5230;font-weight:700;text-transform:uppercase;letter-spacing:.07em;">Date Issued</div>
        <div style="font-size:15px;font-weight:700;color:#1A0A00;margin-top:3px;">${DT(iss.issuedDate)}</div>
      </td>
    </tr>
  </table>

  <!-- RECIPIENT DETAILS -->
  <div style="margin-bottom:22px;">
    <div style="font-size:11px;font-weight:700;color:#FF6B00;text-transform:uppercase;letter-spacing:.08em;border-bottom:1px solid #F0DEC0;padding-bottom:7px;margin-bottom:12px;">👤 Recipient Details</div>
    <table style="width:100%;border-collapse:collapse;">
      <tr>
        <td style="padding:5px 0;width:48%;vertical-align:top;">
          <div style="font-size:10px;color:#C4956A;font-weight:600;text-transform:uppercase;margin-bottom:2px;">Full Name</div>
          <div style="font-size:14px;font-weight:600;">${iss.issuerName || '—'}</div>
        </td>
        <td style="padding:5px 0;width:4%;"></td>
        <td style="padding:5px 0;width:48%;vertical-align:top;">
          <div style="font-size:10px;color:#C4956A;font-weight:600;text-transform:uppercase;margin-bottom:2px;">Phone</div>
          <div style="font-size:14px;font-weight:600;">${iss.issuerPhone || '—'}</div>
        </td>
      </tr>
      <tr>
        <td style="padding:5px 0;vertical-align:top;">
          <div style="font-size:10px;color:#C4956A;font-weight:600;text-transform:uppercase;margin-bottom:2px;">Email</div>
          <div style="font-size:14px;">${iss.issuerEmail || '—'}</div>
        </td>
        <td></td>
        <td style="padding:5px 0;vertical-align:top;">
          <div style="font-size:10px;color:#C4956A;font-weight:600;text-transform:uppercase;margin-bottom:2px;">${iss.issuerIdType || 'ID'} No.</div>
          <div style="font-size:14px;">${iss.issuerIdNo || '—'}</div>
        </td>
      </tr>
      <tr>
        <td colspan="3" style="padding:5px 0;">
          <div style="font-size:10px;color:#C4956A;font-weight:600;text-transform:uppercase;margin-bottom:2px;">Address</div>
          <div style="font-size:14px;">${iss.issuerAddress || '—'}</div>
        </td>
      </tr>
    </table>
  </div>

  <!-- ITEM DETAILS -->
  <div style="margin-bottom:22px;">
    <div style="font-size:11px;font-weight:700;color:#FF6B00;text-transform:uppercase;letter-spacing:.08em;border-bottom:1px solid #F0DEC0;padding-bottom:7px;margin-bottom:12px;">📚 Item Details</div>
    <table style="width:100%;border-collapse:collapse;border:1px solid #E8D5B0;border-radius:8px;overflow:hidden;">
      <thead>
        <tr style="background:#F5ECD8;">
          <th style="padding:9px 12px;font-size:10px;font-weight:700;color:#5C3A1E;text-align:left;text-transform:uppercase;letter-spacing:.05em;">Item Name</th>
          <th style="padding:9px 12px;font-size:10px;font-weight:700;color:#5C3A1E;text-align:left;text-transform:uppercase;">Category</th>
          <th style="padding:9px 12px;font-size:10px;font-weight:700;color:#5C3A1E;text-align:center;text-transform:uppercase;">Qty</th>
          <th style="padding:9px 12px;font-size:10px;font-weight:700;color:#5C3A1E;text-align:right;text-transform:uppercase;">Unit ₹</th>
          <th style="padding:9px 12px;font-size:10px;font-weight:700;color:#5C3A1E;text-align:right;text-transform:uppercase;">Amount</th>
        </tr>
      </thead>
      <tbody>
        <tr style="border-top:1px solid #E8D5B0;">
          <td style="padding:12px;font-size:14px;font-weight:600;">${iss.item?.name || '—'}</td>
          <td style="padding:12px;font-size:13px;color:#5C3A1E;">${iss.item?.category || '—'}</td>
          <td style="padding:12px;font-size:14px;font-weight:700;color:#FF6B00;text-align:center;">${iss.quantity || 0}</td>
          <td style="padding:12px;font-size:13px;text-align:right;">${INR(iss.item?.sellingPrice || 0)}</td>
          <td style="padding:12px;font-size:14px;font-weight:700;text-align:right;">${INR(iss.totalAmount)}</td>
        </tr>
      </tbody>
    </table>
  </div>

  <!-- PAYMENT SUMMARY -->
  <div style="background:#FFF8F0;border:1px solid #F0DEC0;border-radius:8px;padding:16px 20px;margin-bottom:22px;">
    <table style="width:100%;border-collapse:collapse;">
      <tr>
        <td style="padding:4px 0;font-size:13px;color:#5C3A1E;">Subtotal</td>
        <td style="padding:4px 0;font-size:13px;text-align:right;">${INR(iss.totalAmount)}</td>
      </tr>
      <tr>
        <td style="padding:4px 0;font-size:13px;color:#5C3A1E;">Discount</td>
        <td style="padding:4px 0;font-size:13px;color:#DC2626;text-align:right;">- ${INR(iss.discountAmount)}</td>
      </tr>
      <tr style="border-top:1px solid #E8D5B0;">
        <td style="padding:12px 0 4px;font-size:17px;font-weight:900;color:#FF6B00;">Amount Paid</td>
        <td style="padding:12px 0 4px;font-size:17px;font-weight:900;color:#FF6B00;text-align:right;">${INR(iss.paidAmount)}</td>
      </tr>
      ${bal > 0 ? `
      <tr>
        <td style="padding:4px 0;font-size:13px;font-weight:700;color:#DC2626;">Balance Due</td>
        <td style="padding:4px 0;font-size:13px;font-weight:700;color:#DC2626;text-align:right;">${INR(bal)}</td>
      </tr>` : `
      <tr>
        <td colspan="2" style="padding:4px 0;font-size:12px;color:#065F46;font-weight:600;">✅ Fully Paid</td>
      </tr>`}
    </table>
  </div>

  <!-- STATUS & RETURN -->
  <table style="width:100%;border-collapse:collapse;margin-bottom:16px;">
    <tr>
      <td>
        <div style="font-size:10px;color:#7A5230;font-weight:700;text-transform:uppercase;margin-bottom:5px;">Status</div>
        <span style="display:inline-block;padding:3px 12px;border-radius:20px;font-size:11px;font-weight:700;
          background:${iss.status === 'returned' ? '#D1FAE5' : '#FEF3C7'};
          color:${iss.status === 'returned' ? '#065F46' : '#92400E'};
          border:1px solid ${iss.status === 'returned' ? '#A7F3D0' : '#FDE68A'};">
          ${(iss.status || 'issued').toUpperCase()}
        </span>
      </td>
      ${iss.returnDate ? `
      <td style="text-align:right;">
        <div style="font-size:10px;color:#7A5230;font-weight:700;text-transform:uppercase;margin-bottom:5px;">Expected Return</div>
        <div style="font-size:14px;font-weight:700;color:#D97706;">${DT(iss.returnDate)}</div>
      </td>` : ''}
    </tr>
  </table>

  ${iss.notes ? `
  <div style="background:#FFFBF0;border:1px solid #FDE68A;border-radius:8px;padding:12px 16px;margin-bottom:16px;">
    <div style="font-size:10px;color:#92400E;font-weight:700;text-transform:uppercase;margin-bottom:4px;">Notes</div>
    <div style="font-size:13px;color:#78350F;">${iss.notes}</div>
  </div>` : ''}

  <!-- SIGNATURES -->
  <div style="border-top:1px dashed #E8D5B0;padding-top:20px;margin-top:24px;">
    <table style="width:100%;border-collapse:collapse;">
      <tr>
        <td style="width:45%;text-align:center;">
          <div style="border-bottom:1px solid #C4956A;width:150px;margin:0 auto 6px;height:28px;"></div>
          <div style="font-size:11px;color:#7A5230;">Recipient Signature</div>
        </td>
        <td style="width:10%;"></td>
        <td style="width:45%;text-align:center;">
          <div style="border-bottom:1px solid #C4956A;width:150px;margin:0 auto 6px;height:28px;"></div>
          <div style="font-size:11px;color:#7A5230;">Authorised Signature</div>
        </td>
      </tr>
    </table>
  </div>

  <p style="text-align:center;margin-top:24px;font-size:11px;color:#C4956A;font-style:italic;">
    🕉️  Hare Krishna — Thank you for your devotion to spiritual literature
  </p>
</div>`;
}

/* ── Print in isolated popup window ───────────────────────────── */
function doPrint(iss: any) {
  const win = window.open('', '_blank', 'width=800,height=950,scrollbars=yes,resizable=yes');
  if (!win) { alert('Please allow pop-ups for this site to print.'); return; }
  win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8">
    <title>Receipt ${iss.receiptNo}</title>
    <style>
      *{box-sizing:border-box;margin:0;padding:0}
      body{background:#fff;font-family:'Segoe UI',Arial,sans-serif;}
      @media print{@page{margin:10mm} body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
    </style></head><body>
    ${receiptHTML(iss)}
    <script>window.onload=function(){setTimeout(function(){window.print();},500);}<\/script>
  </body></html>`);
  win.document.close();
}

/* ── Download PDF ─────────────────────────────────────────────── */
async function doPDF(iss: any) {
  const { default: jsPDF }    = await import('jspdf');
  const { default: autoTable } = await import('jspdf-autotable');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const L = 15, R = 195, W = R - L;
  let y = 16;

  const line = () => { doc.setDrawColor(255,107,0); doc.setLineWidth(.5); doc.line(L,y,R,y); y += 5; };

  // Header
  doc.setFont('helvetica','bold'); doc.setFontSize(22); doc.setTextColor(255,107,0);
  doc.text('GEETA SAHITYA', 105, y, { align:'center' }); y += 8;
  doc.setFont('helvetica','normal'); doc.setFontSize(10); doc.setTextColor(122,82,48);
  doc.text('Spiritual Literature Distribution Centre', 105, y, { align:'center' }); y += 5;
  doc.setFontSize(9); doc.setTextColor(196,149,106);
  doc.text('— ISSUANCE RECEIPT —', 105, y, { align:'center' }); y += 6;
  line();

  // Receipt no + date
  doc.setFont('helvetica','bold'); doc.setFontSize(12); doc.setTextColor(255,107,0);
  doc.text(`Receipt: ${iss.receiptNo || '—'}`, L, y);
  doc.setTextColor(26,10,0);
  doc.text(`Date: ${DT(iss.issuedDate)}`, R, y, { align:'right' }); y += 10;

  // Recipient
  const sec = (title: string) => {
    doc.setFillColor(245,236,216); doc.roundedRect(L, y, W, 7, 2, 2, 'F');
    doc.setFont('helvetica','bold'); doc.setFontSize(9); doc.setTextColor(92,58,30);
    doc.text(title, L+3, y+5); y += 10;
  };
  const row2 = (l1:string,v1:string,l2:string,v2:string) => {
    doc.setFont('helvetica','bold'); doc.setFontSize(9); doc.setTextColor(122,82,48);
    doc.text(l1+':', L, y);
    doc.setFont('helvetica','normal'); doc.setTextColor(26,10,0);
    doc.text(v1, L+32, y);
    if (l2) {
      doc.setFont('helvetica','bold'); doc.setTextColor(122,82,48);
      doc.text(l2+':', 115, y);
      doc.setFont('helvetica','normal'); doc.setTextColor(26,10,0);
      doc.text(v2, 115+32, y);
    }
    y += 6;
  };

  sec('RECIPIENT DETAILS');
  row2('Full Name', iss.issuerName||'—', 'Phone', iss.issuerPhone||'—');
  row2('Email', iss.issuerEmail||'—', `${iss.issuerIdType||'ID'} No.`, iss.issuerIdNo||'—');
  row2('Address', iss.issuerAddress||'—', '', '');
  y += 3;

  sec('ITEM DETAILS');
  autoTable(doc, {
    startY: y, margin:{ left:L, right:L-15 },
    head: [['Item Name','Category','Qty','Unit Price','Amount']],
    body: [[iss.item?.name||'—', iss.item?.category||'—', String(iss.quantity||0), INR(iss.item?.sellingPrice||0), INR(iss.totalAmount)]],
    styles:{ fontSize:9, cellPadding:4 },
    headStyles:{ fillColor:[245,236,216], textColor:[92,58,30], fontStyle:'bold' },
    bodyStyles:{ textColor:[26,10,0] },
  });
  y = (doc as any).lastAutoTable.finalY + 6;

  sec('PAYMENT SUMMARY');
  const bal = (iss.totalAmount||0)-(iss.discountAmount||0)-(iss.paidAmount||0);
  [['Subtotal', INR(iss.totalAmount)], ['Discount', `- ${INR(iss.discountAmount)}`], ['Amount Paid', INR(iss.paidAmount)],
    ...(bal>0 ? [['Balance Due', INR(bal)]] : [])
  ].forEach(([lbl,val],i) => {
    const isBold = lbl==='Amount Paid'; const isRed = lbl==='Balance Due';
    doc.setFont('helvetica', isBold||isRed ? 'bold':'normal');
    doc.setTextColor(isBold?255:isRed?220:92, isBold?107:isRed?38:58, isBold?0:isRed?38:30);
    doc.text(lbl+':', L+50, y); doc.text(val, R, y, { align:'right' }); y += 6;
  });
  y += 4;

  // Status
  doc.setFont('helvetica','bold'); doc.setFontSize(9); doc.setTextColor(92,58,30);
  doc.text('Status:', L, y);
  doc.setTextColor(iss.status==='returned'?6:146, iss.status==='returned'?95:64, iss.status==='returned'?70:14);
  doc.text((iss.status||'issued').toUpperCase(), L+20, y);
  if (iss.returnDate) {
    doc.setTextColor(92,58,30); doc.text('Return By:', 115, y);
    doc.setTextColor(217,119,6); doc.text(DT(iss.returnDate), R, y, { align:'right' });
  }
  y += 10;

  if (iss.notes) {
    doc.setFont('helvetica','normal'); doc.setFontSize(9); doc.setTextColor(120,53,15);
    const lines = doc.splitTextToSize(`Notes: ${iss.notes}`, W);
    doc.text(lines, L, y); y += lines.length*5+4;
  }

  // Signatures
  y += 8;
  doc.setDrawColor(196,149,106); doc.setLineWidth(.4);
  doc.line(L, y+10, L+55, y+10);
  doc.line(R-55, y+10, R, y+10);
  doc.setFont('helvetica','normal'); doc.setFontSize(8); doc.setTextColor(122,82,48);
  doc.text('Recipient Signature', L+27, y+16, { align:'center' });
  doc.text('Authorised Signature', R-27, y+16, { align:'center' });
  y += 26;

  doc.setFont('helvetica','italic'); doc.setFontSize(9); doc.setTextColor(196,149,106);
  doc.text('🕉  Hare Krishna — Thank you for your devotion', 105, y, { align:'center' });

  doc.save(`receipt-${iss.receiptNo||'receipt'}.pdf`);
}

/* ── Download Word (.docx) ────────────────────────────────────── */
async function doWord(iss: any) {
  const {
    Document, Packer, Paragraph, Table, TableRow, TableCell, TextRun,
    HeadingLevel, AlignmentType, WidthType, ShadingType, BorderStyle,
  } = await import('docx');
  const bal = (iss.totalAmount||0)-(iss.discountAmount||0)-(iss.paidAmount||0);

  const hCell = (t: string) => new TableCell({
    children:[new Paragraph({ children:[new TextRun({ text:t, bold:true, size:18, color:'5C3A1E' })] })],
    shading:{ type:ShadingType.SOLID, color:'F5ECD8' },
  });
  const dCell = (t: string, bold=false, color='1A0A00') => new TableCell({
    children:[new Paragraph({ children:[new TextRun({ text:t, size:18, bold, color })] })],
  });
  const kvRow = (k: string, v: string, k2='', v2='') => new TableRow({ children:[
    new TableCell({ width:{size:25,type:WidthType.PERCENTAGE}, children:[new Paragraph({ children:[new TextRun({ text:k, bold:true, size:18, color:'7A5230' })] })] }),
    new TableCell({ width:{size:25,type:WidthType.PERCENTAGE}, children:[new Paragraph({ children:[new TextRun({ text:v, size:18 })] })] }),
    new TableCell({ width:{size:25,type:WidthType.PERCENTAGE}, children:[new Paragraph({ children:[new TextRun({ text:k2, bold:true, size:18, color:'7A5230' })] })] }),
    new TableCell({ width:{size:25,type:WidthType.PERCENTAGE}, children:[new Paragraph({ children:[new TextRun({ text:v2, size:18 })] })] }),
  ]});
  const secHdr = (t: string) => new Paragraph({ children:[new TextRun({ text:t, bold:true, size:22, color:'FF6B00' })], spacing:{ before:240 } });

  const doc = new Document({ sections:[{ children:[
    new Paragraph({ text:'GEETA SAHITYA', heading:HeadingLevel.HEADING_1, alignment:AlignmentType.CENTER }),
    new Paragraph({ children:[new TextRun({ text:'Spiritual Literature Distribution Centre', size:20, color:'7A5230' })], alignment:AlignmentType.CENTER }),
    new Paragraph({ children:[new TextRun({ text:'ISSUANCE RECEIPT', size:18, bold:true, color:'C4956A' })], alignment:AlignmentType.CENTER }),
    new Paragraph({ text:'' }),
    new Paragraph({ children:[new TextRun({ text:`Receipt No: ${iss.receiptNo||''}   |   Date: ${DT(iss.issuedDate)}`, bold:true, size:22, color:'FF6B00' })] }),
    new Paragraph({ text:'' }),
    secHdr('RECIPIENT DETAILS'),
    new Table({ width:{size:100,type:WidthType.PERCENTAGE}, rows:[
      kvRow('Full Name', iss.issuerName||'—', 'Phone', iss.issuerPhone||'—'),
      kvRow('Email', iss.issuerEmail||'—', `${iss.issuerIdType||'ID'} No.`, iss.issuerIdNo||'—'),
      kvRow('Address', iss.issuerAddress||'—', '', ''),
    ]}),
    secHdr('ITEM DETAILS'),
    new Table({ width:{size:100,type:WidthType.PERCENTAGE}, rows:[
      new TableRow({ children:['Item Name','Category','Qty','Unit Price','Amount'].map(h=>hCell(h)) }),
      new TableRow({ children:[
        dCell(iss.item?.name||'—'), dCell(iss.item?.category||'—'),
        dCell(String(iss.quantity||0), true, 'FF6B00'),
        dCell(INR(iss.item?.sellingPrice||0)),
        dCell(INR(iss.totalAmount), true),
      ]}),
    ]}),
    secHdr('PAYMENT SUMMARY'),
    new Table({ width:{size:70,type:WidthType.PERCENTAGE}, rows:[
      ...(['Subtotal','Discount','Amount Paid'].map((l,i)=>new TableRow({ children:[
        new TableCell({ children:[new Paragraph({ children:[new TextRun({ text:l, bold:i===2, size:18, color:i===2?'FF6B00':'5C3A1E' })] })] }),
        new TableCell({ children:[new Paragraph({ children:[new TextRun({ text:[INR(iss.totalAmount),`- ${INR(iss.discountAmount)}`,INR(iss.paidAmount)][i], bold:i===2, size:18, color:i===2?'FF6B00':i===1?'DC2626':'1A0A00' })] })] }),
      ]}))),
      ...(bal>0?[new TableRow({ children:[
        new TableCell({ children:[new Paragraph({ children:[new TextRun({ text:'Balance Due', bold:true, size:18, color:'DC2626' })] })] }),
        new TableCell({ children:[new Paragraph({ children:[new TextRun({ text:INR(bal), bold:true, size:18, color:'DC2626' })] })] }),
      ]})]:[]),
    ]}),
    new Paragraph({ text:'' }),
    new Paragraph({ children:[new TextRun({ text:`Status: ${(iss.status||'issued').toUpperCase()}${iss.returnDate?`   |   Return By: ${DT(iss.returnDate)}`:''}`, bold:true, size:20 })] }),
    ...(iss.notes?[new Paragraph({ children:[new TextRun({ text:`Notes: ${iss.notes}`, size:18, italics:true, color:'78350F' })] })]:[]),
    new Paragraph({ text:'' }),
    new Paragraph({ children:[new TextRun({ text:'Recipient Signature: _______________________                Authorised Signature: _______________________', size:18, color:'7A5230' })] }),
    new Paragraph({ text:'' }),
    new Paragraph({ children:[new TextRun({ text:'🕉  Hare Krishna — Thank you for your devotion', size:18, italics:true, color:'C4956A' })], alignment:AlignmentType.CENTER }),
  ]}]});

  const blob = await Packer.toBlob(doc);
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement('a'), { href:url, download:`receipt-${iss.receiptNo||'receipt'}.docx` });
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* ── Component ────────────────────────────────────────────────── */
export default function Receipt({ issuance: iss, onClose }: Props) {
  const bal = (iss.totalAmount||0)-(iss.discountAmount||0)-(iss.paidAmount||0);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box modal-lg" onClick={e => e.stopPropagation()} style={{ maxWidth:'720px' }}>

        {/* ── Toolbar ── */}
        <div className="modal-head" style={{ gap:'8px' }}>
          <span style={{ fontWeight:800, color:'#1A0A00', fontSize:'15px' }}>🧾 Issuance Receipt</span>
          <div style={{ display:'flex', gap:'6px', alignItems:'center', flexWrap:'wrap' }}>
            <button className="btn-ghost" onClick={() => doPrint(iss)} style={{ fontSize:'12px', padding:'6px 12px' }}>
              <Printer size={13}/> Print
            </button>
            <button className="btn-ghost" onClick={() => doPDF(iss)} style={{ fontSize:'12px', padding:'6px 12px' }}>
              <FileText size={13}/> PDF
            </button>
            <button className="btn-ghost" onClick={() => doWord(iss)} style={{ fontSize:'12px', padding:'6px 12px' }}>
              <Download size={13}/> Word
            </button>
            <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color:'#7A5230', display:'flex', padding:'4px', borderRadius:'6px', marginLeft:'4px' }}>
              <X size={19}/>
            </button>
          </div>
        </div>

        {/* ── Receipt preview ── */}
        <div className="modal-body">

          {/* Header */}
          <div style={{ textAlign:'center', borderBottom:'3px solid #FF6B00', paddingBottom:'20px', marginBottom:'22px' }}>
            <div style={{ fontSize:'40px', marginBottom:'6px' }}>🕉️</div>
            <h2 style={{ fontSize:'22px', fontWeight:900, color:'#1A0A00', margin:0, letterSpacing:'-.3px' }}>Geeta Sahitya</h2>
            <p style={{ fontSize:'12px', color:'#7A5230', margin:'4px 0 0' }}>Spiritual Literature Distribution Centre</p>
            <p style={{ fontSize:'10px', color:'#C4956A', letterSpacing:'.1em', textTransform:'uppercase', margin:'3px 0 0' }}>— Issuance Receipt —</p>
          </div>

          {/* Receipt No & Date */}
          <div style={{ display:'flex', justifyContent:'space-between', background:'#FFF8F0', border:'1px solid #F0DEC0', borderRadius:'8px', padding:'13px 18px', marginBottom:'20px' }}>
            <div>
              <p style={{ fontSize:'10px', color:'#7A5230', fontWeight:700, textTransform:'uppercase', letterSpacing:'.07em', margin:0 }}>Receipt No.</p>
              <p style={{ fontSize:'22px', fontWeight:900, color:'#FF6B00', margin:'3px 0 0', letterSpacing:'-.3px' }}>{iss.receiptNo}</p>
            </div>
            <div style={{ textAlign:'right' }}>
              <p style={{ fontSize:'10px', color:'#7A5230', fontWeight:700, textTransform:'uppercase', letterSpacing:'.07em', margin:0 }}>Date Issued</p>
              <p style={{ fontSize:'15px', fontWeight:700, color:'#1A0A00', margin:'3px 0 0' }}>{DT(iss.issuedDate)}</p>
            </div>
          </div>

          {/* Recipient */}
          <div style={{ marginBottom:'20px' }}>
            <p style={{ fontSize:'11px', fontWeight:700, color:'#FF6B00', textTransform:'uppercase', letterSpacing:'.08em', borderBottom:'1px solid #F0DEC0', paddingBottom:'7px', marginBottom:'12px' }}>👤 Recipient Details</p>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px' }}>
              {[
                { l:'Full Name',                   v:iss.issuerName },
                { l:'Phone',                       v:iss.issuerPhone },
                { l:'Email',                       v:iss.issuerEmail||'—' },
                { l:`${iss.issuerIdType||'ID'} No.`,v:iss.issuerIdNo||'—' },
              ].map(({l,v})=>(
                <div key={l}>
                  <p style={{ fontSize:'10px', color:'#C4956A', fontWeight:600, textTransform:'uppercase', margin:0 }}>{l}</p>
                  <p style={{ fontSize:'14px', color:'#1A0A00', fontWeight:500, margin:'2px 0 0' }}>{v}</p>
                </div>
              ))}
              <div style={{ gridColumn:'1/-1' }}>
                <p style={{ fontSize:'10px', color:'#C4956A', fontWeight:600, textTransform:'uppercase', margin:0 }}>Address</p>
                <p style={{ fontSize:'14px', color:'#1A0A00', margin:'2px 0 0' }}>{iss.issuerAddress}</p>
              </div>
            </div>
          </div>

          {/* Item table */}
          <div style={{ marginBottom:'20px' }}>
            <p style={{ fontSize:'11px', fontWeight:700, color:'#FF6B00', textTransform:'uppercase', letterSpacing:'.08em', borderBottom:'1px solid #F0DEC0', paddingBottom:'7px', marginBottom:'12px' }}>📚 Item Details</p>
            <table style={{ width:'100%', borderCollapse:'collapse', border:'1px solid #E8D5B0' }}>
              <thead>
                <tr style={{ background:'#F5ECD8' }}>
                  {['Item Name','Category','Qty','Unit Price','Amount'].map(h=>(
                    <th key={h} style={{ padding:'9px 11px', fontSize:'10px', fontWeight:700, color:'#5C3A1E', textAlign:'left', textTransform:'uppercase', letterSpacing:'.05em', borderBottom:'1px solid #E8D5B0' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ padding:'11px', fontSize:'14px', fontWeight:600 }}>{iss.item?.name||'—'}</td>
                  <td style={{ padding:'11px', fontSize:'13px', color:'#5C3A1E' }}>{iss.item?.category||'—'}</td>
                  <td style={{ padding:'11px', fontSize:'14px', fontWeight:700, color:'#FF6B00', textAlign:'center' }}>{iss.quantity}</td>
                  <td style={{ padding:'11px', fontSize:'13px' }}>{INR(iss.item?.sellingPrice||0)}</td>
                  <td style={{ padding:'11px', fontSize:'14px', fontWeight:700 }}>{INR(iss.totalAmount)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Payment */}
          <div style={{ background:'#FFF8F0', border:'1px solid #F0DEC0', borderRadius:'8px', padding:'16px 20px', marginBottom:'20px' }}>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:'13px', color:'#5C3A1E', padding:'3px 0' }}>
              <span>Subtotal</span><span>{INR(iss.totalAmount)}</span>
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:'13px', color:'#DC2626', padding:'3px 0' }}>
              <span>Discount</span><span>- {INR(iss.discountAmount)}</span>
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:'17px', fontWeight:900, color:'#FF6B00', borderTop:'1px solid #E8D5B0', paddingTop:'10px', marginTop:'6px' }}>
              <span>Amount Paid</span><span>{INR(iss.paidAmount)}</span>
            </div>
            {bal > 0
              ? <div style={{ display:'flex', justifyContent:'space-between', fontSize:'13px', fontWeight:700, color:'#DC2626', padding:'4px 0 0' }}><span>Balance Due</span><span>{INR(bal)}</span></div>
              : <div style={{ fontSize:'12px', color:'#065F46', fontWeight:600, paddingTop:'4px' }}>✅ Fully Paid</div>
            }
          </div>

          {/* Status & return */}
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'14px', flexWrap:'wrap', gap:'10px' }}>
            <div>
              <p style={{ fontSize:'10px', color:'#7A5230', fontWeight:700, textTransform:'uppercase', margin:'0 0 5px' }}>Status</p>
              <span className={`badge badge-${iss.status}`}>{(iss.status||'issued').toUpperCase()}</span>
            </div>
            {iss.returnDate && (
              <div style={{ textAlign:'right' }}>
                <p style={{ fontSize:'10px', color:'#7A5230', fontWeight:700, textTransform:'uppercase', margin:'0 0 5px' }}>Expected Return</p>
                <p style={{ fontSize:'14px', fontWeight:700, color:'#D97706', margin:0 }}>{DT(iss.returnDate)}</p>
              </div>
            )}
          </div>

          {iss.notes && (
            <div style={{ background:'#FFFBF0', border:'1px solid #FDE68A', borderRadius:'8px', padding:'10px 14px', marginBottom:'14px' }}>
              <p style={{ fontSize:'10px', color:'#92400E', fontWeight:700, textTransform:'uppercase', margin:'0 0 3px' }}>Notes</p>
              <p style={{ fontSize:'13px', color:'#78350F', margin:0 }}>{iss.notes}</p>
            </div>
          )}

          {/* Signatures */}
          <div style={{ display:'flex', justifyContent:'space-between', marginTop:'28px', paddingTop:'18px', borderTop:'1px dashed #E8D5B0' }}>
            {['Recipient Signature','Authorised Signature'].map(lbl=>(
              <div key={lbl} style={{ textAlign:'center' }}>
                <div style={{ width:'140px', borderBottom:'1px solid #C4956A', marginBottom:'5px', height:'28px' }}/>
                <p style={{ fontSize:'11px', color:'#7A5230', margin:0 }}>{lbl}</p>
              </div>
            ))}
          </div>

          <p style={{ textAlign:'center', marginTop:'22px', fontSize:'11px', color:'#C4956A', fontStyle:'italic' }}>
            🕉️  Hare Krishna — Thank you for your devotion to spiritual literature
          </p>
        </div>
      </div>
    </div>
  );
}
