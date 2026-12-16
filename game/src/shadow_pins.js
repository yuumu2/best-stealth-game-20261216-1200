import {dist,kinds,offset,angle} from './config.js'
import {contains} from './shadow_math.js'
import {noise} from './footsteps.js'
import {sound} from './audio_synth.js'

export const hands=w=>w.capacity-w.broken-w.pins.length
export function nearest(s,p){
  let best=s.poly[0]
  s.poly.forEach((b,i,v)=>{
    const a=v.at(i-1),d=dist(a,b)
    const t=Math.max(0,Math.min(1,((p.x-a.x)*(b.x-a.x)+(p.y-a.y)*(b.y-a.y))/(d*d)))
    const q=offset(a,angle(a,b),d*t)
    if(dist(p,q)<dist(p,best))best=q
  })
  return best
}
export function target(w,mouse){
  let best,score=Infinity
  for(const s of w.live){
    const g=s.source.kind?s.source:null
    if(g?.state===3||w.sun.zen&&!g)continue
    if(w.pins.some(p=>!p.drop&&p.source===s.source&&Math.abs(p.a-s.a)<.05))continue
    const candidates=mouse?[mouse]:[w.p,nearest(s,w.p),
      offset(s.source,s.a,g?30:55),offset(s.source,s.a,89)]
    for(const q of candidates){
      const d=dist(w.p,q)
      if(d>64||!contains(s,q)||g&&dist(q,g)>90)continue
      if(w.pillars.some(b=>Math.abs(q.x-b.x)<36&&Math.abs(q.y-b.y)<36))continue
      const cost=d-(g?80:0)+(d<8&&!mouse?36:0)
      if(cost<score){
        score=cost
        best={...s,x:q.x,y:q.y,guard:g}
      }
    }
  }
  return best
}
export function plant(w,p){
  if(!p||hands(w)<=0)return
  w.pins.push(p)
  sound('pin')
  const g=p.guard
  if(!g)return
  Object.assign(g,{state:3,time:kinds[g.kind][2],wind:0,inspect:null})
  if(g.kind==='Twin'){
    for(const t of w.guards){
      if(t!==g&&t.kind==='Twin'&&t.state!==3)
        Object.assign(t,{state:1,time:2,goal:{x:g.x,y:g.y},a:angle(t,g)})
    }
  }
}
export const recallable=w=>w.pins.find(s=>!s.drop&&!contains(s,w.p))
export function recall(w){
  const p=recallable(w)
  if(!p)return
  w.pins.splice(w.pins.indexOf(p),1)
  if(p.guard)Object.assign(p.guard,{state:2,time:4})
  noise(w,p,245,'plink')
}
export function pins(w,dt){
  for(const p of [...w.pins]){
    const g=p.guard
    if(p.drop){
      if(dist(w.p,p)<25){
        w.pins.splice(w.pins.indexOf(p),1)
        sound('pin')
      }
      continue
    }
    if(g&&(g.time-=dt)<=0){
      w.broken++
      w.pins.splice(w.pins.indexOf(p),1)
      Object.assign(g,{state:2,time:4,gauge:0})
      sound('break')
    }else if(!g&&w.guards.some(l=>l.kind==='Lantern'&&
      (contains(p,l)||dist(l,nearest(p,l))<=68))){
      p.drop=true
    }
  }
}
