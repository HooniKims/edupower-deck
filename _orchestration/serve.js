// 간단한 정적 서버 (Range 지원). 사용: node serve.js <root> <port>
const http=require("http"),fs=require("fs"),path=require("path");
const [root,port]=[path.resolve(process.argv[2]),+process.argv[3]];
const T={".html":"text/html; charset=utf-8",".js":"text/javascript",".css":"text/css",".png":"image/png",".jpg":"image/jpeg",".mp4":"video/mp4",".woff2":"font/woff2",".ttf":"font/ttf",".json":"application/json",".svg":"image/svg+xml",".webp":"image/webp"};
http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split("?")[0]));if(f.endsWith("/"))f+="index.html";
 fs.stat(f,(e,st)=>{if(e||!st.isFile()){r.writeHead(404);return r.end();}const h={"Content-Type":T[path.extname(f)]||"application/octet-stream","Accept-Ranges":"bytes","Cache-Control":"no-store"};
 const m=/bytes=(\d*)-(\d*)/.exec(q.headers.range||"");if(m){const s=m[1]?+m[1]:0,e2=m[2]?+m[2]:st.size-1;r.writeHead(206,{...h,"Content-Range":`bytes ${s}-${e2}/${st.size}`,"Content-Length":e2-s+1});fs.createReadStream(f,{start:s,end:e2}).pipe(r);}
 else{r.writeHead(200,{...h,"Content-Length":st.size});fs.createReadStream(f).pipe(r);}});}).listen(port,"127.0.0.1");
