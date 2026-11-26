// Быстрая проверка после правок (без зависимостей): node tools/check.js
const fs=require('fs'),path=require('path'),cp=require('child_process');
const root=path.join(__dirname,'..'),jsDir=path.join(root,'www/js');
const files=fs.readdirSync(jsDir).filter(f=>f.endsWith('.js')).sort();
let bad=0;
// 1) синтаксис каждого файла
for(const f of files){try{cp.execFileSync(process.execPath,['--check',path.join(jsDir,f)],{stdio:'pipe'})}catch(e){bad++;console.log('✗ СИНТАКСИС',f+'\n'+String(e.stderr).split('\n').slice(0,4).join('\n'))}}
// 2) список <script> в index.html совпадает с файлами в js/
const html=fs.readFileSync(path.join(root,'www/index.html'),'utf8');
const tags=[...html.matchAll(/<script src="js\/([^"]+)"/g)].map(m=>m[1]);
for(const f of files)if(!tags.includes(f)){bad++;console.log('✗ нет <script> в index.html для',f)}
for(const t of tags)if(!files.includes(t)){bad++;console.log('✗ в index.html есть <script> без файла',t)}
if(tags.join()!==[...tags].sort().join()){console.log('! порядок <script> не по номерам — убедись, что это нарочно')}
// 3) повторные объявления function (в одном файле — ошибка: последняя победит из-за hoisting; в разных — это «патч», просто сообщаем)
const seen={};
for(const f of files){const inFile={};fs.readFileSync(path.join(jsDir,f),'utf8').split('\n').forEach(l=>{const m=l.match(/^(?:async )?function\s+([\w$]+)/);if(!m)return;const n=m[1];
  if(inFile[n]){bad++;console.log(`✗ функция ${n}() объявлена дважды в ${f} (первая версия мёртвая)`)}inFile[n]=1;(seen[n]??=[]).push(f)})}
const over=Object.entries(seen).filter(([n,v])=>v.length>1);
if(over.length)console.log('i переопределения между файлами (позднейший файл побеждает):',over.map(([n,v])=>n+'→'+v.join(' > ')).join('; '));
console.log(bad?`\nПРОБЛЕМ: ${bad}`:'\nOK: '+files.length+' файлов, синтаксис в порядке');
process.exit(bad?1:0);
