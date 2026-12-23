const fs=require('fs'), path=require('path');
const base=path.resolve(process.argv[2]), outRoot=path.resolve(process.argv[3]);
function walk(d, cb){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name); if(e.isDirectory())walk(p,cb); else cb(p);}}
walk(base, (p)=>{
  if(!p.endsWith('.map')) return;
  let m; try{m=JSON.parse(fs.readFileSync(p,'utf8'));}catch{return;}
  if(!m.sources) return;
  const relMap=path.relative(base,p).split(path.sep); const pkg=relMap[0];
  m.sources.forEach((src,i)=>{
    let c=m.sourcesContent&&m.sourcesContent[i]; if(c==null) return;
    let rel=src.replace(/^webpack:\/\//,'');
    rel=rel.replace(/^(?:\.\.\/)+/,'');
    if(rel.startsWith('node_modules/')) return;
    rel=rel.replace(/[|:*?"<>]/g,'_').replace(/^\/+/,'');
    const dest=path.join(outRoot,pkg,rel);
    fs.mkdirSync(path.dirname(dest),{recursive:true});
    if(!fs.existsSync(dest)) fs.writeFileSync(dest,c);
  });
});
