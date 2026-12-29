// Share the built student app only. The teacher and all other APIs stay local.
import { createServer, request } from 'node:http';
import { networkInterfaces } from 'node:os';
import { readFileSync, existsSync, writeFileSync, unlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('./dist/', import.meta.url));
const config = fileURLToPath(new URL('./public/classroom.local.json', import.meta.url));
const addresses = Object.values(networkInterfaces()).flat().filter(n => n.family === 'IPv4' &&
  /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(n.address));
const ip = process.argv[2] || addresses[0]?.address;
if (!addresses.some(n=>n.address===ip) || !existsSync(root+'index.html')) {
  throw Error('교실 네트워크 주소와 프론트엔드 빌드를 확인하세요.');
}
const origin = 'http://'+ip+':4180';
const server = createServer((req,res) => {
  const path = req.url.split('?')[0];
  const reject = () => { res.writeHead(404); res.end(); };
  if (req.headers.host !== ip+':4180') return reject();
  if (req.method === 'POST' && /^\/api\/arena\/\d{6}\/(join|state|answer|word)$/.test(path)) {
    if (req.headers.origin !== origin || !(Number(req.headers['content-length']) <= 2048)) return reject();
    const proxy = request({hostname:'127.0.0.1',port:8000,path,method:'POST',
      headers:{'content-type':'application/json'}}, response => {
      res.writeHead(response.statusCode,{'content-type':'application/json','cache-control':'no-store'});
      response.pipe(res);
    });
    proxy.on('error',()=>{res.writeHead(502);res.end();});
    return req.pipe(proxy);
  }
  const file = /^\/join(\/\d{6})?\/?$/.test(path) ? 'index.html' :
    /^\/(assets|fonts)\/[\w.-]+\.(js|css|woff2)$/.test(path) ? path.slice(1) : null;
  if (req.method !== 'GET' || !file || !existsSync(root+file)) return reject();
  const mime = {html:'text/html',js:'text/javascript',css:'text/css',woff2:'font/woff2'};
  res.writeHead(200,{'content-type':mime[file.split('.').pop()]});
  res.end(readFileSync(root+file));
});
server.listen(4180,ip,()=>{
  writeFileSync(config,JSON.stringify({origin}));
  console.log('학생 참가 주소 '+origin+'/join');
});
function stop() {
  if (existsSync(config)) unlinkSync(config);
  server.close();
}
process.on('SIGTERM',stop);
process.on('SIGINT',stop);

