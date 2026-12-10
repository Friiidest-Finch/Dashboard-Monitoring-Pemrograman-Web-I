// Server lokal untuk development. Di Vercel, /api berjalan sebagai Serverless Function.
const http = require("http");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "public");
const mime = { ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8", ".js":"application/javascript; charset=utf-8", ".json":"application/json; charset=utf-8", ".svg":"image/svg+xml" };
http.createServer((req,res)=>{
  if (req.url.startsWith("/api/health")) {
    res.writeHead(200, {"Content-Type":"application/json; charset=utf-8"});
    return res.end(JSON.stringify({status:"ok",app:"Sentinel Monitor",mode:"demo"}));
  }
  const pathname=decodeURIComponent((req.url||"/").split("?")[0]);
  const relative=pathname==="/"?"index.html":pathname.replace(/^\/+/,"");
  const target=path.normalize(path.join(root,relative));
  if(!target.startsWith(root)){res.writeHead(403);return res.end("Forbidden");}
  fs.readFile(target,(err,data)=>{
    if(err){res.writeHead(404,{"Content-Type":"text/plain; charset=utf-8"});return res.end("Not found");}
    res.writeHead(200,{"Content-Type":mime[path.extname(target)]||"application/octet-stream"});res.end(data);
  });
}).listen(process.env.PORT||3000,()=>console.log("Sentinel Monitor running on port "+(process.env.PORT||3000)));
