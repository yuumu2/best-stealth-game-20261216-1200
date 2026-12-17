import {gold,ink,white,TAU,offset,angle,point,dist} from './config.js'
import {random} from './random.js'

export const c=document.querySelector('canvas').getContext('2d')

function paint(fill,stroke,width){
  if(fill){
    c.fillStyle=fill
    c.fill()
  }
  if(stroke){
    c.strokeStyle=stroke
    c.lineWidth=width
    c.stroke()
  }
}
export function path(vertices,fill,stroke,width=1,closed=true){
  c.beginPath()
  for(const p of vertices)c.lineTo(p.x,p.y)
  if(closed)c.closePath()
  paint(fill,stroke,width)
}
export function line(a,b,color,width=1){
  path([a,b],null,color,width,false)
}
export function ring(p,r,color,width=1,start=0,end=TAU,fill=null){
  c.beginPath()
  c.arc(p.x,p.y,r,start,end)
  paint(fill,color,width)
}
export function dot(p,r,fill,stroke,width=1){
  ring(p,r,stroke,width,0,TAU,fill)
}
export function rect(x,y,w,h,fill,stroke,width=1,r=0){
  c.beginPath()
  c.roundRect(x,y,w,h,r)
  paint(fill,stroke,width)
}
export function text(label,x,y,size=14,color=white,align='center',font='Arial',weight=700){
  c.font=weight+' '+size+'px '+font
  c.textBaseline='middle'
  c.textAlign=align
  c.fillStyle=color
  c.fillText(label,x,y)
}
export function tag(label,x,y,color=gold,size=12,border=1){
  const width=label.length*size*.64+18
  const h=size+10
  rect(x-width/2,y-h/2,width,h,ink+'ef',color,border,5)
  text(label,x,y+1,size,color)
}
export function glow(p,r,color){
  const light=c.createRadialGradient(p.x,p.y,0,p.x,p.y,r)
  light.addColorStop(0,color)
  light.addColorStop(1,color.slice(0,7)+'00')
  dot(p,r,light)
}
export function poly(p,r,n=4,a=0){
  return Array.from({length:n},(_,i)=>offset(p,a+TAU*i/n,r))
}
export function wheel(p,r,color,count=60){
  ring(p,r,color,1.5)
  ring(p,r-9,color)
  for(let i=0;i<count;i++){
    const a=TAU*i/count,major=i%5===0
    line(offset(p,a,r-2),offset(p,a,r-(major?15:6)),color,major?2:1)
  }
}

function flagstones(base,seam){
  const rng=random(128)
  rect(0,0,1280,720,seam)
  for(let y=42,row=0;y<675;y+=78,row++){
    for(let x=-78*(row%2);x<1280;x+=156){
      rect(x+1,y+1,155,77,base,'#fff0cf77',1,4)
      rect(x+2,y+2,153,75,rng()>.5?'#fffbe51a':'#4825300a',null,1,3)
      for(let i=0;i<42;i++){
        rect(x+rng()*154,y+rng()*76,1+rng()*4,1,rng()>.5?'#663c2316':'#ffffff35')
      }
      path(poly(point(x,y),5),seam,'#fff2d3')
    }
  }
}

function inlays(brass){
  const center=point(640,360)
  for(const radius of [226,245,267])wheel(center,radius,brass,96)
  for(let i=0;i<16;i++){
    const a=TAU*i/16
    path([offset(center,a,65),offset(center,a-.09,115),
      offset(center,a,i%2?172:216),offset(center,a+.09,115)],'#a47c3812',brass)
  }
  for(const x of [156,1124])for(const y of [178,542]){
    const p=point(x,y)
    wheel(p,69,brass,32)
    path(poly(p,53,8,Math.PI/8),null,brass)
  }
  for(const d of [0,7,12])rect(43+d,85+d,1194-2*d,550-2*d,null,brass,2)
}

function stone(w){
  const slate=w.n>6
  flagstones(slate?'#94a2a5':w.n>3?'#c48e76':'#bfa070',slate?'#526673':'#6e563d')
  inlays(slate?'#ffe3a482':'#7a512085')
  for(const alcove of w.alcoves){
    rect(alcove.x-48,alcove.y-63,96,126,'#26314a','#b68745',4,17)
    wheel(alcove,42,gold+'77',24)
  }
  for(const wall of w.walls){
    const {x,y,w:width,h:height}=wall
    rect(x-width/2,y-height/2,width,height,'#243047','#b78b49',3)
    const horizontal=width>height
    for(let i=0;i<Math.max(width,height);i+=48){
      const p=horizontal?point(i,y):point(x,68+i)
      path(poly(p,7),'#ae783a',gold)
      dot(p,2,ink)
    }
  }
}

function sunlight(a){
  c.save()
  c.translate(640,360)
  c.rotate(a)
  for(const y of [-540,-290,-240,30,370,480]){
    const beam=c.createLinearGradient(0,y,0,y+100)
    beam.addColorStop(0,'#fff8c900')
    beam.addColorStop(.75,'#fffacd40')
    beam.addColorStop(1,'#fffacd00')
    rect(-850,y,1700,100,beam)
  }
  c.restore()
  // Fit the falloff to the playfield's aspect ratio.
  c.save()
  c.translate(640,360)
  c.scale(640,314)
  const edge=c.createRadialGradient(0,0,.36,0,0,1)
  edge.addColorStop(0,'rgba(11,18,36,0)')
  edge.addColorStop(.62,'rgba(11,18,36,.10)')
  edge.addColorStop(1,'rgba(11,18,36,.34)')
  rect(-1,-1,2,2,edge)
  c.restore()
}

