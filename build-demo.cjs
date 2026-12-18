'use strict';

// Optional zero-dependency offline export. The source site needs no build step.
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname,file),'utf8');
const asset = file => {
  const mime = {'.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'}[path.extname(file)];
  if(!mime) throw new Error('Unrecognized asset '+file);
  return `data:${mime};base64,${fs.readFileSync(path.join(__dirname,file)).toString('base64')}`;
};
// Resolve diagram names when displaying them. This keeps previously saved
// workspace data portable between the source site and the offline export.
const diagramNames=fs.readdirSync(path.join(__dirname,'assets/diagrams'))
  .filter(f=>f.endsWith('.svg')).map(f=>'assets/diagrams/'+f);
const diagrams=Object.fromEntries(diagramNames.map(f=>[f,asset(f)]));
const scriptTags=[`<script>window.demoDiagrams=${JSON.stringify(diagrams)}</script>`];
const template=read('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,file)=>`<style>\n${read(file)}\n</style>`)
  .replace(/<script defer src="([^"]+)"><\/script>/g,(_,file)=>{
    const js=read(file).replace(/<\/script/gi,'<\\/script');
    scriptTags.push(`<script>\n// ${file}\n${js}\n</script>`);
    return '';
  });
const notices=['inter','thai','lucide'].map(key=>read(`assets/${key}-LICENSE.txt`)).join('\n\n');
const credits=`<template id="licenses"><pre>${notices.replaceAll('&','&amp;').replaceAll('<','&lt;')}</pre></template>`;
const output=template.replace('</body>',()=>`${credits}\n${scriptTags.join('\n')}\n</body>`)
  .replace(/assets\/[\w.-]+\.(?:svg|webp|woff2)/g,asset);
fs.mkdirSync(path.join(__dirname,'dist'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'dist','KnowledgeSpace.html'),output);
