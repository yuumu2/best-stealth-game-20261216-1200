import {offset,point,dist} from './config.js'
import {inside} from './level_geometry.js'
export function cast(source,a,length=180){
 let r=source.kind?16:36,poly=[]
 for(let i=0;i<16;i++){
 let t=a+(i+.5)*Math.PI/8,p=offset(source,a,Math.cos(t-a)>0?length:0)
 poly.push(offset(p,t,r))
 }
 return {source,a,poly}
}
export const contains=(s,p)=>s.poly.every((b,i,v)=>{let a=v.at(i-1);return (b.x-a.x)*(p.y-a.y)>=(b.y-a.y)*(p.x-a.x)-.001})
export function project(w){
 w.live=[...w.pillars,...w.guards.filter(g=>g.kind!=='Lantern')].map(p=>cast(p,w.sun.a,w.sun.length))
}
export const halo=(w,p)=>w.guards.some(g=>g.kind==='Lantern'&&dist(g,p)<=68)
export const covered=(w,p)=>w.alcoves.some(b=>inside(p,b))||w.pins.some(s=>!s.drop&&!s.guard&&contains(s,p))||(!w.sun.zen&&w.live.some(s=>contains(s,p)))
export const safe=(w,p)=>covered(w,p)&&!halo(w,p)
