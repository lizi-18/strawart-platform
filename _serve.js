const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2],port=Number(process.argv[3]||8080);
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.gif':'image/gif','.svg':'image/svg+xml','.md':'text/plain; charset=utf-8'};
const SIZES={s:89,m:159,l:289,xl:520}, FRAMES={none:0,wood:35,float:55};
function send(res,code,obj){
  const body=JSON.stringify(obj);
  res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Cache-Control':'no-store'});
  res.end(body);
}
http.createServer((req,res)=>{
  const url=req.url.split('?')[0];
  let p=decodeURIComponent(url);
  if(req.method==='OPTIONS'){ return send(res,204,{}); }
  // POST /api/quote —— 实时报价
  if(p==='/api/quote' && req.method==='POST'){
    let buf='';
    req.on('data',c=>{ buf+=c; if(buf.length>1e6) req.destroy(); });
    req.on('end',()=>{
      let b={}; try{ b=JSON.parse(buf||'{}'); }catch(e){ return send(res,400,{error:'invalid_json'}); }
      const size=b.size||'m', frame=b.frame||'none', qty=Math.max(1,Math.min(9999,parseInt(b.qty,10)||1));
      if(!(size in SIZES)) return send(res,400,{error:'bad_size',allowed:Object.keys(SIZES)});
      if(!(frame in FRAMES)) return send(res,400,{error:'bad_frame',allowed:Object.keys(FRAMES)});
      const unit=SIZES[size]+FRAMES[frame]+(b.gift?12:0);
      const gross=unit*qty;
      const rate=qty>=50?0.15:(qty>=10?0.08:0);
      const disc=gross*rate, sub=gross-disc, ddp=Math.round(sub*0.12*100)/100;
      send(res,200,{currency:'USD',unit,gross,discount:disc,rate,subtotal:sub,ddp,total:sub+ddp,perUnit:(sub+ddp)/qty,leadTime:'7-15 days'});
    });
    return;
  }
  // POST /api/inquiry —— 询价（演示，只回显不落库）
  if(p==='/api/inquiry' && req.method==='POST'){
    let buf='';
    req.on('data',c=>{ buf+=c; });
    req.on('end',()=>{
      let b={}; try{ b=JSON.parse(buf||'{}'); }catch(e){ return send(res,400,{error:'invalid_json'}); }
      if(!b.name||!b.email) return send(res,422,{error:'missing_fields',required:['name','email']});
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(b.email)) return send(res,422,{error:'bad_email'});
      send(res,201,{ok:true,ticket:'INQ-'+Date.now().toString(36).toUpperCase(),replyWithin:'24h',echo:{name:b.name,qty:b.qty||null,note:b.note||null}});
    });
    return;
  }
  if(p==='/')p='/index.html';
  const f=path.join(root,p);
  if(!f.startsWith(root)){res.writeHead(403);return res.end('forbidden');}
  fs.readFile(f,(e,buf)=>{
    if(e){res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});return res.end('404 '+p);}
    res.writeHead(200,{'Content-Type':mime[path.extname(f).toLowerCase()]||'application/octet-stream','Cache-Control':'no-store'});
    res.end(buf);
  });
}).listen(port,'127.0.0.1',()=>console.log('ok'));
