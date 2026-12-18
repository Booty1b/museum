'use strict'
// 乐队、私人唱片和序章互不借用音频节点。私人唱片只存在当前浏览器。
function createListening(onClose){
 const $=s=>document.getElementById(s)
 const player=document.createElement('section')
 player.id='player';player.hidden=true;player.setAttribute('aria-label','爱乐之城音乐播放器')
 const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
 const button=(id,d,label,caption='')=>'<button type="button" id="'+id+'" title="'+label+'" aria-label="'+label+'">'+icon(d)+caption+'</button>'
 const start='M7 4 20 12 7 20Z',pause='M6.5 5H10V19H6.5ZM14 5H17.5V19H14Z'
 const skies=[['晴天','M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.3 1.3m11.4 11.4L19 19M5 19l1.3-1.3M17.7 6.3 19 5M7 12a5 5 0 1 0 10 0 5 5 0 0 0-10 0'],
  ['暮色','M2 16h20M6 20h12M6 16a6 6 0 0 1 12 0M12 3v3M3 8l2 2M21 8l-2 2'],
  ['落雨','M5 15a4 4 0 0 1 1-8 6 6 0 0 1 11.5 1A3.5 3.5 0 0 1 19 15M9 14l-2 5m7-5-2 6m6-3-1 3'],
  ['夜色','M20 15A9 9 0 0 1 10 3 9.3 9.3 0 1 0 20 15ZM17 3v5M14.5 5.5h5']]
 player.innerHTML=
 '<div id="songShelf" hidden><div class="songHead"><strong>我的歌单</strong>'+
 button('addSong','M12 5v14M5 12h14','添加本地歌曲','添加歌曲')+
 '<input type="file" id="songFiles" accept="audio/*,.mp3,.m4a,.ogg,.wav,.flac,.aac" multiple hidden></div>'+
 '<div id="songList"></div><div class="songFoot">'+
 button('loopSong','M3 11V8a2 2 0 0 1 2-2h15l-3-3m3 3-3 3M21 13v3a2 2 0 0 1-2 2H4l3 3m-3-3 3-3','切换循环方式','<span>列表循环</span>')+
 '<label for="songVolume">音量</label><input type="range" min="0" max="100" value="62" id="songVolume"></div>'+
 '<div class="songHelp">添加的歌曲仅存于此浏览器，也可拖入音频文件。</div></div>'+
 '<div id="songNotice" role="status" hidden></div>'+
 '<div class="record" aria-hidden="true"></div>'+
 '<div class="recordName"><div id="songName"></div><div id="songArtist"></div></div>'+
 '<div class="transport">'+button('previousSong','M5 5v14M19 5 8 12l11 7Z','上一首')+
 button('playSong',start,'播放')+button('nextSong','M19 5v14M5 5l11 7-11 7Z','下一首')+'</div>'+
 '<div class="barActions">'+button('pickSong','M3 6h18M3 12h10M3 18h7M18 18v-6l3 1M18 18a2.5 2 0 1 1-5 0 2.5 2 0 1 1 5 0','歌单与音量','歌单')+
 button('exitPlayer','M5 5l14 14M19 5 5 19','合上播放器，回到海湾')+'</div>'+
 '<div class="songTime"><span id="songAt"></span><input type="range" id="positionSong" aria-label="歌曲进度" min="0" step=".1" value="0"><span id="songLength"></span></div>'+
 '<div class="skies" role="group" aria-label="选择晴雨与光线">'+skies.map(([label,d],i)=>button('sky'+i,d,label,'<span>'+label+'</span>')).join('')+'</div>'
 $('desk').append(player)
 const shelf=$('songShelf'),pick=$('pickSong'),progress=$('positionSong'),volume=$('songVolume'),play=$('playSong')
 const tracks=cityTracks.map((d,index)=>({...d,index}))
 let selected=tracks[0],sky=1,repeat=false,noticeTimer,scrubbing=false
 let context,output,sourceURL,stopScore,startedAt,playing=false,mark=0,run=0,clock
 const media=new Audio()
 media.preload='auto'
 function weather(n){
  sky=n
  skies.forEach((_,i)=>$('sky'+i).setAttribute('aria-pressed',String(n===i)))
 }
 skies.forEach((_,i)=>$('sky'+i).onclick=()=>weather(i));weather(sky)
 const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
 const gain=()=>Number(volume.value)/100
 const elapsed=()=>!playing?mark:selected.file?media.currentTime:Math.max(0,context.currentTime-startedAt)
 function meter(el){el.style.setProperty('--fill',100*el.value/el.max+'%')}
 function soundLevel(){
  media.volume=gain()
  if(output)output.gain.setTargetAtTime(gain(),context.currentTime,.024)
  meter(volume)
 }
 volume.oninput=soundLevel;soundLevel()
 function notify(s){
  clearTimeout(noticeTimer);$('songNotice').textContent=s;$('songNotice').hidden=false
  noticeTimer=setTimeout(()=>$('songNotice').hidden=true,4700)
 }
 function setShelf(value){
  shelf.hidden=!value;pick.setAttribute('aria-expanded',String(value))
  if(!value)$('songNotice').hidden=true
  if(value)$('songList').querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'})
 }
 pick.setAttribute('aria-controls',shelf.id);setShelf(false)
 pick.onclick=()=>setShelf(shelf.hidden)
 document.addEventListener('pointerdown',e=>{if(!shelf.hidden&&!player.contains(e.target))setShelf(false)},true)
 function tick(){
  if(scrubbing)return
  const t=Math.min(elapsed(),selected.duration)
  progress.value=t;meter(progress);$('songAt').textContent=stamp(t)
  if(playing&&!selected.file&&t>=selected.duration)end()
 }
 function paint(){
  $('songName').textContent=selected.title;$('songName').title=selected.title
  $('songArtist').textContent=selected.artist+'  ·  '+selected.style
  player.style.setProperty('--label',['#d37746','#5488a6','#a33d52'][selected.index]||'#8b759f')
  player.classList.toggle('spinning',playing)
  play.innerHTML=icon(playing?pause:start)
  play.title=playing?'暂停':'播放';play.setAttribute('aria-label',play.title)
  progress.max=selected.duration;$('songLength').textContent=stamp(selected.duration)
  tick()
 }
 function pauseSong(){
  run++
  if(playing)mark=Math.min(elapsed(),selected.duration)
  if(playing&&selected.file&&media.ended)mark=selected.duration
  playing=false;scrubbing=false;clearInterval(clock)
  stopScore?.();stopScore=null
  media.pause()
  paint()
 }
 function release(){
  if(!sourceURL)return
  media.removeAttribute('src');media.load();URL.revokeObjectURL(sourceURL);sourceURL=null
 }
 async function startSong(){
  const id=++run
  if(mark>=selected.duration-.03)mark=0
  try{
   if(selected.file){
    if(!sourceURL)media.src=sourceURL=URL.createObjectURL(selected.file)
    media.currentTime=mark
    const ready=media.play()
    playing=true;paint()
    await ready
   }else{
    if(!context){
     context=new AudioContext()
     output=context.createGain();output.gain.value=gain();output.connect(context.destination)
    }
    await context.resume()
    if(id!==run||player.hidden)return
    stopScore=playCityTrack(context,output,selected.index,mark)
    startedAt=context.currentTime+.012-mark
    playing=true
   }
   if(run!==id)return
   clock=setInterval(tick,180);paint()
  }catch{
   if(id!==run)return
   pauseSong();notify('暂时无法播放这首曲子，请换一首再试。')
  }
 }
 function choose(t,autoplay=true){
  pauseSong();release();selected=t;mark=0
  paint();renderShelf()
  if(autoplay&&!player.hidden)startSong()
 }
 const step=direction=>tracks[(tracks.indexOf(selected)+direction+tracks.length)%tracks.length]
 function end(){if(playing)choose(repeat?selected:step(1))}
 media.onended=()=>{if(selected.file)end()}
 media.onerror=()=>{if(selected.file&&sourceURL&&playing){pauseSong();notify('无法读取音频，请检查文件格式。')}}
 function toggle(){if(playing)pauseSong();else startSong()}
 play.onclick=toggle
 $('nextSong').onclick=()=>choose(step(1))
 $('previousSong').onclick=()=>choose(step(-1))
 $('loopSong').onclick=()=>{
  repeat=!repeat
  $('loopSong').querySelector('span').textContent=repeat?'单曲循环':'列表循环'
 }
 progress.oninput=()=>{scrubbing=true;meter(progress);$('songAt').textContent=stamp(+progress.value)}
 progress.onchange=()=>{
  const to=+progress.value,resume=playing
  pauseSong();mark=to;tick()
  if(resume)startSong()
 }
 progress.onpointercancel=()=>{scrubbing=false;tick()}
 // 文件导入后由 IndexedDB 持有原始音频，不写入项目和发布页。
 let library,loading
 function openLibrary(){
  if(!library)library=new Promise((resolve,reject)=>{
   const request=indexedDB.open('guixu.music.v1',1)
   request.onupgradeneeded=()=>request.result.createObjectStore('songs',{keyPath:'id'})
   request.onsuccess=()=>resolve(request.result)
   request.onerror=()=>reject(request.error);request.onblocked=()=>reject()
  })
  return library
 }
 async function store(method,arg){
  const db=await openLibrary()
  return new Promise((resolve,reject)=>{
   const tx=db.transaction('songs',method==='getAll'?'readonly':'readwrite')
   const req=tx.objectStore('songs')[method](arg)
   tx.oncomplete=()=>resolve(req.result)
   tx.onabort=()=>reject(tx.error)
  })
 }
 function load(){
  if(!loading)loading=store('getAll').then(saved=>{
   saved.sort((a,b)=>a.added-b.added)
   tracks.push(...saved.filter(t=>t?.file instanceof Blob&&t.duration>0&&Number.isFinite(t.duration)))
   renderShelf()
  }).catch(()=>notify('浏览器存储不可用，添加的歌曲只在本次打开时保留。'))
  return loading
 }
 function measure(file){
  return new Promise(resolve=>{
   const a=new Audio(),url=URL.createObjectURL(file)
   const done=duration=>{
    clearTimeout(timer);a.onloadedmetadata=a.onerror=null
    a.removeAttribute('src');a.load();URL.revokeObjectURL(url)
    resolve(Number.isFinite(duration)&&duration>0?duration:0)
   }
   const timer=setTimeout(()=>done(0),8000)
   a.onloadedmetadata=()=>done(a.duration);a.onerror=()=>done(0)
   a.preload='metadata';a.src=url
  })
 }
 async function add(files){
  if(!files.length)return
  await load()
  let bad=0,temp=0,count=0,duplicate=0
  for(const file of files){
   const id=[file.name,file.size,file.lastModified].join('|')
   if(tracks.some(t=>t.id===id)){duplicate++;continue}
   if(!file.type.startsWith('audio/')&&!/\.(mp3|wav|m4a|ogg|flac|aac|opus|aiff)$/i.test(file.name)){bad++;continue}
   const duration=await measure(file)
   if(!duration){bad++;continue}
   const item={id,file,title:file.name.replace(/\.[^.]+$/,'')||file.name,artist:'本地歌曲',style:'私人收藏',added:Date.now(),duration}
   tracks.push(item);count++
   try{await store('put',item)}catch{temp++;item.style='仅本次播放';item.temporary=true}
   renderShelf()
  }
  if(!player.hidden){
   setShelf(true)
   if(count)$('songList').scrollTop=$('songList').scrollHeight
   notify([count?'已添加 '+count+' 首':'',duplicate?'跳过 '+duplicate+' 首重复歌曲':'',bad?bad+' 个文件无法识别':'',temp?temp+' 首仅本次可用':''].filter(Boolean).join('，'))
  }
 }
 let pending=Promise.resolve()
 function enqueue(files){pending=pending.then(()=>add(files)).catch(()=>notify('导入失败，请检查文件。'))}
 $('addSong').onclick=()=>$('songFiles').click()
 $('songFiles').onchange=e=>{enqueue(Array.from(e.target.files));e.target.value=''}
 for(const type of ['dragover','drop'])addEventListener(type,e=>{
  if(player.hidden||!e.dataTransfer.types.includes('Files'))return
  e.preventDefault()
  if(type==='drop')enqueue(Array.from(e.dataTransfer.files))
 })
 async function remove(t){
  if(!t.temporary){
   try{await store('delete',t.id)}catch{notify('未能从浏览器中移除这首歌。');return}
  }
  const i=tracks.indexOf(t);if(i<0)return
  tracks.splice(i,1)
  if(selected===t)choose(tracks[0],false)
  else renderShelf()
 }
 function renderShelf(){
  const list=$('songList'),scroll=list.scrollTop
  list.replaceChildren()
  for(const [i,t] of tracks.entries()){
   const row=document.createElement('div'),b=document.createElement('button')
   row.className='songRow'
   b.innerHTML='<i></i><span></span><small></small><time></time>'
   b.querySelector('i').textContent=String(i+1).padStart(2,'0')
   b.querySelector('span').textContent=t.title;b.title=t.title
   b.querySelector('small').textContent=t.style;b.querySelector('time').textContent=stamp(t.duration)
   b.setAttribute('aria-current',String(t===selected))
   b.onclick=()=>{choose(t);setShelf(false);play.focus({preventScroll:true})}
   row.append(b)
   if(t.file){
    const del=document.createElement('button')
    del.title='从歌单移除「'+t.title+'」';del.setAttribute('aria-label',del.title)
    del.innerHTML=icon('M6 6l12 12M18 6 6 18')
    del.onclick=()=>{del.disabled=true;remove(t).finally(()=>del.disabled=false)}
    row.append(del)
   }
   list.append(row)
  }
  list.scrollTop=scroll
 }
 function leave(){
  if(player.hidden)return
  pauseSong();release();setShelf(false)
  player.hidden=true;$('local').hidden=false;$('songNotice').hidden=true
  document.body.classList.remove('listening')
  if(context?.state==='running')context.suspend().catch(()=>{})
 }
 function close(){leave();onClose()}
 $('exitPlayer').onclick=close
 function show(){
  player.hidden=false;$('local').hidden=true
  document.body.classList.add('listening')
  renderShelf();paint();load()
 }
 function escape(){
  if(player.hidden)return false
  if(!shelf.hidden){setShelf(false);pick.focus({preventScroll:true})}
  else close()
  return true
 }
 addEventListener('pagehide',()=>{if(playing)pauseSong()})
 return {show,leave,escape,toggle,get open(){return !player.hidden},get weather(){return sky},
  cycle(){weather((sky+1)%skies.length)},
  rhythm:()=>playing&&selected.bpm?elapsed()*selected.bpm/112:null}
}
