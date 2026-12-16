import {unlock} from './audio_synth.js'

export const keys={}
export function listen(canvas,act){
  addEventListener('keydown',e=>{
    if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault()
    keys[e.code]=true
    if(!e.repeat){
      unlock()
      act(e.code)
    }
  })
  addEventListener('keyup',e=>keys[e.code]=false)
  addEventListener('blur',()=>{
    for(const k in keys)keys[k]=false
    act('blur')
  })
  function pos(e){
    const r=canvas.getBoundingClientRect()
    return {x:(e.clientX-r.left)*1280/r.width,y:(e.clientY-r.top)*720/r.height}
  }
  canvas.onpointermove=e=>act('aim',pos(e))
  canvas.onpointerdown=e=>{
    unlock()
    act('click',pos(e))
  }
}
