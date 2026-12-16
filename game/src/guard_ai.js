import {angle,dist,offset} from './config.js'
import {move,inside} from './level_geometry.js'
import {sees} from './vision_cones.js'
import {noise} from './footsteps.js'

function travel(w,g,q,dt,speed){
  let a=angle(g,q)
  if(!g.detour){
    const ahead=offset(g,a,18)
    const b=w.blocks.find(b=>inside(ahead,b,14))
    if(b){
      const options=[]
      for(const i of [-1,1])for(const j of [-1,1]){
        options.push({x:b.x+i*(b.w/2+17),y:b.y+j*(b.h/2+17)})
      }
      const corners=options.filter(c=>dist(c,g)>5&&
        Array.from({length:10},(_,i)=>i/10).every(t=>
          !inside({x:g.x+(c.x-g.x)*t,y:g.y+(c.y-g.y)*t},b,13)))
      corners.sort((c,d)=>dist(c,g)+dist(c,q)-dist(d,g)-dist(d,q))
      if(corners.length)g.detour=corners[0]
    }
  }
  if(g.detour){
    a=angle(g,g.detour)
    if(dist(g,g.detour)<5)g.detour=null
  }
  g.a=a
  move(w,g,a,speed*dt,14)
  if((g.step-=dt)<=0){
    noise(w,g,36,'step')
    g.step=.68
  }
}

export function patrol(w,dt){
  for(const g of w.guards){
    if(g.state===3||g.wind>0)continue
    if(g.state===4){
      travel(w,g,g.goal||w.p,dt,149)
      continue
    }
    if(!g.state){
      const pin=w.pins.find(p=>!p.guard&&!p.drop&&sees(w,g,p,.6))
      if(pin)Object.assign(g,{state:1,time:1.5,inspect:pin,goal:pin})
    }
    if(g.state){
      g.time-=dt
      if(g.inspect&&(!w.pins.includes(g.inspect)||g.inspect.drop))g.inspect=null
      if(g.inspect)g.a=angle(g,g.inspect)
      else if(g.goal&&dist(g,g.goal)>14)travel(w,g,g.goal,dt,81)
      else g.a+=dt*2.2
      if(g.time<=0){
        if(g.inspect)g.inspect.drop=true
        Object.assign(g,{state:0,inspect:null,goal:null,detour:null})
      }
    }else if(g.kind==='Scout'){
      if(dist(g,g.route[0])>5)travel(w,g,g.route[0],dt,60)
      else if((g.pivot-=dt)<=0){
        g.pivot=2
        g.a+=Math.PI/2
      }
    }else{
      if(dist(g,g.route[g.next])<5)g.next=1-g.next
      travel(w,g,g.route[g.next],dt,46)
    }
  }
}
