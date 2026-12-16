import {dist} from './config.js'
import {safe} from './shadow_math.js'
import {clear} from './level_geometry.js'
import {sees} from './vision_cones.js'
import {sound} from './audio_synth.js'

function alert(w,g){
  w.alerts++
  sound('bell')
  for(const t of w.guards){
    const linked=g.kind==='Twin'&&t.kind==='Twin'
    if((g===t||g.kind==='Warden'||linked)&&t.state!==3)
      Object.assign(t,{state:4,time:5,goal:{...w.p},inspect:null,gauge:1,wind:0})
  }
}
export function detect(w,dt){
  const twins=w.guards.filter(g=>g.kind==='Twin'&&g.state!==3)
  for(const g of w.guards){
    if(g.ghost&&(g.ghost.life-=dt)<=0)g.ghost=null
    if(g.state===3)continue
    const d=dist(g,w.p)
    g.visible=(d<=42||g.kind==='Lantern'&&d<=68)&&clear(w,g,w.p)||
      sees(w,g,w.p)&&(!safe(w,w.p)||g.state===2)
    if(g.visible)g.last={...w.p}
    if(g.state===4){
      if(g.visible){
        g.goal=g.last
        g.time=5
      }else if((g.time-=dt)<=0)Object.assign(g,{state:2,time:4,gauge:0})
      continue
    }
    if(g.wind>0&&(g.wind-=dt)<=0)alert(w,g)
  }
  // Resolve a linked pair once, after both sight lines are known.
  for(const g of w.guards){
    if(g.state>=3||g.wind>0||g.kind==='Twin'&&g!==twins[0])continue
    const group=g.kind==='Twin'?twins:[g]
    const eye=group.find(t=>t.visible)
    let v=g.gauge
    if(eye){
      g.memory=eye.last
      v=Math.min(1,v+dt/.9)
      if(v>=1){
        if(g.kind==='Warden')g.wind=.8
        else alert(w,g)
      }
    }else{
      if(g.tracking&&v>=.6&&v<1){
        w.miss++
        const q=g.memory
        Object.assign(g,{state:1,goal:q,inspect:null,time:3,ghost:{...q,life:3}})
        w.fx.push({...q,age:0,type:'NEAR MISS  −100',r:0})
      }
      v=Math.max(0,v-dt*.63)
    }
    for(const t of group)Object.assign(t,{gauge:v,tracking:!!eye,memory:g.memory})
  }
}
