// SPDX-License-Identifier: MIT
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';

const pages = new Map([
  ['/', 'index.html'], ['/index.html', 'index.html'], ['/style.css','style.css'],
  ...['tour.html','tour.mp4','house.jpg','room.jpg','routes.jpg','manifold.jpg'].map(file=>['/'+file,file]),
  ...['app','engine','models'].map(name=>['/'+name+'.js',name+'.js'])
]);
const types={html:'text/html',css:'text/css',js:'text/javascript',jpg:'image/jpeg',mp4:'video/mp4'};
const port=Number(process.env.PORT||4173);
createServer(async(req,res)=>{
  const path=pages.get(req.url.split('?')[0]);
  if(!path || req.method!=='GET'){res.writeHead(404);res.end();return}
  try {
    const data=await readFile(new URL(path,import.meta.url));
    res.writeHead(200,{'Content-Type':types[path.split('.').pop()],
      'Content-Security-Policy':"default-src 'self'; connect-src 'none'; frame-ancestors 'none'; object-src 'none'",
      'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'});
    res.end(data);
  }catch{res.writeHead(500);res.end('Missing application file')}
}).listen(port,'127.0.0.1',()=>console.log('Open http://127.0.0.1:'+port));
