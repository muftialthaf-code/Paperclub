import React,{useEffect,useState}from'react';
import QRCode from'qrcode';
/** A QR code that is always black on white, so every camera can read it. */
export default function QrImage({text,label}:{text:string,label:string}){
 const[src,setSrc]=useState('');
 useEffect(()=>{let live=true;QRCode.toDataURL(text,{margin:2,width:360,errorCorrectionLevel:'M',color:{dark:'#000000',light:'#ffffff'}}).then(u=>{if(live)setSrc(u)}).catch(()=>{});return()=>{live=false}},[text]);
 return<div className="lo-qr">{src?<img src={src} alt={label} width={260} height={260}/>:<div className="lo-qr-wait" role="status">Making the code…</div>}</div>;
}
