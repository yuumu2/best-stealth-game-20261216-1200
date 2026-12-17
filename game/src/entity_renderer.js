import {c,path,ring,dot,line,glow,poly,tag,rect,wheel} from './world_renderer.js'
import {cyan,gold,ink,white,states,point,offset,TAU} from './config.js'
import {cone,reach} from './vision_cones.js'
import {safe} from './shadow_math.js'
import {hands,target,recallable} from './shadow_pins.js'

const colors=['#e85d1a','#ffb01f','#ea562f',cyan,'#eb2a3e']
const opacity=[.44,.52,.50,.20,.56]
const names={
  Warden:'BELL-WARDEN',Lantern:'LANTERN-BEARER',Scout:'CHRONO-SCOUT',
  Twin:'TWIN',Watchman:'WATCHMAN'
}

function twinLink(guards){
  const pair=guards.filter(g=>g.kind==='Twin')
  if(pair.length!==2)return
  const [a,b]=pair
  line(a,b,'#975511',5)
  c.save()
  c.shadowColor=gold
  c.shadowBlur=9
  c.setLineDash([8,4])
  line(a,b,gold,3)
  c.restore()
}

function sight(w,g,shade){
  const vertices=cone(w,g),color=colors[g.state],bound=g.state===3
  const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)).join(',')
  const tint=alpha=>'rgba('+rgb+','+alpha+')'
  const dim=.12
  // Leave a continuous footprint even where overlapping shadows mask the light.
  path(vertices,tint(dim))
  c.save()
  c.clip()
  for(const s of shade){
    path(s.poly)
    c.rect(0,0,1280,720)
    c.clip('evenodd')
  }
  const gradient=c.createRadialGradient(g.x,g.y,0,g.x,g.y,reach(w,g))
  // Composite over the dim pass to reach the specified opacity on lit stone.
  const extra=(opacity[g.state]-dim)/(1-dim)
  gradient.addColorStop(0,tint(extra))
  gradient.addColorStop(.65,tint(extra*.95))
  gradient.addColorStop(1,tint(extra*.72))
  path(vertices,gradient)
  for(let i=-650;i<400;i+=12){
    line(point(g.x+i,g.y-340),point(g.x+i+470,g.y+340),bound?'#ffffff17':color+'45')
  }
  if(g.gauge)path(vertices.slice(0,2+Math.floor(80*g.gauge)),color+'40')
  c.restore()

  // Stroke outside both clipping regions to retain the full edge width.
  c.save()
  if(bound)c.setLineDash([9,6])
  path(vertices,null,color,2.5)
  c.restore()
}

export function cones(w){
  twinLink(w.guards)
  const shade=w.pins.filter(p=>!p.drop&&!p.guard)
  if(!w.sun.zen)shade.push(...w.live)
  for(const g of w.guards){
    sight(w,g,shade)
    if(g.kind==='Scout'){
      wheel(g,53,'#884727',32)
      ring(g,57,gold,4,g.a,g.a+Math.PI/2)
    }
  }
}

function badge(g,color){
  const name=names[g.kind]
  const suffix=['',' ?',' !',' '+g.time.toFixed(1)+'s',' !!'][g.state]
  const status=g.wind?'BELL '+g.wind.toFixed(1):states[g.state]+suffix
  const percent=g.state===1&&g.gauge?' '+Math.round(g.gauge*100)+'%':''
  const label=g.state||g.wind?name+'  ·  '+status+percent:name
  const lower=g.state===3||g.inspect||(g.kind==='Twin'&&g.state===1)||
    (g.kind==='Lantern'&&g.x>1030)
  const below=g.y<123||(lower&&g.y<610)
  const y=g.y+(below?53:-53)
  const margin=14+label.length*13*.32
  const right=Math.abs(y-360)<78?1150:1280
  const x=Math.max(margin,Math.min(g.x,right-margin))
  tag(label,x,y,g.state===0?'#ffca8e':color,13,1.5)
}

