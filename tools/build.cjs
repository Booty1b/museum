'use strict'
// 公开版只读指定的界面和美术源码，不遍历磁盘上的片库、手记或备份。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const root=path.join(__dirname,'..'),output=path.join(root,'公开网页')
const read=name=>{
 const file=path.join(root,name)
 if(!fs.lstatSync(file).isFile())throw Error('缺少普通文件 '+name)
 return fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'')
}
const source=new Set(['atlas.js','islands.js','stations.js','west.js','east.js','cinema.js','train.js','cape.js','signage.js','sky.js','rail.js','music-city.js','performers.js','score.js','listening.js','sea.js','journey.js','shore.js'])
const styles=new Set(['atlas.css','journey.css','listening.css'])
let index=read('归墟之岸.html')
index=index.replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,file)=>{
 if(!styles.delete(file))throw Error('未确认的样式 '+file)
 return '<style>\n'+read(file)+'\n</style>'
})
index=index.replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{
 if(!source.delete(file))throw Error('未确认的脚本 '+file)
 const text=read(file)
 new vm.Script(text,{filename:file})
 if(/<\/script/i.test(text))throw Error('请先转义内联标签 '+file)
 return '<script>\n'+text+'\n</script>'
})
if(source.size||styles.size)throw Error('缺少页面依赖 '+[...source,...styles].join(','))
function page(file,id,marker){
 const raw=read(file)
 if(!/^\s*<!doctype html>/i.test(raw)||!raw.includes(marker)||!/<\/html>\s*$/i.test(raw))throw Error('子页面不完整 '+file)
 if(/<script\s+src=|<link\s+rel="stylesheet"|[a-zA-Z]:\\\\Users\\\\|data:video\//i.test(raw))throw Error('子页面存在外部脚本、本地路径或内嵌视频 '+file)
 const payload=JSON.stringify(raw).replace(/</g,'\\u003c')
 if(JSON.parse(payload)!==raw)throw Error('子页校验失败')
 return '<script id="'+id+'" type="application/json">'+payload+'</script>'
}
const children=page('opening.html','embedded-opening','guixu:board')+page('cinema-room/index.html','embedded-cinema','guixu:leave-cinema')
index=index.replace('<body class="opening">',tag=>tag+children)
if(!index.includes('id="embedded-opening"')||!index.includes('id="embedded-cinema"')||index.includes('films.previous.json'))throw Error('公开页入口异常')
if(fs.existsSync(output)&&!fs.lstatSync(output).isDirectory())throw Error('请检查公开网页目录')
fs.mkdirSync(output,{recursive:true})
const file=path.join(output,'index.html')
const tmp=file+'.'+process.pid+'.tmp'
try{
 fs.writeFileSync(tmp,index,{flag:'wx'})
 fs.renameSync(tmp,file)
}finally{if(fs.existsSync(tmp))fs.unlinkSync(tmp)}
console.log('已生成独立网站，含序章、海上铁道、海图、爱乐之城与三首原创器乐曲和六部公开影片的资料。未读取个人歌曲、片库或手记。')
