import {offset,dist} from './config.js'
import {inside} from './level_geometry.js'

// Keep world coordinates in each polygon so pins survive subsequent projections.
export function cast(source,a,length=180){
  const r=source.kind?16:36,poly=[]
  for(let i=0;i<16;i++){
    const t=a+(i+.5)*Math.PI/8
    const p=offset(source,a,Math.cos(t-a)>0?length:0)
    poly.push(offset(p,t,r))
  }
  return {source,a,poly}
}
export function contains(s,p){
  return s.poly.every((b,i,v)=>{
    const a=v.at(i-1)
    return (b.x-a.x)*(p.y-a.y)>=(b.y-a.y)*(p.x-a.x)-.001
  })
}
export function project(w){
  const sources=[...w.pillars,...w.guards.filter(g=>g.kind!=='Lantern')]
  w.live=sources.map(p=>cast(p,w.sun.a,w.sun.length))
}
export const halo=(w,p)=>w.guards.some(g=>g.kind==='Lantern'&&dist(g,p)<=68)
export const covered=(w,p)=>w.alcoves.some(b=>inside(p,b))||
  w.pins.some(s=>!s.drop&&!s.guard&&contains(s,p))||
  (!w.sun.zen&&w.live.some(s=>contains(s,p)))
export const safe=(w,p)=>covered(w,p)&&!halo(w,p)
