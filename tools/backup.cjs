'use strict'
// 只读取逐项列出的项目文件。文件夹中存在的其他内容不会自动进入仓库。
const fs=require('node:fs')
const path=require('node:path')
const manifest='tools/backup.json'
const sensitive=/(?:^|[\/._-])(?:private|secrets?|credentials?|passwords?|tokens?|backup[s]?_old|drafts?|exports?|notes?|logs?|cookies?|sessions?|node_modules|个人|私人|手记|备份|草稿|公开网页)(?:[\/._-]|$)/i

function paths(text){
 const names=JSON.parse(text)
 if(!Array.isArray(names)||!names.includes(manifest)||!names.includes('归墟之岸.html')||
    !names.includes('tools/build.cjs')||new Set(names.map(n=>String(n).toLowerCase())).size!==names.length)
  throw Error('请检查 tools/backup.json 文件清单是否完整、无重复。')
 for(const name of names){
  if(typeof name!=='string'||sensitive.test(name)||/[\r\n]/.test(name)||
    (!['.gitattributes','.gitignore','GitHub设置.json',manifest].includes(name)&&
     !/^(?:[\p{L}\d_-]+\/)*[\p{L}\d_-]+(?:[.-][\p{L}\d_-]+)*\.(?:html|js|cjs|mjs|css|cmd|md|ts|glsl|svg|txt)$/u.test(name)))
   throw Error('备份清单含不支持的文件名、私人目录或文件类型，请检查 tools/backup.json。')
 }
 return names
}
function read(root,name){
 let file=root
 for(const part of name.split('/')){
  file=path.join(file,part)
  const stat=fs.lstatSync(file,{throwIfNoEntry:false})
  if(!stat||stat.isSymbolicLink()||(file===path.join(root,name)?!stat.isFile()||stat.nlink!==1:!stat.isDirectory()))
   throw Error('文件不存在或是链接，请检查 '+name)
 }
 return fs.readFileSync(file)
}
function check(name,bytes){
 const text=new TextDecoder('utf-8',{fatal:true}).decode(bytes)
 if(/\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/.test(text)||/\x00|-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----|\b(?:gh[pousr]_|github_pat_|sb_secret_|sk-proj-|xox[baprs]-)[\w-]{16,}|\beyJ[\w-]{12,}\.[\w-]{8,}\.[\w-]+|https?:\/\/[^\s/@"'<>]+@|file:\/\/\/|[a-z]:\\+Users\\+/i.test(text)||
   /["']?(?:password|passwd|access_token|refresh_token|api[_-]?key|client_secret|service_role_key|authorization|token|secret)["']?\s*[:=]\s*["'][^'"\r\n]{5,}["']/i.test(text)||
   /"(?:visibility|privacy|status)"\s*:\s*"(?:private|draft|私人|草稿)"|"(?:private|isPrivate|isDraft)"\s*:\s*true/i.test(text))
  throw Error('疑似包含凭据、私人记录或本机路径，已阻止上传。请检查 '+name)
 if(name==='GitHub设置.json'&&Object.keys(JSON.parse(text)).sort().join(',')!=='branch,pagesBranch,repository')
  throw Error('GitHub设置.json 只能保存 repository、branch 和 pagesBranch。')
}
function snapshot(root){
 const list=read(root,manifest)
 const files=new Map()
 for(const name of paths(list.toString('utf8'))){
  const bytes=name===manifest?list:read(root,name)
  check(name,bytes)
  files.set(name,bytes)
 }
 // 检查新增模块是否漏列，绝不因自动发现而放宽上传范围。
 function inspect(folder){
  for(const item of fs.readdirSync(path.join(root,folder),{withFileTypes:true})){
   const name=folder+item.name
   if(item.name.startsWith('.')||sensitive.test(name)||item.isSymbolicLink())continue
   if(item.isDirectory())inspect(name+'/')
   if(item.isFile()&&/\.(?:[cm]?js|css|html|ts|glsl|cmd)$/i.test(name)&&!files.has(name))
    throw Error('有未登记的代码文件 '+name+'。请确认它可公开后加入 tools/backup.json，或将其移出项目目录。')
  }
 }
 inspect('')
 return files
}
function unchanged(root,files){
 for(const [name,bytes] of files)if(!bytes.equals(read(root,name)))
  throw Error('准备期间文件已更改，请重新运行。'+name)
}
module.exports={snapshot,unchanged,paths,check,manifest}
