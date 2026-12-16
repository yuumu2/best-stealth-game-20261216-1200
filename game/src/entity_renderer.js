import {c,path,ring,dot,line,glow,poly,tag,text,rect,wheel} from './world_renderer.js'
import {cyan,gold,ink,white,states,point,offset,angle,dist,TAU} from './config.js'
import {cone} from './vision_cones.js'
import {safe,contains} from './shadow_math.js'
import {hands,target} from './shadow_pins.js'
const colors=['#dc652e','#f5a623','#ea562f',cyan,'#eb2a3e']
export function cones(w){
 let twins=w.guards.filter(g=>g.kind==='Twin')
 if(twins.length===2){
 let [a,b]=twins;line(a,b,'#975511',5);c.save();c.shadowBlur=9;c.shadowColor=gold;c.setLineDash([8,4]);line(a,b,gold,3);c.restore()
 }
 for(let g of w.guards){
 let v=cone(w,g),col=colors[g.state]
 c.save();path(v);c.clip()
 for(let s of [...w.live,...w.pins.filter(p=>!p.drop&&!p.guard)]){
 if(w.sun.zen&&w.live.includes(s))continue
 path(s.poly,'#ffffff0d')
 c.rect(0,0,1280,720);c.clip('evenodd')
 }
 path(v,['rgba(226,98,42,.24)','rgba(245,166,35,.34)','#ed632957','#68748826','rgba(235,42,62,.42)'][g.state],g.state===3?'#748397':col,3)
 for(let i=-650;i<400;i+=12)line(point(g.x+i,g.y-340),point(g.x+i+470,g.y+340),g.state===3?'#ffffff17':col+'45')
 if(g.gauge)path(v.slice(0,2+Math.floor(80*g.gauge)),col+'40')
 c.restore()
 if(g.kind==='Scout'){wheel(g,53,'#884727',32);ring(g,57,gold,4,g.a,g.a+Math.PI/2)}
 }
}
function guard(g){
 let p=point(g.x,g.y-5),col=colors[g.state],t=g.kind
 dot(g,21,'#26192d55')
 let tip=offset(g,g.a,32)
 path([tip,offset(g,g.a-.45,19),offset(g,g.a+.45,19)],col,ink,2)
 for(let d of [-1,1])dot(offset(g,g.a+d*1.4,14),7,'#ac7441',ink,2)
 dot(g,17,t==='Twin'?'#60263d':'#32354b',ink,3)
 ring(g,14,gold,2,.1,3)
 path(poly(p,15,8,Math.PI/8),'#5c6070',ink,2)
 path(poly(offset(p,-1.7,3),12,8),'#92929a','#fbd78b',1.5)
 rect(p.x-11,p.y-3,22,8,ink,gold,1,3)
 for(let i of [-1,1])dot(point(p.x+i*4,p.y+1),1.5,'#ffb354')
 let crest=point(p.x,p.y-13)
 if(t==='Warden'){path([offset(crest,2.7,12),offset(crest,-2,8),offset(crest,-1,8),offset(crest,.44,12)],gold,ink,2);dot(crest,3,white)}
 else path(poly(crest,t==='Scout'?10:7,t==='Scout'?3:4,-Math.PI/2),t==='Twin'?gold:'#c54325',ink,1.5)
 if(t==='Lantern'){let q=offset(g,.35,22);glow(q,27,'#ffcd30');dot(q,9,gold,ink,2);dot(q,5,white)}
 if(g.gauge||g.wind){ring(g,25,ink,5);ring(g,25,g.wind?'#ff3646':gold,4,-Math.PI/2,-Math.PI/2+TAU*(g.wind?1-g.wind/.8:g.gauge))}
 let name=({Warden:'BELL-WARDEN',Lantern:'LANTERN-BEARER',Scout:'CHRONO-SCOUT',Twin:'TWIN',Watchman:'WATCHMAN'})[t]
 let state=g.wind?'BELL '+g.wind.toFixed(1):states[g.state]+['',' ?',' !',' '+g.time.toFixed(1)+'s',' !!'][g.state]
 let label=!g.state&&!g.wind?name:name+'  ·  '+state+(g.gauge&&g.state===1?' '+Math.round(g.gauge*100)+'%':'')
 let below=g.y<123||g.y<625&&(g.state===3||t==='Twin'&&g.state===1||t==='Lantern'&&g.x>1030)
 let margin=14+label.length*3.52
 let x=Math.min(1280-margin,Math.max(margin,g.x)),y=g.y+(below?43:-43)
 if(Math.abs(y-360)<76)x=Math.min(x,1150-margin)
 tag(label,x,y,g.state===0?'#ffca8e':col,11)
}
export function entities(w){
 for(let g of w.guards){
 if(g.ghost){c.save();c.globalAlpha=.48;thief(g.ghost);c.restore();ring(g.ghost,26,white,3,0,TAU*g.ghost.life/3)}
 guard(g)
 }
 let p=w.p,hidden=safe(w,p)
 if(w.scene===3){
 let lure=w.pins.find(s=>!s.drop&&!contains(s,p))
 if(lure){
 c.setLineDash([4,5]);line(p,lure,cyan,2);c.setLineDash([])
 tag('[R] LURE',lure.x,lure.y-51,cyan)
 }
 }
 ring(p,27,ink,4);ring(p,27,hidden?white:'#ff8659',2)
 thief(p)
 tag(hidden?'UNSEEN':'EXPOSED',p.x,p.y+43,hidden?white:'#ffa27c')
 let aim=w.aim||target(w,w.mouse)||target(w)
 if(aim&&hands(w)&&!w.done){
 c.setLineDash([3,4]);line(p,aim,white,2);c.setLineDash([]);ring(aim,12,cyan,2);dot(aim,3,white)
 if(!w.scene)tag('[SPACE] PIN '+(aim.guard?'GUARD':'SHADOW'),p.x,p.y-46,cyan)
 }
 for(let f of w.fx){
 c.save();c.globalAlpha=Math.max(0,1-f.age/1.35)
 if(!f.r)tag(f.type,f.x,f.y-38-f.age*28,gold)
 else{
 let color=f.type==='plink'?cyan:f.type==='step'?'#795027':'#fff7b0'
 ring(f,Math.max(2,f.r*f.age),color,2);ring(f,Math.max(1,f.r*f.age*.72),color,1)
 if(f.type==='plink'){c.setLineDash([6,6]);line(p,f,cyan,2);c.setLineDash([]);tag('SNAP-RECALL',f.x,f.y,cyan)}
 }
 c.restore()
 }
 if(w.scene===2)tag('RESONANCE',490,527,gold)
}
function thief(p){
 c.save();c.translate(p.x,p.y)
 let v=(...a)=>a.map(([x,y])=>point(x,y))
 dot(point(0,4),21,'#100d2555')
 path(v([-9,0],[-28,14],[-18,15],[-25,24],[-4,19],[9,22],[16,10],[10,-7]),'#101426','#070b1d',3)
 path(v([-8,3],[-19,17],[-1,10],[7,16],[11,7]),'#38405a')
 path(v([-6,0],[-25,6],[-36,0],[-31,10],[-20,13],[2,7]),white,ink,1.5)
 path(v([-15,-3],[-10,-16],[1,-24],[13,-15],[16,0],[6,10],[-6,8]),white,ink,2.5)
 path(v([-10,-3],[2,-13],[12,-5],[10,3],[1,7],[-8,3]),'#151827')
 for(let i of [-1,1])dot(point(2+i*4,-2),1.7,gold)
 line(point(-8,9),point(9,5),white,4);dot(point(8,6),3,gold)
 c.restore()
}
