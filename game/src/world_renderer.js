import {gold,ink,white,TAU,offset,angle,point} from './config.js'
import {random} from './random.js'

export const c=document.querySelector('canvas').getContext('2d')
function paint(f,s,w){
  if(f){c.fillStyle=f;c.fill()}
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
}
export function path(v,fill,stroke,width=1,closed=true){
  c.beginPath()
  v.forEach(p=>c.lineTo(p.x,p.y))
  if(closed)c.closePath()
  paint(fill,stroke,width)
}
export function line(a,b,s,w=1){path([a,b],null,s,w,false)}
export function ring(p,r,s,w=1,a=0,b=TAU,f=null){
  c.beginPath()
  c.arc(p.x,p.y,r,a,b)
  paint(f,s,w)
}
export function dot(p,r,f,s,w=1){ring(p,r,s,w,0,TAU,f)}
export function rect(x,y,w,h,f,s,l=1,r=0){
  c.beginPath()
  c.roundRect(x,y,w,h,r)
  paint(f,s,l)
}
export function text(t,x,y,size=14,f=white,align='center',font='Arial',weight=700){
  c.fillStyle=f
  c.font=weight+' '+size+'px '+font
  c.textAlign=align
  c.textBaseline='middle'
  c.fillText(t,x,y)
}
export function tag(t,x,y,f=gold,size=12){
  const width=t.length*size*.64+18
  rect(x-width/2,y-11,width,22,ink+'ef',f,1,5)
  text(t,x,y+1,size,f)
}
export function glow(p,r,color){
  const a=c.createRadialGradient(p.x,p.y,0,p.x,p.y,r)
  a.addColorStop(0,color)
  a.addColorStop(1,color.slice(0,7)+'00')
  dot(p,r,a)
}
export const poly=(p,r,n=4,a=0)=>Array.from({length:n},(_,i)=>offset(p,a+i*TAU/n,r))
export function wheel(p,r,col,count=60){
  ring(p,r,col,1.5)
  ring(p,r-9,col)
  for(let i=0;i<count;i++){
    const a=i*TAU/count
    line(offset(p,a,r-2),offset(p,a,r-(i%5?6:15)),col,i%5?1:2)
  }
}

let cache,stage
function stone(w){
  const rng=random(128),slate=w.n>6,rose=w.n>3&&!slate
  const base=slate?'#94a2a5':rose?'#e1ae95':'#decfa9'
  const seam=slate?'#526673':'#9e8466'
  rect(0,0,1280,720,seam)
  for(let y=42,j=0;y<675;y+=78,j++)for(let x=-78*(j%2);x<1280;x+=156){
    rect(x+1,y+1,155,77,base,'#fff0cf77',1,4)
    rect(x+2,y+2,153,75,rng()>.5?'#fffbe51a':'#4825300a',null,1,3)
    for(let k=0;k<42;k++){
      const a=x+rng()*154,b=y+rng()*76
      rect(a,b,1+rng()*4,1,rng()>.5?'#663c2316':'#ffffff35')
    }
    path(poly(point(x,y),5),seam,'#fff2d3')
  }
  const p=point(640,360),copper=slate?'#ffe3a482':'#91662e55'
  for(const r of [226,245,267])wheel(p,r,copper,96)
  for(let i=0;i<16;i++){
    const a=i*TAU/16
    path([offset(p,a,65),offset(p,a-.09,115),offset(p,a,i%2?172:216),
      offset(p,a+.09,115)],'#a47c3812',copper)
  }
  for(const x of [156,1124])for(const y of [178,542]){
    const q=point(x,y)
    wheel(q,69,copper,32)
    path(poly(q,53,8,Math.PI/8),null,copper)
  }
  for(const d of [0,7,12])rect(43+d,85+d,1194-2*d,550-2*d,null,copper,2)
  for(const b of w.alcoves){
    rect(b.x-48,b.y-63,96,126,'#26314a','#b68745',4,17)
    wheel(b,42,gold+'77',24)
  }
  for(const b of w.walls){
    rect(b.x-b.w/2,b.y-b.h/2,b.w,b.h,'#243047','#b78b49',3)
    const h=b.w>b.h
    for(let i=0;i<(h?b.w:b.h);i+=48){
      const q=point(h?i:b.x,h?b.y:68+i)
      path(poly(q,7),'#ae783a',gold)
      dot(q,2,ink)
    }
  }
}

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
  c.save()
  c.translate(640,360)
  c.rotate(w.sun.a)
  for(const y of [-540,-290,-240,30,370,480]){
    const g=c.createLinearGradient(0,y,0,y+100)
    g.addColorStop(0,'#fff8c900')
    g.addColorStop(.75,'#fffacd40')
    g.addColorStop(1,'#fffacd00')
    rect(-850,y,1700,100,g)
  }
  c.restore()
  for(const g of w.guards){
    const [a,b]=g.route,t=angle(a,b)
    c.setLineDash([6,5])
    line(a,b,'#755426aa',3)
    c.setLineDash([])
    for(let i=35;i<Math.hypot(a.x-b.x,a.y-b.y);i+=62){
      const q=offset(a,t,i)
      path([offset(q,t-2.5,8),q,offset(q,t+2.5,8)],null,'#946329',2,false)
    }
  }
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
    for(const edge of [x-2,x+b.w-2])rect(edge,y,4,b.h,'#617387',ink,1)
    for(let j=5;j<b.h-5;j+=12){
      rect(x-2,y+j,b.w+4,6,'#637890',ink,1)
      rect(x-1,y+j,b.w+2,2,'#d9e7ec')
    }
    for(const j of [0,b.h-6])rect(x-4,y+j,b.w+8,6,'#b87b34',gold,1,2)
  }
}

