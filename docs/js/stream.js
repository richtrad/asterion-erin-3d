// The index travels with the first view. All offsets are relative to the
// aligned payload following the JSON header, across both kinds of pack.
async function erinStream(buffer){
 'use strict'
 function unpack(buffer){
  const n=new DataView(buffer).getUint32(0,true)
  const header=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,n)))
  return {...header,buffer,start:4+n}
 }
 const base=unpack(await buffer)
 const wanted=new Map(),busy=new Set(),done=new Set(),retry=new Map()
 const savings=navigator.connection?.saveData
 const parallel=savings?1:2
 let timer,install,refresh
 function begin(){wanted.clear()}
 // Called only for drawn objects, never for reflections or shadow maps.
 function request(id,distance){
  const key=base.lookup[id]
  if(key==null||done.has(key))return false
  if(distance<(savings?26:85)){
   const last=wanted.get(key)
   if(last==null||last>distance)wanted.set(key,distance)
  }
  return true
 }
 async function fetchPack(key){
  busy.add(key)
  try{
   const res=await fetch('data/stream/'+base.files[key]+'.bin',{credentials:'omit',priority:'low'})
   if(!res.ok)throw Error('HTTP '+res.status)
   const part=unpack(await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
   await new Promise(resolve=>requestAnimationFrame(resolve))
   install(part)
   done.add(key)
   retry.delete(key)
   if(wanted.has(key))refresh()
  }catch(e){
   // The original outline stays available even on a broken connection.
   console.warn('Detail města se nepodařilo načíst',key,e)
   retry.set(key,performance.now()+30000)
  }finally{busy.delete(key);pump()}
 }
 function pump(){
  if(document.hidden)return
  const queue=[...wanted.keys()].filter(k=>!done.has(k)&&!busy.has(k)&&!(retry.get(k)>performance.now()))
  queue.sort((a,b)=>wanted.get(a)-wanted.get(b))
  for(const key of queue){
   if(busy.size>=parallel)break
   fetchPack(key)
  }
 }
 document.addEventListener('visibilitychange',pump)
 return {base,begin,request,
  end(swap,redraw){
   install=swap;refresh=redraw
   if(wanted.size&&!timer)timer=setTimeout(()=>{timer=null;pump()},135)
  },
  stats:()=>({ready:done.size,total:base.files.length,pending:busy.size,wanted:wanted.size,failed:retry.size})
 }
}
