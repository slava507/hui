// Делает www/files.json: версия сборки + список js по номерам. Запускается в GitHub Actions и вручную: node tools/make-manifest.js
const fs=require('fs'),path=require('path'),cp=require('child_process');
const root=path.join(__dirname,'..'),www=path.join(root,'www');
let v=0;try{v=+cp.execSync('git log -1 --format=%ct',{cwd:root,stdio:['ignore','pipe','ignore']}).toString().trim()}catch(e){}
if(!v)v=Math.floor(Date.now()/1000);
const IGN=['36-cloud.js'];// старое имя файла облака, в v5+ это 39-cloud.js
const js=fs.readdirSync(path.join(www,'js')).filter(f=>f.endsWith('.js')&&!IGN.includes(f)).sort();
fs.writeFileSync(path.join(www,'files.json'),JSON.stringify({v,js,css:['css/base.css']}));
console.log('files.json: версия',v,'· js:',js.length);
