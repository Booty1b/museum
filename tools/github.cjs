'use strict'
const path=require('node:path')
const {execFileSync,spawnSync}=require('node:child_process')

// Windows 的 ProxyServer 可以是统一端口，也可以按协议分组。
// 只识别本机 HTTP 代理，不接收凭据、远程服务器、PAC 或任意命令参数。
function loopbackProxy(value){
 const spec=value.includes('=') ? value.split(';').find(s=>/^\s*https\s*=/i.test(s)) : value
 const address=(spec||'').replace(/^\s*https\s*=/i,'').trim()
 const match=/^(?:http:\/\/)?(127\.0\.0\.1|localhost|\[::1\]):([1-9]\d{0,4})$/i.exec(address)
 if(!match||Number(match[2])>65535)return ''
 return 'http://'+match[1]+':'+match[2]
}

function windowsProxy(){
 if(process.platform!=='win32')return ''
 const reg=path.join(process.env.SystemRoot,'System32','reg.exe')
 const key='HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings'
 function read(name){
  const result=execFileSync(reg,['query',key,'/v',name],{encoding:'utf8',windowsHide:true,stdio:'pipe',timeout:3000})
  return result.match(new RegExp('^\\s*'+name+'\\s+REG_\\w+\\s+([^\\r\\n]+)','mi'))?.[1].trim()||''
 }
 try{return Number(read('ProxyEnable'))===1?loopbackProxy(read('ProxyServer')):''}
 catch{return ''}
}

function networkOptions(exe,cwd,env,url){
 const options=['-c','http.sslVerify=true','-c','http.'+url+'.sslVerify=true',
  '-c','http.lowSpeedLimit=100','-c','http.lowSpeedTime=45']
 // 先尊重已单独配置的 Git 代理（含显式空值）和环境代理。绝不输出代理口令。
 const configured=spawnSync(exe,['config','--get-urlmatch','http.proxy',url],{env,cwd,windowsHide:true,stdio:'ignore'})
 if(configured.status!==1&&configured.status!==0)throw Error('无法读取 Git 网络设置，已停止。')
 if(configured.status===0||Object.keys(env).some(k=>/^(https|all)_proxy$/i.test(k)&&env[k])){
  console.log('连接方式  沿用已有 Git 或环境代理设置。')
 }else{
  const proxy=windowsProxy()
  if(proxy){
   options.push('-c','http.proxy='+proxy)
   console.log('连接方式  Windows 已启用的本机代理 '+proxy+'（仅本次运行）')
  }else console.log('连接方式  Git 默认网络（未检测到已启用的 Windows 本机 HTTP 代理）。')
 }
 return options
}

function networkError(step,detail){
 const push=step==='push'
 const prefix=push?'推送未确认。':'读取分支失败，未推送。'
 let reason
 if(/certificate|self.signed|SEC_E_UNTRUSTED_ROOT|CERT_E_|0x80090325|SSL peer/i.test(detail))
  reason='HTTPS 证书校验失败。请确认本机代理已开启且可访问 GitHub，或换用可信网络后运行「推送诊断.cmd」。请保留证书校验。'
 else if(/407|could not resolve proxy|proxy connect|failed to connect to (127\.0\.0\.1|localhost|::1)/i.test(detail))
  reason='代理连接失败。请核对代理程序和 Windows 代理端口。'
 else if(/couldn't find remote ref/i.test(detail))
  reason='找不到指定分支，请核对 GitHub设置.json 中的 branch。'
 else if(/non-fast-forward|fetch first|stale info/i.test(detail))
  reason='远端有更新。请先核对最新首页，再重新运行发布器。'
 else if(/GH006|GH013|protected branch|repository rule/i.test(detail))
  reason='仓库规则限制了直接推送，请检查目标分支保护设置。'
 else if(/authentication|credential|username|password|access denied|repository not found|permission|403|401/i.test(detail))
  reason='请检查仓库名和 Git 凭据管理器中的 GitHub 账号是否具有'+(push?'写入':'读取')+'权限。'
 else if(/resolve host|connect|timeout|timed out|reset|curl |too slow|early eof|hang up|hung up/i.test(detail))
  reason='GitHub 连接中断或超时。请检查网络与代理，运行「推送诊断.cmd」核对远端首页。'
 else reason='请检查 GitHub 连接、仓库与分支设置。'
 return Error(prefix+reason)
}

module.exports={networkOptions,networkError,loopbackProxy}
