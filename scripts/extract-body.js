const fs=require('fs');
const [inp,out]=process.argv.slice(2);
let s=fs.readFileSync(inp,'utf8');
const body=s.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]||s;
fs.writeFileSync(out,body);
console.log(body.length);
