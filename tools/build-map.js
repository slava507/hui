// Пересобирает автоиндекс в PROJECT_MAP.md (без зависимостей): node tools/build-map.js
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),jsDir=path.join(root,'www/js'),mapFile=path.join(root,'PROJECT_MAP.md');
const files=fs.readdirSync(jsDir).filter(f=>f.endsWith('.js')).sort();
let out='';
for(const f of files){
  const t=fs.readFileSync(path.join(jsDir,f),'utf8'),lines=t.split('\n');
  const fns=[],secs=[];
  lines.forEach((l,i)=>{
    let m=l.match(/^(?:async )?function\s+([\w$]+)/);if(m)fns.push(m[1]);
    m=l.match(/^\/\*\s*(.+?)\s*\*\/\s*$/);if(m)secs.push(m[1].replace(/^[-=\s]+|[-=\s]+$/g,''));
  });
  out+=`### js/${f} (${lines.length} стр., ${(t.length/1024).toFixed(0)} КБ)\n`;
  if(secs.length)out+=`Разделы: ${secs.join(' · ')}\n`;
  out+=`Функции: ${fns.length?fns.join(', '):'—'}\n\n`;
}
let md=fs.readFileSync(mapFile,'utf8');
const a='<!-- INDEX:START -->',b='<!-- INDEX:END -->';
md=md.replace(new RegExp(a+'[\\s\\S]*'+b),a+'\n'+out+b);
fs.writeFileSync(mapFile,md);console.log('PROJECT_MAP.md обновлён,',files.length,'файлов');