function guard(g){
  const color=colors[g.state],kind=g.kind
  const helmet=point(g.x,g.y-6)
  dot(g,26,'#26192d55')
  path([offset(g,g.a,40),offset(g,g.a-.45,23),offset(g,g.a+.45,23)],color,ink,2.5)
  for(const side of [-1,1]){
    dot(offset(g,g.a+side*1.4,17),9,'#ac7441',ink,2.5)
  }
  dot(g,21,kind==='Twin'?'#60263d':'#32354b',ink,3.5)
  ring(g,17,gold,2.5,.1,3)
  path(poly(helmet,18,8,Math.PI/8),'#5c6070',ink,2.5)
  path(poly(offset(helmet,-1.7,4),15,8),'#92929a','#fbd78b',2)
  rect(helmet.x-13.5,helmet.y-4,27,10,ink,gold,1.25,4)
  for(const side of [-1,1])dot(point(helmet.x+side*5,helmet.y+1),2,'#ffb354')
  const crest=point(helmet.x,helmet.y-16)
  if(kind==='Warden'){
    path([offset(crest,2.7,15),offset(crest,-2,10),offset(crest,-1,10),
      offset(crest,.44,15)],gold,ink,2.5)
    dot(crest,4,white)
  }else{
    const scout=kind==='Scout'
    path(poly(crest,scout?12:9,scout?3:4,-Math.PI/2),kind==='Twin'?gold:'#c54325',ink,2)
  }
  if(kind==='Lantern'){
    const lamp=offset(g,.35,27)
    glow(lamp,33,'#ffcd30')
    dot(lamp,11,gold,ink,2.5)
    dot(lamp,6,white)
  }
  if(g.gauge||g.wind){
    const progress=g.wind?1-g.wind/.8:g.gauge
    ring(g,31,ink,6)
    ring(g,31,g.wind?'#ff3646':gold,5,-Math.PI/2,TAU*progress-Math.PI/2)
  }
  badge(g,color)
}

function thief(p){
  c.save()
  c.translate(p.x,p.y)
  c.scale(1.22,1.22)
  const shape=(...pairs)=>pairs.map(([x,y])=>point(x,y))
  dot(point(0,4),21,'#100d2555')
  const cloak=shape([-9,0],[-28,14],[-18,15],[-25,24],[-4,19],[9,22],[16,10],[10,-7])
  path(cloak,'#101426','#070b1d',3)
  path(shape([-8,3],[-19,17],[-1,10],[7,16],[11,7]),'#38405a')
  path(shape([-6,0],[-25,6],[-36,0],[-31,10],[-20,13],[2,7]),white,ink,1.5)
  path(shape([-15,-3],[-10,-16],[1,-24],[13,-15],[16,0],[6,10],[-6,8]),white,ink,2.5)
  path(shape([-10,-3],[2,-13],[12,-5],[10,3],[1,7],[-8,3]),'#151827')
  for(const side of [-1,1])dot(point(2+side*4,-2),1.7,gold)
  line(point(-8,9),point(9,5),white,4)
  dot(point(8,6),3,gold)
  c.restore()
}

function tether(a,b,dash,color,width){
  c.save()
  c.setLineDash(dash)
  line(a,b,color,width)
  c.restore()
}

function player(w){
  const p=w.p,hidden=safe(w,p)
  const lure=w.scene===3&&recallable(w)
  if(lure){
    tether(p,lure,[4,5],cyan,2)
    tag('[R] LURE',lure.x,lure.y-62,cyan)
  }
  ring(p,33,ink,5)
  c.save()
  if(hidden){
    c.shadowBlur=7
    c.shadowColor=white
  }
  ring(p,33,hidden?white:'#ff8659',hidden?3:2)
  c.restore()
  thief(p)
  const y=p.y+(w.done?80:p.y>605?-52:52)
  tag(hidden?'UNSEEN':'EXPOSED',p.x,y,hidden?white:'#ffa27c',hidden?14:12,hidden?2:1)
  if(w.scene===1||w.done||!hands(w))return
  const aim=w.aim||target(w,w.mouse)||target(w)
  if(!aim)return
  tether(p,aim,[3,4],white,2)
  ring(aim,12,cyan,2)
  dot(aim,3,white)
  if(!w.scene)tag('[SPACE] PIN '+(aim.guard?'GUARD':'SHADOW'),p.x,p.y+(y<p.y?-82:-54),cyan)
}

function effect(f,p){
  c.save()
  c.globalAlpha=Math.max(0,1-f.age/1.35)
  if(f.r){
    const plink=f.type==='plink'
    const color=plink?cyan:f.type==='step'?'#795027':'#fff7b0'
    ring(f,Math.max(2,f.r*f.age),color,2)
    ring(f,Math.max(1,f.r*f.age*.72),color,1)
    if(plink){
      tether(p,f,[6,6],cyan,2)
      tag('SNAP-RECALL',f.x,f.y,cyan)
    }
  }else tag(f.type,f.x,f.y-38-f.age*28,gold)
  c.restore()
}

export function entities(w){
  for(const g of w.guards){
    if(g.ghost){
      c.save()
      c.globalAlpha=.48
      thief(g.ghost)
      c.restore()
      ring(g.ghost,32,white,3,0,TAU*g.ghost.life/3)
    }
    guard(g)
  }
  player(w)
  for(const f of w.fx)effect(f,w.p)
  if(w.scene===2)tag('RESONANCE',490,527,gold)
}
