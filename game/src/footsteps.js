import {dist,angle} from './config.js'
import {sound} from './audio_synth.js'

export function noise(w,p,r,type){
  w.fx.push({x:p.x,y:p.y,r,type,age:0})
  if(type==='step')return
  sound(type)
  for(const g of w.guards){
    if(dist(g,p)<=r&&g.state<3&&!g.wind)
      Object.assign(g,{goal:{x:p.x,y:p.y},state:1,time:3,inspect:null,a:angle(g,p)})
  }
}
