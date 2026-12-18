'use strict'
// 从同一批输入构建源码备份和独立网页。只在隔离的临时 Git 仓库操作。
const fs=require('node:fs')
const os=require('node:os')
const path=require('node:path')
const {execFileSync}=require('node:child_process')
const {networkOptions,networkError}=require('./github.cjs')
const {createInterface}=require('node:readline/promises')

const root=path.dirname(__dirname)
const output=path.join(root,'公开网页')
const file=path.join(output,'index.html')
const settings=path.join(root,'GitHub设置.json')
const tempBase=path.resolve(os.tmpdir())
let gitExe

function config(){
 let data
 try{data=JSON.parse(fs.readFileSync(settings,'utf8').replace(/^\uFEFF/,''))}
 catch{throw Error('无法读取 GitHub设置.json。请按 UTF-8 保存有效的 JSON。')}
 const {repository,branch,pagesBranch}=data||{}
 if(typeof repository!=='string'||!/^[A-Za-z0-9][A-Za-z0-9-]*\/[A-Za-z0-9_.-]+$/.test(repository)||
   /\/(\.|\.\.)$|\.git$/i.test(repository))throw Error('GitHub设置.json 的 repository 请填写 用户名/仓库名，不含网址、.git 或令牌。')
 for(const name of [branch,pagesBranch]){
  if(typeof name!=='string'||!/^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(name))
   throw Error('请检查 GitHub设置.json 中的 branch、pagesBranch。')
 }
 if(branch.toLowerCase()===pagesBranch.toLowerCase())throw Error('源码与网站必须使用不同分支。')
 return {repository,url:'https://github.com/'+repository+'.git',branch,pagesBranch}
}

