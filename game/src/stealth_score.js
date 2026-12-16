import {dist} from './config.js'
import {safe} from './shadow_math.js'
import {sound} from './audio_synth.js'

export function score(w,final=false){
  const lines=[w.key?1000:0,(2-w.relics.length)*400,
    (w.capacity-w.broken)*250,w.alerts?0:600,-100*w.miss]
  const total=lines.reduce((s,x,i)=>s+(!final&&(i===2||i===3)?0:x),0)
  return {lines,total,rank:'SABC'[w.thresholds.filter(x=>total<x).length]}
}
export function collect(w){
  function take(p,type){
    sound('key')
    w.fx.push({...p,type,r:0,age:0})
  }
  if(!w.key&&dist(w.p,w.stage.key)<28){
    w.key=true
    take(w.p,'KEY  +1,000')
  }
  w.relics=w.relics.filter(p=>{
    if(dist(w.p,p)>26)return true
    take(p,'RELIC  +400')
    return false
  })
  if(w.key&&dist(w.p,w.exit)<34&&safe(w,w.p)&&
      !w.guards.some(g=>g.visible&&g.state!==3||g.state===4||g.wind>0)){
    w.done=true
    w.result=score(w,true)
    w.exitPins=w.pins
    w.pins=[]
    sound('key')
  }
}
