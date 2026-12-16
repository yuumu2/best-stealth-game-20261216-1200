import {dist,angle} from './config.js'

export const box=(x,y,w,h)=>({x,y,w,h})
export const inside=(p,b,r=0)=>Math.abs(p.x-b.x)<b.w/2+r && Math.abs(p.y-b.y)<b.h/2+r

export function geometry(pillars,shutters,resonance){
  const walls=[box(640,57,1280,22),box(640,663,1280,22),
    box(13,360,26,584),box(1267,360,26,584)]
  const solid=[...walls,...pillars]
  const blocks=[...solid,...shutters]
  const alcoves=[box(74,360,96,126),box(1206,360,96,126)]
  return {walls,pillars,shutters,resonance,alcoves,solid,blocks}
}

export function move(w,p,a,s,r){
  for(const k of ['x','y']){
    const old=p[k]
    p[k]+=s*(k==='x'?Math.cos(a):Math.sin(a))
    if(w.blocks.some(b=>inside(p,b,r)))p[k]=old
  }
}

// Intersect a unit ray with the horizontal and vertical slabs of each solid.
export function ray(w,p,a,max){
  const dx=Math.cos(a)||1e-9,dy=Math.sin(a)||1e-9
  for(const b of w.solid){
    const x=(b.x-p.x)/dx,y=(b.y-p.y)/dy
    const u=Math.abs(b.w/2/dx),v=Math.abs(b.h/2/dy)
    const entry=Math.max(x-u,y-v,0)
    if(entry<=Math.min(x+u,y+v))max=Math.min(max,entry)
  }
  return max
}
export const clear=(w,p,q)=>ray(w,p,angle(p,q),dist(p,q))>=dist(p,q)-.01
