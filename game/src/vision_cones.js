import {kinds,D,dist,angle,offset} from './config.js'
import {ray,clear} from './level_geometry.js'

export const reach=(w,g)=>kinds[g.kind][0]*(w.sun.zen?1.15:1)
export const half=g=>kinds[g.kind][1]*D/2
export function sees(w,g,p,f=1){
  return dist(g,p)<=reach(w,g)*f &&
    Math.cos(angle(g,p)-g.a)>=Math.cos(half(g)) && clear(w,g,p)
}
export function cone(w,g){
  const points=[g]
  for(let i=0;i<=80;i++){
    const a=g.a+half(g)*(i/40-1)
    points.push(offset(g,a,ray(w,g,a,reach(w,g))))
  }
  return points
}
