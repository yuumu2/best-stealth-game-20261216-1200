import {c,path,ring,dot,line,glow,poly,tag} from './world_renderer.js'
import {point,offset,cyan,gold,ink,white,TAU} from './config.js'

export function shadows(w){
  c.save()
  c.shadowColor='#252f4a52'
  c.shadowBlur=10
  for(const s of w.live)path(s.poly,'#2c3959b8')
  c.restore()
  for(const p of w.pillars){
    const a=w.sun.a
    ring(p,62,'#9d6d31',2,a-1.6,a+.8)
    for(let i=-8;i<=4;i++){
      line(offset(p,a+i*.2,58),offset(p,a+i*.2,i?66:75),'#ffdd83',2)
    }
  }
  for(const s of w.pins){
    if(s.drop||s.guard)continue
    path(s.poly,'#0b1224',ink,5)
    c.setLineDash([8,5])
    path(s.poly,null,cyan,2.5)
    c.setLineDash([])
    const a=s.a,b=w.sun.a
    if(b>a&&b-a<Math.PI){
      c.save()
      c.lineCap='round'
      c.setLineDash([1,10])
      ring(s.source,136,'#654525',6,a,b)
      ring(s.source,136,'#fff9be',4,a,b)
      c.restore()
      const p=offset(s.source,b-.28,136)
      path([offset(p,b+1.3,10),offset(p,b-1,7),offset(p,b-2,8)],gold,ink)
    }
  }
}

export function pin(p){
  const q=point(p.x+7,p.y-23)
  glow(p,25,'#39f0f59a')
  ring(p,9,cyan,2)
  line(p,q,ink,8)
  line(p,q,white,4)
  dot(q,12,'#a55a19',ink,3)
  dot(offset(q,-2,1.5),9,'#edaa39',gold,2)
  ring(q,7,'#ffdf88',2,Math.PI,Math.PI*1.65)
  const glint=offset(q,-2.2,6)
  path(poly(glint,8,8).map((p,i)=>i%2?offset(glint,i*TAU/8,2):p),'#fffbe3d9')
}

export function hardware(w){
  for(const p of w.pins){
    if(p.guard){
      line(p,p.guard,ink,6)
      c.setLineDash([5,3])
      line(p,p.guard,cyan,4)
      c.setLineDash([])
    }
    pin(p)
    if(p.drop)tag('RECLAIM',p.x,p.y+24,cyan)
  }
  for(const g of w.guards)if(g.kind==='Lantern'){
    glow(g,70,'#ffbb29ee')
    dot(g,68,'#ffce492b','#fff1a0',3)
    ring(g,64,'#c37624',1)
  }
}