function checkOutput(){
 for(const [target,dir] of [[output,true],[file,false]]){
  const stat=fs.lstatSync(target,{throwIfNoEntry:false})
  if(!stat)continue
  if(stat.isSymbolicLink()||(dir?!stat.isDirectory():!stat.isFile()||stat.nlink!==1))
   throw Error('公开网页必须是普通文件夹，index.html 必须是独立文件。请检查链接或目录冲突。')
 }
}
function build(){
 const source=path.join(__dirname,'build.cjs')
 if(!fs.existsSync(source))throw Error('缺少 tools/build.cjs，无法生成公开版。')
 checkOutput()
 const previous=fs.statSync(file,{throwIfNoEntry:false,bigint:true})
 try{execFileSync(process.execPath,[source],{cwd:root,stdio:'inherit',windowsHide:true})}
 catch{throw Error('本次生成失败，已停止。不会发布上次的网页。')}
 checkOutput()
 const latest=fs.statSync(file,{throwIfNoEntry:false,bigint:true})
 if(!latest||previous&&latest.ino===previous.ino&&latest.ctimeNs===previous.ctimeNs&&latest.mtimeNs===previous.mtimeNs)
  throw Error('构建没有生成新的公开网页/index.html，已停止。')
 const bytes=fs.readFileSync(file)
 const html=new TextDecoder('utf-8',{fatal:true}).decode(bytes)
 if(!/^\s*<!doctype\s+html\s*>/i.test(html)||!/<\/html>\s*$/i.test(html))
  throw Error('公开版不是完整的 HTML 页面，已停止。')
 // 只做最后的异常拦截。私人内容的剔除由公开版构建器负责。
 if(/"(?:visibility|privacy|status)"\s*:\s*"(?:private|draft|私人|草稿)"|"(?:private|isPrivate|isDraft)"\s*:\s*true/i.test(html))
  throw Error('公开版中出现私人或草稿记录标记，已停止。请检查构建内容。')
 if(/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\b(?:gh[pousr]_|github_pat_|sb_secret_)[\w-]{20,}|(?:src|href)\s*=\s*["']file:\/\//i.test(html))
  throw Error('公开版疑似含凭据或本机文件链接，已停止。请检查构建内容。')
 console.log('本次公开版 '+file+' （'+(bytes.length/1048576).toFixed(2)+' MiB）')
 return bytes
}

function findGit(){
 for(const exe of [process.platform==='win32'?'git.exe':'git',
   path.join(os.homedir(),'.cache','codex-runtimes','codex-primary-runtime','dependencies','native','git','cmd','git.exe')]){
  try{execFileSync(exe,['--version'],{windowsHide:true,stdio:'ignore'});return exe}catch{}
 }
 throw Error('没有找到 Git。请安装 Git for Windows，随后重新打开此窗口。')
}
function gitEnvironment(){
 const env={...process.env}
 // 避免从另一仓库的终端或钩子启动时使用其索引、对象库或工作区。
 for(const k of Object.keys(env)){
  if(/^GIT_(?:DIR|WORK_TREE|INDEX_FILE|COMMON_DIR|OBJECT_DIRECTORY|ALTERNATE_OBJECT_DIRECTORIES|NAMESPACE|QUARANTINE_PATH|CONFIG.*|AUTHOR_.*|COMMITTER_.*)$/i.test(k))delete env[k]
 }
 const local=process.argv[2]==='--test'
 env.GIT_ALLOW_PROTOCOL=local?'file':'https'
 if(local){
  env.GIT_CONFIG_NOSYSTEM='1'
  env.GIT_CONFIG_GLOBAL=process.platform==='win32'?'NUL':'/dev/null'
 }
 for(const name of Object.keys(env))if(/^GIT_SSL_NO_VERIFY$/i.test(name))delete env[name]
 if(process.argv[2]==='--doctor'){
  env.GIT_TERMINAL_PROMPT='0'
  env.GCM_INTERACTIVE='Never'
 }
 return env
}
function git(cwd,args,input,connection=[]){
 const env=gitEnvironment()
 const remote=['fetch','push','ls-remote'].includes(args[0])
 const options=['-c','core.hooksPath='+path.join(cwd,'disabled-hooks'),'-c','commit.gpgSign=false',
  '-c','core.quotePath=false','-c','http.postBuffer=33554432',
  '-c','push.followTags=false','-c','fetch.recurseSubmodules=false','-c','push.recurseSubmodules=no']
 try{
  return execFileSync(gitExe,options.concat(connection,args),{cwd,input,env,encoding:'utf8',windowsHide:true,
   stdio:['pipe','pipe',remote?'pipe':'inherit']}).trim()
 }catch(error){
  if(remote)throw networkError(args[0],String(error.stderr||error.message))
  if(args[0]==='check-ref-format')throw Error('分支名无效，请检查 GitHub设置.json。')
  throw Error('Git 操作未完成，请查看上方信息。')
 }
}
function commit(dir,tree,parent,message){
 const args=['-c','user.name=Guixu Publisher','-c','user.email=publisher@guixu.invalid','commit-tree',tree]
 if(parent)args.push('-p',parent)
 return git(dir,args.concat(['-m',message]))
}
// 初次迁移只接受已核对的旧树，防止把别的仓库当成旧版清空。
const legacy='8ea3d65d35f74d19f127d0b9a4530d5f11a4431c'
const backup=require('./backup.cjs')
const hash=bytes=>require('node:crypto').createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')
function website(bytes){
 return new Map([['index.html',bytes],['.nojekyll',Buffer.alloc(0)],['guixu-release.txt',Buffer.from(hash(bytes)+'\n')]])
}
function tree(dir,files){
 git(dir,['read-tree','--empty'])
 // 通过一次 Git 调用写入整批快照，避免 Windows 为每个小文件启动进程。
 const scratch=fs.mkdtempSync(path.join(dir,'data-'))
 const batch=Array.from(files,([name,bytes],n)=>{
  const file=path.join(scratch,String(n))
  fs.writeFileSync(file,bytes,{flag:'wx'})
  return {name,bytes,file:path.basename(scratch)+'/'+n}
 })
 const ids=git(dir,['hash-object','-w','--no-filters','--stdin-paths'],batch.map(p=>p.file+'\n').join('')).split(/\r?\n/)
 const entries=batch.map(({name,bytes},i)=>{
  if(ids[i]!==hash(bytes))throw Error('Git 文件字节校验失败。'+name)
  return '100644 '+ids[i]+'\t'+name+'\0'
 })
 git(dir,['update-index','-z','--index-info'],entries.join(''))
 return git(dir,['write-tree'])
}
function checkOwned(dir,parent,isSite,initial){
 if(initial)return
 const names=git(dir,['ls-tree','-r','--name-only',parent]).split('\n')
 const expected=isSite?Array.from(website(Buffer.alloc(0)).keys()):backup.paths(git(dir,['show',parent+':'+backup.manifest]))
 if(names.length!==expected.length||names.some(n=>!expected.includes(n)))
  throw Error('远端存在未纳入管理的文件。请先核对仓库，未覆盖远端内容。')
 if(isSite&&git(dir,['show',parent+':guixu-release.txt'])!==git(dir,['rev-parse',parent+':index.html']))
  throw Error('网站分支的首页和校验文件不一致，请先检查远端更新。')
}
function prepare(tmp,target,files,bytes){
 const {url,branch,pagesBranch}=target
 const dir=fs.mkdtempSync(path.join(tmp,'stage-'))
 const names=[branch,pagesBranch], refs=names.map(n=>'refs/heads/'+n)
 git(dir,['init','--quiet','--template=','--object-format=sha1'])
 for(const ref of refs)git(dir,['check-ref-format',ref])
 git(dir,['remote','add','origin',url])
 for(const push of [[],['--push']]){
  if(git(dir,['remote','get-url','--all',...push,'origin'])!==url)
   throw Error('本机 Git 配置改写了目标仓库地址，已停止。')
 }
 const connection=process.argv[2]==='--test'?[]:networkOptions(gitExe,dir,gitEnvironment(),url)
 console.log('正在读取源码和网站分支…')
 git(dir,['fetch','--quiet','--depth=1','--no-tags','origin',...refs.map((ref,i)=>ref+':refs/guixu/branch'+i)],undefined,connection)
 const parents=refs.map((_,i)=>git(dir,['rev-parse','--verify','refs/guixu/branch'+i+'^{commit}']))
 const migrate=target.repository==='Booty1b/museum'&&parents[0]===legacy&&parents[1]==='e66a8ac8dc22d9809ed2818eb78dcb7be9ad0cc4'
 const plans=[files,website(bytes)].map((content,i)=>{
  const parent=parents[i]
  checkOwned(dir,parent,i===1,i===0&&migrate)
  const id=tree(dir,content)
  const changes=git(dir,['diff','--no-ext-diff','--no-textconv','--no-renames','--name-status',parent,id,'--'])
  console.log('\n'+names[i]+'  '+parent.slice(0,10)+'   '+(changes?'变更如下\n'+changes:'内容一致'))
  return {name:names[i],ref:refs[i],parent,id,changes,subject:i?'更新归墟之岸网站':'备份归墟之岸项目源码'}
 })
 return {dir,plans,connection}
}
function publish({dir,plans,connection}){
 const updates=plans.filter(item=>item.changes)
 if(!updates.length){console.log('源码和网站均无变化，已跳过提交和推送。');return}
 for(const item of updates)item.next=commit(dir,item.id,item.parent,item.subject)
 console.log('正在推送 '+updates.map(p=>p.name).join(' 和 ')+'…')
 git(dir,['push','--atomic','--no-follow-tags','origin',...updates.map(p=>p.next+':'+p.ref)],undefined,connection)
 let heads
 try{heads=git(dir,['ls-remote','--refs','origin',...plans.map(p=>p.ref)],undefined,connection).split('\n')}
 catch{throw Error('Git 已接受推送，但回读失败。请运行「推送诊断.cmd」核对两条分支。')}
 for(const p of plans){
  const expected=p.next||p.parent
  if(!heads.includes(expected+'\t'+p.ref))throw Error('远端提交已变化，请用「推送诊断.cmd」重新核对。')
  console.log('已核对 '+p.name+'  '+expected.slice(0,10)+(p.next?'  已更新':'  无变化'))
 }
 if(updates.some(p=>p===plans[1]))console.log('网站分支已更新。GitHub Pages 部署需稍等片刻。')
}

async function main(){
 const mode=process.argv[2]
 if(!['--preview','--test','--doctor','--push'].includes(mode))throw Error('请使用 --preview 预览、--test 本地演练、--doctor 只读诊断或 --push 发布。')
 if(mode==='--preview'){build();return}
 const files=backup.snapshot(root)
 const target=config()
 const bytes=build()
 backup.unchanged(root,files)
 gitExe=findGit()
 const tmp=fs.mkdtempSync(path.join(tempBase,'guixu-release-'))
 try{
  if(mode==='--test'){
   require('./rehearse.cjs')({tmp,files,bytes,git,commit,prepare,publish,tree,website,backup})
   return
  }
  console.log('目标 '+target.url+'\n源码 '+target.branch+'  共 '+files.size+' 个文件\n网站 '+target.pagesBranch)
  console.log('A 新增    M 修改    D 从新版本移除，历史提交保留')
  const plan=prepare(tmp,target,files,bytes)
  if(mode==='--doctor'){
   console.log('诊断完成。未提交或上传，未测试写入权限。')
   return
  }
  if(!plan.plans.some(p=>p.changes)){publish(plan);return}
  if(!process.stdin.isTTY)throw Error('请通过一键推送窗口确认，未上传。')
  console.log('\n公开仓库中的源码可被下载。请核对目标、变更和公开范围。')
  const prompt=createInterface({input:process.stdin,output:process.stdout})
  let answer
  try{answer=await prompt.question('输入 Y 并按回车发布，其他输入取消 > ')}finally{prompt.close()}
  if(answer.trim().toUpperCase()!=='Y'){console.log('已取消，没有上传。');return}
  backup.unchanged(root,files)
  publish(plan)
  console.log('网站 https://'+target.repository.split('/')[0].toLowerCase()+'.github.io/'+target.repository.split('/')[1]+'/')
 }finally{
  if(path.dirname(tmp)===tempBase&&/^guixu-release-[a-zA-Z0-9]{6}$/.test(path.basename(tmp)))
   fs.rmSync(tmp,{recursive:true,force:true,maxRetries:3,retryDelay:150})
 }
}
main().catch(err=>{console.error('操作停止。'+err.message);process.exitCode=1})