export function architecture(w){
  for(const p of w.pillars){
    const q=point(p.x,p.y-16),v=(r,o=q)=>poly(o,r,8,Math.PI/8)
    c.save()
    c.shadowColor='#11132299'
    c.shadowBlur=13
    c.shadowOffsetY=6
    path(v(51,p),'#1b2132','#403443',2)
    c.restore()
    path(v(47,p),'#514757','#dea958',2)
    for(let i=0;i<8;i++)line(v(45,p)[i],v(45)[i],'#191c2b',5)
    path(v(50),'#283143','#121a2a',3)
    path(v(46),'#be8740','#ffe4a4',2)
    path(v(42),w.n>6?'#596477':'#c49a68','#473442',2)
    path(v(36),w.n>6?'#86909a':'#efdbab','#fff1c4',2)
    wheel(q,30,'#885b35',24)
    path(poly(q,24,8),'#544050','#ad7d40',2)
    for(let i=0;i<8;i++)path([offset(q,i*TAU/8,23),
      offset(q,i*TAU/8+.53,8),offset(q,i*TAU/8-.53,8)],gold)
    dot(q,11,'#9a5421','#fff4ba',2)
    dot(point(q.x-2,q.y-3),7,'#ffcf62')
    dot(point(q.x-4,q.y-5),3,white)
  }
  const p=w.exit
  if(w.key)glow(p,107,'#ffef83ee')
  for(const i of [0,7,14]){
    rect(p.x-42+i,p.y-60+i,84-2*i,120-2*i,i?null:ink,w.key?'#fff2a0':'#b39464',3,24-i)
  }
  for(const i of [-1,1])path(poly(point(p.x+i*36,p.y),8),gold,ink)
  text(w.key?'➜':'◆',p.x,p.y-10,31,gold)
  text('EXIT',p.x,p.y+18,16,white)
  for(const q of [...w.relics,...(w.key?[]:[w.stage.key])]){
    const key=q===w.stage.key
    glow(q,49,'#fff7a7')
    wheel(q,26,'#936227',16)
    dot(q,20,ink,gold,2)
    if(key){
      ring(point(q.x,q.y-6),6,gold,4)
      line(q,offset(q,Math.PI/2,13),gold,4)
      rect(q.x,q.y+8,8,4,gold)
    }else{
      path([point(q.x,q.y-15),point(q.x+11,q.y),point(q.x,q.y+15),
        point(q.x-11,q.y)],'#de6c25',gold,2)
      path([point(q.x,q.y-13),point(q.x,q.y+5),point(q.x-9,q.y)],'#fff6c9')
    }
    tag(key?'KEYSTONE':'+400',q.x,q.y+39)
  }
  for(let i=0;i<96;i++){
    dot(point((i*283.4+w.clock*6)%1280,72+(i*71.2+Math.sin(w.clock+i)*9)%570),
      i%3*.7,'#fffbe8ad')
  }
}
