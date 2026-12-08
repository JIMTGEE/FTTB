/* QR page (QR encoder is bundled locally: assets/js/vendor/qrcode.js) */
const QRS=[['Home',''],['News','news'],['Live scores','live'],['Games','games'],['Stars','stars'],['Stories','stories']];
let qrSel='Home',qrSvg='';
const qrUrl=()=>{const id=QRS.find(x=>x[0]===qrSel)[1];return CONFIG.siteUrl+(id?'/#'+id:'/')};
const qrMake=cell=>{const q=qrcode(0,'M');q.addData(qrUrl());q.make();return q.createSvgTag({cellSize:cell,margin:4,scalable:cell===0}).replace(/(<svg[^>]*>)/,'$1<rect width="100%" height="100%" fill="#fff"/>')};
const dl=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2e3)};
const qrName=()=>'fttb-'+qrSel.toLowerCase().replace(/\W+/g,'-')+'-qr';
function drawQR(){
 chips($('#qrChips'),QRS.map(x=>x[0]),qrSel,s=>{qrSel=s;drawQR()});
 try{const q=qrcode(0,'M');q.addData(qrUrl());q.make();qrSvg=q.createSvgTag({cellSize:16,margin:4}).replace(/(<svg[^>]*>)/,'$1<rect width="100%" height="100%" fill="#fff"/>');
  $('#qrBox').innerHTML=qrSvg.replace(/ width="\d+px" height="\d+px"/,' role="img" aria-label="QR code for '+esc(qrSel)+'"');
 }catch{$('#qrBox').innerHTML=fail('Unable to create the QR code.')}
 $('#qrUrl').textContent=qrUrl();
 const u=encodeURIComponent(qrUrl()),t=encodeURIComponent('FTTB – Football To The Best');
 $('#shareRow').innerHTML=[['WhatsApp','https://wa.me/?text='+t+'%20'+u],['Facebook','https://www.facebook.com/sharer/sharer.php?u='+u],['Telegram','https://t.me/share/url?url='+u+'&text='+t],['X','https://twitter.com/intent/tweet?url='+u+'&text='+t]].map(([n,h])=>`<a class="btn alt" href="${h}" target="_blank" rel="noopener">${n}</a>`).join('')+(navigator.share?'<button class="alt" id="nShare">Share…</button>':'');
}
$('#dlSvg').onclick=()=>dl(new Blob([qrSvg],{type:'image/svg+xml'}),qrName()+'.svg');
$('#dlPng').onclick=()=>{const img=new Image();img.onload=()=>{const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1024,1024);x.drawImage(img,0,0,1024,1024);c.toBlob(b=>dl(b,qrName()+'.png'))};img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(qrSvg)};
$('#dlPdf').onclick=()=>{toast('Choose “Save as PDF” in the print window.');print()};
$('#shareRow').onclick=e=>{if(e.target.id==='nShare')navigator.share({title:'FTTB',text:'FTTB – Football To The Best',url:qrUrl()}).catch(()=>{})};
HOOKS.qr=async()=>{await need('vendor/qrcode');drawQR()};
