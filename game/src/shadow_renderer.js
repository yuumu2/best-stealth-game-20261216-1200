import {c,path,ring,dot,line,glow,poly,tag} from './world_renderer.js'
import {point,offset,cyan,gold,ink,white,TAU} from './config.js'

function sweepMarks(base,a){
  ring(base,62,'#9d6d31',2,a-1.6,a+.8)
  for(let tick=-8;tick<=4;tick++){
    const t=a+.2*tick
    line(offset(base,t,58),offset(base,t,tick===0?75:66),'#ffdd83',2)
  }
}

function rotation(base,start,end){
  if(end<=start||end-start>=Math.PI)return
  c.save()
  c.lineCap='round'
  c.setLineDash([5,9])
  ring(base,136,ink,7,start,end)
  ring(base,136,'#ffe894',4,start,end)
  c.restore()
  const t=end-.28
  const arrow=offset(base,t,136)
  const tangent=t+Math.PI/2
  path([offset(arrow,tangent,16),offset(arrow,tangent+2.52,12),
    offset(arrow,tangent-2.52,12)],'#ffe894',ink,2)
}

export function shadows(w){
  c.save()
  c.shadowBlur=10
  c.shadowColor='#252f4a52'
  for(const live of w.live)path(live.poly,'#27345499')
  c.restore()
  for(const base of w.pillars)sweepMarks(base,w.sun.a)
  for(const fixed of w.pins){
    if(fixed.guard||fixed.drop)continue
    c.save()
    c.shadowColor=cyan
    c.shadowBlur=12
    path(fixed.poly,'#0b1224',ink,5)
    c.setLineDash([8,5])
    path(fixed.poly,null,cyan,3.5)
    c.restore()
    rotation(fixed.source,fixed.a,w.sun.a)
  }
}

export function pin(p){
  const head=point(p.x+7,p.y-23)
  glow(p,36,'#39f0f59a')
  ring(p,14,cyan,2)
  line(p,head,ink,8)
  line(p,head,white,4)
  dot(head,17,'#a55a19',ink,3)
  dot(offset(head,-2,2),13,'#edaa39',gold,2)
  ring(head,10,'#ffdf88',2,Math.PI,Math.PI*1.65)
  const glint=offset(head,-2.2,9)
  const sparkle=poly(glint,13,8).map((v,i)=>i%2?offset(glint,i*TAU/8,2.5):v)
  path(sparkle,'#fffbe3d9')
}

export function hardware(w){
  for(const fixed of w.pins){
    if(fixed.guard){
      c.save()
      line(fixed,fixed.guard,ink,6)
      c.setLineDash([5,3])
      line(fixed,fixed.guard,cyan,4)
      c.restore()
    }
    pin(fixed)
    if(fixed.drop)tag('RECLAIM',fixed.x,fixed.y+28,cyan)
  }
  for(const guard of w.guards){
    if(guard.kind!=='Lantern')continue
    glow(guard,70,'#ffbb29ee')
    dot(guard,68,'#ffce492b','#fff1a0',3)
    ring(guard,64,'#c37624',1)
  }
}