function patrolTrack([a,b]){
  const bearing=angle(a,b),length=dist(a,b)
  c.save()
  c.setLineDash([6,5])
  line(a,b,'#5e3c16d9',3.5)
  c.restore()
  for(let i=35;i<length;i+=62){
    const p=offset(a,bearing,i)
    path([offset(p,bearing-2.5,9),p,offset(p,bearing+2.5,9)],null,'#5e3c16d9',3,false)
  }
}

let cache,stage
export function floor(w){
  if(stage!==w.n){
    c.save()
    c.resetTransform()
    stone(w)
    cache=document.createElement('canvas')
    cache.width=1280
    cache.height=720
    cache.getContext('2d').drawImage(c.canvas,0,0)
    c.restore()
    stage=w.n
  }
  c.drawImage(cache,0,0)
  sunlight(w.sun.a)
  for(const guard of w.guards)patrolTrack(guard.route)
  for(const b of w.resonance){
    const x=b.x-b.w/2,y=b.y-b.h/2
    rect(x-3,y-3,b.w+6,b.h+6,'#222c39','#a97840',3,4)
    for(let i=3;i<b.w;i+=9){
      rect(x+i,y,5,b.h,'#7a8184')
      rect(x+i,y,2,b.h,'#fff0c9')
    }
    for(const j of [4,b.h-9])rect(x,y+j,b.w,5,'#48505a','#dfad64')
  }
}

export function shutters(w){
  for(const b of w.shutters){
    const x=b.x-b.w/2,y=b.y-b.h/2
    for(const rail of [x-2,x+b.w-2])rect(rail,y,4,b.h,'#617387',ink)
    for(let j=5;j<b.h-5;j+=12){
      rect(x-2,y+j,b.w+4,6,'#637890',ink)
      rect(x-1,y+j,b.w+2,2,'#d9e7ec')
    }
    for(const j of [0,b.h-6])rect(x-4,y+j,b.w+8,6,'#b87b34',gold,1,2)
  }
}

function pillar(base,slate){
  const cap=point(base.x,base.y-16)
  const rim=(r,center=cap)=>poly(center,r,8,Math.PI/8)
  c.save()
  c.shadowColor='#11132299'
  c.shadowBlur=13
  c.shadowOffsetY=6
  path(rim(44,base),'#1b2132','#403443',2)
  c.restore()
  path(rim(41,base),'#514757','#dea958',2)
  const top=rim(39),bottom=rim(39,base)
  bottom.forEach((p,i)=>line(p,top[i],'#191c2b',4))
  path(rim(43),'#283143','#121a2a',3)
  path(rim(39),'#be8740','#ffe4a4',2)
  path(rim(36),slate?'#596477':'#c49a68','#473442',2)
  path(rim(31),slate?'#86909a':'#d2ba88','#fff1c4',2)
  wheel(cap,26,'#885b35',24)
  path(poly(cap,21,8),'#544050','#ad7d40',2)
  for(let i=0;i<8;i++){
    const a=i*TAU/8
    path([offset(cap,a,20),offset(cap,a+.53,7),offset(cap,a-.53,7)],gold)
  }
  dot(cap,10,'#9a5421','#fff4ba',2)
  dot(point(cap.x-2,cap.y-3),6,'#ffcf62')
  dot(point(cap.x-4,cap.y-5),2.5,white)
}

function gate(p,open){
  if(open)glow(p,130,'#38f2a8cc')
  for(const inset of [0,7,14]){
    const border=open?(inset===14?'#6affc4':'#fff2a0'):'#b39464'
    rect(p.x-42+inset,p.y-60+inset,84-2*inset,120-2*inset,
      inset?null:ink,border,3,24-inset)
  }
  for(const side of [-1,1])path(poly(point(p.x+side*36,p.y),8),gold,ink)
  text(open?'➜':'◆',p.x,p.y-10,open?36:31,open?'#6affc4':gold)
  text('EXIT',p.x,p.y+18,open?19:16,white)
}

function treasure(p,key){
  glow(p,49,'#fff7a7')
  wheel(p,26,'#936227',16)
  dot(p,20,ink,gold,2)
  if(key){
    ring(point(p.x,p.y-6),6,gold,4)
    line(p,offset(p,Math.PI/2,13),gold,4)
    rect(p.x,p.y+8,8,4,gold)
  }else{
    const top=point(p.x,p.y-15)
    path([top,point(p.x+11,p.y),point(p.x,p.y+15),point(p.x-11,p.y)],'#de6c25',gold,2)
    path([point(p.x,p.y-13),point(p.x,p.y+5),point(p.x-9,p.y)],'#fff6c9')
  }
  tag(key?'KEYSTONE':'+400',p.x,p.y+39)
}

export function architecture(w){
  for(const base of w.pillars)pillar(base,w.n>6)
  gate(w.exit,w.key)
  for(const p of w.relics)treasure(p,false)
  if(!w.key)treasure(w.stage.key,true)
  for(let i=0;i<96;i++){
    const x=(i*283.4+w.clock*6)%1280
    const y=72+(i*71.2+Math.sin(w.clock+i)*9)%570
    dot(point(x,y),i%3*.7,'#fffbe8ad')
  }
}
