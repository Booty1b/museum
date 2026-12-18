'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {execFileSync}=require('node:child_process')

module.exports=function rehearse({tmp,files,bytes,git,commit,prepare,publish,tree,website,backup}){
 const dir=path.join(tmp,'本地 模拟仓库.git')
 fs.mkdirSync(dir)
 git(dir,['init','--quiet','--bare','--template=','-b','main'])
 const target={url:dir,branch:'main',pagesBranch:'gh-pages'}
 const old=new Map(files).set('README.md',Buffer.from('old'))
 function seed(name,content){
  const id=commit(dir,tree(dir,content),null,'seed')
  git(dir,['update-ref','refs/heads/'+name,id])
 }
 seed('main',old)
 seed('gh-pages',website(Buffer.from('old')))
 const head=name=>git(dir,['rev-parse',name])
 const run=()=>prepare(tmp,target,files,bytes)
 publish(run())
 assert.equal(head('main^{tree}'),tree(dir,files))
 assert.equal(head('gh-pages^{tree}'),tree(dir,website(bytes)))
 const before=[head('main'),head('gh-pages')]
 publish(run())
 assert.deepEqual([head('main'),head('gh-pages')],before)
 const copy=path.join(tmp,'恢复验证')
 git(tmp,['clone','--quiet','--template=','--single-branch','-b','main',dir,copy])
 assert.deepEqual(backup.snapshot(copy),files)
 execFileSync(process.execPath,[path.join(copy,'tools','build.cjs')],{cwd:copy,stdio:'pipe'})
 assert.ok(fs.readFileSync(path.join(copy,'公开网页','index.html')).equals(bytes))
 fs.writeFileSync(path.join(copy,'.env'),'local')
 fs.writeFileSync(path.join(copy,'private.json'),'{}')
 assert.deepEqual(backup.snapshot(copy),files)
 assert.throws(()=>backup.check('test.js',Buffer.from('gh'+'p_'+'x'.repeat(36))))
 assert.throws(()=>backup.paths(JSON.stringify([...files.keys(),'../outside.js'])))
 const plan=prepare(tmp,target,old,Buffer.from('different'))
 const newest=commit(dir,tree(dir,website(Buffer.from('racing update'))),before[1],'another editor')
 git(dir,['update-ref','refs/heads/gh-pages',newest])
 assert.throws(()=>publish(plan))
 assert.deepEqual([head('main'),head('gh-pages')],[before[0],newest])
 console.log('PASS 双分支更新、重复跳过、克隆重建、隐私检查、并发冲突整批拒绝。仅本地演练，未连接 GitHub。')
}
